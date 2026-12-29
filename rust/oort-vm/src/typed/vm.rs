//! Typed register VM: global resolution, frame pool and the opcode loop.

use std::cell::{Cell, RefCell};
use std::cmp::Ordering;
use std::collections::HashMap;
use std::rc::Rc;

use num_bigint::BigInt;
use num_integer::Integer;
use num_traits::{ToPrimitive, Zero};

use crate::obc::{annotate_error, Constant};
#[cfg(test)]
use crate::root_audit;
use crate::vm::{float_divmod, Value};

use super::opcodes::*;
use super::stats::Meter;
use super::value::{
    adt_constructor, as_bool, as_float, as_index, as_int, as_str, closure_slot, constant_value,
    dict_set, display_typed, get_item, guard, iterator_next, mixed_cmp, normalize_index,
    open_iterator, set_insert, sort_order, sort_typed_values, to_value, typed_contains,
    typed_equal, typed_list_cmp, typed_list_concat, typed_set_op, typed_set_relation, typed_slice,
    unwrap_cell, TypedAdt, TypedClosure, TypedNative, TypedObject, TypedValue,
};
use super::{TResult, TypedAdtDecl, TypedModule, TypedProto, TypedType};

#[cfg(any(test, feature = "typed-gc"))]
mod managed;
#[cfg(all(feature = "typed-gc", feature = "python"))]
pub(in crate::typed) use managed::Gc;

pub struct TypedVm {
    functions: Vec<ResolvedProto>,
    main: ResolvedProto,
    adt_decls: Vec<TypedAdtDecl>,
    pool: FramePool,
    #[cfg(not(any(test, feature = "typed-gc")))]
    globals: GlobalTable,
    // The auditor and collector must see live globals even when the VM moves.
    #[cfg(any(test, feature = "typed-gc"))]
    globals: Rc<GlobalTable>,
    trace: bool,
}

/// Reusable register frames; LIFO reuse matches recursive call unwinding.
struct FramePool {
    // Per-VM storage shared by all active frames, including suspended callers.
    #[cfg(any(test, feature = "typed-gc"))]
    gc: Option<Box<managed::Gc>>,
    frames: Vec<Vec<TypedValue>>,
}

impl FramePool {
    fn new() -> Self {
        FramePool {
            #[cfg(any(test, feature = "typed-gc"))]
            gc: None,
            frames: Vec::with_capacity(16),
        }
    }

    fn acquire(&mut self, len: usize) -> Vec<TypedValue> {
        let mut frame = self.frames.pop().unwrap_or_default();
        frame.clear();
        frame.reserve(len.saturating_sub(frame.capacity()));
        frame.resize(len, TypedValue::Unit);
        frame
    }

    fn release(&mut self, mut frame: Vec<TypedValue>) {
        // Keep the allocation but release the last host arguments.
        frame.clear();
        self.frames.push(frame);
    }
}

fn is_cell(slot: &TypedValue) -> bool {
    #[cfg(any(test, feature = "typed-gc"))]
    if matches!(slot, TypedValue::GcCell(_)) {
        return true;
    }
    matches!(slot, TypedValue::Cell(_))
}

impl FramePool {
    fn cell(&mut self, slots: &[TypedValue], source: Option<usize>) -> TResult<TypedValue> {
        let value = source.map_or(TypedValue::Unit, |i| slots[i].clone());
        #[cfg(any(test, feature = "typed-gc"))]
        if let Some(gc) = &mut self.gc {
            gc.publish(slots);
            return gc.cell(&value);
        }
        Ok(match source {
            Some(_) => guest_alloc!("typed.cell", TypedValue::Cell(Rc::new(RefCell::new(value)))),
            None => guest_alloc!(
                "typed.fresh_cell",
                TypedValue::Cell(Rc::new(RefCell::new(value)))
            ),
        })
    }

    fn equal(&self, left: &TypedValue, right: &TypedValue) -> TResult<bool> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let Some(gc) = &self.gc {
            return gc.equal(left, right);
        }
        typed_equal(left, right)
    }

    fn display(&self, value: &TypedValue, _decls: &[TypedAdtDecl]) -> TResult<String> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let Some(gc) = &self.gc {
            return gc.display(value, _decls);
        }
        Ok(display_typed(value))
    }

    fn trace_value(&self, value: &TypedValue, decls: &[TypedAdtDecl]) -> String {
        // A diagnostic must not change the instruction that fails.
        self.display(value, decls)
            .unwrap_or_else(|e| format!("<{e}>"))
    }

    fn read(&self, slot: &TypedValue) -> TResult<TypedValue> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let TypedValue::GcCell(id) = slot {
            return self.managed().read(*id);
        }
        Ok(unwrap_cell(slot).into_owned())
    }

    fn write(&mut self, slot: &TypedValue, value: TypedValue) -> TResult<()> {
        match slot {
            #[cfg(any(test, feature = "typed-gc"))]
            TypedValue::GcCell(id) => self.gc.as_mut().expect("managed cell").write(*id, &value)?,
            TypedValue::Cell(cell) => *cell.borrow_mut() = value,
            _ => return Err("typed closure write target is not a shared cell".into()),
        }
        Ok(())
    }

    fn guard_argument(&self, expected: &TypedType, value: &TypedValue) -> TResult<()> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let TypedValue::GcObject(id) | TypedValue::GcBound(_, id) = value {
            self.gc
                .as_ref()
                .ok_or("managed object outside a managed VM")?
                .instance(*id)?;
        }
        #[cfg(any(test, feature = "typed-gc"))]
        if let TypedValue::GcAdt(id) = value {
            let gc = self.gc.as_ref().ok_or("managed ADT outside a managed VM")?;
            let (actual, _, _) = gc.adt(*id)?;
            return super::value::guard_adt(expected, actual);
        }
        guard(expected, value)
    }

    fn new_adt(
        &mut self,
        ty: TypedType,
        tag: u16,
        name: &str,
        payload: &[TypedValue],
    ) -> TResult<TypedValue> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let Some(gc) = &mut self.gc {
            return gc.new_adt(ty, tag, payload);
        }
        Ok(guest_alloc!(
            "typed.adt",
            TypedValue::Adt(Rc::new(TypedAdt {
                type_: ty,
                variant: tag,
                variant_name: Rc::from(name),
                payload: payload.into(),
            }))
        ))
    }

    fn adt_tag(&self, value: &TypedValue) -> TResult<u16> {
        match value {
            TypedValue::Adt(adt) => Ok(adt.variant),
            #[cfg(any(test, feature = "typed-gc"))]
            TypedValue::GcAdt(id) => Ok(self.managed().adt(*id)?.1),
            _ => Err("typed ADT_TAG expects an ADT".into()),
        }
    }

    fn adt_field(&self, value: &TypedValue, index: usize) -> TResult<TypedValue> {
        let missing = || "typed ADT field index out of range".to_string();
        match value {
            TypedValue::Adt(adt) => adt.payload.get(index).cloned().ok_or_else(missing),
            #[cfg(any(test, feature = "typed-gc"))]
            TypedValue::GcAdt(id) => {
                let gc = self.managed();
                let (_, _, fields) = gc.adt(*id)?;
                gc.decode(*fields.get(index).ok_or_else(missing)?)
            }
            _ => Err("typed ADT_FIELD expects an ADT".into()),
        }
    }

    fn list(&mut self, items: &[TypedValue]) -> TResult<TypedValue> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let Some(gc) = &mut self.gc {
            return gc.list(items);
        }
        let items = items.to_vec();
        Ok(guest_alloc!(
            "typed.list",
            TypedValue::List(Rc::new(RefCell::new(items)))
        ))
    }

    fn item(&self, container: &TypedValue, index: &TypedValue) -> TResult<TypedValue> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let TypedValue::GcList(id) = container {
            return self.managed().get_item(*id, index);
        }
        get_item(container, index)
    }

    fn open_iterator(&mut self, container: &TypedValue) -> TResult<TypedValue> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let TypedValue::GcList(id) = container {
            return self.gc.as_mut().expect("managed list").open_iterator(*id);
        }
        open_iterator(container)
    }

    fn iterator_next(&mut self, iter: &TypedValue) -> TResult<(TypedValue, bool)> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let TypedValue::GcIterator(id) = iter {
            return self
                .gc
                .as_mut()
                .expect("managed iterator")
                .iterator_next(*id);
        }
        iterator_next(iter)
    }

    fn slice(
        &mut self,
        container: &TypedValue,
        start: Option<&TypedValue>,
        stop: Option<&TypedValue>,
        step: Option<&TypedValue>,
        replacement: Option<&TypedValue>,
    ) -> TResult<TypedValue> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let TypedValue::GcList(id) = container {
            return self.gc.as_mut().expect("managed list").slice(
                *id,
                start,
                stop,
                step,
                replacement,
            );
        }
        typed_slice(container, start, stop, step, replacement)
    }

    fn set_item(
        &mut self,
        container: &TypedValue,
        index: &TypedValue,
        value: &TypedValue,
    ) -> TResult<()> {
        match container {
            #[cfg(any(test, feature = "typed-gc"))]
            TypedValue::GcList(id) => self
                .gc
                .as_mut()
                .expect("managed list")
                .set_item(*id, index, value)?,
            TypedValue::List(items) => {
                let index = as_index(index)?;
                let mut items = items.borrow_mut();
                let position = normalize_index(index, items.len())?;
                items[position] = value.clone();
            }
            TypedValue::Dict(entries) => {
                dict_set(&mut entries.borrow_mut(), index.clone(), value.clone())?
            }
            _ => return Err("typed SET_ITEM expects a List or Dict".into()),
        }
        Ok(())
    }

    fn capture(
        &mut self,
        index: usize,
        slots: &[TypedValue],
        parent: Option<&Rc<TypedClosure>>,
    ) -> TResult<TypedValue> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let Some(gc) = &mut self.gc {
            return gc.capture(index, slots);
        }
        Ok(guest_alloc!(
            "typed.closure",
            TypedValue::Closure(Rc::new(TypedClosure {
                index,
                snapshot: slots.to_vec(),
                parent: parent.cloned(),
            }))
        ))
    }

    fn outer<'a>(
        &self,
        closure: Option<&'a Rc<TypedClosure>>,
        depth: usize,
        index: usize,
    ) -> TResult<std::borrow::Cow<'a, TypedValue>> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let Some(gc) = &self.gc {
            return gc.outer(depth, index).map(std::borrow::Cow::Owned);
        }
        closure_slot(closure, depth, index).map(std::borrow::Cow::Borrowed)
    }
}

