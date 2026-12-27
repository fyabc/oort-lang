//! Native sorted and nested key callbacks in the real typed dispatch loop.
use super::*;

fn native_sort(vm: &mut TypedVm, args: &[T]) -> TResult<T> {
    call::<false>(
        &vm.functions,
        &vm.globals,
        &vm.adt_decls,
        &mut Run::new(&mut vm.pool, &mut ()),
        T::Native(TypedNative::Sorted),
        args,
    )
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn native_scope_alone_protects_the_key_closure() -> TResult<()> {
    let m = load("sorting.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let xs = invoke(&mut vm, "rows", &[])?;
    pin(&mut vm, &xs)?;
    let key = vm.invoke(function(&vm, "keyFor"), &[T::Int(10.into())], &mut ())?;
    let closure = root(&key).id();
    // Only xs is pinned. No suspended guest caller retains the key.
    let result = native_sort(&mut vm, &[xs, key])?;
    stale(&vm, closure);
    let digits = function(&vm, "digits");
    assert_eq!(integer(vm.invoke(digits, &[result], &mut ())?)?, 321.into());
    assert_eq!(vm.pool.managed().store.heap.len(), 4);
    unpin(&mut vm)
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn nested_sort_keeps_processed_and_pending_rows() -> TResult<()> {
    let m = load("sorting.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let mut original = ExecutionStats::default();
    let mut managed = ExecutionStats::default();
    assert_eq!(integer(rc.execute_main(&mut original)?)?, 123.into());
    assert_eq!(integer(vm.execute_main(&mut managed)?)?, 123.into());
    assert_eq!(managed, original);
    assert_eq!(managed.native_calls, 4);
    empty(&vm);

    // Call rows separately so the frame that built the rows is already gone.
    let xs = invoke(&mut vm, "rows", &[])?;
    let source = root(&xs).id();
    let rows = vm.pool.managed().items(source)?.to_vec();
    let result = invoke(&mut vm, "rank", &[xs, T::Bool(false)])?;
    stale(&vm, source);
    let gc = vm.pool.managed();
    assert_eq!(gc.store.heap.len(), 4);
    assert_eq!(gc.items(root(&result).id())?, &[rows[1], rows[2], rows[0]]);
    assert_eq!(integer(invoke(&mut vm, "digits", &[result])?)?, 123.into());
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn reverse_is_stable_with_large_keys_and_inline_capture() -> TResult<()> {
    let m = load("sorting.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let xs = invoke(&mut vm, "rows", &[])?;
    let rows = vm.pool.managed().items(root(&xs).id())?.to_vec();
    let offset = BigInt::from(1) << 100usize;
    let result = invoke(&mut vm, "stable", &[xs, T::Int(offset)])?;
    let gc = vm.pool.managed();
    // 3 and 1 have equal keys, both smaller than the key for 2.
    assert_eq!(gc.items(root(&result).id())?, &[rows[2], rows[0], rows[1]]);
    assert_eq!(gc.store.heap.len(), 4);
    assert_eq!(integer(invoke(&mut vm, "digits", &[result])?)?, 231.into());
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn missing_snapshot_or_result_is_detected() -> TResult<()> {
    let m = load("sorting.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    // Row 0 is needed again for the final list. Row 2 is needed by a
    // later callback. Neither is reachable through xs after its replacement.
    for i in [0, 2] {
        let xs = invoke(&mut vm, "rows", &[])?;
        vm.pool.gc.as_mut().unwrap().omit_sort_item = Some(i);
        let err = invoke(&mut vm, "rank", &[xs, T::Bool(false)])
            .err()
            .unwrap();
        assert!(err.contains("Stale("), "{err}");
        empty(&vm);
    }
    vm.pool.gc.as_mut().unwrap().omit_sort_item = None;
    let xs = invoke(&mut vm, "numbers", &[T::Int(3.into())])?;
    vm.pool.gc.as_mut().unwrap().omit_return = true;
    // Call the native directly so there is no guest return that could
    // trigger the same fault instead of the native handoff.
    let err = native_sort(&mut vm, &[xs]).err().unwrap();
    assert!(err.contains("Stale("), "{err}");
    empty(&vm);
    vm.pool.gc.as_mut().unwrap().omit_return = false;
    assert_eq!(integer(vm.execute_main(&mut ())?)?, 123.into());
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn nested_failure_keeps_host_and_mutations_then_retries() -> TResult<()> {
    let m = load("sorting.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let other = invoke(&mut rc, "rows", &[])?;
    let expected = invoke(&mut rc, "rank", &[other, T::Bool(true)])
        .err()
        .unwrap();
    assert!(
        expected.contains("division or modulo by zero")
            && expected.contains("called from <lambda:")
            && expected.contains("called from rank"),
        "{expected}"
    );
    let rank = function(&vm, "rank");
    let xs = invoke(&mut vm, "rows", &[])?;
    let source = root(&xs).id();
    let rows = vm.pool.managed().items(source)?.to_vec();
    pin(&mut vm, &xs)?;
    let err = vm
        .invoke(rank, &[xs.clone(), T::Bool(true)], &mut ())
        .err()
        .unwrap();
    assert_eq!(err, expected);
    let gc = vm.pool.managed();
    assert_eq!(gc.store.roots.stack.len(), 1);
    assert!(matches!(gc.store.roots.stack[0].kind, Kind::Host));
    assert!(vm.pool.frames.iter().all(Vec::is_empty));
    for row in rows {
        stale(&vm, row.id());
    }
    assert_eq!(gc.store.heap.len(), 2);
    let [replacement] = gc.items(source)? else {
        panic!("expected one new row")
    };
    assert_eq!(gc.items(replacement.id())?, &[V::Int(9)]);
    let replacement = *replacement;
    let result = vm.invoke(rank, &[xs, T::Bool(false)], &mut ())?;
    assert_eq!(vm.pool.managed().items(root(&result).id())?, &[replacement]);
    unpin(&mut vm)?;
    assert_eq!(integer(vm.execute_main(&mut ())?)?, 123.into());
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn unkeyed_sort_roots_big_elements_during_result_allocation() -> TResult<()> {
    let m = load("sorting.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let n = BigInt::from(1) << 100usize;
    let xs = invoke(&mut vm, "numbers", &[T::Int(n.clone())])?;
    let id = root(&xs).id();
    let result = invoke(&mut vm, "plain", &[xs])?;
    stale(&vm, id);
    let gc = vm.pool.managed();
    let items = gc.items(root(&result).id())?;
    assert_eq!(items.len(), 3);
    assert_eq!(integer(gc.decode(items[0])?)?, 0.into());
    assert_eq!(integer(gc.decode(items[1])?)?, &n - 1);
    assert_eq!(integer(gc.decode(items[2])?)?, n);
    assert_eq!(gc.store.heap.len(), 3);
    vm.pool
        .gc
        .as_mut()
        .unwrap()
        .store
        .collect(V::Unit)
        .map_err(fault)?;
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn repeated_nested_sort_releases_all_temporaries() -> TResult<()> {
    let m = load("sorting.obc")?;
    #[cfg(feature = "gc-lab-heap")]
    let before = live();
    let mut vm = TypedVm::with_gc(&m)?;
    for _ in 0..1000 {
        let xs = invoke(&mut vm, "rows", &[])?;
        let result = invoke(&mut vm, "rank", &[xs, T::Bool(false)])?;
        assert_eq!(integer(invoke(&mut vm, "digits", &[result])?)?, 123.into());
        empty(&vm);
    }
    let reclaimed = vm.pool.managed().store.reclaimed;
    // Per round: four input lists, two cells and a key closure, four
    // lists per callback, the result, an iterator and three loop cells.
    assert_eq!(reclaimed, 24_000);
    drop(vm);
    #[cfg(feature = "gc-lab-heap")]
    {
        let retained = live() - before;
        eprintln!("typed nested sort: reclaimed={reclaimed}, after drop={retained} B");
        assert_eq!(retained, 0);
    }
    Ok(())
}
