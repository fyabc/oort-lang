//! Compare the same linked program under three schedules, without host
//! callbacks or mid-call instrumentation that could become extra GC roots.
use super::{bind, counting, int, live, sweep, ErrorKind, Module, Relaxed};
use oort_vm::{GcHeapStats, GcPolicy};
use std::num::NonZeroUsize;

fn auto(min: usize) -> GcPolicy {
    GcPolicy::Automatic {
        min_objects: NonZeroUsize::new(min).unwrap(),
    }
}

fn measure(module: &Module, policy: GcPolicy, rounds: usize) -> (GcHeapStats, usize) {
    let before = live();
    let mut vm = module.instantiate_with_gc_policy(policy).unwrap();
    let churn = bind(&vm, "churn", 1);
    vm.collect_garbage().unwrap();
    let start = vm.gc_heap_stats().unwrap();
    assert_eq!(start.objects, 0);
    let base = live();
    counting::PEAK.store(base, Relaxed);
    let result = vm.call(&churn, &[int(rounds as i64)]).unwrap();
    let bytes = counting::PEAK.load(Relaxed) - base;
    assert_eq!(result, int(2 * rounds as i64));
    drop(result);
    let end = vm.gc_heap_stats().unwrap();
    let collections = end.collections - start.collections;
    assert_eq!(end.reclaimed - start.reclaimed + end.objects, 2 * rounds);
    match policy {
        GcPolicy::Manual => {
            assert_eq!(collections, 0);
            assert_eq!(end.objects, 2 * rounds);
        }
        GcPolicy::Stress => {
            assert!(collections >= 2 * rounds);
            assert_eq!(end.objects, 0);
        }
        GcPolicy::Automatic { min_objects } => {
            assert!(collections > 0);
            if min_objects.get() == 64 {
                assert_eq!(collections, (2 * rounds - 1) / 64);
            }
            // Odd limits can interrupt the construction of a single cycle.
            assert!(end.peak_objects <= min_objects.get().max(2), "{end:?}");
        }
    }
    sweep(&mut vm, end.objects, 0);
    drop(churn);
    drop(vm);
    assert_eq!(live(), before);
    println!("{policy:?} n={rounds}: collections={collections}, peak={} objects, peak extra={bytes} B, remaining={}, table={} B",
        end.peak_objects, end.objects, end.table_bytes);
    (end, bytes)
}

fn burst(module: &Module) {
    let mut vm = module.instantiate_with_gc_policy(auto(64)).unwrap();
    let chain = bind(&vm, "chain", 1);
    let burst = bind(&vm, "burst", 1);
    let n = 4096;
    assert_eq!(vm.call(&chain, &[int(n)]).unwrap(), int(n));
    let high = vm.gc_heap_stats().unwrap();
    assert!(high.next_collection.unwrap() >= n as usize);
    assert!(
        high.collections < 20,
        "the growing chain triggered repeated full scans"
    );
    sweep(&mut vm, high.objects, 0);
    assert_eq!(vm.gc_heap_stats().unwrap().next_collection, Some(64));

    // Release the whole chain inside the call. Further allocations must
    // bring the threshold back down without an intervening host sweep.
    let mut previous = None;
    for _ in 0..3 {
        let start = vm.gc_heap_stats().unwrap();
        assert_eq!(vm.call(&burst, &[int(n)]).unwrap(), int(7 * n));
        let end = vm.gc_heap_stats().unwrap();
        assert_eq!(end.next_collection, Some(64));
        assert!(end.objects <= 64);
        assert!(
            end.table_bytes < high.table_bytes,
            "burst retained its peak table"
        );
        assert_eq!(
            end.reclaimed - start.reclaimed + end.objects,
            start.objects + 7 * n as usize + 1
        );
        if let Some(table) = previous {
            assert_eq!(end.table_bytes, table);
        }
        previous = Some(end.table_bytes);
        println!(
            "burst: peak={} objects, remaining={}, table={} B",
            end.peak_objects, end.objects, end.table_bytes
        );
    }
}

fn retry(module: &Module, initialized: &Module) {
    let mut vm = module.instantiate_with_gc_policy(auto(3)).unwrap();
    let f = bind(&vm, "retry", 2);
    for _ in 0..3 {
        let err = vm.call(&f, &[int(1000), int(0)]).unwrap_err();
        assert_eq!(err.kind, ErrorKind::Runtime);
        assert!(err.message.contains("division or modulo by zero"));
        assert_eq!(vm.call(&f, &[int(1000), int(2)]).unwrap(), int(1000));
        assert!(vm.gc_heap_stats().unwrap().objects <= 3);
    }
    assert_eq!(vm.collect_garbage().unwrap().unwrap().live, 0);

    let mut vm = initialized.instantiate_with_gc_policy(auto(1)).unwrap();
    let read = bind(&vm, "read", 0);
    let replace = bind(&vm, "replaceThenFail", 1);
    assert!(vm.gc_heap_stats().unwrap().collections > 0);
    assert_eq!(vm.call(&read, &[]).unwrap(), int(41));
    for n in 1..=100 {
        assert_eq!(vm.call(&replace, &[int(n)]).unwrap(), int(6 / n));
        assert_eq!(vm.call(&read, &[]).unwrap(), int(n + 1));
    }
    assert_eq!(vm.collect_garbage().unwrap().unwrap().live, 3);
}

pub(super) fn check(module: &Module, initialized: &Module) {
    // Initialize the process stdout buffer outside the allocation sample.
    println!("GC schedules during a single host call:");
    let before = live();
    let short = 1000;
    let long = 20_000;
    let (_, short_bytes) = measure(module, GcPolicy::Manual, short);
    let (manual, manual_bytes) = measure(module, GcPolicy::Manual, long);
    assert!(short_bytes < manual_bytes);
    let (small, _) = measure(module, auto(64), short);
    let (large, auto_bytes) = measure(module, auto(64), long);
    assert_eq!(large.peak_objects, small.peak_objects);
    assert_eq!(large.table_bytes, small.table_bytes);
    assert!(large.table_bytes < manual.table_bytes && auto_bytes < manual_bytes);
    measure(module, GcPolicy::Stress, long);
    measure(module, auto(1), short);
    measure(module, auto(3), short);
    burst(module);
    retry(module, initialized);
    assert_eq!(live(), before);
}