/// Borrow the pool for one execution, including native-to-guest callbacks.
struct Run<'a, M> {
    pool: &'a mut FramePool,
    meter: &'a mut M,
    depth: u64,
}

impl<'a, M: Meter> Run<'a, M> {
    fn new(pool: &'a mut FramePool, meter: &'a mut M) -> Self {
        Self {
            pool,
            meter,
            depth: 0,
        }
    }

    fn acquire(&mut self, len: usize) -> Vec<TypedValue> {
        self.meter.record(|s| {
            self.depth += 1;
            s.max_depth = s.max_depth.max(self.depth);
            s.frames += 1;
            s.frame_reuses += u64::from(!self.pool.frames.is_empty());
        });
        self.pool.acquire(len)
    }

    fn release(&mut self, frame: Vec<TypedValue>) {
        self.meter.record(|_| self.depth -= 1);
        self.pool.release(frame);
    }
}

/// Resolution may outlive the binding's current value. Cache only copied
/// dispatch metadata or an instance-local index, never a guest value.
#[derive(Clone, Copy)]
enum GlobalSlot {
    Function(usize),
    Native(TypedNative),
    Value(usize),
}

#[derive(Clone, Copy)]
struct CachedGlobal {
    version: u64,
    target: GlobalSlot,
}

/// Each name gets a value slot on its first STORE_G. Until then a load
/// resolves to the original function/native or reports "unknown name".
struct GlobalTable {
    print: fn(&str) -> TResult<()>,
    version: Cell<u64>,
    bindings: RefCell<HashMap<String, GlobalSlot>>,
    // Stable indices for this VM's lifetime. Overwrites replace in place.
    values: RefCell<Vec<TypedValue>>,
}

#[cfg(test)]
impl root_audit::GlobalRoots for GlobalTable {
    fn visit(&self, links: &mut root_audit::Links) {
        let values = self.values.borrow_mut();
        for (name, slot) in self.bindings.borrow_mut().iter() {
            if let GlobalSlot::Value(index) = slot {
                links.typed(&format!("global.{name}"), &values[*index]);
            }
        }
    }
}

impl GlobalTable {
    fn from_module(module: &TypedModule) -> Self {
        let mut bindings: HashMap<String, GlobalSlot> = module
            .functions
            .iter()
            .enumerate()
            .map(|(index, proto)| (proto.name.clone(), GlobalSlot::Function(index)))
            .collect();
        // A user function named `print` keeps precedence over the native.
        bindings
            .entry("print".to_string())
            .or_insert(GlobalSlot::Native(TypedNative::Print));
        bindings
            .entry("len".to_string())
            .or_insert(GlobalSlot::Native(TypedNative::Len));
        bindings
            .entry("sorted".to_string())
            .or_insert(GlobalSlot::Native(TypedNative::Sorted));
        for (name, native) in [
            ("<object:new>", TypedNative::New),
            ("<object:get>", TypedNative::Get),
            ("<object:set>", TypedNative::Set),
            ("<object:bind>", TypedNative::Bind),
        ] {
            bindings.insert(name.to_string(), GlobalSlot::Native(native));
        }
        GlobalTable {
            print: |line| {
                println!("{line}");
                Ok(())
            },
            version: Cell::new(0),
            values: RefCell::new(Vec::new()),
            bindings: RefCell::new(bindings),
        }
    }

    fn version(&self) -> u64 {
        self.version.get()
    }

    fn lookup(&self, name: &str) -> Option<GlobalSlot> {
        self.bindings.borrow().get(name).copied()
    }

    fn store(&self, name: &str, value: TypedValue) {
        let mut bindings = self.bindings.borrow_mut();
        let mut values = self.values.borrow_mut();
        if let Some(GlobalSlot::Value(index)) = bindings.get(name) {
            values[*index] = value;
        } else {
            bindings.insert(name.to_owned(), GlobalSlot::Value(values.len()));
            values.push(value);
        }
        self.invalidate();
    }

    fn invalidate(&self) {
        self.version.set(self.version.get().wrapping_add(1));
    }
}

/// A proto plus its `LOAD_G` cache, keyed by constant-pool index.
struct ResolvedProto {
    proto: Rc<TypedProto>,
    globals: Vec<Cell<Option<CachedGlobal>>>,
}

fn resolve_globals(proto: &TypedProto, globals: &GlobalTable) -> Vec<Cell<Option<CachedGlobal>>> {
    proto
        .constants
        .iter()
        .map(|constant| {
            let target = match constant {
                Constant::Str(name) => globals.lookup(name),
                _ => None,
            };
            Cell::new(target.map(|target| CachedGlobal {
                version: globals.version(),
                target,
            }))
        })
        .collect()
}

