//! Exercise real STORE_G / LOAD_G instructions, not direct table updates.
use super::*;

fn instance(m: &TypedModule) -> TResult<TypedVm> {
    let mut vm = TypedVm::with_gc(m)?;
    assert!(matches!(vm.execute_main(&mut ())?, T::Unit));
    empty(&vm);
    Ok(vm)
}

fn invoke(vm: &mut TypedVm, name: &str, args: &[T]) -> TResult<T> {
    let index = function(vm, name);
    let result = vm.invoke(index, args, &mut ());
    if let Some(gc) = &vm.pool.gc {
        assert!(gc.store.roots.stack.is_empty());
    }
    assert!(vm.pool.frames.iter().all(Vec::is_empty));
    result
}

fn action(vm: &mut TypedVm, name: &str) -> TResult<()> {
    assert!(matches!(invoke(vm, name, &[])?, T::Unit));
    Ok(())
}

fn read(vm: &mut TypedVm, name: &str) -> TResult<i64> {
    Ok(integer(invoke(vm, name, &[])?)?.to_i64().unwrap())
}

fn saved(vm: &TypedVm) -> (usize, Id) {
    let Some(GlobalSlot::Value(slot)) = vm.globals.lookup("saved") else {
        panic!("missing saved slot");
    };
    (slot, root(&vm.globals.values.borrow()[slot]).id())
}

fn remember(vm: &mut TypedVm, n: i64) -> TResult<Id> {
    assert!(matches!(
        invoke(vm, "remember", &[T::Int(n.into())])?,
        T::Unit
    ));
    let (slot, id) = saved(vm);
    let s = &vm.pool.managed().store;
    let marks = s.heap.mark(&s.roots, V::Unit).map_err(fault)?;
    assert_eq!(marks.path(id), Some(format!("global[{slot}] -> {id}")));
    let Object::Closure { snapshot, .. } = s.heap.get(id).map_err(fault)? else {
        panic!("expected saved closure");
    };
    assert!(snapshot
        .iter()
        .filter_map(|v| v.reference())
        .any(|cell| matches!(s.heap.get(cell), Ok(Object::Cell(V::Ref(f))) if *f == id)));
    Ok(id)
}

fn stale(vm: &TypedVm, id: Id) {
    assert!(matches!(
        vm.pool.managed().store.heap.get(id),
        Err(Fault::Stale(_))
    ));
}

