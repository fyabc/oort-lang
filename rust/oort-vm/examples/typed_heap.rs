//! Measure incremental live requested bytes, not process RSS or allocator overhead.
mod perf;
use std::alloc::{GlobalAlloc, Layout, System};
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};

struct Counting;
#[global_allocator]
static ALLOCATOR: Counting = Counting;
static CALLS: AtomicUsize = AtomicUsize::new(0);
static LIVE: AtomicUsize = AtomicUsize::new(0);
static PEAK: AtomicUsize = AtomicUsize::new(0);

fn record(new: usize, old: usize) {
    CALLS.fetch_add(1, Relaxed);
    let live = LIVE.fetch_add(new.wrapping_sub(old), Relaxed) - old + new;
    PEAK.fetch_max(live, Relaxed);
}

// SAFETY: forward each operation unchanged to System. Counters allocate nothing
// and only account for successful calls. The benchmark itself is single-threaded.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        let ptr = unsafe { System.alloc(layout) };
        if !ptr.is_null() {
            record(layout.size(), 0);
        }
        ptr
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        LIVE.fetch_sub(layout.size(), Relaxed);
        unsafe { System.dealloc(ptr, layout) }
    }
    unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, size: usize) -> *mut u8 {
        let out = unsafe { System.realloc(ptr, layout, size) };
        if !out.is_null() {
            record(size, layout.size());
        }
        out
    }
}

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
