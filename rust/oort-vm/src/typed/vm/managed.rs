//! Optional traced storage for the ordinary typed dispatch loop. Registers carry
//! non-owning IDs. The Store owns all traced objects.
use super::*;
use crate::gc::{
    heap::{Fault, Id, Instance, Layout, Object},
    roots::{GlobalSlots, Kind, Scope, Value as V},
    store::{GcPolicy, Store},
};
use TypedValue as T;

mod equality;
#[cfg(feature = "typed-gc")]
mod host;
mod output;
#[cfg(test)]
mod tests;

// Indices here are local to this VM and never serialized. The
// same allowlist governs both global lookup and closure snapshots.
const NATIVES: &[TypedNative] = &[
    TypedNative::Sorted,
    TypedNative::New,
    TypedNative::Get,
    TypedNative::Set,
    TypedNative::Bind,
    #[cfg(feature = "typed-gc")]
    TypedNative::Print,
];

pub(in crate::typed) struct Gc {
    store: Store,
    #[cfg(all(feature = "typed-gc", feature = "python"))]
    pub(super) python_print: bool,
    #[cfg(test)]
    omit_return: bool,
    #[cfg(test)]
    omit_iterator: bool,
    #[cfg(test)]
    omit_sort_item: Option<usize>,
    #[cfg(test)]
    cycles_at_exit: usize,
}

fn fault(error: Fault) -> String {
    format!("typed GC: {error:?}")
}

impl FramePool {
    pub(super) fn managed(&self) -> &Gc {
        self.gc.as_deref().expect("managed handle outside its VM")
    }
}

impl GlobalSlots for GlobalTable {
    fn visit_slots(
        &self,
        emit: &mut dyn FnMut(usize, Id) -> Result<(), Fault>,
    ) -> Result<(), Fault> {
        // Each live binding owns one stable slot. Cached LOAD_G targets only
        // contain indices and must never keep the previous occupant alive.
        for (i, value) in self.values.borrow().iter().enumerate() {
            if let Some(id) = root(value).reference() {
                emit(i, id)?;
            }
        }
        Ok(())
    }
}

fn global_name(p: &TypedProto, bx: usize) -> TResult<&str> {
    match p.constants.get(bx) {
        Some(Constant::Str(name)) => Ok(name),
        _ => Err("invalid global name in typed GC program".into()),
    }
}

fn supported_type(ty: &TypedType) -> bool {
    match ty {
        TypedType::List(element) => supported_type(element),
        // The declaration index identifies a recursive type without expanding it.
        TypedType::Adt(_, args) => args.iter().all(supported_type),
        TypedType::Int
        | TypedType::Bool
        | TypedType::Unit
        | TypedType::Function
        | TypedType::Object
        | TypedType::Iterator => true,
        _ => false,
    }
}

impl TypedVm {
    #[cfg(test)]
    fn with_gc(module: &TypedModule) -> TResult<Self> {
        Self::prepare_gc(module, GcPolicy::Stress, None)
    }

    #[cfg(feature = "typed-gc")]
    pub(in crate::typed) fn embedded_gc(
        module: &TypedModule,
        policy: GcPolicy,
        print: Option<fn(&str) -> TResult<()>>,
    ) -> TResult<Self> {
        let mut vm = Self::prepare_gc(module, policy, print)?;
        vm.execute_main(&mut ())?;
        Ok(vm)
    }

    #[cfg(feature = "typed-gc")]
    pub(in crate::typed) fn uses_gc(&self) -> bool {
        self.pool.gc.is_some()
    }

    #[cfg(feature = "typed-gc")]
    pub(in crate::typed) fn gc_heap_stats(&self) -> Option<crate::GcHeapStats> {
        self.pool.gc.as_ref().map(|gc| gc.store.stats())
    }

    #[cfg(feature = "typed-gc")]
    pub(in crate::typed) fn collect_garbage(&mut self) -> TResult<Option<crate::GcStats>> {
        let Some(gc) = self.pool.gc.as_mut() else {
            return Ok(None);
        };
        let store = &mut gc.store;
        if !store.roots.stack.is_empty() {
            return Err("expected idle VM before manual collection".into());
        }
        let reclaimed = store.collect(V::Unit).map_err(fault)?;
        Ok(Some(crate::GcStats {
            reclaimed,
            live: store.heap.len(),
        }))
    }

    #[cfg(feature = "typed-gc")]
    pub(crate) fn program_gc(module: &TypedModule, policy: GcPolicy) -> TResult<Self> {
        Self::create(module, false).enable_gc(policy, None)
    }

