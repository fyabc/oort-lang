use super::*;
use num_bigint::BigInt;
use Value::{Big, Bool};

fn numbers() -> Result<Image> {
    Image::from_fixtures("use_numbers.obc", "numbers.obc")
}

fn check(s: &Store, value: Value, expected: BigInt) -> Result<()> {
    assert_eq!(*integers::load(s, value)?, expected);
    match i64::try_from(&expected) {
        Ok(n) => assert_eq!(value, Int(n)),
        Err(_) => assert!(matches!(value, Big(_))),
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn cross_dialect_bigint_handoff() -> Result<()> {
    let image = numbers()?;
    for storage in [Storage::Uniform, Storage::Specialized] {
        let mut vm = image.instantiate();
        vm.registry.storage = storage;
        let n = vm.call("cross", &[Int(i64::MAX)])?;
        check(&vm.store, n, (BigInt::from(1) << 127usize) - 1)?;
        let squared = vm.call("square", &[n])?;
        check(
            &vm.store,
            squared,
            ((BigInt::from(1) << 127usize) - 1u8).pow(2),
        )?;
        assert_eq!(vm.store.collect(Unit)?, 1);
        assert_eq!(vm.store.heap.len(), 0);
    }
    Ok(())
}

fn rooted(s: &mut Store, n: BigInt) -> Result<Value> {
    let value = integers::store(s, n)?;
    s.slots().push(value);
    Ok(value)
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn promotions_and_floor_arithmetic_match_typed_vm() -> Result<()> {
    use crate::{Module, Signature, Value as Host};
    let image = numbers()?;
    let mut reference = Module::load(&fixture("numbers.obc"))
        .unwrap()
        .instantiate()
        .unwrap();
    let wide = BigInt::from(1) << 100usize;
    let points: Vec<BigInt> = vec![
        -&wide,
        i64::MIN.into(),
        (-3).into(),
        (-1).into(),
        0.into(),
        1.into(),
        3.into(),
        i64::MAX.into(),
        wide,
    ];
    let sig = Signature {
        params: vec![Type::Int, Type::Int],
        result: Type::Int,
    };
    for storage in [Storage::Uniform, Storage::Specialized] {
        let mut vm = image.with_dispatch(Dispatch::Indexed, true);
        vm.registry.storage = storage;
        for (entry, name) in [
            ("plus", "add"),
            ("minus", "sub"),
            ("times", "mul"),
            ("divide", "quotient"),
            ("modulo", "remainder"),
        ] {
            let f = reference.bind(name, &sig).unwrap();
            for x in &points {
                for y in &points {
                    let a = rooted(&mut vm.store, x.clone())?;
                    let b = rooted(&mut vm.store, y.clone())?;
                    let actual = vm.call(entry, &[a, b]);
                    let expected =
                        reference.call(&f, &[Host::Int(x.clone()), Host::Int(y.clone())]);
                    match expected {
                        Ok(Host::Int(n)) => check(&vm.store, actual?, n)?,
                        Err(e) => {
                            assert!(e.message.contains("division or modulo by zero"));
                            let err = message(actual.unwrap_err());
                            assert!(
                                err.contains("division or modulo by zero")
                                    && err.contains("use_numbers.ort"),
                                "{err}"
                            );
                            assert_eq!(vm.store.roots.stack.len(), 1);
                        }
                        other => panic!("{other:?}"),
                    }
                    vm.store.slots().clear();
                    vm.store.collect(Unit)?;
                    assert_eq!(vm.store.heap.len(), 0);
                }
            }
        }
        let promoted = vm.call("negative", &[Int(i64::MIN)])?;
        check(&vm.store, promoted, BigInt::from(1) << 63usize)?;
        assert_eq!(vm.call("negative", &[promoted])?, Int(i64::MIN));
        assert!(message(vm.call("negative", &[Bool(true)]).unwrap_err()).contains("expected Int"));
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn big_integer_constants_equality_and_suspended_frames() -> Result<()> {
    let image = numbers()?;
    for engine in [Engine::Explicit, Engine::Recursive] {
        for storage in [Storage::Uniform, Storage::Specialized] {
            let mut vm = image.with_engine(engine, true);
            vm.registry.storage = storage;
            let a = vm.call("wide", &[])?;
            vm.store.slots().push(a);
            let b = vm.call("wide", &[])?;
            vm.store.slots().push(b);
            assert_ne!(a.id(), b.id());
            check(&vm.store, a, BigInt::from(1) << 100usize)?;
            assert_eq!(vm.call("same", &[a, b])?, Bool(true));
            assert_eq!(vm.call("same", &[a, Int(0)])?, Bool(false));
            assert_eq!(vm.call("minus", &[a, b])?, Int(0));
            vm.store.slots().clear();
            vm.store.collect(Unit)?;
            assert_eq!(vm.store.heap.len(), 0);
        }
    }
    for storage in [Storage::Uniform, Storage::Specialized] {
        let mut vm = image.instantiate();
        vm.registry.storage = storage;
        let result = vm.call("product", &[Int(100)])?;
        check(&vm.store, result, BigInt::from(1) << 201usize)?;
        // Only the handoff result survived all 2*n+1 multiplications.
        assert_eq!(vm.store.heap.len(), 1);
        assert_eq!(vm.store.collect(Unit)?, 1);
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn big_int_list_edges_and_failed_index_access() -> Result<()> {
    let image = numbers()?;
    let mut vm = image.instantiate();
    vm.registry.storage = Storage::Specialized;
    let big = vm.call("wide", &[])?;
    let xs = vm.call("wrap", &[big])?;
    vm.store.slots().push(xs);
    vm.store.collect(Unit)?;
    assert_eq!(vm.store.heap.len(), 2);
    let item = vm.call("get", &[xs, Int(0)])?;
    check(&vm.store, item, BigInt::from(1) << 200usize)?;
    let path = vm
        .store
        .heap
        .mark(&vm.store.roots, Unit)?
        .path(item.id())
        .unwrap();
    assert!(path.contains("item[0]"), "{path}");
    assert!(
        message(vm.call("get", &[xs, item]).unwrap_err()).contains("integer index is too large")
    );
    assert_eq!(vm.call("get", &[xs, Int(-1)])?, item);
    vm.store.slots().clear();
    assert_eq!(vm.store.collect(Unit)?, 2);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn captured_big_int_and_promoted_local_survive_after_return() -> Result<()> {
    let image = Image::load()?;
    for storage in [Storage::Uniform, Storage::Specialized] {
        let mut vm = image.with_dispatch(Dispatch::Indexed, true);
        vm.registry.storage = storage;
        let n = BigInt::from(1) << 120usize;
        let x = integers::store(&mut vm.store, n.clone())?;
        vm.call("saveNumber", &[x, Int(i64::MAX)])?;
        vm.store.collect(Unit)?;
        let path = vm
            .store
            .heap
            .mark(&vm.store.roots, Unit)?
            .path(x.id())
            .unwrap();
        assert!(
            path.contains("global.lib.ort::saved")
                && path.contains("capture[0]")
                && path.contains("contents[0]"),
            "{path}"
        );
        let result = vm.call("readSaved", &[Int(2)])?;
        check(&vm.store, result, n + (BigInt::from(1) << 63usize) + 3)?;
        vm.call("clearSaved", &[])?;
        assert_eq!(vm.store.heap.len(), 1);
        assert!(matches!(vm.store.heap.get(x.id()), Err(Fault::Stale(_))));
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn checked_views_preserve_big_int_and_clamp_slice_bounds() -> Result<()> {
    let image = Image::load()?;
    let mut vm = image.instantiate();
    let raw = list(&mut vm.store, vec![Int(1), Int(2)])?;
    let rows = list(&mut vm.store, vec![raw])?;
    let view = vm.call("keep", &[rows])?;
    vm.store.slots().push(view);
    let n = BigInt::from(1) << 129usize;
    let val = integers::store(&mut vm.store, n.clone())?;
    vm.call("change", &[view, val])?;
    let lo = rooted(&mut vm.store, -&n)?;
    let hi = rooted(&mut vm.store, n.clone())?;
    let slice = vm.call("portion", &[view, lo, hi, hi])?;
    assert_eq!(backing(&vm.store, slice), &[val]);
    check(&vm.store, val, n)?;
    assert!(message(vm.call("change", &[view, Bool(false)]).unwrap_err()).contains("write[0]"));
    vm.call("change", &[view, Int(0)])?;
    assert!(matches!(vm.store.heap.get(val.id()), Err(Fault::Stale(_))));
    Ok(())
}
