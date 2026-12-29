//! Owned nested-list transfers from a real Rust host. Compare the default
//! path with each GC policy and with independently computed expected values.
use super::{bind, int, live, ErrorKind, ExecutionStats, Instance, Module, Signature, Type, Value};
use oort_vm::{BigInt, BoundaryStats, GcPolicy};
use std::num::NonZeroUsize;
use Value::List;

fn list(ty: Type) -> Type {
    Type::List(Box::new(ty))
}

fn check_live(vm: &mut Instance, expected: usize) {
    if let Some(stats) = vm.collect_garbage().unwrap() {
        assert_eq!(stats.live, expected);
    }
}

fn rows(vm: &mut Instance) -> ExecutionStats {
    let matrix = list(list(Type::Int));
    let shuffle = vm
        .bind(
            "shuffle",
            &Signature {
                params: vec![matrix.clone(); 2],
                result: matrix.clone(),
            },
        )
        .unwrap();
    let cube = list(matrix);
    let echo = vm
        .bind(
            "echo",
            &Signature {
                params: vec![cube.clone()],
                result: cube,
            },
        )
        .unwrap();
    let big = BigInt::from(1) << 100usize;
    let xs = List(vec![
        List(vec![Value::Int(big.clone()), int(8)]),
        List(vec![]),
    ]);
    let ys = List(vec![
        List(vec![int(7)]),
        List(vec![Value::Int(-&big), Value::Int(big.clone())]),
    ]);
    let inputs = [xs.clone(), ys.clone()];
    let changed = List(vec![Value::Int(&big + 1), int(8)]);
    let expected = List(vec![
        List(vec![Value::Int(-&big), Value::Int(big)]),
        changed.clone(),
        List(vec![]),
        changed.clone(),
    ]);
    let mut stats = ExecutionStats::default();
    // The entire first argument and the first row of the second are already
    // allocated when conversion fails. The VM must not execute any words.
    let bad = List(vec![
        List(vec![int(7)]),
        List(vec![int(9), Value::Bool(false)]),
    ]);
    let err = vm
        .call_with_stats(&shuffle, &[xs.clone(), bad], &mut stats)
        .unwrap_err();
    assert_eq!(err.kind, ErrorKind::Argument);
    assert!(
        err.message.contains("arg[1][1][1]: expected Int, got Bool"),
        "{err}"
    );
    assert_eq!(
        stats.input,
        BoundaryStats {
            checks: 11,
            copies: 8
        }
    );
    assert_eq!(stats.instructions, 0);
    assert_eq!(stats.output, BoundaryStats::default());
    check_live(vm, 1); // Only the empty global list.
    let mut result = vm.call_with_stats(&shuffle, &inputs, &mut stats).unwrap();
    assert_eq!(
        stats.input,
        BoundaryStats {
            checks: 11,
            copies: 11
        }
    );
    assert_eq!(stats.output, stats.input);
    assert_eq!(inputs, [xs.clone(), ys.clone()]);
    check_live(vm, 1);
    assert_eq!(result, expected);
    // Two entries pointed at one guest row. The Rust values are independent.
    let List(returned) = &mut result else {
        unreachable!()
    };
    returned[1] = List(vec![]);
    assert_eq!(returned[3], changed);

    let input = List(vec![xs, List(vec![]), ys]);
    let output = vm.call(&echo, std::slice::from_ref(&input)).unwrap();
    check_live(vm, 1);
    assert_eq!(output, input);
    stats
}

fn globals(vm: &mut Instance) {
    let matrix = list(list(Type::Int));
    let read = vm
        .bind(
            "read",
            &Signature {
                params: vec![],
                result: matrix.clone(),
            },
        )
        .unwrap();
    let replace = vm
        .bind(
            "replace",
            &Signature {
                params: vec![matrix, Type::Int],
                result: Type::Int,
            },
        )
        .unwrap();
    let clear = bind(vm, "clear", 0);
    let original = List(vec![List(vec![int(7)]), List(vec![])]);
    let error = vm.call(&replace, &[original.clone(), int(0)]).unwrap_err();
    assert_eq!(error.kind, ErrorKind::Runtime);
    check_live(vm, 3); // The write before division by zero is still visible.
    let mut copy = vm.call(&read, &[]).unwrap();
    assert_eq!(copy, original);
    let List(rows) = &mut copy else {
        unreachable!()
    };
    rows.clear();
    assert_eq!(vm.call(&read, &[]).unwrap(), original);
    assert_eq!(vm.call(&replace, &[original, int(2)]).unwrap(), int(3));
    check_live(vm, 3);
    assert_eq!(vm.call(&clear, &[]).unwrap(), int(0));
    check_live(vm, 1);
}

pub(super) fn check(module: &Module) {
    println!("Nested host lists: checking Rc, manual, automatic and stress collection");
    let before = live();
    let mut rc = module.instantiate().unwrap();
    let expected = rows(&mut rc);
    globals(&mut rc);
    drop(rc);
    for policy in [
        GcPolicy::Manual,
        GcPolicy::Automatic {
            min_objects: NonZeroUsize::MIN,
        },
        GcPolicy::Stress,
    ] {
        let mut vm = module.instantiate_with_gc_policy(policy).unwrap();
        let bad = Signature {
            params: vec![list(Type::Bool)],
            result: Type::Int,
        };
        assert_eq!(
            vm.bind("unsupported", &bad).unwrap_err().kind,
            ErrorKind::UnsupportedType
        );
        assert_eq!(rows(&mut vm), expected);
        globals(&mut vm);
        drop((vm, bad));
        assert_eq!(live(), before);
    }
    let mut vm = module.instantiate_with_gc_policy(GcPolicy::Stress).unwrap();
    let matrix = list(list(Type::Int));
    let shuffle = vm
        .bind(
            "shuffle",
            &Signature {
                params: vec![matrix.clone(); 2],
                result: matrix,
            },
        )
        .unwrap();
    let args = [
        List(vec![List(vec![int(2)]), List(vec![])]),
        List(vec![List(vec![]), List(vec![int(5)])]),
    ];
    let output = List(vec![
        List(vec![int(5)]),
        List(vec![int(3)]),
        List(vec![]),
        List(vec![int(3)]),
    ]);
    let start = vm.gc_heap_stats().unwrap();
    for _ in 0..1000 {
        assert_eq!(vm.call(&shuffle, &args).unwrap(), output);
        assert_eq!(vm.gc_heap_stats().unwrap().objects, 1);
    }
    let end = vm.gc_heap_stats().unwrap();
    assert_eq!(end.reclaimed - start.reclaimed, 7000);
    drop((vm, shuffle, args, output));
    assert_eq!(live(), before);
    println!(
        "Nested host lists: 1000 calls, {} collections, 7000 reclaimed, after drop 0 B",
        end.collections - start.collections
    );
}
