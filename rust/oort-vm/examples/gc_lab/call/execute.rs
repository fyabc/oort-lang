//! Two ways to suspend the same typed interpreter. Only Store scopes hold roots.
use super::*;
use bindings::Target;
use heap::Id;
use Value::{Bool, Function};

#[derive(Default, Clone, Copy, Debug)]
pub(super) enum Engine {
    Recursive,
    #[default]
    Explicit,
}

pub(super) fn supported(p: &TypedProto) -> bool {
    p.code.iter().all(|word| match word >> 24 {
        t::DEF_FUN => p.is_main,
        t::STORE_G => matches!(&p.constants[(word & 0xffff) as usize], Constant::Str(name)
            if name.as_ref() == "saved" || (p.is_main && name.as_ref() == "shared")),
        t::LOAD_K
        | t::LOAD_G
        | t::LOAD_L
        | t::STORE_L
        | t::MOVE
        | t::RET
        | t::NEW_ADT
        | t::ADT_TAG
        | t::ADT_FIELD
        | t::NEW_LIST
        | t::FRESH_CELL
        | t::SLICE
        | t::OPEN_ITER
        | t::ITER_NEXT
        | t::GET_ITEM
        | t::SET_ITEM
        | t::FLOORDIV_I
        | t::ADD_I
        | t::SUB_I
        | t::EQ_I
        | t::JMP_FALSE
        | t::JMP
        | t::MK_CLOSURE
        | t::LOAD_OUTER
        | t::CALL => true,
        _ => false,
    })
}

#[derive(Clone, Copy)]
struct Code<'a> {
    module: &'a TypedModule,
    bindings: &'a Bindings,
}

impl Code<'_> {
    fn scope(
        self,
        index: usize,
        count: u16,
        closure: Option<Id>,
        args: impl Iterator<Item = Value>,
    ) -> Result<Scope> {
        let mut slots = self.bindings.slots(index, count);
        for (reg, arg) in args.enumerate() {
            slots.write(reg, arg)?;
        }
        Ok(Scope {
            kind: Kind::Typed { closure },
            name: "call",
            slots,
        })
    }
}

impl Store {
    pub(super) fn read(&self, reg: usize) -> Value {
        self.roots.stack.last().unwrap().slots.read(reg)
    }

    fn write(&mut self, reg: usize, value: Value) -> Result<()> {
        self.roots.stack.last_mut().unwrap().slots.write(reg, value)
    }
}

struct Frame<'a> {
    index: usize,
    p: &'a TypedProto,
    pc: usize,
    dest: usize, // return slot in the suspended caller
}

enum Flow<'a> {
    Call(Frame<'a>, Scope),
    Return(Value),
}

impl Engine {
    pub(super) fn run(
        self,
        s: &mut Store,
        module: &TypedModule,
        bindings: &Bindings,
        function: Option<usize>,
        args: &[Value],
    ) -> Result<Value> {
        let (index, p) = match function {
            Some(i) => (i, &module.functions[i]),
            None => (module.functions.len(), &module.main),
        };
        let root = Frame {
            index,
            p,
            pc: 0,
            dest: 0,
        };
        let code = Code { module, bindings };
        let scope = code.scope(index, p.register_count, None, args.iter().copied())?;
        match self {
            Self::Recursive => recursive(s, code, root, scope, 1),
            Self::Explicit => explicit(s, code, root, scope),
        }
    }
}

// Conservative lab limits. Never probe the native stack to exhaustion.
fn recursive<'a>(
    s: &mut Store,
    code: Code<'a>,
    mut current: Frame<'a>,
    scope: Scope,
    depth: usize,
) -> Result<Value> {
    s.enter(scope, |s| loop {
        match current.resume(s, code)? {
            Flow::Call(child, scope) => {
                if depth >= 32 {
                    return Err(Fault::Guest("typed frame limit"));
                }
                let dest = child.dest;
                let result = recursive(s, code, child, scope, depth + 1)?;
                s.write(dest, result)?;
            }
            Flow::Return(value) => return Ok(value),
        }
    })
    .map_err(|e| current.annotate(e))
}

fn explicit<'a>(s: &mut Store, code: Code<'a>, root: Frame<'a>, scope: Scope) -> Result<Value> {
    s.push(scope)?;
    let mut stack = vec![root];
    let mut error = loop {
        match stack.last_mut().unwrap().resume(s, code) {
            Ok(Flow::Call(child, scope)) => {
                if stack.len() >= 16384 {
                    break Fault::Guest("typed frame limit");
                }
                if let Err(e) = s.push(scope) {
                    break e;
                }
                stack.push(child);
            }
            Ok(Flow::Return(value)) => {
                let finished = stack.pop().unwrap();
                let value = match s.leave(Ok(value)) {
                    Ok(value) => value,
                    Err(e) => break finished.annotate(e),
                };
                if stack.is_empty() {
                    return Ok(value);
                }
                if let Err(e) = s.write(finished.dest, value) {
                    break e;
                }
            }
            Err(e) => break e,
        }
    };
    // Pop exactly one registered scope per continuation, including on poll failure.
    for current in stack.into_iter().rev() {
        error = current.annotate(s.leave(Err(error)).unwrap_err());
    }
    Err(error)
}

