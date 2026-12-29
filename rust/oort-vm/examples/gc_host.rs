//! Standalone acceptance checks. Run scripts/check_vm_roots.py --gc-host.
//! Only the public host API is available here. Keep allocator checks single-threaded.
#[path = "gc_host/automatic.rs"]
mod automatic;
mod counting;
#[path = "gc_host/lists.rs"]
mod lists;

use oort_vm::{
    ErrorKind, ExecutionStats, Function, GcStats, Instance, Module, Signature, Type, Value,
};
use std::sync::atomic::Ordering::Relaxed;

fn live() -> usize {
    counting::LIVE.load(Relaxed)
}

fn int(n: i64) -> Value {
    Value::Int(n.into())
}

fn bind(vm: &Instance, name: &str, arity: usize) -> Function {
    vm.bind(
        name,
        &Signature {
            params: vec![Type::Int; arity],
            result: Type::Int,
        },
    )
    .unwrap()
}

fn sweep(vm: &mut Instance, reclaimed: usize, live: usize) {
    assert_eq!(
        vm.collect_garbage().unwrap(),
        Some(GcStats { reclaimed, live })
    );
}

fn repeat(module: &Module, cyclic: bool) {
    let before = live();
    {
        let mut vm = module.instantiate_with_gc().unwrap();
        // main invokes probe once. Only an explicit sweep reclaims its cycle.
        sweep(&mut vm, 2, 0);
        sweep(&mut vm, 0, 0);
        let probe = bind(&vm, "probe", 1);
        for _ in 0..10 {
            assert_eq!(vm.call(&probe, &[int(2)]).unwrap(), int(2));
            sweep(&mut vm, 2, 0);
        }
        let base = live();
        for _ in 0..1000 {
            assert_eq!(vm.call(&probe, &[int(2)]).unwrap(), int(2));
            sweep(&mut vm, 2, 0);
        }
        assert_eq!(live(), base, "GC heap or frame pool kept growing");
        // Leave a final call unswept. Drop must release the whole heap.
        assert_eq!(vm.call(&probe, &[int(2)]).unwrap(), int(2));
    }
    assert_eq!(
        live(),
        before,
        "retained bytes after dropping the GC instance"
    );
    // Same linked image and build, but the ordinary API still uses Rc.
    let mut rc = module.instantiate().unwrap();
    assert_eq!(rc.collect_garbage().unwrap(), None);
    assert_eq!(rc.gc_heap_stats(), None);
    let probe = bind(&rc, "probe", 1);
    // Warm the reusable call frames before measuring incremental growth.
    for _ in 0..10 {
        assert_eq!(rc.call(&probe, &[int(2)]).unwrap(), int(2));
    }
    let base = live();
    for _ in 0..1000 {
        assert_eq!(rc.call(&probe, &[int(2)]).unwrap(), int(2));
    }
    let delta = live() - base;
    assert_eq!(delta > 0, cyclic);
    println!("cycle={cyclic}: 1000 calls, GC reclaimed 2000, GC growth 0 B, after drop 0 B, Rc growth {delta} B");
}