fn resolve_global(
    resolved: &ResolvedProto,
    globals: &GlobalTable,
    index: usize,
) -> TResult<GlobalSlot> {
    let entry = resolved
        .globals
        .get(index)
        .ok_or("invalid global constant index")?;
    if let Some(cached) = entry.get() {
        if cached.version == globals.version() {
            return Ok(cached.target);
        }
    }
    let name = match resolved.proto.constants.get(index) {
        Some(Constant::Str(name)) => name.as_ref(),
        _ => return Err("invalid global name constant".into()),
    };
    let target = globals
        .lookup(name)
        .ok_or_else(|| format!("unknown name '{name}'"))?;
    entry.set(Some(CachedGlobal {
        version: globals.version(),
        target,
    }));
    Ok(target)
}

impl TypedVm {
    #[cfg(test)]
    pub(super) fn copy_scope(&self) -> root_audit::Scope {
        root_audit::track(&self.globals);
        root_audit::register("copy_in", |_| {})
    }

    #[cfg(test)]
    pub(super) fn copy_exit(&self) {
        root_audit::typed_poll("idle", None);
    }

    pub fn new(module: TypedModule) -> Self {
        Self::create(&module, false)
    }

    pub(super) fn embedded(module: &TypedModule) -> TResult<Self> {
        let mut vm = Self::create(module, true);
        vm.execute_main(&mut ())?;
        Ok(vm)
    }

    #[cfg(feature = "python")]
    pub(super) fn with_print(
        module: &TypedModule,
        print: fn(&str) -> TResult<()>,
    ) -> TResult<Self> {
        let mut vm = Self::create(module, false);
        #[cfg(not(any(test, feature = "typed-gc")))]
        let globals = &mut vm.globals;
        #[cfg(any(test, feature = "typed-gc"))]
        let globals = Rc::get_mut(&mut vm.globals).unwrap();
        globals.print = print;
        vm.execute_main(&mut ())?;
        Ok(vm)
    }

    fn create(module: &TypedModule, embedded: bool) -> Self {
        let mut globals = GlobalTable::from_module(module);
        if embedded
            && matches!(
                globals.lookup("print"),
                Some(GlobalSlot::Native(TypedNative::Print))
            )
        {
            globals.bindings.get_mut().remove("print");
        }
        let adt_decls = module.adt_decls.clone();
        let functions = module
            .functions
            .iter()
            .map(|proto| ResolvedProto {
                proto: Rc::clone(proto),
                globals: resolve_globals(proto, &globals),
            })
            .collect();
        let main = ResolvedProto {
            proto: Rc::clone(&module.main),
            globals: resolve_globals(&module.main, &globals),
        };
        #[cfg(any(test, feature = "typed-gc"))]
        let globals = Rc::new(globals);
        TypedVm {
            functions,
            main,
            adt_decls,
            pool: FramePool::new(),
            globals,
            trace: false,
        }
    }

    /// Enable or disable the per-instruction trace on stderr.
    pub fn set_trace(&mut self, trace: bool) {
        self.trace = trace;
    }

    pub(super) fn invoke(
        &mut self,
        index: usize,
        args: &[TypedValue],
        meter: &mut impl Meter,
    ) -> TResult<TypedValue> {
        #[cfg(test)]
        let _host = root_audit::register("host", |out| out.typed_slots(args));
        let result = call::<false>(
            &self.functions,
            &self.globals,
            &self.adt_decls,
            &mut Run::new(&mut self.pool, meter),
            TypedValue::Function(index),
            args,
        );
        #[cfg(test)]
        root_audit::typed_poll("host exit", result.as_ref().ok());
        result
    }

    pub fn run_main(&mut self, meter: &mut impl Meter) -> TResult<Value> {
        let result = self.execute_main(meter)?;
        #[cfg(any(test, feature = "typed-gc"))]
        if let Some(gc) = &self.pool.gc {
            // No guest allocation or poll between frame exit and the owned copy.
            return gc.main_result(&result, &self.adt_decls);
        }
        to_value(result)
    }

    fn execute_main(&mut self, meter: &mut impl Meter) -> TResult<TypedValue> {
        #[cfg(test)]
        root_audit::track(&self.globals);
        let functions = &self.functions;
        let main = &self.main;
        let globals = &self.globals;
        let adt_decls = &self.adt_decls;
        let trace = self.trace;
        let run = &mut Run::new(&mut self.pool, meter);
        let mut frame = run.acquire(main.proto.register_count as usize);
        let result = if trace {
            execute::<true>(main, functions, globals, adt_decls, run, &mut frame, None)
        } else {
            execute::<false>(main, functions, globals, adt_decls, run, &mut frame, None)
        };
        run.release(frame);
        #[cfg(test)]
        root_audit::typed_poll("main exit", result.as_ref().ok());
        result
    }
}

/// Outcome of one instruction. Jumps and returns carry their target/value so
/// the dispatch loop can handle control flow outside the per-instruction body,
/// where `?` can attach the current source position to any error.
enum Flow {
    Next,
    Jump(usize),
    Return(TypedValue),
}

/// Run one typed proto to completion.
///
/// Register layout is fixed by the compiler: parameters and locals occupy
/// their HIR slots, call arguments are moved into a contiguous window at the
/// callee register, and the result lands in its own register. Jumps use
/// absolute word indices. `active` is the executing closure, if any; named
/// functions and main pass `None`.
///
/// Any error raised while executing a word is annotated with that word's
/// source position; the trace grows as the error unwinds through callers.
#[inline(always)]
fn execute<const TRACE: bool>(
    resolved: &ResolvedProto,
    functions: &[ResolvedProto],
    globals: &GlobalTable,
    adt_decls: &[TypedAdtDecl],
    run: &mut Run<'_, impl Meter>,
    registers: &mut [TypedValue],
    active: Option<&TypedValue>,
) -> TResult<TypedValue> {
    #[cfg(any(test, feature = "typed-gc"))]
    if let Some(gc) = &mut run.pool.gc {
        gc.enter(registers, active)?;
    }
    let result = execute_frame::<TRACE>(
        resolved, functions, globals, adt_decls, run, registers, active,
    );
    #[cfg(any(test, feature = "typed-gc"))]
    if let Some(gc) = &mut run.pool.gc {
        gc.leave(result.as_ref().ok())?;
    }
    result
}

