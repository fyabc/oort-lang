//! Test-only mixed calls using trusted compiler fixtures and the real readers.
//! Keep this small opcode subset out of both production dispatch loops.
use super::{decode, opcodes as t, TypedModule, TypedProto};
use crate::obc::{self, Constant, SourcePos};
use crate::{opcodes as d, Type};
use std::collections::HashMap;

mod contracts;
#[allow(dead_code)]
#[path = "../heap.rs"]
mod heap;
#[allow(dead_code)]
#[path = "../roots.rs"]
mod roots;
#[allow(dead_code)]
#[path = "../store.rs"]
mod store;
mod tests;

use heap::{Fault, Object, Result};
use roots::{
    Kind, Scope,
    Value::{self, Export, Int, Ref, Unit},
};
use store::Store;

const SHARED: &str = "lib.ort::shared";

// One registry per Store. Only the declared ./lib import can be resolved.
// Function indices never cross the boundary as guest arguments or results.
#[derive(Default)]
struct Registry {
    exports: HashMap<String, usize>,
    initializations: usize,
    calls: usize,
}

struct Image {
    caller: obc::Module,
    core: TypedModule,
    interface: decode::Interface,
}

struct Instance<'a> {
    image: &'a Image,
    store: Store,
    registry: Registry,
}

fn site(error: Fault, name: &str, file: &str, pos: Option<&SourcePos>) -> Fault {
    let message = match error {
        Fault::Guest(msg) => msg.to_owned(),
        Fault::Boundary(msg) => msg,
        other => return other,
    };
    Fault::Boundary(obc::annotate_error(name, file, pos.copied(), message))
}

fn frame(kind: Kind, count: u16, args: &[Value]) -> Scope {
    let mut slots = vec![Unit; count as usize];
    slots[..args.len()].copy_from_slice(args);
    Scope::new(kind, "call", slots)
}

impl Image {
    fn load() -> Result<Self> {
        let dir = std::path::PathBuf::from(std::env::var_os("OORT_AUDIT_FIXTURES").unwrap());
        let read = |name| std::fs::read(dir.join(name)).unwrap();
        let caller = obc::read_module(&read("caller.obc")).map_err(Fault::Boundary)?;
        let (core, interface) = decode::decode_bundle(&read("lib.obc")).map_err(Fault::Boundary)?;
        Ok(Self {
            caller,
            core,
            interface,
        })
    }

    fn bind(&self, s: &mut Store, registry: &mut Registry) -> Result<()> {
        if registry.initializations != 0 {
            return Ok(());
        }
        // Reject unsupported instructions before either module performs writes.
        // These are trusted fixtures, not a verifier for arbitrary bytecode.
        for p in &self.caller.functions {
            if p.uses_cells
                || p.has_this
                || p.code.iter().any(|word| {
                    !matches!(
                        word >> 24,
                        d::LOAD_K
                            | d::LOAD_G
                            | d::LOAD_L
                            | d::MOVE
                            | d::CALL
                            | d::RET
                            | d::GET_ITEM
                            | d::SET_ITEM
                    )
                })
            {
                return Err(Fault::Boundary(format!(
                    "unsupported dynamic function {}",
                    p.name
                )));
            }
        }
        for p in self.core.functions.iter().chain([&self.core.main]) {
            if !p.cells.is_empty()
                || p.code.iter().any(|word| match word >> 24 {
                    t::DEF_FUN | t::STORE_G => !p.is_main,
                    t::LOAD_K
                    | t::LOAD_G
                    | t::LOAD_L
                    | t::MOVE
                    | t::RET
                    | t::NEW_LIST
                    | t::GET_ITEM
                    | t::SET_ITEM
                    | t::FLOORDIV_I => false,
                    _ => true,
                })
            {
                return Err(Fault::Boundary(format!(
                    "unsupported typed function {}",
                    p.name
                )));
            }
        }
        let mut exports = HashMap::new();
        let main = &self.caller.main;
        for &word in &main.code {
            let bx = (word & 0xffff) as usize;
            match word >> 24 {
                d::IMPORT => {
                    let Constant::Import(spec) = &main.constants[bx] else {
                        return Err(Fault::Guest("invalid import"));
                    };
                    if !spec.is_from
                        || spec.module_path != "./lib"
                        || self.interface.module_id != "lib.ort"
                    {
                        return Err(Fault::Guest("unbound module"));
                    }
                    for (name, alias) in &spec.names {
                        let (index, _) = self
                            .interface
                            .exports
                            .iter()
                            .find(|(i, _)| self.core.functions[*i].name == *name)
                            .ok_or(Fault::Guest("missing export"))?;
                        let proto = &self.core.functions[*index];
                        if !signature_matches(proto) {
                            return Err(Fault::Boundary(format!("signature mismatch: {name}")));
                        }
                        let local = alias.as_ref().unwrap_or(name).clone();
                        if exports.insert(local, *index).is_some() {
                            return Err(Fault::Guest("duplicate binding"));
                        }
                    }
                }
                d::DEF_FUN | d::RET => {}
                d::LOAD_K if matches!(main.constants[bx], Constant::Null) => {}
                _ => return Err(Fault::Guest("unsupported dynamic initializer")),
            }
        }
        // Stage bindings until the typed initializer has returned successfully.
        if let Err(error) = core(s, &self.core.main, &[]) {
            s.roots.globals.remove(SHARED);
            return Err(error);
        }
        registry.initializations += 1;
        registry.exports = exports;
        Ok(())
    }