fn cached_reader(vm: &TypedVm) -> CachedGlobal {
    let reader = &vm.functions[function(vm, "read")];
    let load = reader
        .proto
        .code
        .iter()
        .find(|w| **w >> 24 == LOAD_G)
        .unwrap();
    reader.globals[(load & 0xffff) as usize].get().unwrap()
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --closures-only"]
fn overwrite_reclaims_before_another_load() -> TResult<()> {
    let mut vm = TypedVm::with_gc(&load("globals.obc")?)?;
    // Preflight knows saved is declared, but only main may initialize it.
    let err = read(&mut vm, "read").unwrap_err();
    assert!(err.contains("unknown name 'saved'"), "{err}");
    empty(&vm);
    vm.execute_main(&mut ())?;
    let old = remember(&mut vm, 40)?;
    let slot = saved(&vm).0;
    assert_eq!(read(&mut vm, "read")?, 41);
    assert_eq!(read(&mut vm, "read")?, 42);
    let cache = cached_reader(&vm);
    assert!(matches!(cache.target, GlobalSlot::Value(i) if i == slot));
    assert_eq!(cache.version, vm.globals.version());

    let new = remember(&mut vm, 90)?;
    assert_ne!(old, new);
    assert_eq!(saved(&vm).0, slot);
    assert_eq!(cached_reader(&vm).version, cache.version);
    assert_ne!(vm.globals.version(), cache.version);
    stale(&vm, old);
    assert_eq!(vm.pool.managed().store.heap.len(), 3);
    assert_eq!(read(&mut vm, "read")?, 91);
    action(&mut vm, "forget")?;
    stale(&vm, new);
    empty(&vm);
    assert_eq!(read(&mut vm, "read")?, 0);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --closures-only"]
fn global_and_suspended_frame_aliases() -> TResult<()> {
    let mut vm = instance(&load("globals.obc")?)?;
    let id = remember(&mut vm, 10)?;
    action(&mut vm, "keep")?;
    assert_eq!(read(&mut vm, "read")?, 11);
    action(&mut vm, "forget")?;
    assert_eq!(read(&mut vm, "readAlias")?, 12);
    action(&mut vm, "releaseAlias")?;
    stale(&vm, id);
    empty(&vm);

    let id = remember(&mut vm, 20)?;
    // forget() collects on return. Only the paused caller still owns held.
    assert_eq!(read(&mut vm, "holdWhileClearing")?, 21);
    stale(&vm, id);
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --closures-only"]
fn shared_code_has_independent_roots_even_after_failure() -> TResult<()> {
    let m = load("globals.obc")?;
    let mut a = instance(&m)?;
    let mut b = instance(&m)?;
    let old = remember(&mut a, 10)?;
    let other = remember(&mut b, 50)?;
    assert_eq!(saved(&a).0, saved(&b).0);
    assert!(matches!(
        a.pool.managed().store.heap.get(other),
        Err(Fault::Foreign(_))
    ));
    let zero = [T::Int(0.into())];
    let mut rc = TypedVm::create(&m, true);
    rc.execute_main(&mut ())?;
    let expected = invoke(&mut rc, "replaceThenFail", &zero).err().unwrap();
    let err = invoke(&mut a, "replaceThenFail", &zero).err().unwrap();
    assert!(err.contains("division or modulo by zero"), "{err}");
    assert_eq!(err, expected);
    assert_eq!(read(&mut rc, "read")?, 1);
    stale(&a, old);
    assert_eq!(read(&mut a, "read")?, 1);
    assert_eq!(read(&mut b, "read")?, 51);
    drop(a);
    let mut c = instance(&m)?;
    assert_eq!(read(&mut c, "read")?, 0);
    assert_eq!(read(&mut b, "read")?, 52);
    action(&mut b, "forget")?;
    empty(&b);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --closures-only"]
fn omitting_the_table_loses_the_only_root() -> TResult<()> {
    let mut vm = instance(&load("globals.obc")?)?;
    let id = remember(&mut vm, 7)?;
    let s = &mut vm.pool.gc.as_mut().unwrap().store;
    assert_eq!(s.collect(V::Unit).map_err(fault)?, 0);
    let table = s.roots.instance.take();
    assert_eq!(s.collect(V::Unit).map_err(fault)?, 3);
    s.roots.instance = table;
    assert!(matches!(s.collect(V::Unit), Err(Fault::Stale(i)) if i == id));
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --closures-only"]
fn repeated_replacement_keeps_one_cycle_until_drop() -> TResult<()> {
    let m = load("globals.obc")?;
    #[cfg(feature = "gc-lab-heap")]
    let before = live();
    let mut vm = instance(&m)?;
    for i in 0..1000 {
        remember(&mut vm, i)?;
        let store = &vm.pool.managed().store;
        assert_eq!(store.heap.len(), 3);
        assert_eq!(store.reclaimed, 3 * i as usize);
    }
    assert_eq!(read(&mut vm, "read")?, 1000);
    // Leave the last cycle rooted. Dropping the VM must free it and the table.
    let store = &vm.pool.managed().store;
    eprintln!(
        "typed globals: reclaimed={}, live before drop={}",
        store.reclaimed,
        store.heap.len()
    );
    drop(vm);
    #[cfg(feature = "gc-lab-heap")]
    {
        let retained = live() - before;
        eprintln!("typed globals: after drop={retained} B");
        assert_eq!(retained, 0);
    }
    Ok(())
}
