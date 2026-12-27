//! Exercise the real SLICE / OPEN_ITER / ITER_NEXT instruction stream.
use super::*;

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn slice_keeps_only_selected_rows() -> TResult<()> {
    let m = load("snapshots.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let xs = invoke(&mut vm, "rows", &[])?;
    let source = root(&xs).id();
    let rows = vm.pool.managed().items(source)?.to_vec();
    // No host root. The returned slice alone must keep rows 2 and 0 alive.
    let part = invoke(&mut vm, "selectRows", &[xs])?;
    let id = root(&part).id();
    stale(&vm, source);
    stale(&vm, rows[1].id());
    assert_eq!(vm.pool.managed().items(id)?, &[rows[2], rows[0]]);
    assert_eq!(vm.pool.managed().store.heap.len(), 3);
    assert_eq!(integer(invoke(&mut vm, "digits", &[part])?)?, 73.into());
    for old in [id, rows[2].id(), rows[0].id()] {
        stale(&vm, old);
    }
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn dropping_snapshot_releases_old_row_while_source_lives() -> TResult<()> {
    let m = load("snapshots.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let xs = invoke(&mut vm, "rows", &[])?;
    pin(&mut vm, &xs)?;
    let id = root(&xs).id();
    let rows = vm.pool.managed().items(id)?.to_vec();
    let args = std::slice::from_ref(&xs);
    let part = vm.invoke(function(&vm, "replaceMiddle"), args, &mut ())?;
    let snapshot = root(&part).id();
    let gc = vm.pool.managed();
    assert_eq!(gc.items(snapshot)?, rows);
    let new = gc.items(id)?[1];
    assert_ne!(new, rows[1]);
    assert_eq!(gc.items(id)?, &[rows[0], new, rows[2]]);
    assert_eq!(gc.store.heap.len(), 6);

    // The slice passes through an iterator. Once both are gone the original
    // middle row is unreachable, but the other two still belong to xs.
    let digits = function(&vm, "digits");
    assert_eq!(integer(vm.invoke(digits, &[part], &mut ())?)?, 312.into());
    stale(&vm, snapshot);
    stale(&vm, rows[1].id());
    assert_eq!(vm.pool.managed().store.heap.len(), 4);
    assert_eq!(integer(vm.invoke(digits, args, &mut ())?)?, 392.into());

    let consume = function(&vm, "consume");
    assert_eq!(integer(vm.invoke(consume, args, &mut ())?)?, 397.into());
    for row in [rows[0], new, rows[2]] {
        stale(&vm, row.id());
    }
    assert!(vm.pool.managed().items(id)?.is_empty());
    assert_eq!(vm.pool.managed().store.heap.len(), 1);
    unpin(&mut vm)
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn slice_rejects_invalid_writes_and_snapshots_aliased_rhs() -> TResult<()> {
    let m = load("snapshots.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let xs = invoke(&mut vm, "rows", &[])?;
    let other = invoke(&mut rc, "rows", &[])?;
    let id = root(&xs).id();
    let rows = vm.pool.managed().items(id)?.to_vec();
    pin(&mut vm, &xs)?;
    for name in ["mismatch", "stride"] {
        let index = function(&vm, name);
        let args = |x: &T| {
            let mut args = vec![x.clone()];
            if name == "stride" {
                args.push(T::Int(0.into()));
            }
            args
        };
        let expected = rc.invoke(index, &args(&other), &mut ()).err().unwrap();
        let err = vm.invoke(index, &args(&xs), &mut ()).err().unwrap();
        assert_eq!(err, expected);
        assert_eq!(vm.pool.managed().items(id)?, rows);
        assert_eq!(vm.pool.managed().store.heap.len(), 4);
    }
    let reverse = function(&vm, "reverse");
    let changed = vm.invoke(reverse, &[xs], &mut ())?;
    assert_eq!(root(&changed).id(), id);
    assert_eq!(vm.pool.managed().items(id)?, &[rows[2], rows[1], rows[0]]);
    unpin(&mut vm)
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn iterator_survives_source_clear_and_detects_missing_root() -> TResult<()> {
    let m = load("snapshots.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    // Build rows in a separate call. No caller temporaries can accidentally
    // keep the pending rows alive after detach() clears the source.
    let xs = invoke(&mut vm, "rows", &[])?;
    vm.pool.gc.as_mut().unwrap().omit_iterator = true;
    let err = invoke(&mut vm, "consume", &[xs]).err().unwrap();
    assert!(err.contains("Stale("), "{err}");
    empty(&vm);
    vm.pool.gc.as_mut().unwrap().omit_iterator = false;
    let xs = invoke(&mut vm, "rows", &[])?;
    assert_eq!(integer(invoke(&mut vm, "consume", &[xs])?)?, 317.into());
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn early_return_and_error_release_the_unread_tail() -> TResult<()> {
    let m = load("snapshots.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let stop = |vm: &mut TypedVm, i: i64| {
        let xs = invoke(vm, "rows", &[])?;
        invoke(vm, "stop", &[xs, T::Int(i.into())])
    };
    let expected = stop(&mut rc, 1).err().unwrap();
    assert_eq!(stop(&mut vm, 1).err().unwrap(), expected);
    empty(&vm);
    assert_eq!(integer(stop(&mut vm, 0)?)?, 3.into());
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn repeated_snapshots_match_rc_and_release_every_frame() -> TResult<()> {
    let m = load("snapshots.obc")?;
    let mut rc = TypedVm::create(&m, true);
    let mut original = ExecutionStats::default();
    assert_eq!(integer(rc.execute_main(&mut original)?)?, 390.into());
    #[cfg(feature = "gc-lab-heap")]
    let before = live();
    let mut vm = TypedVm::with_gc(&m)?;
    let mut managed = ExecutionStats::default();
    assert_eq!(integer(vm.execute_main(&mut managed)?)?, 390.into());
    assert_eq!(original, managed);
    empty(&vm);
    let baseline = vm.pool.managed().store.reclaimed;
    for _ in 0..1000 {
        let xs = invoke(&mut vm, "rows", &[])?;
        let part = invoke(&mut vm, "selectRows", &[xs])?;
        assert_eq!(integer(invoke(&mut vm, "digits", &[part])?)?, 73.into());
        empty(&vm);
    }
    let reclaimed = vm.pool.managed().store.reclaimed - baseline;
    // Four input lists, the slice, two replacement lists, iterator and two loop cells.
    assert_eq!(reclaimed, 10000);
    drop(vm);
    #[cfg(feature = "gc-lab-heap")]
    {
        let retained = live() - before;
        eprintln!("typed snapshots: reclaimed={reclaimed}, after drop={retained} B");
        assert_eq!(retained, 0);
    }
    Ok(())
}