    fn invoke(
        &self,
        s: &mut Store,
        registry: &mut Registry,
        index: usize,
        args: &[Value],
    ) -> Result<Value> {
        let proto = &self.core.functions[index];
        if args.len() != proto.param_types.len() {
            return Err(Fault::Guest("wrong typed arity"));
        }
        s.enter(Scope::new(Kind::Native, "arguments", args.to_vec()), |s| {
            // The native slots keep prepared views live across later allocations.
            // No cached argument or check result survives this invocation.
            let mut check = contracts::Check::default();
            for (i, (&arg, ty)) in args.iter().zip(&proto.param_types).enumerate() {
                check.require(s, arg, ty, &format!("{} arg[{i}]", proto.name))?;
                let prepared = contracts::wrap(s, arg, ty)?;
                s.slots()[i] = prepared;
            }
            drop(check);
            let prepared = s.slots().clone();
            registry.calls += 1;
            core(s, proto, &prepared)
        })
    }

    fn instantiate(&self) -> Instance<'_> {
        let mut store = Store::new(true);
        store
            .roots
            .stack
            .push(Scope::new(Kind::Host, "fixture", vec![]));
        Instance {
            image: self,
            store,
            registry: Registry::default(),
        }
    }
}

impl Instance<'_> {
    fn call(&mut self, entry: &str, args: &[Value]) -> Result<Value> {
        let Self {
            image,
            store: s,
            registry,
        } = self;
        let p = image
            .caller
            .functions
            .iter()
            .find(|p| p.name == entry)
            .ok_or(Fault::Guest("missing dynamic entry"))?;
        if args.len() != p.params.len() {
            return Err(Fault::Guest("invalid dynamic frame"));
        }
        s.enter(frame(Kind::Dynamic, p.register_count, args), |s| {
            image.bind(s, registry)?;
            for (pc, &word) in p.code.iter().enumerate() {
                let [_, a, b, c] = word.to_be_bytes().map(usize::from);
                let bx = (word & 0xffff) as usize;
                let at = |err| site(err, &p.name, "caller.ort", p.positions.get(pc));
                match word >> 24 {
                    d::LOAD_K => {
                        let Constant::Int(n) = p.constants[bx] else {
                            return Err(at(Fault::Guest("unsupported dynamic constant")));
                        };
                        s.slots()[a] = Int(n);
                    }
                    d::GET_ITEM => {
                        let (base, index) = (s.slots()[b], s.slots()[c]);
                        let value = contracts::read(s, base, index).map_err(at)?;
                        s.slots()[a] = value;
                    }
                    d::SET_ITEM => {
                        let (base, index, value) = (s.slots()[a], s.slots()[b], s.slots()[c]);
                        contracts::write(s, base, index, value).map_err(at)?;
                    }
                    d::LOAD_G => {
                        let Constant::Str(name) = &p.constants[bx] else {
                            return Err(Fault::Guest("invalid global"));
                        };
                        s.slots()[a] = Export(
                            *registry
                                .exports
                                .get(name.as_ref())
                                .ok_or(Fault::Guest("missing binding"))?,
                        );
                    }
                    d::MOVE | d::LOAD_L => s.slots()[a] = s.slots()[b],
                    d::CALL => {
                        let Export(index) = s.slots()[a] else {
                            return Err(Fault::Guest("not callable"));
                        };
                        let values = s.slots()[a + 1..a + 1 + c].to_vec();
                        let out = image.invoke(s, registry, index, &values).map_err(at)?;
                        s.slots()[a] = out;
                    }
                    d::RET => return Ok(s.slots()[a]),
                    _ => return Err(Fault::Guest("unsupported dynamic instruction")),
                }
            }
            Err(Fault::Guest("missing dynamic return"))
        })
    }
}