fn uncell(s: &Store, v: Value) -> Result<Value> {
    if let Ref(id) = v {
        if let Object::Cell(inner) = s.heap.get(id)? {
            return Ok(*inner);
        }
    }
    Ok(v)
}

fn outer(s: &Store, mut current: Option<Id>, depth: usize, slot: usize) -> Result<Value> {
    for i in 0..depth {
        let id = current.ok_or(Fault::Guest("missing closure"))?;
        let Object::Closure {
            snapshot, parent, ..
        } = s.heap.get(id)?
        else {
            return Err(Fault::Guest("invalid closure"));
        };
        if i + 1 == depth {
            return uncell(
                s,
                *snapshot.get(slot).ok_or(Fault::Guest("invalid capture"))?,
            );
        }
        current = *parent;
    }
    Err(Fault::Guest("invalid closure depth"))
}

impl<'a> Frame<'a> {
    fn annotate(&self, e: Fault) -> Fault {
        site(
            e,
            &self.p.name,
            &self.p.filename,
            self.p.positions.get(self.pc.saturating_sub(1)),
        )
    }

    fn resume(&mut self, s: &mut Store, code: Code<'a>) -> Result<Flow<'a>> {
        let p = self.p;
        let Kind::Typed { closure } = s.roots.stack.last().unwrap().kind else {
            unreachable!()
        };
        if self.pc == 0 {
            for &slot in &p.cells {
                let value = s.read(slot as usize);
                let cell = s.alloc(Object::Cell(value))?;
                s.write(slot as usize, Ref(cell))?;
            }
        }
        while let Some(&word) = p.code.get(self.pc) {
            self.pc += 1;
            let [_, a, b, c] = word.to_be_bytes().map(usize::from);
            let bx = (word & 0xffff) as usize;
            match word >> 24 {
                t::DEF_FUN if p.is_main => {}
                t::STORE_G => {
                    let key = match &p.constants[bx] {
                        Constant::Str(name) if name.as_ref() == "shared" => SHARED,
                        Constant::Str(name) if name.as_ref() == "saved" => SAVED,
                        _ => return Err(Fault::Guest("unsupported typed global")),
                    };
                    let value = s.read(a);
                    s.roots.globals.insert(key, value);
                }
                t::LOAD_G => {
                    let target = code.bindings.typed.load(self.index, bx, &p.constants)?;
                    let value = match target {
                        Target::Function(index) => Function(index),
                        Target::Global(key) => *s
                            .roots
                            .globals
                            .get(key)
                            .ok_or(Fault::Guest("uninitialized global"))?,
                    };
                    s.write(a, value)?;
                }
                t::LOAD_K => {
                    let value = match p.constants[bx] {
                        Constant::Int(n) => Int(n),
                        Constant::Null => Unit,
                        _ => return Err(Fault::Guest("unsupported typed constant")),
                    };
                    s.write(a, value)?;
                }
                t::LOAD_L => {
                    let v = s.read(b);
                    s.write(a, uncell(s, v)?)?;
                }
                t::STORE_L => {
                    let (target, v) = (s.read(a), s.read(b));
                    if let Ref(id) = target {
                        if matches!(s.heap.get(id)?, Object::Cell(_)) {
                            s.heap.replace(id, Object::Cell(uncell(s, v)?))?;
                            continue;
                        }
                    }
                    s.write(a, v)?;
                }
                t::MOVE => s.write(a, s.read(b))?,
                t::MK_CLOSURE => {
                    let snapshot = (0..p.register_count as usize).map(|i| s.read(i)).collect();
                    let id = s.alloc(Object::Closure {
                        proto: Some(bx as u32),
                        snapshot,
                        parent: closure,
                    })?;
                    s.write(a, Ref(id))?;
                }
                t::LOAD_OUTER => s.write(a, outer(s, closure, b, c)?)?,
                t::CALL => {
                    let (index, closure) = match s.read(a) {
                        Function(index) => (index, None),
                        Ref(id) => {
                            let Object::Closure {
                                proto: Some(index), ..
                            } = s.heap.get(id)?
                            else {
                                return Err(Fault::Guest("not a typed closure"));
                            };
                            (*index as usize, Some(id))
                        }
                        _ => return Err(Fault::Guest("not callable")),
                    };
                    let p = code
                        .module
                        .functions
                        .get(index)
                        .ok_or(Fault::Guest("invalid function"))?;
                    if b != p.param_types.len() {
                        return Err(Fault::Guest("wrong typed arity"));
                    }
                    let scope = code.scope(
                        index,
                        p.register_count,
                        closure,
                        (a + 1..a + 1 + b).map(|i| s.read(i)),
                    )?;
                    return Ok(Flow::Call(
                        Frame {
                            index,
                            p,
                            pc: 0,
                            dest: c,
                        },
                        scope,
                    ));
                }
                t::JMP => self.pc = bx,
                t::JMP_FALSE => {
                    let Bool(flag) = s.read(a) else {
                        return Err(Fault::Guest("expected Bool"));
                    };
                    if !flag {
                        self.pc = bx;
                    }
                }
                t::EQ_I | t::ADD_I | t::SUB_I | t::FLOORDIV_I => {
                    let (Int(x), Int(y)) = (s.read(b), s.read(c)) else {
                        return Err(Fault::Guest("expected Int operands"));
                    };
                    let value = match word >> 24 {
                        t::EQ_I => Some(Bool(x == y)),
                        t::ADD_I => x.checked_add(y).map(Int),
                        t::SUB_I => x.checked_sub(y).map(Int),
                        _ if y == 0 => return Err(Fault::Guest("division or modulo by zero")),
                        _ => x
                            .checked_div(y)
                            .map(|_| Int(num_integer::Integer::div_floor(&x, &y))),
                    };
                    s.write(a, value.ok_or(Fault::Guest("outside lab integer range"))?)?;
                }
                t::FRESH_CELL => {
                    let cell = s.alloc(Object::Cell(Unit))?;
                    s.write(a, Ref(cell))?;
                }
                t::OPEN_ITER => {
                    let iter = contracts::open_iter(s, s.read(b))?;
                    s.write(a, iter)?;
                }
                t::ITER_NEXT => {
                    let (value, valid) = contracts::iter_next(s, s.read(b))?;
                    s.write(a, value)?;
                    s.write(c, Bool(valid))?;
                }
                t::SLICE => {
                    let last = usize::BITS as usize - b.leading_zeros() as usize;
                    if b > 15
                        || a + last >= p.register_count as usize
                        || c >= p.register_count as usize
                    {
                        return Err(Fault::Guest("invalid typed SLICE window"));
                    }
                    let parts = contracts::bounds(b & 7, |i| s.read(a + 1 + i))?;
                    let replacement = (b & 8 != 0).then(|| s.read(a + 4));
                    let result_type = if replacement.is_none() {
                        let slot = p.register_types[c].ok_or(Fault::Guest("missing slice type"))?;
                        Some(&p.types[slot as usize])
                    } else {
                        None
                    };
                    let value = contracts::slice(s, s.read(a), parts, replacement, result_type)?;
                    s.write(c, value)?;
                }
                t::GET_ITEM => {
                    let (base, index) = (s.read(b), s.read(c));
                    let value = contracts::read(s, base, index)?;
                    s.write(a, value)?;
                }
                t::SET_ITEM => {
                    let (base, index, value) = (s.read(a), s.read(b), s.read(c));
                    contracts::write(s, base, index, value)?;
                }
                t::NEW_ADT => {
                    let ctor = packets::constructor(code.module, p, b, c)?;
                    let packet = ctor.build(s, a)?;
                    s.write(c, packet)?;
                }
                t::ADT_TAG | t::ADT_FIELD => {
                    let field = (word >> 24 == t::ADT_FIELD).then_some(c);
                    let value = packets::project(s, s.read(b), p, b, field, a)?;
                    s.write(a, value)?;
                }
                t::NEW_LIST => {
                    let items: Vec<_> = (a..a + b).map(|i| s.read(i)).collect();
                    let slot = p.register_types[c].ok_or(Fault::Guest("missing list type"))?;
                    let ty = p.types[slot as usize].clone();
                    if ty != Type::List(Box::new(Type::Int))
                        || !items.iter().all(|x| matches!(x, Int(_)))
                    {
                        return Err(Fault::Guest("expected List[Int] literal"));
                    }
                    let id = s.alloc(Object::FixedList {
                        items,
                        ty: Box::new(ty),
                    })?;
                    s.write(c, Ref(id))?;
                }
                t::RET => {
                    let value = s.read(a);
                    return contracts::protect(s, value, &p.ret_type, "return").map(Flow::Return);
                }
                _ => return Err(Fault::Guest("unsupported typed instruction")),
            }
        }
        Err(Fault::Guest("missing typed return"))
    }
}
