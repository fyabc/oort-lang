//! Test-only mixed calls using trusted compiler fixtures and the real readers.
//! Keep this small opcode subset out of both production dispatch loops.
use super::{decode, opcodes as t, TypedModule, TypedProto};
use crate::obc::{self, Constant, SourcePos};
use crate::{opcodes as d, Type};
use std::collections::HashMap;

mod bindings;
mod contracts;
#[cfg(feature = "gc-lab-heap")]
#[path = "../../counting/mod.rs"]
pub(super) mod counting;
mod execute;
#[allow(dead_code)]
#[path = "../heap.rs"]
pub(crate) mod heap;
mod integers;
mod packets;
#[allow(dead_code)]
#[path = "../roots.rs"]
pub(super) mod roots;
#[allow(dead_code)]
#[path = "../store.rs"]
pub(super) mod store;
mod tests;
mod timing;

use bindings::{Bindings, Dispatch};
use execute::Engine;
use heap::{Fault, Object, Result};
use roots::slots::{Plan, Scalar, Slots};
use roots::{
    Kind, Scope,
    Value::{self, Export, Int, Ref, Unit},
};
use store::Store;

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
enum Storage {
    #[default]
    Uniform,
    Specialized,
}

const SAVED: &str = "lib.ort::saved";
const SHARED: &str = "lib.ort::shared";

// One registry per Store. Each fixture has a single linked declaration table.
// Function indices never cross the boundary as guest arguments or results.
#[derive(Default)]
struct Registry {
    engine: Engine,
    dispatch: Dispatch,
    storage: Storage,
    bindings: Option<Bindings>,
    initializations: usize,
    calls: usize,
}

struct Image {
    source: String,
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

fn fixture(name: &str) -> Vec<u8> {
    let dir = std::path::PathBuf::from(std::env::var_os("OORT_AUDIT_FIXTURES").unwrap());
    std::fs::read(dir.join(name)).unwrap()
}

impl Image {
    fn load() -> Result<Self> {
        Self::from_fixtures("caller.obc", "lib.obc")
    }

    fn from_fixtures(dynamic: &str, typed: &str) -> Result<Self> {
        let caller = obc::read_module(&fixture(dynamic)).map_err(Fault::Boundary)?;
        let (core, interface) = decode::decode_bundle(&fixture(typed)).map_err(Fault::Boundary)?;
        Ok(Self {
            source: dynamic.replace(".obc", ".ort"),
            caller,
            core,
            interface,
        })
    }

    fn bind(&self, s: &mut Store, registry: &mut Registry) -> Result<()> {
        if registry.bindings.is_some() {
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
                            | d::STORE_L
                            | d::ADD
                            | d::SUB
                            | d::MUL
                            | d::BUILD_SLICE
                            | d::OPEN_ITER
                            | d::ITER_NEXT
                            | d::JUMP
                            | d::JUMP_FALSE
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
            packets::preflight(&self.core, p)?;
            if !execute::supported(p) {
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
                        || !matches!(
                            (spec.module_path.as_str(), self.interface.module_id.as_str()),
                            ("./lib", "lib.ort")
                                | ("./packets", "packets")
                                | ("./numbers", "numbers")
                        )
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
                        let valid = if self.interface.module_id == "packets" {
                            packets::signature_matches(&self.core, proto)?
                        } else if self.interface.module_id == "numbers" {
                            integers::signature_matches(proto)
                        } else {
                            signature_matches(proto)
                        };
                        if !valid {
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
        let bindings = Bindings::build(self, registry.dispatch, registry.storage, exports)?;
        if let Err(error) = registry.engine.run(s, &self.core, &bindings, None, &[]) {
            s.roots.globals.remove(SHARED);
            s.roots.globals.remove(SAVED);
            return Err(error);
        }
        registry.initializations += 1;
        registry.bindings = Some(bindings);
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
            let mut check = contracts::Check::for_call(&self.core.adt_decls);
            for (i, (&arg, ty)) in args.iter().zip(&proto.param_types).enumerate() {
                check.require(s, arg, ty, &format!("{} arg[{i}]", proto.name))?;
                let prepared = contracts::wrap(s, arg, ty)?;
                s.slots()[i] = prepared;
            }
            drop(check);
            let prepared = s.slots().clone();
            registry.calls += 1;
            registry.engine.run(
                s,
                &self.core,
                registry.bindings.as_ref().unwrap(),
                Some(index),
                &prepared,
            )
        })
    }

    fn instantiate(&self) -> Instance<'_> {
        self.with_engine(Engine::Explicit, true)
    }