// The dynamic artifact does not declare typed import signatures. The controlled
// module table supplies this small allowlist, independently of the bundle.
fn signature_matches(p: &TypedProto) -> bool {
    use Type::{Int, List, String};
    let list = |t| List(Box::new(t));
    let ints = || list(Int);
    let (args, result) = match p.name.as_str() {
        "inspect" => (vec![ints(), ints()], Int),
        "fail" => (vec![ints(), Int], Int),
        "escape" => (vec![list(ints())], ints()),
        "swap" => (vec![list(ints()), ints()], ints()),
        "fixed" => (vec![], ints()),
        "conflict" => (vec![ints(), list(String)], Int),
        "nested" => (vec![list(ints()), list(String)], Int),
        _ => return false,
    };
    p.param_types == args && p.ret_type == result
}

fn core(s: &mut Store, p: &TypedProto, args: &[Value]) -> Result<Value> {
    let scope = frame(Kind::Typed { closure: None }, p.register_count, args);
    s.enter(scope, |s| {
        for (pc, &word) in p.code.iter().enumerate() {
            let [_, a, b, c] = word.to_be_bytes().map(usize::from);
            let bx = (word & 0xffff) as usize;
            let step = (|| -> Result<Option<Value>> {
                match word >> 24 {
                    t::DEF_FUN if p.is_main => {}
                    t::STORE_G | t::LOAD_G => {
                        if !matches!(&p.constants[bx], Constant::Str(name) if name.as_ref() == "shared") {
                            return Err(Fault::Guest("unsupported typed global"));
                        }
                        if word >> 24 == t::STORE_G {
                            let value = s.slots()[a];
                            s.roots.globals.insert(SHARED, value);
                        } else {
                            let value = *s.roots.globals.get(SHARED).ok_or(Fault::Guest("uninitialized global"))?;
                            s.slots()[a] = value;
                        }
                    }
                    t::LOAD_K => {
                        s.slots()[a] = match p.constants[bx] {
                            Constant::Int(n) => Int(n),
                            Constant::Null => Unit,
                            _ => return Err(Fault::Guest("unsupported typed constant")),
                        }
                    }
                    t::LOAD_L | t::MOVE => s.slots()[a] = s.slots()[b],
                    t::GET_ITEM => {
                        let (base, index) = (s.slots()[b], s.slots()[c]);
                        let value = contracts::read(s, base, index)?;
                        s.slots()[a] = value;
                    }
                    t::SET_ITEM => {
                        let (base, index, value) = (s.slots()[a], s.slots()[b], s.slots()[c]);
                        contracts::write(s, base, index, value)?;
                    }
                    t::NEW_LIST => {
                        let items = s.slots()[a..a + b].to_vec();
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
                        s.slots()[c] = Ref(id);
                    }
                    t::FLOORDIV_I => {
                        let (Int(n), Int(d)) = (s.slots()[b], s.slots()[c]) else {
                            return Err(Fault::Guest("expected Int operands"));
                        };
                        if d == 0 {
                            return Err(Fault::Guest("division or modulo by zero"));
                        }
                        if n == i64::MIN && d == -1 {
                            return Err(Fault::Guest("outside lab integer range"));
                        }
                        s.slots()[a] = Int(num_integer::Integer::div_floor(&n, &d));
                    }
                    t::RET => {
                        let value = s.slots()[a];
                        return contracts::protect(s, value, &p.ret_type, "return").map(Some);
                    }
                    _ => return Err(Fault::Guest("unsupported typed instruction")),
                }
                Ok(None)
            })();
            if let Some(value) =
                step.map_err(|e| site(e, &p.name, &p.filename, p.positions.get(pc)))?
            {
                return Ok(value);
            }
        }
        Err(Fault::Guest("missing typed return"))
    })
}
