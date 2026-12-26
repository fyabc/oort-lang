//! Process-wide requested bytes for single-threaded benchmark binaries.
use std::alloc::{GlobalAlloc, Layout, System};
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};

struct Counting;
#[global_allocator]
static ALLOCATOR: Counting = Counting;
pub static CALLS: AtomicUsize = AtomicUsize::new(0);
pub static LIVE: AtomicUsize = AtomicUsize::new(0);
pub static PEAK: AtomicUsize = AtomicUsize::new(0);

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