    fn with_dispatch(&self, dispatch: Dispatch, stress: bool) -> Instance<'_> {
        let mut vm = self.with_engine(Engine::Explicit, stress);
        vm.registry.dispatch = dispatch;
        vm
    }

    fn with_engine(&self, engine: Engine, stress: bool) -> Instance<'_> {
        let mut store = Store::new(stress);
        store
            .roots
            .stack
            .push(Scope::new(Kind::Host, "fixture", vec![]));
        Instance {
            image: self,
            store,
            registry: Registry {
                engine,
                ..Registry::default()
            },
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
        let (ordinal, p) = image
            .caller
            .functions
            .iter()
            .enumerate()
            .find(|(_, p)| p.name == entry)
            .ok_or(Fault::Guest("missing dynamic entry"))?;
        if args.len() != p.params.len() {
            return Err(Fault::Guest("invalid dynamic frame"));
        }
        s.enter(frame(Kind::Dynamic, p.register_count, args), |s| {
            image.bind(s, registry)?;
            let mut pc = 0;
            while let Some(&word) = p.code.get(pc) {
                let here = pc;
                pc += 1;
                let [_, a, b, c] = word.to_be_bytes().map(usize::from);
                let bx = (word & 0xffff) as usize;
                let at = |err| site(err, &p.name, &image.source, p.positions.get(here));
                match word >> 24 {
                    d::LOAD_K => {
                        s.slots()[a] = integers::constant(s, &p.constants[bx]).map_err(at)?;
                    }
                    d::ADD | d::SUB | d::MUL => {
                        let op = match word >> 24 {
                            d::ADD => t::ADD_I,
                            d::SUB => t::SUB_I,
                            _ => t::MUL_I,
                        };
                        s.slots()[a] = integers::binary(s, op, s.read(b), s.read(c)).map_err(at)?;
                    }
                    d::BUILD_SLICE => {
                        let parts = contracts::bounds(s, c, |i| s.read(b + i)).map_err(at)?;
                        s.slots()[a] = Ref(s.alloc(Object::Slice(parts)).map_err(at)?);
                    }
                    d::OPEN_ITER => {
                        let base = s.slots()[b];
                        s.slots()[a] = contracts::open_iter(s, base).map_err(at)?;
                    }
                    d::ITER_NEXT => {
                        let iter = s.slots()[b];
                        let (value, valid) = contracts::iter_next(s, iter).map_err(at)?;
                        s.slots()[a] = value;
                        s.slots()[c] = Value::Bool(valid);
                    }
                    d::JUMP | d::JUMP_FALSE => {
                        let jump = if word >> 24 == d::JUMP {
                            true
                        } else {
                            let Value::Bool(valid) = s.slots()[a] else {
                                return Err(at(Fault::Guest("expected Bool")));
                            };
                            !valid
                        };
                        if jump {
                            pc = pc
                                .checked_add_signed(bx as isize - 0x8000)
                                .ok_or_else(|| at(Fault::Guest("invalid jump")))?;
                        }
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
                        let imports = &registry.bindings.as_ref().unwrap().imports;
                        s.slots()[a] = Export(imports.load(ordinal, bx, &p.constants).map_err(at)?);
                    }
                    d::MOVE | d::LOAD_L | d::STORE_L => s.slots()[a] = s.slots()[b],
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
        "checkedRows" => (vec![list(ints())], list(ints())),
        "drain" => (vec![list(ints()), list(ints())], Int),
        "edit" => (vec![ints(), Int, Int, Int, ints()], Type::Unit),
        "selectRows" => (vec![list(ints()), Int], list(ints())),
        "rememberNumber" => (vec![Int, Int], Type::Unit),
        "countdown" => (vec![Int], Int),
        "remember" => (vec![ints()], Type::Unit),
        "recall" => (vec![Int], Int),
        "forget" => (vec![], Type::Unit),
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