    fn prepare_gc(
        module: &TypedModule,
        policy: GcPolicy,
        print: Option<fn(&str) -> TResult<()>>,
    ) -> TResult<Self> {
        Self::create(module, print.is_none()).enable_gc(policy, print)
    }

    // Validate all functions before main, including unused ones.
    fn enable_gc(
        mut self,
        policy: GcPolicy,
        python_print: Option<fn(&str) -> TResult<()>>,
    ) -> TResult<Self> {
        // The compiler emits the first STORE_G in main. Discover names
        // without installing values: an early LOAD_G must still fail.
        let mut declared = std::collections::HashSet::new();
        for &word in &self.main.proto.code {
            if word >> 24 == STORE_G {
                let name = global_name(&self.main.proto, (word & 0xffff) as usize)?;
                if self.globals.lookup(name).is_some() {
                    return Err(format!("unsupported typed GC global shadowing '{name}'"));
                }
                declared.insert(name);
            }
        }
        for resolved in self.functions.iter().chain([&self.main]) {
            let p = &resolved.proto;
            // Object lowering uses string constants for class and slot names.
            // Do not admit string parameters, results or nested string types.
            for ty in p
                .types
                .iter()
                .filter(|ty| **ty != TypedType::String)
                .chain(&p.param_types)
                .chain([&p.ret_type])
            {
                if !supported_type(ty) {
                    return Err(format!("unsupported typed GC type {ty:?} in {}", p.name));
                }
            }
            for &word in &p.code {
                let bx = (word & 0xffff) as usize;
                let ok = match word >> 24 {
                    LOAD_G | STORE_G => {
                        let name = global_name(p, bx)?;
                        declared.contains(name)
                            || (word >> 24 == LOAD_G
                                && match self.globals.lookup(name) {
                                    Some(GlobalSlot::Function(_)) => true,
                                    Some(GlobalSlot::Native(native)) => NATIVES.contains(&native),
                                    _ => false,
                                })
                    }
                    LOAD_K => matches!(
                        p.constants.get(bx),
                        Some(
                            Constant::Null
                                | Constant::Bool(_)
                                | Constant::Int(_)
                                | Constant::BigInt(_)
                                | Constant::Str(_)
                        )
                    ),
                    NEW_ADT | ADT_TAG | ADT_FIELD | EQ_ADT | NE_ADT | NEW_LIST | GET_ITEM
                    | SET_ITEM | SLICE | OPEN_ITER | ITER_NEXT | LOAD_L | STORE_L | DEF_FUN
                    | MK_FUN | MK_CLOSURE | FRESH_CELL | LOAD_OUTER | STORE_OUTER | MOVE | CALL
                    | RET | JMP | JMP_FALSE | JMP_TRUE | ADD_I | SUB_I | MUL_I | FLOORDIV_I
                    | MOD_I | NEG_I | POS_I | NOT_B | LT_I | LE_I | GT_I | GE_I | EQ_I | NE_I
                    | EQ_B | NE_B => true,
                    _ => false,
                };
                if !ok {
                    return Err(format!(
                        "unsupported typed GC instruction {} in {}",
                        word >> 24,
                        p.name
                    ));
                }
            }
        }
        let mut gc = Gc::new(Store::with_policy(policy, Layout::Shared));
        if let Some(print) = python_print {
            Rc::get_mut(&mut self.globals).unwrap().print = print;
            #[cfg(all(feature = "typed-gc", feature = "python"))]
            {
                gc.python_print = true;
            }
        }
        gc.store.roots.instance = Some(self.globals.clone());
        self.pool.gc = Some(Box::new(gc));
        Ok(self)
    }
}

// Only IDs are roots. Scalars in the interpreter already own their data.
fn root(v: &T) -> V {
    match v {
        T::GcClosure(id)
        | T::GcCell(id)
        | T::GcList(id)
        | T::GcIterator(id)
        | T::GcAdt(id)
        | T::GcObject(id) => V::Ref(*id),
        T::GcBound(index, id) => V::Bound(*index, *id),
        _ => V::Unit,
    }
}

impl Gc {
    fn new(store: Store) -> Self {
        Self {
            store,
            #[cfg(all(feature = "typed-gc", feature = "python"))]
            python_print: false,
            #[cfg(test)]
            omit_return: false,
            #[cfg(test)]
            omit_iterator: false,
            #[cfg(test)]
            omit_sort_item: None,
            #[cfg(test)]
            cycles_at_exit: 0,
        }
    }

