//! Real NEW_ADT, ADT_TAG and ADT_FIELD instructions on the forced-collection heap.
use super::*;

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn nested_match_releases_parent_and_unselected_branch() -> TResult<()> {
    let m = load("nominal.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let mut original = ExecutionStats::default();
    let mut managed = ExecutionStats::default();
    assert_eq!(integer(rc.execute_main(&mut original)?)?, 10.into());
    assert_eq!(integer(vm.execute_main(&mut managed)?)?, 10.into());
    assert_eq!(original, managed);
    assert_eq!(managed.allocations.adts, 4);
    empty(&vm);

    // Construct in a separate frame. Only the returned tree can retain the rows.
    let tree = invoke(&mut vm, "tree", &[])?;
    let id = root(&tree).id();
    let gc = vm.pool.managed();
    let (_, _, fields) = gc.adt(id)?;
    let (left, right) = (fields[0].id(), fields[1].id());
    let selected = gc.adt(left)?.2[0].id();
    let discarded = gc.adt(right)?.2[0].id();
    assert_eq!(gc.store.heap.len(), 5);
    let row = invoke(&mut vm, "leftRow", &[tree])?;
    assert_eq!(root(&row).id(), selected);
    for old in [id, left, right, discarded] {
        stale(&vm, old);
    }
    assert_eq!(vm.pool.managed().store.heap.len(), 1);
    assert_eq!(integer(invoke(&mut vm, "readRow", &[row])?)?, 3.into());
    stale(&vm, selected);
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn nominal_guards_distinguish_origin_and_type_arguments() -> TResult<()> {
    let m = load("nominal.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let open = function(&vm, "openRow");
    for (correct, wrong, tag) in [("local", "foreignPacket", 1), ("vacant", "otherArg", 0)] {
        let p = invoke(&mut vm, wrong, &[])?;
        pin(&mut vm, &p)?;
        let (actual, variant, _) = vm.pool.managed().adt(root(&p).id())?;
        let expected = &m.functions[open].param_types[0];
        assert_eq!(variant, tag);
        assert_ne!(actual, expected);
        let (TypedType::Adt(i, a), TypedType::Adt(j, b)) = (actual, expected) else {
            unreachable!()
        };
        if tag == 1 {
            let x = &m.adt_decls[*i as usize];
            let y = &m.adt_decls[*j as usize];
            assert_ne!(x.origin, y.origin);
            assert_eq!(x.name, y.name);
            assert_eq!(x.constructors, y.constructors);
            assert_eq!(a, b);
        } else {
            assert_eq!(i, j);
            assert_ne!(a, b);
        }
        let other = invoke(&mut rc, wrong, &[])?;
        let expected_err = invoke(&mut rc, "openRow", &[other]).err().unwrap();
        let err = vm.invoke(open, &[p], &mut ()).err().unwrap();
        assert!(err.contains("guard failed"), "{err}");
        assert_eq!(err, expected_err);
        unpin(&mut vm)?;

        let p = invoke(&mut vm, correct, &[])?;
        let row = invoke(&mut vm, "openRow", &[p])?;
        assert_eq!(
            integer(invoke(&mut vm, "readRow", &[row])?)?,
            (7 * tag).into()
        );
        empty(&vm);
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn equality_uses_linked_declarations_and_arguments_even_when_text_matches() -> TResult<()> {
    let m = load("nominal.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    // Source-level comparisons of these distinct types are rejected by the
    // checker. Feed independently compiled results to the VM comparator.
    for (local, other) in [("local", "foreignPacket"), ("vacant", "otherArg")] {
        let left = invoke(&mut vm, local, &[])?;
        pin(&mut vm, &left)?;
        let right = vm.invoke(function(&vm, other), &[], &mut ())?;
        assert_eq!(
            vm.pool.display(&left, &m.adt_decls)?,
            vm.pool.display(&right, &m.adt_decls)?
        );
        assert!(!vm.pool.equal(&left, &right)?);
        let a = invoke(&mut rc, local, &[])?;
        let b = invoke(&mut rc, other, &[])?;
        assert!(!rc.pool.equal(&a, &b)?);
        unpin(&mut vm)?;
        assert!(vm.pool.equal(&left, &left).unwrap_err().contains("Stale("));
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn comparison_does_not_keep_either_ring_alive() -> TResult<()> {
    let m = load("nominal.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut other = TypedVm::with_gc(&m)?;
    let foreign = invoke(&mut other, "ring", &[])?;
    assert!(vm
        .pool
        .equal(&foreign, &foreign)
        .unwrap_err()
        .contains("Foreign("));
    for _ in 0..1000 {
        assert!(matches!(invoke(&mut vm, "sameRings", &[])?, T::Bool(true)));
        empty(&vm);
    }
    // Two independent rings per call: each has Stop, a list, and Links.
    assert_eq!(vm.pool.managed().store.reclaimed, 6000);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn constructor_must_belong_to_target_declaration() -> TResult<()> {
    let mut m = load("nominal.obc")?;
    // Swap just the flattened constructor symbol with the other module's
    // Packed. Arity, local tag and payload type still agree.
    let other = m.functions.iter().find(|p| p.name == "packOther").unwrap();
    let symbol = other.code.iter().find(|w| **w >> 24 == NEW_ADT).unwrap() & 0xff00;
    let pack = m.functions.iter_mut().find(|p| p.name == "pack").unwrap();
    let word = Rc::make_mut(pack)
        .code
        .iter_mut()
        .find(|w| **w >> 24 == NEW_ADT)
        .unwrap();
    assert_ne!(*word & 0xff00, symbol);
    *word = (*word & !0xff00) | symbol;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let err = invoke(&mut vm, "local", &[]).err().unwrap();
    assert!(
        err.contains("constructor and destination declaration disagree"),
        "{err}"
    );
    assert_eq!(err, invoke(&mut rc, "local", &[]).err().unwrap());
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn captured_packet_keeps_the_same_mutable_payload() -> TResult<()> {
    let m = load("nominal.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let packet = invoke(&mut vm, "local", &[])?;
    let id = root(&packet).id();
    let row = vm.pool.managed().adt(id)?.2[0].id();
    let f = invoke(&mut vm, "reader", &[packet])?;
    pin(&mut vm, &f)?;
    let apply = function(&vm, "apply");
    let args = std::slice::from_ref(&f);
    assert_eq!(integer(vm.invoke(apply, args, &mut ())?)?, 7.into());
    // The Rust local did not hold a root for the list. Only the captured
    // packet kept it alive through the previous call.
    let change = function(&vm, "change");
    vm.invoke(change, &[T::GcList(row)], &mut ())?;
    assert_eq!(integer(vm.invoke(apply, args, &mut ())?)?, 42.into());
    unpin(&mut vm)?;
    stale(&vm, id);
    stale(&vm, row);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn big_fields_survive_incremental_construction() -> TResult<()> {
    let m = load("nominal.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let n = BigInt::from(1) << 100usize;
    let stamp = invoke(&mut vm, "stamp", &[T::Int(n.clone())])?;
    let id = root(&stamp).id();
    let gc = vm.pool.managed();
    let [V::Big(lo), V::Big(hi)] = gc.adt(id)?.2 else {
        panic!("expected two managed big integers")
    };
    let ids = [id, *lo, *hi];
    assert_ne!(lo, hi);
    assert_eq!(gc.store.heap.len(), 3);
    assert_eq!(
        integer(invoke(&mut vm, "sumStamp", &[stamp])?)?,
        &n + &n + 1
    );
    for old in ids {
        stale(&vm, old);
    }
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn foreign_stale_and_missing_payload_handoff() -> TResult<()> {
    let m = load("nominal.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut other = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let tree = invoke(&mut vm, "tree", &[])?;
    let arg = std::slice::from_ref(&tree);
    let err = invoke(&mut other, "leftRow", arg).err().unwrap();
    assert!(err.contains("Foreign("), "{err}");
    empty(&other);
    assert!(invoke(&mut rc, "leftRow", arg).is_err());
    let plain = invoke(&mut rc, "tree", &[])?;
    assert!(invoke(&mut vm, "leftRow", &[plain]).is_err());
    // Drop the last root of the tree, withholding only the returned row.
    vm.pool.gc.as_mut().unwrap().omit_return = true;
    let err = invoke(&mut vm, "leftRow", arg).err().unwrap();
    assert!(err.contains("Stale("), "{err}");
    empty(&vm);
    vm.pool.gc.as_mut().unwrap().omit_return = false;
    let err = invoke(&mut vm, "leftRow", arg).err().unwrap();
    assert!(err.contains("Stale("), "{err}");
    empty(&vm);
    assert_eq!(integer(vm.execute_main(&mut ())?)?, 10.into());
    empty(&vm);
    Ok(())
}

fn ring_ids(vm: &TypedVm, node: &T) -> TResult<(Id, Id)> {
    let gc = vm.pool.managed();
    let id = root(node).id();
    let list = gc.adt(id)?.2[0].id();
    assert_eq!(gc.items(list)?, &[V::Ref(id)]);
    assert_eq!(gc.store.heap.len(), 2);
    Ok((id, list))
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn match_error_unwinds_only_unrooted_cycles() -> TResult<()> {
    let m = load("nominal.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let check = function(&vm, "check");
    let node = invoke(&mut vm, "ring", &[])?;
    pin(&mut vm, &node)?;
    let ids = ring_ids(&vm, &node)?;
    let err = vm
        .invoke(check, &[node.clone(), T::Int(0.into())], &mut ())
        .err()
        .unwrap();
    assert!(err.contains("division or modulo by zero"), "{err}");
    assert_eq!(vm.pool.managed().store.roots.stack.len(), 1);
    assert!(vm.pool.frames.iter().all(Vec::is_empty));
    assert_eq!(ring_ids(&vm, &node)?, ids);
    assert_eq!(
        integer(vm.invoke(check, &[node, T::Int(2.into())], &mut ())?)?,
        3.into()
    );
    unpin(&mut vm)?;
    let node = invoke(&mut vm, "ring", &[])?;
    assert_eq!(
        invoke(&mut vm, "check", &[node, T::Int(0.into())])
            .err()
            .unwrap(),
        err
    );
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py --typed-gc"]
fn repeated_adt_list_cycles_are_collected() -> TResult<()> {
    let m = load("nominal.obc")?;
    #[cfg(feature = "gc-lab-heap")]
    let before = live();
    let mut vm = TypedVm::with_gc(&m)?;
    for _ in 0..1000 {
        let node = invoke(&mut vm, "ring", &[])?;
        let (adt, list) = ring_ids(&vm, &node)?;
        assert_eq!(
            integer(invoke(&mut vm, "check", &[node, T::Int(2.into())])?)?,
            3.into()
        );
        stale(&vm, adt);
        stale(&vm, list);
        empty(&vm);
    }
    // Each round also reclaims the initial Stop when the list is overwritten.
    let reclaimed = vm.pool.managed().store.reclaimed;
    assert_eq!(reclaimed, 3000);
    drop(vm);
    #[cfg(feature = "gc-lab-heap")]
    {
        let retained = live() - before;
        eprintln!("typed ADT cycles: reclaimed={reclaimed}, after drop={retained} B");
        assert_eq!(retained, 0);
    }
    Ok(())
}
