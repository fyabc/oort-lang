use super::*;
use contracts::read;
use Value::Text;

fn list(s: &mut Store, items: Vec<Value>) -> Result<Value> {
    let value = Ref(s.alloc(Object::List(items))?);
    s.slots().push(value);
    Ok(value)
}

fn message(error: Fault) -> String {
    let Fault::Boundary(message) = error else {
        panic!("{error:?}")
    };
    message
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn real_call() -> Result<()> {
    let image = Image::load()?;
    let mut vm = image.instantiate();
    let x = list(&mut vm.store, vec![Int(7)])?;
    let answer = vm.call("run", &[x])?;
    assert_eq!(answer, Int(99));
    assert_eq!(vm.call("fetch", &[x])?, Int(99));
    assert_eq!(vm.store.heap.len(), 2);
    let err = message(vm.call("retry", &[x, Int(0)]).unwrap_err());
    eprintln!("inspect(x, x) = 99 [99]\n{err}");
    assert!(err.contains("lib.ort:8:5") && err.contains("called from retry at caller.ort:4:19"));
    assert_eq!(vm.store.roots.stack.len(), 1);
    assert_eq!(vm.store.heap.len(), 2);
    assert_eq!(vm.call("fetch", &[x])?, Int(42));
    assert_eq!(vm.call("retry", &[x, Int(2)])?, Int(3));
    assert_eq!(vm.registry.initializations, 1);
    assert_eq!(vm.registry.calls, 3);
    for _ in 0..100 {
        assert!(vm.call("retry", &[x, Int(0)]).is_err());
        assert_eq!(vm.call("run", &[x])?, Int(99));
        assert_eq!(vm.store.roots.stack.len(), 1);
        assert_eq!(vm.store.heap.len(), 2);
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn preflight() -> Result<()> {
    let image = Image::load()?;
    let mut vm = image.instantiate();
    let x = list(&mut vm.store, vec![])?;
    let y = list(&mut vm.store, vec![])?;
    let rows = list(&mut vm.store, vec![x])?;
    let bad = list(&mut vm.store, vec![Int(7), Text("bad")])?;
    for (entry, args, path) in [
        ("clash", [x, x], "arg[0]"),
        ("deep", [rows, x], "arg[0][0]"),
    ] {
        let error = message(vm.call(entry, &args).unwrap_err());
        eprintln!("{error}");
        for needle in [
            "caller.ort:",
            "alias conflict",
            path,
            "arg[1]",
            "List[Int]",
            "List[String]",
        ] {
            assert!(error.contains(needle), "{error}");
        }
    }
    assert!(message(vm.call("run", &[bad]).unwrap_err()).contains("inspect arg[0][1]"));
    assert_eq!(read(&mut vm.store, bad, Int(0))?, Int(7));
    // Reject the second parameter after a view for the first was constructed.
    assert!(message(vm.call("retry", &[x, Text("bad")]).unwrap_err()).contains("fail arg[1]"));
    assert_eq!(vm.registry.calls, 0);
    assert_eq!(vm.store.heap.len(), 5);
    assert_eq!(vm.call("clash", &[x, y])?, Int(1));
    assert_eq!(vm.call("clash", &[y, x])?, Int(1));
    assert_eq!(vm.call("deep", &[rows, y])?, Int(2));
    assert_eq!(vm.store.heap.len(), 5);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn escaped_view() -> Result<()> {
    let image = Image::load()?;
    let mut vm = image.instantiate();
    let x = list(&mut vm.store, vec![Int(7)])?;
    let rows = list(&mut vm.store, vec![x])?;
    let view = vm.call("keep", &[rows])?;
    vm.store.slots().push(view);
    assert_ne!(view, x);
    assert_eq!(vm.call("change", &[view, Int(9)])?, Int(9));
    assert_eq!(vm.call("fetch", &[x])?, Int(9));
    assert!(message(vm.call("change", &[view, Text("bad")]).unwrap_err()).contains("write[0]"));
    assert_eq!(vm.call("fetch", &[x])?, Int(9));
    assert_eq!(vm.call("change", &[x, Text("bad")])?, Text("bad"));
    let error = message(vm.call("fetch", &[view]).unwrap_err());
    assert!(
        error.contains("caller.ort:10:") && error.contains("read[0]"),
        "{error}"
    );
    assert!(message(vm.call("run", &[view]).unwrap_err()).contains("inspect arg[0][0]"));
    vm.call("change", &[x, Int(11)])?;

    // Drop the caller's aliases and outer list. Only the closure can keep
    // the child view and its backing list alive across the next collection.
    let s = &mut vm.store;
    let closure = s.alloc(Object::Closure {
        proto: None,
        snapshot: vec![view].into(),
        parent: None,
    })?;
    *s.slots() = vec![Ref(closure)];
    assert_eq!(s.collect(Unit)?, 1);
    assert_eq!(s.heap.len(), 4);
    let path = s.heap.mark(&s.roots, Unit)?.path(x.id()).unwrap();
    eprintln!("escaped list: {path}");
    assert!(path.contains("capture[0]") && path.contains("target"));
    assert_eq!(vm.call("fetch", &[view])?, Int(11));
    vm.store.slots().clear();
    assert_eq!(vm.store.collect(Unit)?, 3);
    assert_eq!(vm.store.heap.len(), 1); // only lib.ort::shared
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn fixed_and_nested_writes() -> Result<()> {
    let image = Image::load()?;
    let mut vm = image.instantiate();
    let fixed = vm.call("create", &[])?;
    vm.store.slots().push(fixed);
    assert!(matches!(
        vm.store.heap.get(fixed.id())?,
        Object::FixedList { .. }
    ));
    assert!(message(vm.call("change", &[fixed, Text("bad")]).unwrap_err()).contains("write[0]"));
    assert_eq!(vm.call("fetch", &[fixed])?, Int(7));
    assert_eq!(vm.call("run", &[fixed])?, Int(99));
    let rows = list(&mut vm.store, vec![fixed])?;
    assert_eq!(vm.call("keep", &[rows])?, fixed);
    let next = list(&mut vm.store, vec![Int(2)])?;
    let stored = vm.call("replace", &[rows, next])?;
    vm.store.slots().push(stored);
    assert_eq!(vm.call("fetch", &[rows])?, stored);
    vm.call("change", &[next, Text("bad")])?;
    assert!(message(vm.call("fetch", &[stored]).unwrap_err()).contains("read[0]"));
    assert_eq!(vm.call("fetch", &[fixed])?, Int(99));
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn reject_wrong_signature_before_publication() -> Result<()> {
    let mut image = Image::load()?;
    let proto = image
        .core
        .functions
        .iter_mut()
        .find(|p| p.name == "inspect")
        .unwrap();
    std::rc::Rc::make_mut(proto).ret_type = Type::String;
    let mut vm = image.instantiate();
    let x = list(&mut vm.store, vec![Int(7)])?;
    assert!(message(vm.call("run", &[x]).unwrap_err()).contains("signature mismatch: inspect"));
    assert!(vm.registry.bindings.is_none());
    assert_eq!(vm.registry.initializations, 0);
    assert!(vm.store.roots.globals.is_empty());
    assert_eq!(vm.registry.calls, 0);
    assert_eq!(read(&mut vm.store, x, Int(0))?, Int(7));
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn module_state_is_per_store() -> Result<()> {
    let image = Image::load()?;
    let mut a = image.instantiate();
    let mut b = image.instantiate();
    let first = a.call("create", &[])?;
    a.call("change", &[first, Int(51)])?;
    a.store.collect(Unit)?;
    assert_eq!(a.call("create", &[])?, first);
    assert_eq!(a.call("fetch", &[first])?, Int(51));
    let second = b.call("create", &[])?;
    assert_ne!(first, second);
    assert_eq!(b.call("fetch", &[second])?, Int(7));
    assert_eq!(b.call("run", &[first]), Err(Fault::Foreign(first.id())));
    assert_eq!(b.store.roots.stack.len(), 1);
    assert_eq!(b.call("fetch", &[second])?, Int(7));
    assert_eq!(
        (a.registry.initializations, b.registry.initializations),
        (1, 1)
    );
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn failed_initializer_does_not_publish() -> Result<()> {
    let mut image = Image::load()?;
    // Force an invalid Unit result after the global list has been created.
    let init = std::rc::Rc::make_mut(&mut image.core.main);
    *init
        .constants
        .iter_mut()
        .find(|v| matches!(v, Constant::Null))
        .unwrap() = Constant::Int(1);
    let mut vm = image.instantiate();
    let error = message(vm.call("create", &[]).unwrap_err());
    assert!(error.contains("return: expected Unit"), "{error}");
    assert!(vm.registry.bindings.is_none());
    assert!(vm.store.roots.globals.is_empty());
    assert_eq!(vm.store.heap.len(), 0);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn conflicting_views_use_backing_identity() -> Result<()> {
    let image = Image::load()?;
    let mut vm = image.instantiate();
    let x = list(&mut vm.store, vec![])?;
    let rows = list(&mut vm.store, vec![x])?;
    let view = vm.call("keep", &[rows])?;
    vm.store.slots().push(view);
    let strings = Type::List(Box::new(Type::String));
    let other = contracts::protect(&mut vm.store, x, &strings, "strings")?;
    vm.store.slots().push(other);
    assert_ne!(view, other);
    assert!(message(vm.call("clash", &[view, other]).unwrap_err()).contains("alias conflict"));
    assert!(message(vm.call("deep", &[rows, other]).unwrap_err()).contains("arg[0][0]"));
    let fixed = vm.store.alloc(Object::FixedList {
        items: vec![],
        ty: Box::new(Type::List(Box::new(Type::Int))),
    })?;
    vm.store.slots().push(Ref(fixed));
    assert!(message(vm.call("clash", &[x, Ref(fixed)]).unwrap_err()).contains("has List[Int]"));
    assert_eq!(vm.registry.calls, 1);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn unsupported_opcode_rejected_before_first_write() -> Result<()> {
    let mut image = Image::load()?;
    let proto = image
        .core
        .functions
        .iter_mut()
        .find(|p| p.name == "inspect")
        .unwrap();
    *std::rc::Rc::make_mut(proto).code.last_mut().unwrap() = t::ADD_F << 24;
    let mut vm = image.instantiate();
    let x = list(&mut vm.store, vec![Int(7)])?;
    assert!(
        message(vm.call("run", &[x]).unwrap_err()).contains("unsupported typed function inspect")
    );
    assert_eq!(vm.registry.initializations, 0);
    assert_eq!(read(&mut vm.store, x, Int(0))?, Int(7));
    Ok(())
}

// Run exactly the same bytecode and collections with both control stacks.
fn exercise_capture(
    image: &Image,
    engine: Engine,
    dispatch: Dispatch,
    storage: Storage,
) -> Result<(String, usize, usize)> {
    let mut vm = image.with_engine(engine, true);
    vm.registry.dispatch = dispatch;
    vm.registry.storage = storage;
    let x = list(&mut vm.store, vec![Int(7)])?;
    assert_eq!(vm.call("save", &[x])?, Unit);
    vm.store.slots().clear();
    vm.store.collect(Unit)?;
    let s = &vm.store;
    let path = s.heap.mark(&s.roots, Unit)?.path(x.id()).unwrap();
    eprintln!("{engine:?}/{dispatch:?}/{storage:?}: {path}");
    for part in ["global.lib.ort::saved", "capture[0]", "contents", "target"] {
        assert!(path.contains(part), "{path}");
    }
    assert_eq!(s.heap.len(), 5); // shared, closure, cell, view and original list
    assert_eq!(vm.call("readSaved", &[Int(0)])?, Int(7));
    vm.call("change", &[x, Text("bad")])?;
    let error = message(vm.call("readSaved", &[Int(2)]).unwrap_err());
    eprintln!("{error}");
    assert!(error.contains("lib.ort:23:27: error: read[0]"), "{error}");
    assert_eq!(error.matches("called from recall").count(), 3);
    assert!(error.contains("called from readSaved at caller.ort:16:"));
    assert_eq!(vm.store.roots.stack.len(), 1);
    assert_eq!(vm.store.heap.len(), 5);

    // Each suspended frame must still be able to read its own [n] on return.
    vm.call("change", &[x, Int(11)])?;
    let before = vm.store.reclaimed;
    assert_eq!(vm.call("readSaved", &[Int(24)])?, Int(11 + 24 * 25 / 2));
    assert_eq!(vm.store.reclaimed - before, 24);
    assert_eq!(vm.store.heap.len(), 5);
    vm.call("clearSaved", &[])?;
    assert_eq!(vm.store.heap.len(), 1);
    assert!(matches!(vm.store.heap.get(x.id()), Err(Fault::Stale(_))));
    assert_eq!(vm.call("readSaved", &[Int(0)])?, Int(0));
    assert_eq!(vm.registry.initializations, 1);
    eprintln!(
        "{engine:?}: {} collections, {} reclaimed",
        vm.store.collections, vm.store.reclaimed
    );
    Ok((error, vm.store.collections, vm.store.reclaimed))
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn compiled_capture_and_suspended_roots() -> Result<()> {
    let image = Image::load()?;
    let mut reference = None;
    for engine in [Engine::Recursive, Engine::Explicit] {
        for dispatch in [Dispatch::Named, Dispatch::Indexed] {
            for storage in [Storage::Uniform, Storage::Specialized] {
                let result = exercise_capture(&image, engine, dispatch, storage)?;
                assert_eq!(&result, reference.get_or_insert_with(|| result.clone()));
            }
        }
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn frame_limits_unwind_and_allow_retry() -> Result<()> {
    let image = Image::load()?;
    for (engine, limit) in [(Engine::Recursive, 32), (Engine::Explicit, 16384)] {
        // Avoid quadratic stress marking at the explicit limit.
        let mut vm = image.with_engine(engine, false);
        let error = message(vm.call("readSaved", &[Int(limit)]).unwrap_err());
        assert!(error.contains("typed frame limit"), "{error}");
        assert_eq!(vm.store.roots.stack.len(), 1);
        assert_eq!(vm.store.collect(Unit)?, limit as usize);
        assert_eq!(vm.store.heap.len(), 1);
        assert_eq!(vm.call("readSaved", &[Int(2)])?, Int(3));
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn deep_explicit_calls() -> Result<()> {
    let image = Image::load()?;
    for storage in [Storage::Uniform, Storage::Specialized] {
        for (n, stress) in [(96, true), (4096, false)] {
            let mut vm = image.with_engine(Engine::Explicit, stress);
            vm.registry.storage = storage;
            let x = list(&mut vm.store, vec![Int(9)])?;
            vm.call("save", &[x])?;
            vm.store.slots().clear();
            assert_eq!(vm.call("readSaved", &[Int(n)])?, Int(9 + n * (n + 1) / 2));
            assert_eq!(vm.store.roots.stack.len(), 1);
            vm.store.collect(Unit)?;
            assert_eq!(vm.store.reclaimed, n as usize);
            assert_eq!(vm.store.heap.len(), 5);
            eprintln!(
                "explicit {storage:?} n={n}, stress={stress}, reclaimed={}",
                vm.store.reclaimed
            );
        }
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn replacing_captures_matches_production_typed_vm() -> Result<()> {
    use crate::{Module, Signature, Value as Host};
    let image = Image::load()?;
    let module = Module::load(&fixture("lib.obc")).unwrap();
    let mut reference = module.instantiate().unwrap();
    let save = reference
        .bind(
            "remember",
            &Signature {
                params: vec![Type::List(Box::new(Type::Int))],
                result: Type::Unit,
            },
        )
        .unwrap();
    let read = reference
        .bind(
            "recall",
            &Signature {
                params: vec![Type::Int],
                result: Type::Int,
            },
        )
        .unwrap();
    // The production boundary copies its input. Compare only the common
    // semantics, with no host mutation after a call.
    let mut vm = image.instantiate();
    for input in [Some(7), None, Some(-3)] {
        let x = list(&mut vm.store, input.into_iter().map(Int).collect())?;
        let arg = Host::List(input.into_iter().map(|x| Host::Int(x.into())).collect());
        vm.call("save", &[x])?;
        vm.store.slots().clear();
        reference.call(&save, &[arg]).unwrap();
        let expected = reference.call(&read, &[Host::Int(4.into())]);
        let actual = vm.call("readSaved", &[Int(4)]);
        match input {
            Some(n) => {
                assert_eq!(actual?, Int(n + 10));
                assert_eq!(expected.unwrap(), Host::Int((n + 10).into()));
            }
            None => {
                let error = message(actual.unwrap_err());
                assert!(error.contains("lib.ort:23:27"));
                assert!(expected.unwrap_err().message.contains("lib.ort:23:27"));
            }
        }
        assert_eq!(vm.store.heap.len(), 5);
        assert_eq!(vm.store.roots.stack.len(), 1);
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn aliased_import_and_recursive_lookup_counts() -> Result<()> {
    let image = Image::load()?;
    let mut totals = Vec::new();
    for mode in [Dispatch::Named, Dispatch::Indexed] {
        let mut vm = image.with_dispatch(mode, true);
        for n in 0..=16 {
            assert_eq!(vm.call("count", &[Int(n)])?, Int(n));
        }
        let plan = vm.registry.bindings.as_ref().unwrap();
        let counts = (plan.imports.counts(), plan.typed.counts());
        // One aliased import per call, n recursive loads, and one load of
        // zero in the initializer. Host entry selection is common to both.
        let expected = match mode {
            Dispatch::Named => ((17, 0), (137, 0)),
            Dispatch::Indexed => ((0, 17), (0, 137)),
        };
        assert_eq!(counts, expected);
        assert_eq!(vm.registry.initializations, 1);
        assert_eq!(vm.store.heap.len(), 1);
        eprintln!(
            "{mode:?}: (names, indices) imports={:?} typed={:?}",
            counts.0, counts.1
        );
        totals.push((vm.store.collections, vm.store.reclaimed));
    }
    assert_eq!(totals[0], totals[1]);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn indexed_bindings_keep_neither_guest_values_nor_preflight_results() -> Result<()> {
    let image = Image::load()?;
    let mut a = image.with_dispatch(Dispatch::Indexed, true);
    let mut b = image.with_dispatch(Dispatch::Indexed, true);
    let x = list(&mut a.store, vec![Int(7)])?;
    let y = list(&mut b.store, vec![Int(8)])?;
    a.call("save", &[x])?;
    b.call("save", &[y])?;
    assert_eq!(a.call("run", &[x])?, Int(99));
    assert_eq!(a.call("readSaved", &[Int(0)])?, Int(99));
    assert_eq!(b.call("readSaved", &[Int(0)])?, Int(8));
    a.call("change", &[x, Text("bad")])?;
    let calls = a.registry.calls;
    assert!(message(a.call("run", &[x]).unwrap_err()).contains("inspect arg[0][0]"));
    assert_eq!(a.registry.calls, calls);
    let next = list(&mut a.store, vec![Int(12)])?;
    a.call("save", &[next])?;
    a.store.slots().clear();
    a.store.collect(Unit)?;
    assert!(matches!(a.store.heap.get(x.id()), Err(Fault::Stale(_))));
    assert_eq!(a.store.heap.len(), 5);
    assert_eq!(a.call("readSaved", &[Int(0)])?, Int(12));
    assert_eq!(b.call("readSaved", &[Int(0)])?, Int(8));
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn missing_targets_rejected_before_initialization() -> Result<()> {
    use std::rc::Rc;
    for typed in [false, true] {
        let mut image = Image::load()?;
        let (constants, key) = if typed {
            let p = image
                .core
                .functions
                .iter_mut()
                .find(|p| p.name == "countdown")
                .unwrap();
            (&mut Rc::make_mut(p).constants, "countdown")
        } else {
            let p = image
                .caller
                .functions
                .iter_mut()
                .find(|p| p.name == "count")
                .unwrap();
            (&mut Rc::make_mut(p).constants, "descend")
        };
        *constants
            .iter_mut()
            .find(|k| matches!(k, Constant::Str(s) if s.as_ref() == key))
            .unwrap() = Constant::Str(Rc::from("missing"));
        for mode in [Dispatch::Named, Dispatch::Indexed] {
            let mut vm = image.with_dispatch(mode, true);
            let x = list(&mut vm.store, vec![Int(7)])?;
            for _ in 0..2 {
                let err = message(vm.call("run", &[x]).unwrap_err());
                assert!(err.contains("unbound global 'missing'"), "{err}");
                assert!(vm.registry.bindings.is_none());
                assert_eq!(vm.registry.initializations, 0);
                assert!(vm.store.roots.globals.is_empty());
                assert_eq!(read(&mut vm.store, x, Int(0))?, Int(7));
            }
        }
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn captured_int_stays_tagged_and_snapshot_preserves_register_order() -> Result<()> {
    let image = Image::load()?;
    for storage in [Storage::Uniform, Storage::Specialized] {
        let mut vm = image.with_dispatch(Dispatch::Indexed, true);
        vm.registry.storage = storage;
        vm.call("saveNumber", &[Int(7), Int(34)])?;
        vm.store.collect(Unit)?;
        let saved = vm.store.roots.globals[SAVED].id();
        let Object::Closure { snapshot, .. } = vm.store.heap.get(saved)? else {
            unreachable!()
        };
        assert_eq!(snapshot[1], Int(34));
        for (reg, n) in [(0, 7), (5, 35)] {
            assert!(
                matches!(vm.store.heap.get(snapshot[reg].id())?, Object::Cell(Int(x)) if *x == n)
            );
        }
        assert_eq!(vm.call("readSaved", &[Int(0)])?, Int(42));
        assert_eq!(vm.store.heap.len(), 4);
        vm.call("clearSaved", &[])?;
        assert_eq!(vm.store.heap.len(), 1);
        let bindings = vm.registry.bindings.as_ref().unwrap();
        for (name, specialized_count) in [("countdown", 2), ("recall", 7), ("rememberNumber", 4)] {
            let (i, p) = image
                .core
                .functions
                .iter()
                .enumerate()
                .find(|(_, p)| p.name == name)
                .unwrap();
            let slots = bindings.slots(i, p.register_count);
            let scanned = slots.tagged().len();
            eprintln!("{name} {storage:?}: {scanned}/{} tagged", slots.len());
            assert_eq!(
                scanned,
                if storage == Storage::Uniform {
                    slots.len()
                } else {
                    specialized_count
                }
            );
        }
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn wrong_return_slot_unwinds_before_retry() -> Result<()> {
    // Corrupt only the destination metadata. The child has already left
    // when the caller detects that its Bool slot cannot hold the returned Int.
    let mut image = Image::load()?;
    let countdown = image
        .core
        .functions
        .iter_mut()
        .find(|p| p.name == "countdown")
        .unwrap();
    let p = std::rc::Rc::make_mut(countdown);
    let word = p.code.iter().find(|word| *word >> 24 == t::CALL).unwrap();
    let dest = (word & 255) as usize;
    p.register_types[dest] = Some(p.types.iter().position(|t| *t == Type::Bool).unwrap() as u16);
    for engine in [Engine::Recursive, Engine::Explicit] {
        let mut vm = image.with_engine(engine, true);
        vm.registry.storage = Storage::Specialized;
        let error = message(vm.call("count", &[Int(3)]).unwrap_err());
        assert!(
            error.contains(&format!("wrong value for scalar R{dest}")),
            "{error}"
        );
        assert!(
            error.contains("called from count at caller.ort:"),
            "{error}"
        );
        assert_eq!(vm.store.roots.stack.len(), 1);
        assert_eq!(vm.store.heap.len(), 1);
        assert_eq!(vm.call("count", &[Int(0)])?, Int(0));
    }
    Ok(())
}

fn backing(s: &Store, raw: Value) -> &[Value] {
    match s.heap.get(raw.id()).unwrap() {
        Object::List(items) | Object::FixedList { items, .. } => items,
        _ => panic!("expected a list backing"),
    }
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn slices_clone_only_the_outer_list() -> Result<()> {
    let image = Image::load()?;
    for storage in [Storage::Uniform, Storage::Specialized] {
        let mut vm = image.with_dispatch(Dispatch::Indexed, true);
        vm.registry.storage = storage;
        let x = list(&mut vm.store, vec![Int(7)])?;
        let y = list(&mut vm.store, vec![Int(8)])?;
        let rows = list(&mut vm.store, vec![x, y])?;
        let view = vm.call("checked", &[rows])?;
        vm.store.slots().push(view);
        let reversed = vm.call("select", &[rows, Int(-1)])?;
        vm.store.slots().push(reversed);
        assert_eq!(backing(&vm.store, reversed).len(), 2);
        assert!(
            message(vm.call("change", &[reversed, Text("bad")]).unwrap_err()).contains("write[0]")
        );
        let child = vm.call("fetch", &[reversed])?;
        vm.store.slots().push(child);
        assert!(
            message(vm.call("change", &[child, Text("bad")]).unwrap_err()).contains("write[0]")
        );
        vm.call("change", &[y, Int(42)])?;
        assert_eq!(vm.call("fetch", &[child])?, Int(42));
        let none = vm.call("portion", &[view, Int(99), Int(-1), Int(-1)])?;
        assert!(backing(&vm.store, none).is_empty());
        vm.call("change", &[y, Text("bad")])?;
        assert!(message(vm.call("fetch", &[reversed]).unwrap_err()).contains("read[0][0]"));
        let err = message(
            vm.call("portion", &[view, Int(-99), Int(99), Int(1)])
                .unwrap_err(),
        );
        assert!(err.contains("read[1][0]"));
        let part = vm.call("portion", &[view, Int(-99), Int(1), Int(1)])?;
        vm.store.slots().push(part);
        let protected = vm.call("fetch", &[part])?;
        vm.store.slots().push(protected);
        assert!(
            message(vm.call("change", &[protected, Text("bad")]).unwrap_err()).contains("write[0]")
        );
        vm.call("change", &[part, Text("free")])?;
        assert_eq!(backing(&vm.store, rows), &[x, y]);
        vm.call("change", &[y, Int(9)])?;
        vm.call("change", &[reversed, x])?;
        assert_eq!(backing(&vm.store, rows), &[x, y]);
        assert!(message(vm.call("select", &[rows, Int(0)]).unwrap_err())
            .contains("slice step cannot be zero"));
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn slice_updates_snapshot_aliases_and_preserve_backing() -> Result<()> {
    let image = Image::load()?;
    for entry in ["splice", "patch"] {
        let mut vm = image.instantiate();
        vm.registry.storage = Storage::Specialized;
        let raw = list(&mut vm.store, vec![Int(1), Int(2), Int(3)])?;
        let rows = list(&mut vm.store, vec![raw])?;
        let view = vm.call("keep", &[rows])?;
        vm.store.slots().push(view);
        let pair = list(&mut vm.store, vec![Int(5), Int(6)])?;
        let empty = list(&mut vm.store, vec![])?;
        vm.call(entry, &[view, Int(99), Int(-99), Int(-1), raw])?;
        assert_eq!(backing(&vm.store, raw), &[Int(3), Int(2), Int(1)]);
        vm.call(entry, &[view, Int(1), Int(0), Int(1), pair])?;
        assert_eq!(
            backing(&vm.store, raw),
            &[Int(3), Int(5), Int(6), Int(2), Int(1)]
        );
        vm.call(entry, &[view, Int(1), Int(-1), Int(1), empty])?;
        assert_eq!(backing(&vm.store, raw), &[Int(3), Int(1)]);
        for (step, msg) in [(2, "extended slice"), (0, "slice step cannot be zero")] {
            let error = message(
                vm.call(entry, &[view, Int(0), Int(2), Int(step), pair])
                    .unwrap_err(),
            );
            assert!(error.contains(msg), "{error}");
            assert_eq!(backing(&vm.store, raw), &[Int(3), Int(1)]);
        }
        assert_eq!(vm.call("fetch", &[view])?, Int(3));
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn bulk_update_checks_both_sides_before_publishing() -> Result<()> {
    let image = Image::load()?;
    let mut vm = image.instantiate();
    let x = list(&mut vm.store, vec![Int(7)])?;
    let y = list(&mut vm.store, vec![Int(8)])?;
    let rows = list(&mut vm.store, vec![x])?;
    let view = vm.call("checked", &[rows])?;
    vm.store.slots().push(view);
    let bad = list(&mut vm.store, vec![y, Text("bad")])?;
    let before = vm.store.heap.len();
    assert!(message(vm.call("fill", &[view, bad]).unwrap_err()).contains("write[1]"));
    assert_eq!(backing(&vm.store, rows), &[x]);
    assert_eq!(vm.store.heap.len(), before);
    let good = list(&mut vm.store, vec![y, x])?;
    vm.call("fill", &[view, good])?;
    let child = vm.call("fetch", &[rows])?;
    assert!(message(vm.call("change", &[child, Text("bad")]).unwrap_err()).contains("write[0]"));
    vm.call("change", &[x, Text("bad")])?;
    let plain = list(&mut vm.store, vec![Int(4)])?;
    assert!(message(vm.call("fill", &[plain, view]).unwrap_err()).contains("read[1][0]"));
    assert_eq!(backing(&vm.store, plain), &[Int(4)]);
    let empty = list(&mut vm.store, vec![])?;
    vm.call("fill", &[view, empty])?;
    let cycle = list(&mut vm.store, vec![rows])?;
    assert!(message(vm.call("fill", &[view, cycle]).unwrap_err()).contains("alias conflict"));
    assert!(backing(&vm.store, rows).is_empty());
    let fixed = vm.call("create", &[])?;
    vm.call("fill", &[fixed, plain])?;
    let invalid = list(&mut vm.store, vec![Int(1), Text("bad")])?;
    assert!(message(vm.call("fill", &[fixed, invalid]).unwrap_err()).contains("write[1]"));
    assert_eq!(backing(&vm.store, fixed), &[Int(4)]);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn iterators_trace_the_snapshot_after_source_clear() -> Result<()> {
    use crate::{Module, Signature, Value as Host};
    let image = Image::load()?;
    let mut reference = Module::load(&fixture("lib.obc"))
        .unwrap()
        .instantiate()
        .unwrap();
    let rows_type = Type::List(Box::new(Type::List(Box::new(Type::Int))));
    let drain = reference
        .bind(
            "drain",
            &Signature {
                params: vec![rows_type.clone(), rows_type],
                result: Type::Int,
            },
        )
        .unwrap();
    let input = Host::List(
        [7, 8, 9]
            .into_iter()
            .map(|n| Host::List(vec![Host::Int(n.into())]))
            .collect(),
    );
    assert_eq!(
        reference
            .call(&drain, &[input, Host::List(vec![])])
            .unwrap(),
        Host::Int(24.into())
    );
    for entry in ["last", "consume"] {
        for storage in [Storage::Uniform, Storage::Specialized] {
            let mut vm = image.with_dispatch(Dispatch::Indexed, true);
            vm.registry.storage = storage;
            let mut children = vec![];
            for n in [7, 8, 9] {
                children.push(list(&mut vm.store, vec![Int(n)])?);
            }
            let rows = list(&mut vm.store, children)?;
            let view = vm.call("checked", &[rows])?;
            *vm.store.slots() = vec![view];
            let empty = list(&mut vm.store, vec![])?;
            let result = vm.call(entry, &[view, empty])?;
            assert!(backing(&vm.store, rows).is_empty());
            if entry == "last" {
                vm.store.slots().push(result);
                assert_eq!(vm.call("fetch", &[result])?, Int(9));
                assert!(
                    message(vm.call("change", &[result, Text("bad")]).unwrap_err())
                        .contains("write[0]")
                );
            } else {
                assert_eq!(result, Int(24));
            }
            vm.store.slots().clear();
            vm.store.collect(Unit)?;
            assert_eq!(vm.store.heap.len(), 1);
        }
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn iterators_check_only_yielded_children_at_yield_time() -> Result<()> {
    let image = Image::load()?;
    let mut vm = image.instantiate();
    let x = list(&mut vm.store, vec![Int(7)])?;
    let y = list(&mut vm.store, vec![Int(8)])?;
    let rows = list(&mut vm.store, vec![x, y])?;
    let view = vm.call("checked", &[rows])?;
    vm.store.slots().push(view);
    let err = message(vm.call("invalidate", &[view, y, Text("bad")]).unwrap_err());
    assert!(err.contains("iterate[1][0]"), "{err}");
    assert_eq!(vm.call("fetch", &[y])?, Text("bad"));
    let first = vm.call("first", &[view])?;
    assert_eq!(vm.call("fetch", &[first])?, Int(7));
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn bulk_update_rejects_incompatible_aliases_across_elements() -> Result<()> {
    let image = Image::load()?;
    let mut vm = image.instantiate();
    let target = list(&mut vm.store, vec![])?;
    let ty = (0..3).fold(Type::Int, |inner, _| Type::List(Box::new(inner)));
    let view = contracts::protect(&mut vm.store, target, &ty, "input")?;
    vm.store.slots().push(view);
    let empty = list(&mut vm.store, vec![])?;
    let nested = list(&mut vm.store, vec![empty])?;
    let rhs = list(&mut vm.store, vec![empty, nested])?;
    // Each item is valid alone. Together they require two incompatible
    // writable types for the same empty list.
    let error = message(vm.call("fill", &[view, rhs]).unwrap_err());
    assert!(
        error.contains("write[0] List[List[Int]] vs write[1][0] List[Int]"),
        "{error}"
    );
    assert!(backing(&vm.store, target).is_empty());
    Ok(())
}

fn packets_image() -> Result<Image> {
    Image::from_fixtures("use_packets.obc", "packets.obc")
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn packet_identity_uses_origin_and_type_arguments_even_without_fields() -> Result<()> {
    let image = packets_image()?;
    let mut vm = image.instantiate();
    let xs = list(&mut vm.store, vec![Int(7)])?;
    let fallback = list(&mut vm.store, vec![Int(8)])?;
    let foreign = vm.call("foreign", &[xs])?;
    vm.store.slots().push(foreign);
    let strings = vm.call("strings", &[])?;
    vm.store.slots().push(strings);
    for (invalid, actual) in [
        (foreign, "other.Packet[List[Int]]"),
        (strings, "packets.Packet[List[String]]"),
    ] {
        let before = vm.registry.calls;
        let err = message(vm.call("take", &[invalid, fallback]).unwrap_err());
        eprintln!("{err}");
        assert!(err.contains("use_packets.ort:8:"));
        assert!(
            err.contains("unpack arg[0]: expected packets.Packet[List[Int]]")
                && err.contains(actual),
            "{err}"
        );
        assert_eq!(vm.registry.calls, before);
    }
    let empty = vm.call("empty", &[])?;
    let selected = vm.call("take", &[empty, fallback])?;
    assert_eq!(vm.call("fetch", &[selected])?, Int(8));
    assert_eq!(vm.call("round", &[xs])?, Int(7));
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn packet_payload_stays_checked_across_escape_and_reentry() -> Result<()> {
    let image = packets_image()?;
    for storage in [Storage::Uniform, Storage::Specialized] {
        let mut vm = image.with_dispatch(Dispatch::Indexed, true);
        vm.registry.storage = storage;
        let xs = list(&mut vm.store, vec![Int(7)])?;
        let fallback = list(&mut vm.store, vec![])?;
        let packet = vm.call("wrap", &[xs])?;
        vm.store.slots().push(packet);
        let view = vm.call("take", &[packet, fallback])?;
        vm.store.slots().push(view);
        assert_ne!(view, xs);
        assert_eq!(vm.call("change", &[view, Int(42)])?, Int(42));
        assert_eq!(vm.call("fetch", &[xs])?, Int(42));
        assert!(message(vm.call("change", &[view, Text("bad")]).unwrap_err()).contains("write[0]"));
        vm.call("change", &[xs, Text("bad")])?;
        assert!(message(vm.call("fetch", &[view]).unwrap_err()).contains("read[0]"));
        let calls = vm.registry.calls;
        let err = message(vm.call("take", &[packet, fallback]).unwrap_err());
        assert!(err.contains("unpack arg[0].Packed[0][0]"), "{err}");
        assert_eq!(vm.registry.calls, calls);
        vm.call("change", &[xs, Int(8)])?;
        assert_eq!(vm.call("take", &[packet, fallback])?, view);

        let fixed = vm.call("fixed", &[])?;
        let child = vm.call("take", &[fixed, fallback])?;
        vm.store.slots().push(child);
        assert!(matches!(
            vm.store.heap.get(child.id())?,
            Object::FixedList { .. }
        ));
        assert!(
            message(vm.call("change", &[child, Text("bad")]).unwrap_err()).contains("write[0]")
        );
        assert_eq!(vm.call("fetch", &[child])?, Int(13));
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn packet_payload_aliases_share_argument_preflight() -> Result<()> {
    let image = packets_image()?;
    let mut vm = image.instantiate();
    let xs = list(&mut vm.store, vec![])?;
    let other = list(&mut vm.store, vec![])?;
    let packet = vm.call("wrap", &[xs])?;
    vm.store.slots().push(packet);
    let calls = vm.registry.calls;
    let err = message(vm.call("clash", &[packet, xs]).unwrap_err());
    assert!(
        err.contains(
            "alias conflict: withOther arg[0].Packed[0] List[Int] vs withOther arg[1] List[String]"
        ),
        "{err}"
    );
    assert_eq!(vm.registry.calls, calls);
    assert_eq!(vm.call("clash", &[packet, other])?, Int(1));
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn packet_traces_its_payload_and_releases_an_unrooted_cycle() -> Result<()> {
    let image = packets_image()?;
    for engine in [Engine::Explicit, Engine::Recursive] {
        let mut vm = image.with_engine(engine, true);
        let xs = list(&mut vm.store, vec![Int(7)])?;
        let packet = vm.call("wrap", &[xs])?;
        *vm.store.slots() = vec![packet];
        vm.store.collect(Unit)?;
        assert_eq!(vm.store.heap.len(), 3);
        let path = vm
            .store
            .heap
            .mark(&vm.store.roots, Unit)?
            .path(xs.id())
            .unwrap();
        eprintln!("{engine:?} packet: {path}");
        assert!(path.contains("payload[0]") && path.contains("target"));
        let fallback = list(&mut vm.store, vec![])?;
        let view = vm.call("take", &[packet, fallback])?;
        *vm.store.slots() = vec![view];
        assert_eq!(vm.store.collect(Unit)?, 2); // packet and fallback
        assert!(matches!(
            vm.store.heap.get(packet.id()),
            Err(Fault::Stale(_))
        ));
        assert_eq!(vm.call("fetch", &[view])?, Int(7));

        // A dynamic alias can create an ill-typed cycle. The collector
        // still traces physical edges, independently of contract checks.
        let cycle = vm.call("wrap", &[xs])?;
        *vm.store.slots() = vec![cycle];
        vm.call("change", &[xs, cycle])?;
        vm.store.collect(Unit)?;
        assert_eq!(vm.store.heap.len(), 3);
        vm.store.slots().clear();
        assert_eq!(vm.store.collect(Unit)?, 3);
        assert_eq!(vm.store.heap.len(), 0);
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn wrong_packet_constructor_rejected_before_initialization() -> Result<()> {
    let mut image = packets_image()?;
    let symbol = |p: &TypedProto| {
        p.code
            .iter()
            .find(|w| **w >> 24 == t::NEW_ADT)
            .unwrap()
            .to_be_bytes()[2]
    };
    let foreign = symbol(
        image
            .core
            .functions
            .iter()
            .find(|p| p.name == "packOther")
            .unwrap(),
    );
    let p = std::rc::Rc::make_mut(
        image
            .core
            .functions
            .iter_mut()
            .find(|p| p.name == "pack")
            .unwrap(),
    );
    assert_ne!(symbol(p), foreign);
    let word = p.code.iter_mut().find(|w| **w >> 24 == t::NEW_ADT).unwrap();
    *word = (*word & !0xff00) | (u32::from(foreign) << 8);
    let mut vm = image.instantiate();
    let err = message(vm.call("empty", &[]).unwrap_err());
    assert!(
        err.contains("constructor and destination declaration disagree")
            && err.contains("packets:5:"),
        "{err}"
    );
    assert!(vm.registry.bindings.is_none());
    assert_eq!(vm.registry.initializations, 0);
    assert_eq!(vm.store.heap.len(), 0);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn packet_roundtrip_matches_production_typed_vm() -> Result<()> {
    use crate::{Module, Signature, Value as Host};
    let image = packets_image()?;
    let mut vm = image.instantiate();
    let mut reference = Module::load(&fixture("packets.obc"))
        .unwrap()
        .instantiate()
        .unwrap();
    let f = reference
        .bind(
            "roundtrip",
            &Signature {
                params: vec![Type::List(Box::new(Type::Int))],
                result: Type::Int,
            },
        )
        .unwrap();
    for n in [7, 0, -42] {
        let xs = list(&mut vm.store, vec![Int(n)])?;
        let Int(result) = vm.call("round", &[xs])? else {
            panic!("expected Int")
        };
        let expected = reference
            .call(&f, &[Host::List(vec![Host::Int(n.into())])])
            .unwrap();
        assert_eq!(Host::Int(result.into()), expected);
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn packet_opcodes_protect_fields_independently_of_argument_checks() -> Result<()> {
    let image = packets_image()?;
    let mut vm = image.instantiate();
    image.bind(&mut vm.store, &mut vm.registry)?;
    let xs = list(&mut vm.store, vec![Int(5)])?;
    let fallback = list(&mut vm.store, vec![])?;
    // Enter typed frames directly so argument conversion cannot hide a
    // missing NEW_ADT wrapper or catch the bad element before ADT_FIELD.
    let run = |vm: &mut Instance<'_>, name: &str, args: &[Value]| {
        let index = image
            .core
            .functions
            .iter()
            .position(|p| p.name == name)
            .unwrap();
        vm.registry.engine.run(
            &mut vm.store,
            &image.core,
            vm.registry.bindings.as_ref().unwrap(),
            Some(index),
            args,
        )
    };
    let packet = run(&mut vm, "pack", &[xs])?;
    vm.store.slots().push(packet);
    let Object::Adt { payload, .. } = vm.store.heap.get(packet.id())? else {
        panic!("expected packet")
    };
    assert!(
        matches!(vm.store.heap.get(payload[0].id())?, Object::View { target,.. } if *target == xs.id())
    );
    vm.call("change", &[xs, Text("bad")])?;
    let err = message(run(&mut vm, "unpack", &[packet, fallback]).unwrap_err());
    assert!(
        err.contains("Packed[0][0]") && err.contains("packets:10:"),
        "{err}"
    );
    assert_eq!(vm.store.roots.stack.len(), 1);
    vm.call("change", &[xs, Int(6)])?;
    let child = run(&mut vm, "unpack", &[packet, fallback])?;
    assert_eq!(vm.call("fetch", &[child])?, Int(6));
    Ok(())
}

#[path = "integer_tests.rs"]
mod integer_tests;