    pub(super) fn enter(&mut self, slots: &[T], active: Option<&T>) -> TResult<()> {
        // A Function parameter can also accept an Rc closure or a native
        // function on the ordinary path. Neither can enter this heap.
        if slots.iter().any(|v| {
            !matches!(
                v,
                T::Unit
                    | T::Bool(_)
                    | T::Int(_)
                    | T::Function(_)
                    | T::GcClosure(_)
                    | T::GcList(_)
                    | T::GcAdt(_)
                    | T::GcObject(_)
                    | T::GcBound(..)
            )
        }) {
            return Err("unsupported argument in managed frame".into());
        }
        let closure = match active {
            Some(T::GcClosure(id)) => Some(*id),
            None => None,
            _ => return Err("Rc closure in a managed frame".into()),
        };
        let frame = Scope::new(
            Kind::Typed { closure },
            "typed",
            slots.iter().map(root).collect(),
        );
        self.store.push(frame).map_err(fault)
    }

    pub(super) fn publish(&mut self, slots: &[T]) {
        // The caller's registers cannot change while a callee is running.
        // Refresh the top frame only. Drop any temporary big integer roots.
        let current = self.store.slots();
        current.clear();
        current.extend(slots.iter().map(|v| {
            #[cfg(test)]
            if self.omit_iterator && matches!(v, T::GcIterator(_)) {
                return V::Unit;
            }
            root(v)
        }));
    }

    pub(super) fn leave(&mut self, result: Option<&T>) -> TResult<()> {
        // Count direct cell -> closure -> cell cycles independently of mark bits.
        // A test that accidentally stopped creating a cycle must not pass.
        #[cfg(test)]
        if self.store.roots.stack.len() == 1 {
            for (id, obj) in self.store.heap.objects() {
                if let Object::Cell(V::Ref(f)) = obj {
                    if let Ok(Object::Closure { snapshot, .. }) = self.store.heap.get(*f) {
                        self.cycles_at_exit += usize::from(snapshot.contains(&V::Ref(id)));
                    }
                }
            }
        }
        let handoff = result.map_or(V::Unit, root);
        #[cfg(not(test))]
        let visible = handoff;
        #[cfg(test)]
        let visible = if self.omit_return { V::Unit } else { handoff };
        self.store.leave(Ok(visible)).map_err(fault)?;
        // The caller has not written the result yet. Validate the actual ID
        // even in the negative test that withholds the return root.
        if let Some(id) = handoff.reference() {
            self.store.heap.get(id).map_err(fault)?;
        }
        Ok(())
    }

    fn active(&self) -> Option<Id> {
        match self.store.roots.stack.last()?.kind {
            Kind::Typed { closure } => closure,
            _ => None,
        }
    }

    // Translate only at heap boundaries. The typed ALU still uses BigInt.
    fn encode(&mut self, v: &T) -> TResult<V> {
        Ok(match v {
            T::Unit => V::Unit,
            T::Bool(b) => V::Bool(*b),
            T::Int(n) => match n.to_i64() {
                Some(i) => V::Int(i),
                None => {
                    let id = self.store.alloc(Object::Big(n.clone())).map_err(fault)?;
                    // A later list or snapshot element may allocate before publication.
                    self.store.slots().push(V::Big(id));
                    V::Big(id)
                }
            },
            T::Function(i) => V::Function(*i),
            // MK_CLOSURE copies the entire frame, including any temporary
            // member names and object helpers left by an earlier lookup.
            T::Native(native) => V::Native(
                NATIVES
                    .iter()
                    .position(|n| n == native)
                    .ok_or("unsupported native in typed GC snapshot")?,
            ),
            T::Str(name) => {
                let id = self
                    .store
                    .alloc(Object::Text(name.clone()))
                    .map_err(fault)?;
                self.store.slots().push(V::Ref(id));
                V::Ref(id)
            }
            // Preserve both parts of a bound method when storing it.
            _ => match root(v) {
                V::Unit => return Err("unsupported value in typed GC snapshot".into()),
                handle => handle,
            },
        })
    }

