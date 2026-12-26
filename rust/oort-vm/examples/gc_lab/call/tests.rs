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
        snapshot: vec![view],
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
    assert!(vm.registry.exports.is_empty());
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
    assert!(vm.registry.exports.is_empty());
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
    *std::rc::Rc::make_mut(proto).code.last_mut().unwrap() = t::JMP << 24;
    let mut vm = image.instantiate();
    let x = list(&mut vm.store, vec![Int(7)])?;
    assert!(
        message(vm.call("run", &[x]).unwrap_err()).contains("unsupported typed function inspect")
    );
    assert_eq!(vm.registry.initializations, 0);
    assert_eq!(read(&mut vm.store, x, Int(0))?, Int(7));
    Ok(())
}
