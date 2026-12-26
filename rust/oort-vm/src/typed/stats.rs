//! Per-execution counters. No global state, timing calls or heap walks.

use std::fmt;

/// One typed program execution or one host call, including work before an error.
#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub struct ExecutionStats {
    /// Dispatched words, including a word that raises a runtime error.
    pub instructions: u64,
    /// Bytecode functions entered, excluding main. Includes callbacks and closures.
    pub calls: u64,
    /// Subset of calls entered with a captured environment.
    pub closure_calls: u64,
    /// Native dispatches, including internal object helpers. No bytecode frame.
    pub native_calls: u64,
    /// Maximum simultaneous bytecode frames. The entry frame has depth one.
    pub max_depth: u64,
    pub frames: u64,
    /// Frames taken from the pool, even if the register vector needs to grow.
    pub frame_reuses: u64,
    pub allocations: Allocations,
    pub input: BoundaryStats,
    pub output: BoundaryStats,
}

/// Logical objects built during bytecode execution, excluding scalar storage,
/// frame vectors, temporaries, host conversions and CLI result formatting.
#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub struct Allocations {
    pub lists: u64,
    pub tuples: u64,
    pub sets: u64,
    pub dicts: u64,
    pub adts: u64,
    pub objects: u64,
    pub iterators: u64,
    pub closures: u64,
    pub cells: u64,
}

/// Rust embedding boundary only. Each container and each child is one value.
#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub struct BoundaryStats {
    /// Value/type pairs visited, including failed conversions.
    pub checks: u64,
    /// Values successfully converted, including scalars.
    pub copies: u64,
}

impl fmt::Display for ExecutionStats {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let a = &self.allocations;
        writeln!(f, "stats: instructions={} calls={} closure_calls={} native_calls={} max_depth={} frames={} frame_reuses={}",
            self.instructions, self.calls, self.closure_calls, self.native_calls, self.max_depth, self.frames, self.frame_reuses)?;
        writeln!(f, "stats: allocations lists={} tuples={} sets={} dicts={} adts={} objects={} iterators={} closures={} cells={}",
            a.lists, a.tuples, a.sets, a.dicts, a.adts, a.objects, a.iterators, a.closures, a.cells)?;
        write!(
            f,
            "stats: boundary input_checks={} input_copies={} output_checks={} output_copies={}",
            self.input.checks, self.input.copies, self.output.checks, self.output.copies
        )
    }
}

/// Static dispatch lets the compiler erase counter updates in the ordinary VM.
pub(crate) trait Meter {
    #[inline]
    fn observe(&mut self, _event: impl FnOnce(&mut super::events::Events)) {}

    fn record(&mut self, update: impl FnOnce(&mut ExecutionStats));
}

impl Meter for () {
    #[inline]
    fn record(&mut self, _: impl FnOnce(&mut ExecutionStats)) {}
}

impl Meter for ExecutionStats {
    #[inline]
    fn record(&mut self, update: impl FnOnce(&mut ExecutionStats)) {
        update(self);
    }
}