fn execute_frame<const TRACE: bool>(
    resolved: &ResolvedProto,
    functions: &[ResolvedProto],
    globals: &GlobalTable,
    adt_decls: &[TypedAdtDecl],
    run: &mut Run<'_, impl Meter>,
    registers: &mut [TypedValue],
    active: Option<&TypedValue>,
) -> TResult<TypedValue> {
    let proto = &resolved.proto;
    let closure = match active {
        Some(TypedValue::Closure(f)) => Some(f),
        _ => None,
    };
    run.meter.record(|s| {
        if !proto.is_main {
            s.calls += 1;
            s.closure_calls += u64::from(active.is_some());
        }
    });
    run.meter
        .observe(|log| log.enter(proto, &registers[..proto.param_types.len()], closure));
    #[cfg(test)]
    let register = |slots: &[TypedValue]| {
        root_audit::register(&proto.name, |out| {
            out.typed_slots(slots);
            if let Some(f) = closure {
                out.typed("closure", &TypedValue::Closure(f.clone()));
            }
        })
    };
    // Frame entry: share the slots captured by lambdas. Parameters already
    // hold their argument values; wrapping keeps those values observable
    // through the cell.
    for &slot in &proto.cells {
        let index = slot as usize;
        if index < registers.len() {
            #[cfg(test)]
            let _entry = register(registers);
            #[cfg(test)]
            root_audit::typed_poll("wrap cell", None);
            run.meter.record(|s| s.allocations.cells += 1);
            registers[index] = run.pool.cell(registers, Some(index))?;
            run.meter
                .observe(|log| log.alloc(&registers[index], Some(index)));
        }
    }
    let mut pc = 0usize;
    while pc < proto.code.len() {
        // An instruction's input slots stay registered through recursive calls.
        #[cfg(test)]
        let _frame = register(registers);
        #[cfg(test)]
        root_audit::typed_poll("typed", None);
        let word = proto.code[pc];
        run.meter.record(|s| s.instructions += 1);
        run.meter.observe(|log| log.step(proto, pc, word));
        let op = word >> 24;
        #[cfg(any(test, feature = "typed-gc"))]
        if let Some(gc) = &mut run.pool.gc {
            gc.publish(registers);
        }
        let a = ((word >> 16) & 0xFF) as usize;
        let b = ((word >> 8) & 0xFF) as usize;
        let c = (word & 0xFF) as usize;
        let bx = (word & 0xFFFF) as usize;

        let step = (|| -> TResult<Flow> {
            match op {
                LOAD_K => {
                    registers[a] = constant_value(&proto.constants[bx])?;
                }
                LOAD_L => {
                    // Cell slots read transparently; the value itself is copied.
                    let value = run.pool.read(&registers[b])?;
                    run.meter
                        .observe(|log| log.cell("read", &registers[b], &value));
                    registers[a] = value;
                }
                STORE_L => {
                    // Cell slots write through to the shared cell; plain slots
                    // are ordinary register writes.
                    if is_cell(&registers[a]) {
                        let value = run.pool.read(&registers[b])?;
                        run.meter
                            .observe(|log| log.cell("write", &registers[a], &value));
                        run.pool.write(&registers[a], value)?;
                    } else {
                        registers[a] = registers[b].clone();
                    }
                }
                LOAD_G => {
                    registers[a] = match resolve_global(resolved, globals, bx)? {
                        GlobalSlot::Function(index) => TypedValue::Function(index),
                        GlobalSlot::Native(native) => TypedValue::Native(native),
                        GlobalSlot::Value(index) => {
                            let value = globals.values.borrow()[index].clone();
                            run.meter.observe(|log| {
                                if let Some(Constant::Str(name)) = proto.constants.get(bx) {
                                    log.global("global_read", name, &value);
                                }
                            });
                            value
                        }
                    };
                }
                STORE_G => {
                    // A=source register, Bx=name constant (mirrors LOAD_G).
                    let name = match proto.constants.get(bx) {
                        Some(Constant::Str(name)) => name.as_ref(),
                        _ => return Err("invalid global name constant".into()),
                    };
                    globals.store(name, registers[a].clone());
                    run.meter
                        .observe(|log| log.global("global_write", name, &registers[a]));
                }
                DEF_FUN => {}
                MK_FUN => {
                    let index = bx;
                    if index >= functions.len() {
                        return Err("typed MK_FUN index out of range".into());
                    }
                    registers[a] = TypedValue::Function(index);
                }
                MK_CLOSURE => {
                    let index = bx;
                    if index >= functions.len() {
                        return Err("typed MK_CLOSURE index out of range".into());
                    }
                    // Snapshot the whole frame: captured slots are already cells,
                    // so the snapshot shares them; other slots are inert copies.
                    run.meter.record(|s| s.allocations.closures += 1);
                    registers[a] = run.pool.capture(index, registers, closure)?;
                }
                LOAD_OUTER => {
                    let slot = run.pool.outer(closure, b, c)?;
                    registers[a] = run.pool.read(&slot)?;
                    run.meter
                        .observe(|log| log.cell("read", &slot, &registers[a]));
                }
                STORE_OUTER => {
                    // Operands: A=depth, B=slot, C=source register.
                    let target = run.pool.outer(closure, a, b)?;
                    run.pool.write(&target, registers[c].clone())?;
                    run.meter
                        .observe(|log| log.cell("write", &target, &registers[c]));
                }
                FRESH_CELL => {
                    // Loop entry: give each iteration its own cell so closures
                    // created earlier keep the binding they captured.
                    run.meter.record(|s| s.allocations.cells += 1);
                    registers[a] = run.pool.cell(registers, None)?;
                }
                MOVE => {
                    registers[a] = registers[b].clone();
                }
                ADD_I | SUB_I | MUL_I | FLOORDIV_I | MOD_I => {
                    let left = as_int(&registers[b])?;
                    let right = as_int(&registers[c])?;
                    let result = match op {
                        ADD_I => left + right,
                        SUB_I => left - right,
                        MUL_I => left * right,
                        FLOORDIV_I => {
                            if right.is_zero() {
                                return Err("division or modulo by zero".into());
                            }
                            left.div_floor(right)
                        }
                        _ => {
                            if right.is_zero() {
                                return Err("division or modulo by zero".into());
                            }
                            left.mod_floor(right)
                        }
                    };
                    registers[a] = TypedValue::Int(result);
                }
                ADD_F | SUB_F | MUL_F | DIV_F | FLOORDIV_F | MOD_F => {
                    let left = as_float(&registers[b])?;
                    let right = as_float(&registers[c])?;
                    if matches!(op, DIV_F | FLOORDIV_F | MOD_F) && right == 0.0 {
                        return Err("division or modulo by zero".into());
                    }
                    let result = match op {
                        ADD_F => left + right,
                        SUB_F => left - right,
                        MUL_F => left * right,
                        DIV_F => left / right,
                        FLOORDIV_F => float_divmod(left, right).0,
                        _ => float_divmod(left, right).1,
                    };
                    registers[a] = TypedValue::Float(result);
                }
                EQ_I | NE_I | LT_I | LE_I | GT_I | GE_I => {
                    let left = as_int(&registers[b])?;
                    let right = as_int(&registers[c])?;
                    let result = match op {
                        EQ_I => left == right,
                        NE_I => left != right,
                        LT_I => left < right,
                        LE_I => left <= right,
                        GT_I => left > right,
                        _ => left >= right,
                    };
                    registers[a] = TypedValue::Bool(result);
                }
                EQ_F | NE_F | LT_F | LE_F | GT_F | GE_F => {
                    let left = as_float(&registers[b])?;
                    let right = as_float(&registers[c])?;
                    let result = match op {
                        EQ_F => left == right,
                        NE_F => left != right,
                        LT_F => left < right,
                        LE_F => left <= right,
                        GT_F => left > right,
                        _ => left >= right,
                    };
                    registers[a] = TypedValue::Bool(result);
                }
                EQ_B | NE_B => {
                    let left = as_bool(&registers[b])?;
                    let right = as_bool(&registers[c])?;
                    let result = if op == EQ_B {
                        left == right
                    } else {
                        left != right
                    };
                    registers[a] = TypedValue::Bool(result);
                }
                EQ_MIXED | NE_MIXED | LT_MIXED | LE_MIXED | GT_MIXED | GE_MIXED => {
                    let ordering = mixed_cmp(&registers[b], &registers[c])?;
                    let result = match op {
                        EQ_MIXED => ordering == Some(Ordering::Equal),
                        NE_MIXED => ordering != Some(Ordering::Equal),
                        LT_MIXED => ordering == Some(Ordering::Less),
                        LE_MIXED => matches!(ordering, Some(Ordering::Less | Ordering::Equal)),
                        GT_MIXED => ordering == Some(Ordering::Greater),
                        _ => matches!(ordering, Some(Ordering::Greater | Ordering::Equal)),
                    };
                    registers[a] = TypedValue::Bool(result);
                }
                POS_I | NEG_I => {
                    let value = as_int(&registers[b])?;
                    registers[a] = TypedValue::Int(if op == NEG_I {
                        -value.clone()
                    } else {
                        value.clone()
                    });
                }
                POS_F | NEG_F => {
                    let value = as_float(&registers[b])?;
                    registers[a] = TypedValue::Float(if op == NEG_F { -value } else { value });
                }
                NOT_B => {
                    let value = as_bool(&registers[b])?;
                    registers[a] = TypedValue::Bool(!value);
                }
                TO_FLOAT => {
                    let value = match &registers[b] {
                        TypedValue::Float(f) => *f,
                        TypedValue::Int(i) => i.to_f64().ok_or("integer is too large for Float")?,
                        _ => return Err("TO_FLOAT expects a number".into()),
                    };
                    registers[a] = TypedValue::Float(value);
                }
                ADD_S => {
                    let left = as_str(&registers[b])?;
                    let right = as_str(&registers[c])?;
                    registers[a] = TypedValue::Str(Rc::from(format!("{left}{right}").as_str()));
                }
                NEW_LIST => {
                    run.meter.record(|s| s.allocations.lists += 1);
                    registers[c] = run.pool.list(&registers[a..a + b])?;
                }
                NEW_TUPLE => {
                    let items = registers[a..a + b].to_vec();
                    run.meter.record(|s| s.allocations.tuples += 1);
                    registers[c] = guest_alloc!("typed.tuple", TypedValue::Tuple(Rc::from(items)));
                }
                NEW_ADT => {
                    let (decl, tag, ctor) = adt_constructor(adt_decls, b as u16)?;
                    let type_id = proto
                        .register_types
                        .get(c)
                        .copied()
                        .flatten()
                        .ok_or_else(|| "typed ADT target has no static type".to_string())?;
                    let type_ = proto
                        .types
                        .get(type_id as usize)
                        .cloned()
                        .ok_or_else(|| "typed ADT target type id out of range".to_string())?;
                    let TypedType::Adt(id, _) = &type_ else {
                        return Err("typed ADT target is not an ADT type".into());
                    };
                    if *id != decl {
                        return Err(
                            "typed ADT constructor and destination declaration disagree".into()
                        );
                    }
                    let payload = if ctor.1 == 0 {
                        &[][..]
                    } else {
                        registers
                            .get(a..a + ctor.1 as usize)
                            .ok_or("invalid typed ADT payload window")?
                    };
                    run.meter.record(|s| s.allocations.adts += 1);
                    registers[c] = run.pool.new_adt(type_, tag, &ctor.0, payload)?;
                }
                ADT_TAG => {
                    registers[a] = TypedValue::Int(BigInt::from(run.pool.adt_tag(&registers[b])?));
                }
                ADT_FIELD => {
                    registers[a] = run.pool.adt_field(&registers[b], c)?;
                }
                TUPLE_ITEM => {
                    let TypedValue::Tuple(items) = &registers[b] else {
                        return Err("typed TUPLE_ITEM expects a Tuple".into());
                    };
                    let item = items
                        .get(c)
                        .ok_or_else(|| "typed tuple index out of range".to_string())?;
                    registers[a] = item.clone();
                }
                NEW_SET => {
                    let mut items = Vec::with_capacity(b);
                    for value in &registers[a..a + b] {
                        set_insert(&mut items, value.clone())?;
                    }
                    run.meter.record(|s| s.allocations.sets += 1);
                    registers[c] =
                        guest_alloc!("typed.set", TypedValue::Set(Rc::new(RefCell::new(items))));
                }
                NEW_DICT => {
                    let mut entries = Vec::with_capacity(b);
                    for index in 0..b {
                        let key = registers[a + 2 * index].clone();
                        let value = registers[a + 2 * index + 1].clone();
                        dict_set(&mut entries, key, value)?;
                    }
                    run.meter.record(|s| s.allocations.dicts += 1);
                    registers[c] = guest_alloc!(
                        "typed.dict",
                        TypedValue::Dict(Rc::new(RefCell::new(entries)))
                    );
                }
                GET_ITEM => {
                    let value = run.pool.item(&registers[b], &registers[c])?;
                    run.meter
                        .observe(|log| log.item("read", &registers[b], &registers[c], &value));
                    registers[a] = value;
                }
                OPEN_ITER => {
                    registers[a] = run.pool.open_iterator(&registers[b])?;
                    run.meter.record(|s| s.allocations.iterators += 1);
                }
                ITER_NEXT => {
                    let (value, valid) = run.pool.iterator_next(&registers[b])?;
                    registers[a] = value;
                    registers[c] = TypedValue::Bool(valid);
                }
                SET_ITEM => {
                    run.pool
                        .set_item(&registers[a], &registers[b], &registers[c])?;
                    run.meter.observe(|log| {
                        log.item("write", &registers[a], &registers[b], &registers[c])
                    });
                }
                CONTAINS => {
                    registers[a] = TypedValue::Bool(typed_contains(&registers[b], &registers[c])?);
                }
                SLICE => {
                    let last = usize::BITS as usize - b.leading_zeros() as usize;
                    if b > 15 || a + last >= registers.len() || c >= registers.len() {
                        return Err("invalid typed SLICE window".into());
                    }
                    let start = if b & 1 != 0 {
                        Some(&registers[a + 1])
                    } else {
                        None
                    };
                    let stop = if b & 2 != 0 {
                        Some(&registers[a + 2])
                    } else {
                        None
                    };
                    let step = (b & 4 != 0).then(|| &registers[a + 3]);
                    let replacement = (b & 8 != 0).then(|| &registers[a + 4]);
                    let result = run
                        .pool
                        .slice(&registers[a], start, stop, step, replacement)?;
                    run.meter.observe(|log| {
                        if matches!(result, TypedValue::List(_) | TypedValue::Tuple(_)) {
                            log.alloc(&result, Some(c));
                        }
                        log.slice(&registers[a], [start, stop, step], replacement, &result);
                    });
                    registers[c] = result;
                    run.meter.record(|s| match &registers[c] {
                        #[cfg(any(test, feature = "typed-gc"))]
                        TypedValue::GcList(_) => s.allocations.lists += 1,
                        TypedValue::List(_) => s.allocations.lists += 1,
                        TypedValue::Tuple(_) => s.allocations.tuples += 1,
                        _ => {}
                    });
                }
                SET_UNION | SET_INTERSECT | SET_DIFFERENCE | SET_SYMMETRIC => {
                    registers[a] = typed_set_op(op, &registers[b], &registers[c])?;
                    run.meter.record(|s| s.allocations.sets += 1);
                }
                SET_SUBSET | SET_PROPER_SUBSET | SET_SUPERSET | SET_PROPER_SUPERSET => {
                    registers[a] =
                        TypedValue::Bool(typed_set_relation(op, &registers[b], &registers[c])?);
                }
                CMP_LIST => {
                    registers[a] = TypedValue::Int(BigInt::from(typed_list_cmp(
                        &registers[b],
                        &registers[c],
                    )?));
                }
                LIST_CONCAT => {
                    registers[a] = typed_list_concat(&registers[b], &registers[c])?;
                    run.meter.record(|s| s.allocations.lists += 1);
                }
                EQ_LIST | NE_LIST | EQ_TUPLE | NE_TUPLE | EQ_SET | NE_SET | EQ_DICT | NE_DICT
                | EQ_ADT | NE_ADT => {
                    let mut equal = run.pool.equal(&registers[b], &registers[c])?;
                    if matches!(op, NE_LIST | NE_TUPLE | NE_SET | NE_DICT | NE_ADT) {
                        equal = !equal;
                    }
                    registers[a] = TypedValue::Bool(equal);
                }
                EQ_S | NE_S | LT_S | LE_S | GT_S | GE_S => {
                    let left = as_str(&registers[b])?;
                    let right = as_str(&registers[c])?;
                    let result = match op {
                        EQ_S => left == right,
                        NE_S => left != right,
                        LT_S => left < right,
                        LE_S => left <= right,
                        GT_S => left > right,
                        _ => left >= right,
                    };
                    registers[a] = TypedValue::Bool(result);
                }
                JMP => {
                    return Ok(Flow::Jump(bx));
                }
                JMP_FALSE => {
                    if !as_bool(&registers[a])? {
                        return Ok(Flow::Jump(bx));
                    }
                }
                JMP_TRUE => {
                    if as_bool(&registers[a])? {
                        return Ok(Flow::Jump(bx));
                    }
                }
                CALL => {
                    let callee = registers[a].clone();
                    let result = call::<TRACE>(
                        functions,
                        globals,
                        adt_decls,
                        run,
                        callee,
                        &registers[a + 1..a + 1 + b],
                    );
                    #[cfg(test)]
                    root_audit::typed_poll("call exit", result.as_ref().ok());
                    registers[c] = result?;
                }
                RET => {
                    return Ok(Flow::Return(registers[a].clone()));
                }
                _ => return Err(format!("unknown typed opcode {op}")),
            }
            Ok(Flow::Next)
        })();
        match step {
            Ok(Flow::Next) => {
                run.meter.observe(|log| match op {
                    MK_CLOSURE | FRESH_CELL | OPEN_ITER | LIST_CONCAT | SET_UNION
                    | SET_INTERSECT | SET_DIFFERENCE | SET_SYMMETRIC => {
                        log.alloc(&registers[a], Some(a))
                    }
                    NEW_LIST | NEW_TUPLE | NEW_SET | NEW_DICT | NEW_ADT => {
                        log.alloc(&registers[c], Some(c))
                    }
                    _ => {}
                });
                if TRACE {
                    let mut text = trace_text(proto, pc, op, a, b, c, bx);
                    if let Some(dest) = trace_dest(op, a, c) {
                        if let Some(value) = registers.get(dest) {
                            text.push_str(&format!(
                                " -> R{dest}={}",
                                run.pool.trace_value(value, adt_decls)
                            ));
                        }
                    }
                    eprintln!("{text}");
                }
                pc += 1;
            }
            Ok(Flow::Jump(target)) => {
                if TRACE {
                    eprintln!("{} -> pc={target}", trace_text(proto, pc, op, a, b, c, bx));
                }
                pc = target;
            }
            Ok(Flow::Return(value)) => {
                run.meter.observe(|log| log.returned(&value));
                if TRACE {
                    eprintln!(
                        "{} -> ret {}",
                        trace_text(proto, pc, op, a, b, c, bx),
                        run.pool.trace_value(&value, adt_decls)
                    );
                }
                return Ok(value);
            }
            Err(error) => {
                run.meter.observe(|log| log.failed(&error));
                let pos = proto.positions.get(pc).copied();
                return Err(annotate_error(&proto.name, &proto.filename, pos, error));
            }
        }
    }
    let error = format!("typed function '{}' fell off the end", proto.name);
    run.meter.observe(|log| log.failed(&error));
    Err(annotate_error(&proto.name, &proto.filename, None, error))
}

