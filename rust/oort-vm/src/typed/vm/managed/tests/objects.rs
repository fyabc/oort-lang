//! Real typed constructors, field access and bound calls with forced collection.
use super::*;

fn make(vm: &mut TypedVm, n: i64) -> TResult<T> {
    invoke(vm, "make", &[T::Int(n.into())])
}

fn data(vm: &TypedVm, id: Id) -> TResult<Id> {
    Ok(vm.pool.managed().instance(id)?.field("data").unwrap().id())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn escaped_method_keeps_receiver_and_dispatches_super() -> TResult<()> {
    let m = load("objects.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let mut original = ExecutionStats::default();
    let mut managed = ExecutionStats::default();
    assert_eq!(integer(rc.execute_main(&mut original)?)?, 22.into());
    assert_eq!(integer(vm.execute_main(&mut managed)?)?, 22.into());
    assert_eq!(original, managed);
    assert_eq!(managed.allocations.objects, 1);
    empty(&vm);

    // Double inherits bump. Its read override calls super.read on the same object.
    let f = invoke(&mut vm, "method", &[T::Int(4.into())])?;
    let receiver = root(&f).id();
    let row = data(&vm, receiver)?;
    assert_eq!(&*vm.pool.managed().instance(receiver)?.name, "Double");
    pin(&mut vm, &f)?;
    let apply = function(&vm, "apply");
    for n in [10, 12] {
        let answer = vm.invoke(apply, std::slice::from_ref(&f), &mut ())?;
        assert_eq!(integer(answer)?, n.into());
        assert_eq!(data(&vm, receiver)?, row);
        assert_eq!(vm.pool.managed().store.heap.len(), 2);
    }
    unpin(&mut vm)?;
    stale(&vm, receiver);
    stale(&vm, row);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn replacing_fields_releases_only_the_previous_targets() -> TResult<()> {
    let m = load("objects.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let owner = make(&mut vm, 1)?;
    let id = root(&owner).id();
    pin(&mut vm, &owner)?;
    let args = std::slice::from_ref(&owner);
    let old = data(&vm, id)?;
    let replace = function(&vm, "replace");
    vm.invoke(replace, &[owner.clone(), T::Int(42.into())], &mut ())?;
    stale(&vm, old);
    let current = data(&vm, id)?;
    let make = function(&vm, "make");
    let target = vm.invoke(make, &[T::Int(7.into())], &mut ())?;
    let receiver = root(&target).id();
    let row = data(&vm, receiver)?;
    let connect = function(&vm, "connect");
    vm.invoke(connect, &[owner.clone(), target], &mut ())?;
    let gc = vm.pool.managed();
    assert_eq!(gc.store.heap.len(), 4);
    assert!(matches!(gc.instance(id)?.field("hook"), Some(V::Bound(_, r)) if r == receiver));
    let run = function(&vm, "run");
    assert_eq!(integer(vm.invoke(run, args, &mut ())?)?, 8.into());
    let reset = function(&vm, "reset");
    vm.invoke(reset, args, &mut ())?;
    stale(&vm, receiver);
    stale(&vm, row);
    assert_eq!(vm.pool.managed().store.heap.len(), 2);
    assert_eq!(integer(vm.invoke(run, args, &mut ())?)?, 0.into());
    let read = function(&vm, "read");
    assert_eq!(integer(vm.invoke(read, args, &mut ())?)?, 42.into());
    assert_eq!(data(&vm, id)?, current);
    unpin(&mut vm)
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn stored_methods_share_a_receiver_and_keep_distinct_indices() -> TResult<()> {
    let m = load("objects.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let c = make(&mut vm, 7)?;
    let id = root(&c).id();
    let fs = invoke(&mut vm, "save", &[c])?;
    let gc = vm.pool.managed();
    let [V::Bound(bump, first), V::Bound(read, second)] = gc.items(root(&fs).id())? else {
        panic!("expected two bound methods")
    };
    assert_eq!((*first, *second), (id, id));
    assert_ne!(bump, read);
    assert_eq!(gc.store.heap.len(), 3);
    // The list alone keeps the counter and its data alive.
    assert_eq!(integer(invoke(&mut vm, "replay", &[fs])?)?, 16.into());
    stale(&vm, id);
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn mutual_fields_survive_then_release_one_instance_at_a_time() -> TResult<()> {
    let m = load("objects.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let n = BigInt::from(1) << 100usize;
    let a = invoke(&mut vm, "pair", &[T::Int(n.clone())])?;
    let first = root(&a).id();
    pin(&mut vm, &a)?;
    let args = std::slice::from_ref(&a);
    let gc = vm.pool.managed();
    let second = gc.instance(first)?.field("next").unwrap().id();
    assert_ne!(first, second);
    assert_eq!(gc.instance(second)?.field("next"), Some(V::Ref(first)));
    let value = gc.instance(second)?.field("value").unwrap().id();
    assert_eq!(gc.store.heap.len(), 4);
    let total = function(&vm, "total");
    assert_eq!(integer(vm.invoke(total, args, &mut ())?)?, &n + &n + 1);
    let cut = function(&vm, "cut");
    vm.invoke(cut, args, &mut ())?;
    stale(&vm, second);
    stale(&vm, value);
    assert_eq!(vm.pool.managed().store.heap.len(), 2);
    assert_eq!(integer(vm.invoke(total, args, &mut ())?)?, &n + &n);
    unpin(&mut vm)?;
    stale(&vm, first);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn closure_capturing_bound_method_forms_a_longer_cycle() -> TResult<()> {
    let m = load("objects.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let c = make(&mut vm, 7)?;
    pin(&mut vm, &c)?;
    let args = std::slice::from_ref(&c);
    let wrap = function(&vm, "wrap");
    vm.invoke(wrap, args, &mut ())?;
    let gc = vm.pool.managed();
    let receiver = root(&c).id();
    let hook = gc.instance(receiver)?.field("hook").unwrap().id();
    let Object::Closure { snapshot, .. } = gc.store.heap.get(hook).map_err(fault)? else {
        panic!("expected a closure in hook")
    };
    assert!(snapshot.iter().any(|v| matches!(v, V::Ref(id)
        if matches!(gc.store.heap.get(*id), Ok(Object::Cell(V::Bound(_, r))) if *r == receiver))));
    let run = function(&vm, "run");
    assert_eq!(integer(vm.invoke(run, args, &mut ())?)?, 8.into());
    unpin(&mut vm)?;
    stale(&vm, hook);
    stale(&vm, receiver);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn inline_capture_preserves_lookup_temporaries_until_overwrite() -> TResult<()> {
    let m = load("objects.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let c = make(&mut vm, 7)?;
    pin(&mut vm, &c)?;
    let args = std::slice::from_ref(&c);
    let wrap = function(&vm, "inlineWrap");
    vm.invoke(wrap, args, &mut ())?;
    let gc = vm.pool.managed();
    let id = root(&c).id();
    let hook = gc.instance(id)?.field("hook").unwrap().id();
    let Object::Closure { snapshot, .. } = gc.store.heap.get(hook).map_err(fault)? else {
        panic!("expected a closure")
    };
    // A register may be read by an inner closure after the caller has returned.
    for &value in snapshot {
        gc.decode(value)?;
    }
    let run = function(&vm, "run");
    assert_eq!(integer(vm.invoke(run, args, &mut ())?)?, 8.into());
    let reset = function(&vm, "reset");
    vm.invoke(reset, args, &mut ())?;
    stale(&vm, hook);
    assert_eq!(vm.pool.managed().store.heap.len(), 2);
    unpin(&mut vm)
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn missing_receiver_handoff_and_invalid_arguments() -> TResult<()> {
    let m = load("objects.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut other = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let c = make(&mut vm, 7)?;
    let id = root(&c).id();
    let args = std::slice::from_ref(&c);
    let err = invoke(&mut other, "read", args).err().unwrap();
    assert!(err.contains("Foreign("), "{err}");
    assert!(invoke(&mut rc, "read", args).is_err());
    let plain = make(&mut rc, 4)?;
    assert!(invoke(&mut vm, "read", &[plain]).is_err());
    vm.pool.gc.as_mut().unwrap().omit_return = true;
    // bind has no nested guest call. Its only return root is the receiver.
    let err = invoke(&mut vm, "bind", &[c]).err().unwrap();
    assert!(err.contains("Stale("), "{err}");
    stale(&vm, id);
    empty(&vm);
    vm.pool.gc.as_mut().unwrap().omit_return = false;
    let c = make(&mut vm, 7)?;
    let f = invoke(&mut vm, "bind", &[c])?;
    let args = std::slice::from_ref(&f);
    let err = invoke(&mut other, "apply", args).err().unwrap();
    assert!(err.contains("Foreign("), "{err}");
    empty(&other);
    assert_eq!(integer(invoke(&mut vm, "apply", args)?)?, 8.into());
    empty(&vm);
    let err = invoke(&mut vm, "apply", args).err().unwrap();
    assert!(err.contains("Stale("), "{err}");
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn failed_initializer_and_method_unwind_without_losing_host_roots() -> TResult<()> {
    let m = load("objects.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    // Gate has stored its own method before the division fails.
    let err = invoke(&mut vm, "build", &[T::Int(0.into())]).err().unwrap();
    assert!(
        err.contains("division or modulo by zero") && err.contains("build"),
        "{err}"
    );
    empty(&vm);
    assert_eq!(
        integer(invoke(&mut vm, "build", &[T::Int(2.into())])?)?,
        3.into()
    );
    empty(&vm);
    let c = invoke(&mut vm, "ring", &[])?;
    pin(&mut vm, &c)?;
    let broken = function(&vm, "broken");
    let err = vm
        .invoke(broken, &[c.clone(), T::Int(0.into())], &mut ())
        .err()
        .unwrap();
    assert!(err.contains("division or modulo by zero"), "{err}");
    assert!(vm.pool.frames.iter().all(Vec::is_empty));
    assert_eq!(vm.pool.managed().store.roots.stack.len(), 1);
    assert_eq!(vm.pool.managed().store.heap.len(), 2);
    let run = function(&vm, "run");
    // The first call mutated 7 to 8 before the failure.
    assert_eq!(integer(vm.invoke(run, &[c], &mut ())?)?, 9.into());
    unpin(&mut vm)
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn repeated_self_bound_cycles_release_the_instance_and_its_data() -> TResult<()> {
    let m = load("objects.obc")?;
    #[cfg(feature = "gc-lab-heap")]
    let before = live();
    let mut vm = TypedVm::with_gc(&m)?;
    for _ in 0..1000 {
        let c = invoke(&mut vm, "ring", &[])?;
        let id = root(&c).id();
        let row = data(&vm, id)?;
        let gc = vm.pool.managed();
        assert!(matches!(gc.instance(id)?.field("hook"), Some(V::Bound(_, r)) if r == id));
        assert_eq!(gc.store.heap.len(), 2);
        assert_eq!(integer(invoke(&mut vm, "run", &[c])?)?, 8.into());
        stale(&vm, id);
        stale(&vm, row);
        empty(&vm);
    }
    let reclaimed = vm.pool.managed().store.reclaimed;
    assert_eq!(reclaimed, 2000);
    drop(vm);
    #[cfg(feature = "gc-lab-heap")]
    {
        let retained = live() - before;
        eprintln!("typed object cycles: reclaimed={reclaimed}, after drop={retained} B");
        assert_eq!(retained, 0);
    }
    Ok(())
}