fn globals(module: &Module) {
    let mut a = module.instantiate_with_gc().unwrap();
    let mut b = module.instantiate_with_gc().unwrap();
    let read_a = bind(&a, "read", 0);
    let read_b = bind(&b, "read", 0);
    let replace = bind(&a, "replaceThenFail", 1);
    let sig = Signature {
        params: vec![Type::List(Box::new(Type::Int))],
        result: Type::Int,
    };
    let first = a.bind("first", &sig).unwrap();
    assert_eq!(
        a.call(&first, &[Value::List(vec![int(77)])]).unwrap(),
        int(77)
    );
    sweep(&mut a, 1, 3);
    sweep(&mut a, 0, 3);
    assert_eq!(a.call(&read_a, &[]).unwrap(), int(41));
    sweep(&mut a, 0, 3);
    assert_eq!(a.call(&read_a, &[]).unwrap(), int(42));
    assert_eq!(
        b.call(&read_a, &[]).unwrap_err().kind,
        ErrorKind::WrongInstance
    );
    assert_eq!(
        a.call(&replace, &[int(0)]).unwrap_err().kind,
        ErrorKind::Runtime
    );
    // The write before division by zero persists. Only the old closure dies.
    sweep(&mut a, 3, 3);
    assert_eq!(a.call(&read_a, &[]).unwrap(), int(1));
    assert_eq!(a.call(&replace, &[int(2)]).unwrap(), int(3));
    sweep(&mut a, 3, 3);
    assert_eq!(a.call(&read_a, &[]).unwrap(), int(3));
    drop(a);
    assert_eq!(
        b.call(&read_a, &[]).unwrap_err().kind,
        ErrorKind::WrongInstance
    );
    sweep(&mut b, 0, 3);
    assert_eq!(b.call(&read_b, &[]).unwrap(), int(41));
    assert_eq!(
        b.bind(
            "remember",
            &Signature {
                params: vec![Type::Int],
                result: Type::Unit
            }
        )
        .unwrap_err()
        .kind,
        ErrorKind::UnsupportedType
    );
}

fn retry(module: &Module) {
    let mut vm = module.instantiate_with_gc().unwrap();
    let f = bind(&vm, "retry", 1);
    let mut rc = module.instantiate().unwrap();
    let other = bind(&rc, "retry", 1);
    let expected = rc.call(&other, &[int(0)]).unwrap_err();
    assert!(expected.message.contains("called from retry"));
    drop(rc);
    sweep(&mut vm, 2, 0);
    assert_eq!(
        vm.call(&f, &[Value::Bool(true)]).unwrap_err().kind,
        ErrorKind::Argument
    );
    let nested = bind(&vm, "nested", 1);
    let big = oort_vm::BigInt::from(1) << 100usize;
    assert_eq!(
        vm.call(&nested, &[Value::Int(big.clone())]).unwrap(),
        Value::Int(big + 1)
    );
    assert_eq!(vm.collect_garbage().unwrap().unwrap().live, 0);
    let mut stats = ExecutionStats::default();
    for _ in 0..10 {
        let error = vm.call_with_stats(&f, &[int(0)], &mut stats).unwrap_err();
        assert_eq!(error.kind, ErrorKind::Runtime);
        assert_eq!(error.to_string(), expected.to_string());
        assert_eq!(stats.closure_calls, 1);
        sweep(&mut vm, 2, 0);
        assert_eq!(
            vm.call_with_stats(&f, &[int(2)], &mut stats).unwrap(),
            int(3)
        );
        assert_eq!(stats.closure_calls, 1);
        sweep(&mut vm, 2, 0);
    }
}

fn main() {
    let dir = std::path::PathBuf::from(std::env::args_os().nth(1).expect("fixture directory"));
    let load = |name: &str| Module::load(&std::fs::read(dir.join(name)).unwrap()).unwrap();
    lists::check(&load("transfer.obc"));
    automatic::check(&load("pressure.obc"), &load("initialized.obc"));
    repeat(&load("cycle.obc"), true);
    repeat(&load("broken.obc"), false);
    retry(&load("closures.obc"));
    let before = live();
    globals(&load("initialized.obc"));
    assert_eq!(live(), before, "surviving global roots after drop");
    for (name, reason) in [
        ("init_error.obc", "division or modulo by zero"),
        ("preflight.obc", "unsupported typed GC type"),
        ("native.obc", "unsupported typed GC instruction"),
    ] {
        let module = load(name);
        let base = live();
        for _ in 0..10 {
            let Err(error) = module.instantiate_with_gc() else {
                panic!("{name} unexpectedly initialized")
            };
            assert_eq!(error.kind, ErrorKind::Initialize);
            assert!(error.message.contains(reason), "{error}");
        }
        assert_eq!(live(), base, "{name} leaked after failed initialization");
    }
    println!("GC host: initialization, isolation, unwind, retry and drop passed");
}