/// One trace line: decoded operands plus the instruction's source line.
fn trace_text(
    proto: &TypedProto,
    pc: usize,
    op: u32,
    a: usize,
    b: usize,
    c: usize,
    bx: usize,
) -> String {
    let name = match super::opcodes::name(op) {
        Some(name) => name.to_string(),
        None => format!("OP{op}"),
    };
    let line = proto.positions.get(pc).map_or(0, |pos| pos.line);
    format!(
        "[{}] {pc:04}  {name} a={a} b={b} c={c} bx={bx}  ; line {line}",
        proto.name
    )
}

/// Register that receives an instruction's result, when it has one. Operand
/// layouts differ per opcode: calls and container builders write `C`, most
/// others write `A`, and control flow writes no register.
fn trace_dest(op: u32, a: usize, c: usize) -> Option<usize> {
    match op {
        JMP | JMP_FALSE | JMP_TRUE | RET | STORE_G | STORE_OUTER => None,
        CALL | NEW_LIST | NEW_TUPLE | NEW_SET | NEW_DICT | NEW_ADT | SLICE => Some(c),
        _ => Some(a),
    }
}

// Both storage paths use the same callback order, stable sort and error handling.
// Keep all fallible work inside this function so the native scope has one exit.
fn sort_snapshot<const TRACE: bool>(
    functions: &[ResolvedProto],
    globals: &GlobalTable,
    adt_decls: &[TypedAdtDecl],
    run: &mut Run<'_, impl Meter>,
    mut values: Vec<TypedValue>,
    options: &[TypedValue],
) -> TResult<TypedValue> {
    #[cfg(test)]
    let _snapshot = root_audit::register("native.sorted", |out| out.typed_slots(&values));
    #[cfg(test)]
    root_audit::typed_poll("sorted", None);
    if options.is_empty() {
        sort_typed_values(&mut values)?;
    } else {
        let reverse = matches!(options.get(1), Some(TypedValue::Bool(true)));
        let mut keyed = Vec::with_capacity(values.len());
        for value in values {
            let key = match &options[0] {
                TypedValue::Unit => value.clone(),
                f => {
                    let result = call::<TRACE>(
                        functions,
                        globals,
                        adt_decls,
                        run,
                        f.clone(),
                        std::slice::from_ref(&value),
                    );
                    #[cfg(test)]
                    root_audit::typed_poll("key exit", result.as_ref().ok());
                    result?
                }
            };
            if !matches!(
                key,
                TypedValue::Int(_) | TypedValue::Float(_) | TypedValue::Str(_)
            ) {
                return Err("sorted key must be Int, Float or String".into());
            }
            keyed.push((key, value));
        }
        keyed.sort_by(|a, b| {
            let order = sort_order(&a.0, &b.0);
            if reverse {
                order.reverse()
            } else {
                order
            }
        });
        values = keyed.into_iter().map(|(_, v)| v).collect();
    }
    run.meter.record(|s| s.allocations.lists += 1);
    #[cfg(any(test, feature = "typed-gc"))]
    if let Some(gc) = &mut run.pool.gc {
        return gc.list(&values);
    }
    let list = guest_alloc!(
        "typed.sorted",
        TypedValue::List(Rc::new(RefCell::new(values)))
    );
    run.meter.observe(|log| log.alloc(&list, None));
    Ok(list)
}

