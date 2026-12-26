//! Measure incremental live requested bytes, not process RSS or allocator overhead.
mod counting;
mod perf;
use counting::{CALLS, LIVE, PEAK};
use std::sync::atomic::Ordering::Relaxed;

fn main() {
    perf::run(|case, run| {
        let expected = run();
        let base = LIVE.load(Relaxed);
        PEAK.store(base, Relaxed);
        CALLS.store(0, Relaxed);
        let result = run();
        let count = CALLS.load(Relaxed);
        let extra = PEAK.load(Relaxed) - base;
        assert_eq!(result, expected, "{case}");
        println!("{case} {result} {count} {extra}");
    });
}