    pub(super) fn decode(&self, v: V) -> TResult<T> {
        Ok(match v {
            V::Unit => T::Unit,
            V::Bool(b) => T::Bool(b),
            V::Int(i) => T::Int(i.into()),
            V::Function(i) => T::Function(i),
            V::Native(index) => T::Native(*NATIVES.get(index).ok_or("invalid typed GC native")?),
            V::Bound(index, receiver) => {
                self.instance(receiver)?;
                T::GcBound(index, receiver)
            }
            V::Big(id) | V::Ref(id) => match self.store.heap.get(id).map_err(fault)? {
                Object::Big(n) => T::Int(n.clone()),
                Object::Text(s) => T::Str(s.clone()),
                Object::Closure { .. } => T::GcClosure(id),
                Object::Cell(_) => T::GcCell(id),
                Object::List(_) => T::GcList(id),
                Object::Adt { .. } => T::GcAdt(id),
                Object::Instance(_) => T::GcObject(id),
                Object::Iterator { .. } => T::GcIterator(id),
                _ => return Err("unsupported typed GC object".into()),
            },
            _ => return Err("unsupported typed GC value".into()),
        })
    }

    // Source registers and any newly encoded big integers stay published
    // through the final allocation, including when fields share a handle.
    fn encode_fields(&mut self, items: &[T]) -> TResult<Vec<V>> {
        items.iter().map(|v| self.encode(v)).collect()
    }

    pub(super) fn new_object(
        &mut self,
        name: Rc<str>,
        methods: HashMap<Rc<str>, usize>,
    ) -> TResult<T> {
        let obj = Instance::new(name, methods);
        self.store
            .alloc(Object::Instance(Box::new(obj)))
            .map(T::GcObject)
            .map_err(fault)
    }

    pub(super) fn instance(&self, id: Id) -> TResult<&Instance> {
        match self.store.heap.get(id).map_err(fault)? {
            Object::Instance(object) => Ok(object),
            _ => Err("expected managed instance".into()),
        }
    }

    pub(super) fn bind(&self, id: Id, index: usize) -> TResult<T> {
        self.instance(id)?;
        let index = u32::try_from(index).map_err(|_| "method index out of range")?;
        Ok(T::GcBound(index, id))
    }

    pub(super) fn get_field(&self, id: Id, name: &str) -> TResult<T> {
        let object = self.instance(id)?;
        if let Some(value) = object.field(name) {
            return self.decode(value);
        }
        let index = object
            .methods
            .get(name)
            .ok_or_else(|| format!("uninitialized slot '{name}'"))?;
        self.bind(id, *index)
    }

    pub(super) fn set_field(&mut self, id: Id, name: &Rc<str>, value: &T) -> TResult<()> {
        // Encoding can collect. The caller's published registers protect
        // both operands. Recheck the handles before changing the old field.
        let field = self.encode(value)?;
        self.store.heap.set_field(id, name, field).map_err(fault)
    }

    pub(super) fn new_adt(&mut self, ty: TypedType, tag: u16, fields: &[T]) -> TResult<T> {
        let payload = self.encode_fields(fields)?;
        self.store
            .alloc(Object::Adt {
                ty: Box::new(ty),
                tag,
                payload,
            })
            .map(T::GcAdt)
            .map_err(fault)
    }

    pub(super) fn adt(&self, id: Id) -> TResult<(&TypedType, u16, &[V])> {
        match self.store.heap.get(id).map_err(fault)? {
            Object::Adt { ty, tag, payload } => Ok((ty, *tag, payload)),
            _ => Err("expected managed ADT".into()),
        }
    }

    pub(super) fn list(&mut self, items: &[T]) -> TResult<T> {
        let values = self.encode_fields(items)?;
        self.store
            .alloc(Object::List(values))
            .map(T::GcList)
            .map_err(fault)
    }

    fn items(&self, id: Id) -> TResult<&[V]> {
        match self.store.heap.get(id).map_err(fault)? {
            Object::List(values) => Ok(values),
            _ => Err("expected managed list".into()),
        }
    }

    pub(super) fn slice(
        &mut self,
        id: Id,
        start: Option<&T>,
        stop: Option<&T>,
        step: Option<&T>,
        replacement: Option<&T>,
    ) -> TResult<T> {
        let items = self.items(id)?;
        let range = crate::typed::value::slice_range(items.len(), start, stop, step)?;
        if let Some(rhs) = replacement {
            let T::GcList(source) = rhs else {
                return Err("slice assignment requires two Lists".into());
            };
            // Both sides may name the same list. Commit to the original ID
            // only after checking the extended slice length and every edge.
            let mut updated = items.to_vec();
            range.assign(&mut updated, self.items(*source)?.to_vec())?;
            self.store
                .heap
                .replace(id, Object::List(updated))
                .map_err(fault)?;
            return Ok(T::Unit);
        }
        // Copy handles, including Big IDs. The published source protects
        // the elements while the allocation polls.
        let values = range.indices().map(|i| items[i]).collect();
        self.store
            .alloc(Object::List(values))
            .map(T::GcList)
            .map_err(fault)
    }