fn call<const TRACE: bool>(
    functions: &[ResolvedProto],
    globals: &GlobalTable,
    adt_decls: &[TypedAdtDecl],
    run: &mut Run<'_, impl Meter>,
    callee: TypedValue,
    arguments: &[TypedValue],
) -> TResult<TypedValue> {
    run.meter
        .record(|s| s.native_calls += u64::from(matches!(callee, TypedValue::Native(_))));
    run.meter.observe(|log| {
        if let TypedValue::Native(native) = &callee {
            log.native(*native, arguments);
        }
    });
    let mut call_bound = |receiver, index| {
        let mut args = Vec::with_capacity(arguments.len() + 1);
        args.push(receiver);
        args.extend_from_slice(arguments);
        call::<TRACE>(
            functions,
            globals,
            adt_decls,
            run,
            TypedValue::Function(index),
            &args,
        )
    };
    match callee {
        TypedValue::Bound(obj, index) => call_bound(TypedValue::Object(obj), index),
        #[cfg(any(test, feature = "typed-gc"))]
        TypedValue::GcBound(index, id) => call_bound(TypedValue::GcObject(id), index as usize),
        TypedValue::Native(TypedNative::New) => {
            let [TypedValue::Str(name), pairs @ ..] = arguments else {
                return Err("invalid typed object constructor".into());
            };
            let mut methods = HashMap::new();
            for pair in pairs.chunks(2) {
                let [TypedValue::Str(key), TypedValue::Function(index)] = pair else {
                    return Err("invalid typed method table".into());
                };
                methods.insert(key.clone(), *index);
            }
            run.meter.record(|s| s.allocations.objects += 1);
            #[cfg(any(test, feature = "typed-gc"))]
            if let Some(gc) = &mut run.pool.gc {
                return gc.new_object(name.clone(), methods);
            }
            let object = guest_alloc!(
                "typed.object",
                TypedValue::Object(Rc::new(TypedObject {
                    name: name.clone(),
                    methods,
                    slots: RefCell::default(),
                }))
            );
            run.meter.observe(|log| log.alloc(&object, None));
            Ok(object)
        }
        TypedValue::Native(TypedNative::Bind) => {
            #[cfg(any(test, feature = "typed-gc"))]
            if let [TypedValue::GcObject(id), TypedValue::Function(index)] = arguments {
                return run.pool.managed().bind(*id, *index);
            }
            let [TypedValue::Object(obj), TypedValue::Function(index)] = arguments else {
                return Err("invalid typed method binding".into());
            };
            Ok(TypedValue::Bound(obj.clone(), *index))
        }
        TypedValue::Native(TypedNative::Get) => {
            #[cfg(any(test, feature = "typed-gc"))]
            if let [TypedValue::GcObject(id), TypedValue::Str(name)] = arguments {
                return run.pool.managed().get_field(*id, name);
            }
            let [TypedValue::Object(obj), TypedValue::Str(name)] = arguments else {
                return Err("invalid typed member access".into());
            };
            if let Some(value) = obj.slots.borrow().get(name) {
                run.meter
                    .observe(|log| log.item("read", &arguments[0], &arguments[1], value));
                return Ok(value.clone());
            }
            let index = obj
                .methods
                .get(name)
                .ok_or_else(|| format!("uninitialized slot '{name}'"))?;
            Ok(TypedValue::Bound(obj.clone(), *index))
        }
        TypedValue::Native(TypedNative::Set) => {
            #[cfg(any(test, feature = "typed-gc"))]
            if let [TypedValue::GcObject(id), TypedValue::Str(name), value] = arguments {
                run.pool
                    .gc
                    .as_mut()
                    .expect("managed object")
                    .set_field(*id, name, value)?;
                return Ok(TypedValue::Unit);
            }
            let [TypedValue::Object(obj), TypedValue::Str(name), value] = arguments else {
                return Err("invalid typed slot assignment".into());
            };
            obj.slots.borrow_mut().insert(name.clone(), value.clone());
            run.meter
                .observe(|log| log.item("write", &arguments[0], &arguments[1], value));
            Ok(TypedValue::Unit)
        }
        TypedValue::Native(TypedNative::Print) => {
            #[cfg(all(feature = "typed-gc", feature = "python"))]
            if run.pool.gc.as_ref().is_some_and(|gc| gc.python_print)
                && !arguments.iter().all(|v| matches!(v, TypedValue::Int(_)))
            {
                return Err("managed Python print supports only Int".into());
            }
            let parts = arguments
                .iter()
                .map(|value| run.pool.display(value, adt_decls))
                .collect::<TResult<Vec<_>>>()?;
            let printed = (globals.print)(&parts.join(" "));
            #[cfg(all(feature = "typed-gc", feature = "python"))]
            if let Some(gc) = run.pool.gc.as_mut().filter(|gc| gc.python_print) {
                // The caller's published registers still protect the operands,
                // including when the Python callback raised an exception.
                gc.host_poll()?;
            }
            printed?;
            Ok(TypedValue::Unit)
        }
        TypedValue::Native(TypedNative::Len) => {
            if arguments.len() != 1 {
                return Err("len expects exactly one argument".into());
            }
            match &arguments[0] {
                TypedValue::Str(s) => Ok(TypedValue::Int(BigInt::from(s.chars().count()))),
                TypedValue::List(items) => Ok(TypedValue::Int(BigInt::from(items.borrow().len()))),
                TypedValue::Tuple(items) => Ok(TypedValue::Int(BigInt::from(items.len()))),
                TypedValue::Set(items) => Ok(TypedValue::Int(BigInt::from(items.borrow().len()))),
                TypedValue::Dict(entries) => {
                    Ok(TypedValue::Int(BigInt::from(entries.borrow().len())))
                }
                _ => Err("len expects a String, List or Tuple in the typed subset".into()),
            }
        }
        TypedValue::Native(TypedNative::Sorted) => {
            let [source, options @ ..] = arguments else {
                return Err("sorted expects a List".into());
            };
            let values = match source {
                TypedValue::List(items) => items.borrow().clone(),
                #[cfg(any(test, feature = "typed-gc"))]
                TypedValue::GcList(id) => run
                    .pool
                    .gc
                    .as_mut()
                    .expect("managed list")
                    .enter_sort(*id, options)?,
                _ => return Err("sorted expects a List".into()),
            };
            let result =
                sort_snapshot::<TRACE>(functions, globals, adt_decls, run, values, options);
            #[cfg(any(test, feature = "typed-gc"))]
            if let TypedValue::GcList(_) = source {
                run.pool
                    .gc
                    .as_mut()
                    .expect("managed list")
                    .leave(result.as_ref().ok())?;
            }
            result
        }
        _ => {
            let (index, active) = match &callee {
                TypedValue::Function(index) => (*index, None),
                TypedValue::Closure(f) => (f.index, Some(&callee)),
                #[cfg(any(test, feature = "typed-gc"))]
                TypedValue::GcClosure(id) => (run.pool.managed().index(*id)?, Some(&callee)),
                _ => return Err("typed bytecode call target is not callable".into()),
            };
            let resolved = functions.get(index).ok_or("invalid typed function index")?;
            let proto = &resolved.proto;
            if arguments.len() != proto.param_types.len() {
                return Err(format!(
                    "typed function '{}' expects {} arguments, got {}",
                    proto.name,
                    proto.param_types.len(),
                    arguments.len()
                ));
            }
            for (index, (expected, value)) in proto.param_types.iter().zip(arguments).enumerate() {
                run.pool
                    .guard_argument(expected, value)
                    .map_err(|e| format!("argument {index} of '{}': {e}", proto.name))?;
            }
            let mut frame = run.acquire(proto.register_count as usize);
            for (slot, value) in frame.iter_mut().zip(arguments) {
                *slot = value.clone();
            }
            let result = execute::<TRACE>(
                resolved, functions, globals, adt_decls, run, &mut frame, active,
            );
            run.release(frame);
            result
        }
    }
}
#[cfg(test)]
mod tests {
    use super::*;

