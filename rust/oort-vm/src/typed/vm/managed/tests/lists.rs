//! Real typed list instructions. Keep host roots explicit: a Rust local
//! holding a handle cannot save an object from a collection.
use super::*;

fn pin(vm: &mut TypedVm, value: &T) -> TResult<()> {
    vm.pool
        .gc
        .as_mut()
        .unwrap()
        .store
        .push(Scope::new(Kind::Host, "list", vec![root(value)]))
        .map_err(fault)
}

fn unpin(vm: &mut TypedVm) -> TResult<()> {
    vm.pool
        .gc
        .as_mut()
        .unwrap()
        .store
        .leave(Ok(V::Unit))
        .map_err(fault)?;
    empty(vm);
    Ok(())
}

fn list_cycle(vm: &TypedVm, value: &T) -> TResult<(Id, Id)> {
    let gc = vm.pool.managed();
    let list = root(value).id();
    let closure = gc.items(list)?[0].id();
    let Object::Closure { snapshot, .. } = gc.store.heap.get(closure).map_err(fault)? else {
        panic!("list must contain a closure");
    };
    let cell = snapshot.iter().filter_map(|v| v.reference()).find(|id|
        matches!(gc.store.heap.get(*id), Ok(Object::Cell(V::Ref(target))) if *target == list)
    ).expect("closure must capture this very list");
    assert_eq!(gc.store.heap.len(), 3);
    Ok((closure, cell))
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn dropping_the_list_collects_the_whole_cycle() -> TResult<()> {
    let m = load("lists.obc")?;
    let mut rc = TypedVm::create(&m, true);
    let mut original = ExecutionStats::default();
    let probe = function(&rc, "probe");
    assert_eq!(integer(rc.invoke(probe, &[], &mut original)?)?, 8.into());

    #[cfg(feature = "gc-lab-heap")]
    let before = live();
    let mut vm = TypedVm::with_gc(&m)?;
    let mut managed = ExecutionStats::default();
    assert_eq!(integer(vm.invoke(probe, &[], &mut managed)?)?, 8.into());
    assert_eq!(original, managed);
    empty(&vm);
    let baseline = vm.pool.managed().store.reclaimed;
    for _ in 0..1000 {
        let fs = invoke(&mut vm, "make", &[])?;
        let (closure, cell) = list_cycle(&vm, &fs)?;
        // read takes over the only root. Its integer result holds no IDs.
        assert_eq!(integer(invoke(&mut vm, "read", &[fs])?)?, 8.into());
        stale(&vm, closure);
        stale(&vm, cell);
        empty(&vm);
    }
    let reclaimed = vm.pool.managed().store.reclaimed - baseline;
    assert_eq!(reclaimed, 3000);
    drop(vm);
    #[cfg(feature = "gc-lab-heap")]
    {
        let retained = live() - before;
        eprintln!("typed list cycles: reclaimed={reclaimed}, after drop={retained} B");
        assert_eq!(retained, 0);
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn overwrite_releases_only_unreachable_objects() -> TResult<()> {
    let m = load("lists.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let fs = invoke(&mut vm, "make", &[])?;
    let (closure, cell) = list_cycle(&vm, &fs)?;
    pin(&mut vm, &fs)?;
    let read = function(&vm, "read");
    let clear = function(&vm, "clear");
    let args = std::slice::from_ref(&fs);
    assert_eq!(integer(vm.invoke(read, args, &mut ())?)?, 8.into());
    // Updating the other element is visible through the captured alias.
    vm.invoke(clear, &[fs.clone(), T::Int((-1).into())], &mut ())?;
    assert_eq!(integer(vm.invoke(read, args, &mut ())?)?, 1.into());
    assert_eq!(list_cycle(&vm, &fs)?, (closure, cell));
    vm.invoke(clear, &[fs.clone(), T::Int(0.into())], &mut ())?;
    stale(&vm, closure);
    stale(&vm, cell);
    assert_eq!(vm.pool.managed().store.heap.len(), 1);
    assert_eq!(integer(vm.invoke(read, args, &mut ())?)?, 0.into());
    unpin(&mut vm)?;

    // The caller has already loaded the closure when clear() overwrites it.
    let fs = invoke(&mut vm, "make", &[])?;
    assert_eq!(integer(invoke(&mut vm, "keep", &[fs])?)?, 8.into());
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn shared_rows_big_elements_and_failed_writes() -> TResult<()> {
    let m = load("lists.obc")?;
    let n = BigInt::from(1) << 100usize;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let rows = function(&vm, "rows");
    let update = function(&vm, "update");
    let xs = vm.invoke(rows, &[T::Int(n.clone())], &mut ())?;
    let other = rc.invoke(rows, &[T::Int(n.clone())], &mut ())?;
    pin(&mut vm, &xs)?;
    let gc = vm.pool.managed();
    let outer = gc.items(root(&xs).id())?;
    assert_eq!(outer[0], outer[1]);
    let inner = outer[0].id();
    let old = gc.items(inner)?[1].id();
    assert_eq!(gc.store.heap.len(), 4);
    for i in [BigInt::from(2), (-3).into(), n.clone()] {
        let args = |row: &T| [row.clone(), T::Int(i.clone()), T::Int(n.clone())];
        let expected = rc.invoke(update, &args(&other), &mut ()).err().unwrap();
        let err = vm.invoke(update, &args(&xs), &mut ()).err().unwrap();
        assert_eq!(err, expected);
        let gc = vm.pool.managed();
        assert_eq!(gc.items(inner)?[1].id(), old);
        assert_eq!(gc.store.heap.len(), 4);
        assert_eq!(gc.store.roots.stack.len(), 1);
    }
    let new: BigInt = &n * 3;
    let args = |row: T| [row, T::Int((-1).into()), T::Int(new.clone())];
    assert_eq!(integer(rc.invoke(update, &args(other), &mut ())?)?, new);
    assert_eq!(integer(vm.invoke(update, &args(xs), &mut ())?)?, new);
    stale(&vm, old);
    assert_eq!(vm.pool.managed().store.heap.len(), 4);
    unpin(&mut vm)
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn missing_list_handoff_and_foreign_aliases() -> TResult<()> {
    let m = load("lists.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    vm.pool.gc.as_mut().unwrap().omit_return = true;
    let err = invoke(&mut vm, "make", &[]).err().unwrap();
    assert!(err.contains("Stale("), "{err}");
    empty(&vm);
    vm.pool.gc.as_mut().unwrap().omit_return = false;
    let mut other = TypedVm::with_gc(&m)?;
    let foreign = invoke(&mut other, "make", &[])?;
    let plain = T::List(Rc::new(RefCell::new(vec![])));
    for (value, reason) in [(foreign, "Foreign("), (plain, "unsupported argument")] {
        let err = invoke(&mut vm, "read", &[value]).err().unwrap();
        assert!(err.contains(reason), "{err}");
        empty(&vm);
    }
    let fs = invoke(&mut vm, "make", &[])?;
    assert_eq!(
        integer(invoke(&mut vm, "read", std::slice::from_ref(&fs))?)?,
        8.into()
    );
    let err = invoke(&mut vm, "read", &[fs]).err().unwrap();
    assert!(err.contains("Stale("), "{err}");
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn global_list_survives_until_replaced() -> TResult<()> {
    let m = load("lists.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    assert_eq!(integer(vm.execute_main(&mut ())?)?, 8.into());
    let Some(GlobalSlot::Value(i)) = vm.globals.lookup("saved") else {
        panic!("missing global list");
    };
    let old = vm.globals.values.borrow()[i].clone();
    let (closure, cell) = list_cycle(&vm, &old)?;
    assert_eq!(integer(invoke(&mut vm, "readSaved", &[])?)?, 8.into());
    invoke(&mut vm, "reset", &[])?;
    for id in [root(&old).id(), closure, cell] {
        stale(&vm, id);
    }
    assert_eq!(vm.pool.managed().store.heap.len(), 1);
    assert_eq!(integer(invoke(&mut vm, "readSaved", &[])?)?, 0.into());
    Ok(())
}
