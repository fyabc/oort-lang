//! Oort VM library. Use [Module] to embed trusted typed bundles, or
//! [Program] to run or disassemble a complete CLI program.
//!
//! Compile `examples/rules.ort` with `scripts/compile_obc.py --bundle`.
//! Load the resulting bytes once and reuse a bound function for each input.
//!
//! ```
//! use oort_vm::{Module, Signature, Type, Value};
//!
//! fn classify(bytes: &[u8], inputs: &[(f64, f64)]) -> Result<Vec<Value>, oort_vm::Error> {
//!     let module = Module::load(bytes)?;
//!     let mut instance = module.instantiate()?;
//!     let f = instance.bind("classify", &Signature {
//!         params: vec![Type::Float, Type::Float],
//!         result: Type::Int,
//!     })?;
//!     inputs.iter().map(|&(t, r)| {
//!         instance.call(&f, &[Value::Float(t), Value::Float(r)])
//!     }).collect()
//! }
//! ```
// One boundary for guest heap objects built by the interpreters. Outside
// library tests this expands to the original constructor expression.
macro_rules! guest_alloc {
    ($site:literal, $new:expr $(,)?) => {{
        #[cfg(test)]
        $crate::root_audit::before_alloc($site);
        let value = $new;
        #[cfg(test)]
        $crate::root_audit::allocated($site, &value);
        value
    }};
}

mod disasm;
#[cfg(any(test, feature = "typed-gc"))]
mod gc;
#[allow(dead_code)] // The dynamic VM currently executes a subset of spec 13.
mod obc;
mod opcodes;
#[cfg(test)]
mod root_audit;
mod typed;
mod vm;

#[cfg(feature = "typed-gc")]
pub use gc::store::{GcHeapStats, GcPolicy};
pub use num_bigint::BigInt;
#[cfg(feature = "typed-gc")]
pub use typed::embed::GcStats;
pub use typed::embed::{
    Error, ErrorKind, Export, Function, Instance, Module, Signature, Type, Value,
};
pub use typed::stats::{Allocations, BoundaryStats, ExecutionStats};

enum Code {
    Dynamic(obc::Module),
    Typed(typed::TypedModule),
}

/// A decoded program for the command-line runner.
pub struct Program(Code);

impl Program {
    pub fn from_bytes(data: &[u8]) -> Result<Self, String> {
        match data.get(3).copied().unwrap_or(255) {
            0 => obc::read_module(data)
                .map(Code::Dynamic)
                .map_err(|e| format!("error: bytecode: {e}")),
            1 => typed::read_typed_module(data)
                .map(Code::Typed)
                .map_err(|e| format!("error: typed bytecode: {e}")),
            2 => typed::read_linked_bundle(data)
                .map(Code::Typed)
                .map_err(|e| format!("error: linked bundle: {e}")),
            kind => Err(format!("error: unsupported bytecode kind: {kind}")),
        }
        .map(Self)
    }

    pub fn link(root: &[u8], dependencies: &[Vec<u8>]) -> Result<Self, String> {
        let decode = |data: &[u8]| {
            typed::read_typed_artifact(data).map_err(|e| format!("error: typed artifact: {e}"))
        };
        let root = decode(root)?;
        let deps = dependencies
            .iter()
            .map(|bytes| decode(bytes))
            .collect::<Result<_, _>>()?;
        typed::link_artifacts(root, deps)
            .map(|module| Self(Code::Typed(module)))
            .map_err(|e| format!("error: typed link: {e}"))
    }

    pub fn disassemble(&self) -> String {
        match &self.0 {
            Code::Dynamic(m) => disasm::disassemble_dynamic(m),
            Code::Typed(m) => disasm::disassemble_typed(m),
        }
    }

    /// Whether this program runs on the typed VM.
    pub fn is_typed(&self) -> bool {
        matches!(self.0, Code::Typed(_))
    }

    /// Run a typed program. Resets counters first, preserving partial counts on failure.
    pub fn run_with_stats(self, trace: bool, stats: &mut ExecutionStats) -> Result<String, String> {
        *stats = ExecutionStats::default();
        let Code::Typed(m) = self.0 else {
            return Err("error: execution statistics require typed bytecode".into());
        };
        let mut vm = typed::TypedVm::new(m);
        vm.set_trace(trace);
        vm.run_main(stats).map(|value| vm::display(&value))
    }

    /// Stream a bounded JSONL trace for a typed program, preserving --stats counts.
    /// The limit bounds observation only. The VM continues after truncation.
    pub fn run_with_events(
        self,
        trace: bool,
        stats: &mut ExecutionStats,
        writer: impl std::io::Write + 'static,
        limit: u64,
    ) -> Result<String, String> {
        *stats = ExecutionStats::default();
        let Code::Typed(m) = self.0 else {
            return Err("error: structured tracing requires typed bytecode".into());
        };
        let mut vm = typed::TypedVm::new(m);
        vm.set_trace(trace);
        let mut events = typed::events::Events::new(writer, limit);
        let result = vm.run_main(&mut events).map(|value| vm::display(&value));
        let flushed = events.finish(result.is_ok());
        *stats = events.stats;
        match flushed {
            Ok(()) => result,
            Err(e) => {
                let message = format!("error: writing trace: {e}");
                Err(match result {
                    Ok(_) => message,
                    Err(runtime) => format!("{runtime}\n{message}"),
                })
            }
        }
    }

    /// Run one trusted typed program on an isolated tracing heap.
    /// Uses CLI output and error conventions. Unsupported modules fail before main.
    #[cfg(feature = "typed-gc")]
    pub fn run_with_gc(self, policy: GcPolicy, trace: bool) -> Result<String, String> {
        let Code::Typed(module) = self.0 else {
            return Err("error: typed GC requires typed bytecode".into());
        };
        let mut vm = typed::TypedVm::program_gc(&module, policy)?;
        vm.set_trace(trace);
        vm.run_main(&mut ()).map(|value| vm::display(&value))
    }

    /// Run with CLI stdout/trace semantics and format the final value.
    pub fn run(self, trace: bool) -> Result<String, String> {
        let result = match self.0 {
            Code::Dynamic(m) => {
                let mut vm = vm::Vm::new(m);
                vm.set_trace(trace);
                vm.run_main()
            }
            Code::Typed(m) => {
                let mut vm = typed::TypedVm::new(m);
                vm.set_trace(trace);
                vm.run_main(&mut ())
            }
        };
        result.map(|value| vm::display(&value))
    }
}