    use crate::typed::TypedType;

    fn int(value: i64) -> TypedValue {
        TypedValue::Int(BigInt::from(value))
    }

    #[test]
    fn global_caches_release_overwritten_lists_before_the_next_load() {
        let list = TypedType::List(Box::new(TypedType::Int));
        let read = TypedProto {
            name: "read".into(),
            is_main: false,
            register_count: 1,
            types: vec![list.clone()],
            register_types: vec![Some(0)],
            param_types: vec![],
            ret_type: list.clone(),
            cells: vec![],
            code: vec![LOAD_G << 24, RET << 24],
            constants: vec![Constant::Str(Rc::from("xs"))],
            positions: vec![],
            filename: String::new(),
        };
        let write = TypedProto {
            name: "write".into(),
            param_types: vec![list],
            code: vec![STORE_G << 24, RET << 24],
            ..read.clone()
        };
        let mut vm = TypedVm::new(TypedModule {
            main: Rc::new(TypedProto {
                name: "<main>".into(),
                is_main: true,
                ..read.clone()
            }),
            functions: vec![Rc::new(read), Rc::new(write)],
            adt_decls: vec![],
        });
        let old = Rc::new(RefCell::new(vec![int(1)]));
        let weak = Rc::downgrade(&old);
        vm.invoke(1, &[TypedValue::List(old)], &mut ()).unwrap();
        // Both readers cache xs. Keep a real alias across the overwrite.
        let alias = vm.execute_main(&mut ()).unwrap();
        vm.invoke(0, &[], &mut ()).unwrap();
        let new = Rc::new(RefCell::new(vec![int(2)]));
        vm.invoke(1, &[TypedValue::List(new.clone())], &mut ())
            .unwrap();
        assert_eq!(
            weak.strong_count(),
            1,
            "only the caller should still own xs"
        );
        drop(alias);
        assert_eq!(weak.strong_count(), 0, "stale LOAD_G entries retained xs");
        for value in [
            vm.execute_main(&mut ()).unwrap(),
            vm.invoke(0, &[], &mut ()).unwrap(),
        ] {
            assert!(matches!(value, TypedValue::List(xs) if Rc::ptr_eq(&xs, &new)));
        }
        assert_eq!(
            Rc::strong_count(&new),
            2,
            "only the slot and the test own xs"
        );
    }

