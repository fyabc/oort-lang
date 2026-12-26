//! Command-line runner for Oort bytecode (specs 13 and 14).
//!
//! Usage: oort-vm [--trace] [--stats] [--trace-jsonl PATH [--trace-limit N]] <file.obc>
//!        oort-vm [--trace] [--stats] [--trace-jsonl PATH [--trace-limit N]] --link <root.obc> <dependency.obc>...
//!        oort-vm --disasm <file.obc> | --disasm --link ...
//! kind=0 (type-erased), kind=1 (typed) and kind=2 (linked
//! typed bundle) files are accepted; the kind byte selects the reader and VM.
//! Program `print` output goes to stdout; the final value is reported on stderr
//! (prefixed `value:`) for differential comparison. `--trace` writes one line
//! per executed instruction to stderr. `--stats` reports typed counters on stderr,
//! including partial work on failure. `--disasm` prints the artifact instead
//! of running it. Errors use the standard `file:line:col: error: ...` header
//! plus `note: called from ...` frames and exit non-zero.

use oort_vm::{ExecutionStats, Program};
use std::process::ExitCode;

fn read(path: &str) -> Result<Vec<u8>, String> {
    std::fs::read(path).map_err(|e| format!("error: cannot read {path}: {e}"))
}

fn usage() {
    eprintln!(
        "usage: oort-vm [--trace] [--stats] [--trace-jsonl PATH [--trace-limit N]] <file.obc>"
    );
    eprintln!("       oort-vm [--trace] [--stats] [--trace-jsonl PATH [--trace-limit N]] --link <root.obc> <dependency.obc>...");
    eprintln!("       oort-vm --disasm <file.obc> | --disasm --link <root.obc> ...");
}

fn load_linked(args: &[String]) -> Result<Program, String> {
    let root = read(&args[1])?;
    let deps = args[2..]
        .iter()
        .map(|p| read(p))
        .collect::<Result<Vec<_>, _>>()?;
    Program::link(&root, &deps)
}

fn option(args: &mut Vec<String>, name: &str) -> Result<Option<String>, String> {
    let Some(i) = args.iter().position(|arg| arg == name) else {
        return Ok(None);
    };
    args.remove(i);
    if args.get(i).is_none_or(|s| s.starts_with("--")) || args.iter().any(|a| a == name) {
        return Err(format!("error: expected one value for {name}"));
    }
    Ok(Some(args.remove(i)))
}

fn trace_options(args: &mut Vec<String>) -> Result<Option<(String, u64)>, String> {
    let path = option(args, "--trace-jsonl")?;
    let limit = option(args, "--trace-limit")?;
    match (path, limit) {
        (None, None) => Ok(None),
        (None, Some(_)) => Err("error: --trace-limit requires --trace-jsonl".into()),
        (Some(path), limit) => {
            let n = limit
                .as_deref()
                .unwrap_or("100000")
                .parse::<u64>()
                .ok()
                .filter(|&n| n > 0)
                .ok_or("error: --trace-limit must be a positive integer")?;
            Ok(Some((path, n)))
        }
    }
}

fn main() -> ExitCode {
    let mut args: Vec<String> = std::env::args().skip(1).collect();
    let events = match trace_options(&mut args) {
        Ok(events) => events,
        Err(e) => {
            eprintln!("{e}");
            return ExitCode::from(2);
        }
    };
    let trace = args.iter().any(|arg| arg == "--trace");
    let disasm = args.iter().any(|arg| arg == "--disasm");
    let stats = args.iter().any(|arg| arg == "--stats");
    if events.is_some() && disasm {
        eprintln!("error: --trace-jsonl cannot be combined with --disasm");
        return ExitCode::from(2);
    }
    if stats && disasm {
        eprintln!("error: --stats cannot be combined with --disasm");
        return ExitCode::from(2);
    }
    args.retain(|arg| !matches!(arg.as_str(), "--trace" | "--disasm" | "--stats"));
    if args.is_empty() {
        usage();
        return ExitCode::from(2);
    }
    if args[0] == "--link" {
        if args.len() < 3 {
            usage();
            return ExitCode::from(2);
        }
    } else if args.len() != 1 {
        usage();
        return ExitCode::from(2);
    }
    let program = if args[0] == "--link" {
        load_linked(&args)
    } else {
        match read(&args[0]) {
            Ok(data) => Program::from_bytes(&data),
            Err(e) => {
                eprintln!("{e}");
                return ExitCode::from(if disasm { 1 } else { 2 });
            }
        }
    };
    match program {
        Ok(program) if disasm => {
            println!("{}", program.disassemble());
            ExitCode::SUCCESS
        }
        Ok(program) if events.is_some() && !program.is_typed() => {
            eprintln!("error: --trace-jsonl requires typed bytecode (use --bundle)");
            ExitCode::from(2)
        }
        Ok(program) if stats && !program.is_typed() => {
            eprintln!("error: --stats requires typed bytecode (use --bundle)");
            ExitCode::from(2)
        }
        Ok(program) => {
            let mut counters = ExecutionStats::default();
            let result = if let Some((path, limit)) = events {
                let file = match std::fs::File::create_new(&path) {
                    Ok(file) => file,
                    Err(e) => {
                        eprintln!("error: cannot create trace {path}: {e}");
                        return ExitCode::FAILURE;
                    }
                };
                program.run_with_events(trace, &mut counters, file, limit)
            } else if stats {
                program.run_with_stats(trace, &mut counters)
            } else {
                program.run(trace)
            };
            if stats {
                eprintln!("{counters}");
            }
            match result {
                Ok(value) => {
                    eprintln!("value: {value}");
                    ExitCode::SUCCESS
                }
                Err(e) => {
                    eprintln!("{e}");
                    ExitCode::FAILURE
                }
            }
        }
        Err(e) => {
            eprintln!("{e}");
            ExitCode::FAILURE
        }
    }
}
