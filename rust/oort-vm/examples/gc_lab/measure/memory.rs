//! Single-threaded executable only. The Rust test harness runs other tests
//! concurrently, so it cannot validate process-wide allocation deltas.
use crate::counting::{CALLS, LIVE, PEAK};
use crate::heap::Result;
use crate::roots::Value::Unit;
use crate::{cases, Store};
use serde_json::{json, Value as Json};
use std::sync::atomic::Ordering::Relaxed;

#[derive(Default)]
pub(super) struct Window {
    base: usize,
    initial_peak: usize,
    hot_peak: usize,
    hot_live: usize,
    idle: usize,
}

impl Window {
    pub fn start() -> Self {
        let base = LIVE.load(Relaxed);
        PEAK.store(base, Relaxed);
        CALLS.store(0, Relaxed);
        Self {
            base,
            ..Self::default()
        }
    }

    pub fn begin_hot(&mut self) {
        self.initial_peak = PEAK.swap(LIVE.load(Relaxed), Relaxed);
    }

    pub fn end_hot(&mut self) {
        self.hot_peak = PEAK.load(Relaxed) - self.base;
        self.hot_live = LIVE.load(Relaxed) - self.base;
    }

    pub fn idle(&mut self, tables: usize) {
        self.idle = LIVE.load(Relaxed) - self.base;
        assert!(self.idle >= tables && tables > 0);
        assert!(self.hot_peak >= self.hot_live);
    }

    pub fn finish(self) -> Json {
        let remaining = LIVE.load(Relaxed);
        let peak = self.initial_peak.max(PEAK.load(Relaxed)) - self.base;
        let calls = CALLS.load(Relaxed);
        assert_eq!(remaining, self.base, "Store did not return to baseline");
        json!({
            "allocations":calls, "peak":peak, "hot_peak":self.hot_peak,
            "hot_live":self.hot_live, "idle":self.idle, "after_drop":remaining-self.base
        })
    }
}

// Include a direct drop with both reachable and unreachable cycles still in
// the heap. Zero occupied slots after a final GC alone cannot test this path.
pub(super) fn drop_series() -> Result<Json> {
    let mut rows = Vec::new();
    for sweep in [false, true] {
        let base = LIVE.load(Relaxed);
        let mut deltas = [0; 3];
        for i in 1..=1000 {
            let mut s = Store::new(false);
            cases::class(&mut s)?;
            cases::factory(&mut s, true)?;
            assert_eq!(s.heap.len(), 4);
            assert!(LIVE.load(Relaxed) > base);
            if sweep {
                s.roots.globals.clear();
                assert_eq!(s.collect(Unit)?, 4);
            }
            drop(s);
            if let Some(j) = [1, 100, 1000].iter().position(|n| i == *n) {
                deltas[j] = LIVE.load(Relaxed) as i64 - base as i64;
            }
        }
        assert_eq!(deltas, [0; 3], "residual bytes after Store drop");
        rows.push(json!({"sweep":sweep, "bytes":deltas}));
    }
    Ok(Json::Array(rows))
}