    #[test]
    fn resolves_globals_once_per_proto() {
        let proto = TypedProto {
            cells: vec![],
            name: "test".into(),
            is_main: false,
            register_count: 0,
            types: vec![],
            register_types: vec![],
            param_types: vec![],
            ret_type: TypedType::Unit,
            code: vec![],
            positions: vec![],
            filename: String::new(),
            constants: vec![
                Constant::Str(Rc::from("f")),
                Constant::Str(Rc::from("print")),
                Constant::Str(Rc::from("missing")),
            ],
        };
        let globals = GlobalTable {
            print: |_| Ok(()),
            version: Cell::new(0),
            values: RefCell::new(Vec::new()),
            bindings: RefCell::new(HashMap::from([
                ("f".to_string(), GlobalSlot::Function(0)),
                ("print".to_string(), GlobalSlot::Native(TypedNative::Print)),
            ])),
        };

        let cells = resolve_globals(&proto, &globals);
        assert!(matches!(
            cells[0].get().unwrap().target,
            GlobalSlot::Function(0)
        ));
        assert!(matches!(
            cells[1].get().unwrap().target,
            GlobalSlot::Native(TypedNative::Print)
        ));
        assert!(cells[2].get().is_none());
    }

    #[test]
    fn cached_globals_refresh_after_version_bump() {
        let proto = TypedProto {
            cells: vec![],
            name: "g".into(),
            is_main: false,
            register_count: 0,
            types: vec![],
            register_types: vec![],
            param_types: vec![],
            ret_type: TypedType::Unit,
            code: vec![],
            positions: vec![],
            filename: String::new(),
            constants: vec![Constant::Str(Rc::from("f"))],
        };
        let resolved = ResolvedProto {
            proto: Rc::new(proto),
            globals: vec![Cell::new(None)],
        };
        let globals = GlobalTable {
            print: |_| Ok(()),
            version: Cell::new(0),
            values: RefCell::new(Vec::new()),
            bindings: RefCell::new(HashMap::from([("f".to_string(), GlobalSlot::Function(0))])),
        };

        assert!(matches!(
            resolve_global(&resolved, &globals, 0).unwrap(),
            GlobalSlot::Function(0)
        ));

        globals.store("f", TypedValue::Int(BigInt::from(7)));
        assert!(matches!(
            resolve_global(&resolved, &globals, 0).unwrap(),
            GlobalSlot::Value(_)
        ));
        assert_eq!(globals.version(), 1);
    }

    #[test]
    fn repeated_stores_reuse_the_slot_across_table_growth() {
        let globals = GlobalTable::from_module(&TypedModule {
            functions: vec![],
            main: Rc::new(TypedProto {
                cells: vec![],
                name: "<main>".into(),
                is_main: true,
                register_count: 0,
                types: vec![],
                register_types: vec![],
                param_types: vec![],
                ret_type: TypedType::Unit,
                code: vec![],
                positions: vec![],
                filename: String::new(),
                constants: vec![],
            }),
            adt_decls: vec![],
        });
        assert!(globals.lookup("answer").is_none());
        globals.store("answer", int(0));
        let Some(GlobalSlot::Value(index)) = globals.lookup("answer") else {
            panic!("expected a value slot");
        };
        for i in 1..=42 {
            globals.store(&format!("other{i}"), int(-i));
            globals.store("answer", int(i));
        }
        assert_eq!(globals.values.borrow().len(), 43);
        assert!(matches!(globals.lookup("answer"), Some(GlobalSlot::Value(i)) if i == index));
        assert!(
            matches!(&globals.values.borrow()[index], TypedValue::Int(i) if i == &BigInt::from(42))
        );
    }

    #[test]
    fn runtime_errors_carry_source_position() {
        // ADD_I over two untouched registers (Unit) fails in `as_int`; the
        // dispatch loop must attach the word's source position to the error.
        let proto = TypedProto {
            name: "f".into(),
            is_main: false,
            register_count: 3,
            types: vec![],
            register_types: vec![],
            param_types: vec![],
            ret_type: TypedType::Unit,
            cells: vec![],
            code: vec![(ADD_I << 24) | (1 << 8) | 2],
            constants: vec![],
            positions: vec![crate::obc::SourcePos { line: 7, column: 4 }],
            filename: "main.ort".into(),
        };
        let resolved = ResolvedProto {
            proto: Rc::new(proto),
            globals: vec![],
        };
        let globals = GlobalTable {
            print: |_| Ok(()),
            version: Cell::new(0),
            values: RefCell::new(Vec::new()),
            bindings: RefCell::new(HashMap::new()),
        };
        let mut pool = FramePool::new();
        let mut frame = vec![TypedValue::Unit; 3];
        let error = match execute::<false>(
            &resolved,
            &[],
            &globals,
            &[],
            &mut Run::new(&mut pool, &mut ()),
            &mut frame,
            None,
        ) {
            Err(error) => error,
            Ok(_) => panic!("expected a runtime error"),
        };
        assert!(error.starts_with("main.ort:7:5: error: "), "{error}");
    }

    #[test]
    fn frame_pool_reuses_and_resets_frames() {
        let mut pool = FramePool::new();
        let mut first = pool.acquire(4);
        first[0] = int(7);
        pool.release(first);

        let reused = pool.acquire(4);
        assert_eq!(reused.len(), 4);
        assert!(matches!(reused[0], TypedValue::Unit));

        let larger = pool.acquire(8);
        assert_eq!(larger.len(), 8);
    }
}
