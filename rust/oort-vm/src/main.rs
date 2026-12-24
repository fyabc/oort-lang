//! Command-line runner for Oort bytecode (specs 13 and 14).
//!
//! Usage: oort-vm [--trace] <file.obc>
//!        oort-vm [--trace] --link <root.obc> <dependency.obc>...
//!        oort-vm --disasm <file.obc> | --disasm --link ...
//! kind=0 (type-erased), kind=1 (typed) and kind=2 (linked
//! typed bundle) files are accepted; the kind byte selects the reader and VM.
//! Program `print` output goes to stdout; the final value is reported on stderr
//! (prefixed `value:`) for differential comparison. `--trace` writes one line
//! per executed instruction to stderr; `--disasm` prints the artifact instead
//! of running it. Errors use the standard `file:line:col: error: ...` header
//! plus `note: called from ...` frames and exit non-zero.

use oort_vm::Program;
use std::process::ExitCode;

fn read(path: &str) -> Result<Vec<u8>, String> {
    std::fs::read(path).map_err(|e| format!("error: cannot read {path}: {e}"))
}

fn usage() {
    eprintln!("usage: oort-vm [--trace] <file.obc>");
    eprintln!("       oort-vm [--trace] --link <root.obc> <dependency.obc>...");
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

fn main() -> ExitCode {
    let mut args: Vec<String> = std::env::args().skip(1).collect();
    let trace = args.iter().any(|arg| arg == "--trace");
    let disasm = args.iter().any(|arg| arg == "--disasm");
    args.retain(|arg| arg != "--trace" && arg != "--disasm");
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
        Ok(program) => match program.run(trace) {
            Ok(value) => {
                eprintln!("value: {value}");
                ExitCode::SUCCESS
            }
            Err(e) => {
                eprintln!("{e}");
                ExitCode::FAILURE
            }
        },
        Err(e) => {
            eprintln!("{e}");
            ExitCode::FAILURE
        }
    }
}
