//! Run a trusted linked program with the experimental tracing heap.
use oort_vm::{GcPolicy, Program};
use std::{num::NonZeroUsize, process::ExitCode};

fn run() -> Result<String, String> {
    let mut args = std::env::args().skip(1);
    let policy = match args.next().as_deref() {
        Some("stress") => GcPolicy::Stress,
        Some("auto") => GcPolicy::Automatic {
            min_objects: NonZeroUsize::MIN,
        },
        _ => return Err("expected stress or auto".into()),
    };
    let path = args.next().ok_or("expected a typed program")?;
    let trace = match args.next().as_deref() {
        None => false,
        Some("--trace") if args.next().is_none() => true,
        _ => return Err("usage: gc_program (stress|auto) file.obc [--trace]".into()),
    };
    Program::from_bytes(&std::fs::read(path).map_err(|e| e.to_string())?)?
        .run_with_gc(policy, trace)
}

fn main() -> ExitCode {
    match run() {
        Ok(value) => {
            eprintln!("value: {value}");
            ExitCode::SUCCESS
        }
        Err(message) => {
            eprintln!("{message}");
            ExitCode::FAILURE
        }
    }
}