    pub(super) fn enter_sort(&mut self, id: Id, options: &[T]) -> TResult<Vec<T>> {
        // A callback can overwrite every row and recursively run another sort.
        // Register the entire snapshot before the first poll, independently
        // of the mutable source and of the Rust sort buffers.
        let mut slots = self.items(id)?.to_vec();
        let values = slots
            .iter()
            .map(|&v| self.decode(v))
            .collect::<TResult<_>>()?;
        #[cfg(test)]
        if let Some(slot) = self.omit_sort_item.take().and_then(|i| slots.get_mut(i)) {
            *slot = V::Unit;
        }
        slots.extend(options.iter().map(root));
        self.store
            .push(Scope::new(Kind::Native, "sorted", slots))
            .map_err(fault)?;
        Ok(values)
    }

    pub(super) fn open_iterator(&mut self, id: Id) -> TResult<T> {
        let items = self.items(id)?.to_vec();
        self.store
            .alloc(Object::Iterator {
                items,
                index: 0,
                element: None,
            })
            .map(T::GcIterator)
            .map_err(fault)
    }

    pub(super) fn iterator_next(&mut self, id: Id) -> TResult<(T, bool)> {
        let Object::Iterator { items, index, .. } = self.store.heap.get(id).map_err(fault)? else {
            return Err("typed ITER_NEXT expects an iterator".into());
        };
        let Some(&item) = items.get(*index) else {
            return Ok((T::Unit, false));
        };
        let value = self.decode(item)?;
        self.store.heap.advance_iterator(id).map_err(fault)?;
        Ok((value, true))
    }

    pub(super) fn get_item(&self, id: Id, index: &T) -> TResult<T> {
        let items = self.items(id)?;
        let i = normalize_index(as_index(index)?, items.len())?;
        self.decode(items[i])
    }

    pub(super) fn set_item(&mut self, id: Id, index: &T, value: &T) -> TResult<()> {
        // Validate before allocating a big integer. No heap borrow survives
        // encode(), which may collect. The write revalidates both handles.
        let i = normalize_index(as_index(index)?, self.items(id)?.len())?;
        let value = self.encode(value)?;
        self.store.heap.set_list_item(id, i, value).map_err(fault)
    }

    pub(super) fn cell(&mut self, value: &T) -> TResult<T> {
        let v = self.encode(value)?;
        self.store
            .alloc(Object::Cell(v))
            .map(T::GcCell)
            .map_err(fault)
    }

    pub(super) fn read(&self, id: Id) -> TResult<T> {
        let Object::Cell(v) = self.store.heap.get(id).map_err(fault)? else {
            return Err("expected managed cell".into());
        };
        self.decode(*v)
    }

    pub(super) fn write(&mut self, id: Id, value: &T) -> TResult<()> {
        let v = self.encode(value)?;
        self.store.heap.replace(id, Object::Cell(v)).map_err(fault)
    }

    pub(super) fn capture(&mut self, index: usize, slots: &[T]) -> TResult<T> {
        let snapshot = self.encode_fields(slots)?.into_boxed_slice();
        let obj = Object::Closure {
            proto: Some(index as u32),
            snapshot,
            parent: self.active(),
        };
        self.store.alloc(obj).map(T::GcClosure).map_err(fault)
    }

    pub(super) fn index(&self, id: Id) -> TResult<usize> {
        match self.store.heap.get(id).map_err(fault)? {
            Object::Closure { proto: Some(i), .. } => Ok(*i as usize),
            _ => Err("expected managed closure".into()),
        }
    }

    pub(super) fn outer(&self, depth: usize, index: usize) -> TResult<T> {
        let mut current = self.active();
        for level in 1..=depth {
            let id = current.ok_or("invalid closure depth in typed bytecode")?;
            let Object::Closure {
                snapshot, parent, ..
            } = self.store.heap.get(id).map_err(fault)?
            else {
                return Err("expected managed closure".into());
            };
            if level == depth {
                return self.decode(
                    *snapshot
                        .get(index)
                        .ok_or("invalid closure slot in typed bytecode")?,
                );
            }
            current = *parent;
        }
        Err("invalid closure depth in typed bytecode".into())
    }
}
