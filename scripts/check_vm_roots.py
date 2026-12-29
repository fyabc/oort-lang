"""Compile real programs for the Rust root audit and forced GC tests."""

import argparse
import os
import subprocess
import tempfile
from pathlib import Path

from rust_vm_check import (
    DIFF_PROGRAMS,
    ROOT,
    TYPED_DIFF_PROGRAMS,
    build_linked_program,
    compile_files_to_bundle,
    compile_to_linked_bundle,
    compile_to_obc,
    compile_to_typed_obc,
    write_linked_bundle,
)

NESTED = """#lang oort-core
def rows() -> List[List[Int]] { [[3], [1], [2]] }
def identity(n: Int) -> Int { n }
def probe() -> List[List[Int]] {
    val xs = rows()
    val key = do(row: List[Int]) -> Int {
        xs[0] = [9]
        xs[1] = [9]
        xs[2] = [9]
        val more = sorted([2, row[0]], key=identity)
        row[0]
    }
    sorted(xs, key=key)
}
probe()
"""

ITERATOR = """#lang oort-core
def rows() -> List[List[Int]] { [[3], [1], [2]] }
def number(x: Int) -> Int { x }
def total() -> Int {
    val xs = rows()
    var n = 0
    for row in xs {
        xs[0] = [9]
        xs[1] = [9]
        xs[2] = [9]
        n = 10 * n + number(row[0])
    }
    n
}
total()
"""

HOST = """#lang oort-core
val base = [7]
def take(xs: List[List[Int]], i: Int) -> List[Int] {
    val row = xs[i]
    [base[0], row[0]]
}
"""


def compile_call_cases(work: Path, *, timing: bool) -> None:
    fixtures = ROOT / "rust/oort-vm/examples/gc_lab/call"
    compile_to_obc((fixtures / "caller.ort").read_text(encoding="utf-8"), work / "caller.obc")
    source = (fixtures / "lib.ort").read_text(encoding="utf-8")
    write_linked_bundle(build_linked_program(source, "lib.ort"), work / "lib.obc")
    if not timing:
        compile_to_obc(
            (fixtures / "use_packets.ort").read_text(encoding="utf-8"),
            work / "use_packets.obc",
        )
        compile_files_to_bundle(fixtures / "packets.ort", work / "packets.obc")
        compile_to_obc(
            (fixtures / "use_numbers.ort").read_text(encoding="utf-8"),
            work / "use_numbers.obc",
        )
        compile_files_to_bundle(fixtures / "numbers.ort", work / "numbers.obc")


TYPED_FIXTURES = ROOT / "rust/oort-vm/examples/gc_lab/typed"


def compile_closure_cases(work: Path) -> None:
    cycle = (TYPED_FIXTURES / "cycle.ort").read_text(encoding="utf-8")
    broken = cycle.replace("    f = g\n", "    f = g\n    f = do(x: Int) -> Int { x }\n")
    assert broken != cycle
    compile_to_linked_bundle(cycle, work / "cycle.obc")
    compile_to_linked_bundle(broken, work / "broken.obc")
    compile_files_to_bundle(TYPED_FIXTURES / "closures.ort", work / "closures.obc")
    compile_to_linked_bundle(
        "#lang oort-core\ndef unused() -> Unit { print(7) }\n1\n", work / "native.obc"
    )


def compile_managed_cases(work: Path) -> None:
    compile_closure_cases(work)
    for name in ("globals", "lists", "snapshots", "sorting", "nominal", "objects"):
        compile_files_to_bundle(TYPED_FIXTURES / f"{name}.ort", work / f"{name}.obc")
    compile_to_linked_bundle(
        "#lang oort-core\ndef unused(xs: List[String]) -> List[String] { xs }\n1\n",
        work / "unsupported.obc",
    )
    compile_to_linked_bundle(
        "#lang oort-core\ndef unused(xs: List[Int]) -> List[Int] { xs + xs }\n1\n",
        work / "concat.obc",
    )


def compile_root_cases(work: Path) -> None:
    compile_to_obc(
        DIFF_PROGRAMS["counter"] + "\ndef items() { range(3) }\nfor i in items() { print(i) }\n",
        work / "dynamic.obc",
    )
    compile_to_typed_obc(ITERATOR, work / "iterator.obc")
    for name in (
        "bound_key",
        "capturing_closures",
        "sets_dicts",
        "adts",
        "collection_surface",
        "ordering",
    ):
        compile_to_linked_bundle(TYPED_DIFF_PROGRAMS[f"typed_{name}"], work / f"{name}.obc")
    compile_to_linked_bundle(NESTED, work / "nested.obc")
    compile_to_linked_bundle(NESTED.replace("{ n }", "{ 6 // (n - 1) }"), work / "error.obc")
    compile_to_linked_bundle(HOST, work / "host.obc")
    compile_to_linked_bundle(HOST + "val invalid = base[1]\n", work / "failed_init.obc")


def check_gc_host(work: Path) -> None:
    compile_closure_cases(work)
    for name in ("pressure", "transfer"):
        compile_files_to_bundle(TYPED_FIXTURES / f"{name}.ort", work / f"{name}.obc")
    source = (TYPED_FIXTURES / "globals.ort").read_text(encoding="utf-8")
    initialized = source + "\ndef first(xs: List[Int]) -> Int { xs[0] }\nremember(40)\n"
    compile_to_linked_bundle(initialized, work / "initialized.obc")
    # Fail after creating a live cycle. Unsupported code must preempt this error.
    failing = initialized + "replaceThenFail(0)\n"
    compile_to_linked_bundle(failing, work / "init_error.obc")
    compile_to_linked_bundle(
        failing + "def unused(xs: List[String]) -> List[String] { xs }\n",
        work / "preflight.obc",
    )
    subprocess.run(
        [
            "cargo",
            "run",
            "--locked",
            "--release",
            "--features",
            "typed-gc",
            "--example",
            "gc_host",
            "--",
            str(work),
        ],
        cwd=ROOT / "rust",
        check=True,
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument(
        "--typed-gc",
        "--closures-only",
        action="store_true",
        help="run typed VM forced GC checks with allocation counters",
    )
    group.add_argument(
        "--gc-host", action="store_true", help="run the standalone Rust GC host on linked bundles"
    )
    group.add_argument("--calls-only", action="store_true", help="run just the shared-heap calls")
    group.add_argument(
        "--dispatch-bench", action="store_true", help="compare named and indexed calls in release"
    )
    group.add_argument(
        "--slots-bench",
        action="store_true",
        help="compare uniform and specialized typed slots in release",
    )
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as directory:
        work = Path(directory)
        if args.gc_host:
            check_gc_host(work)
            return
        filters = ["typed::call_lab::tests::"]
        builds: list[list[str]] = [[]]
        if args.typed_gc:
            compile_managed_cases(work)
            filters = ["typed::vm::managed::tests::"]
            builds = [["--features", "gc-lab-heap"]]
        elif args.dispatch_bench or args.slots_bench:
            case = "slots" if args.slots_bench else "dispatch"
            filters = [f"typed::call_lab::timing::{case}"]
            builds = [["--release"], ["--release", "--features", "gc-lab-heap"]]
        elif not args.calls_only:
            compile_root_cases(work)
            compile_managed_cases(work)
            filters.append("typed::vm::managed::tests::")
            filters.append("root_audit::real_bytecode")
        if not args.typed_gc:
            compile_call_cases(work, timing=args.dispatch_bench or args.slots_bench)
        for flags in builds:
            subprocess.run(
                [
                    "cargo",
                    "test",
                    "--locked",
                    "--lib",
                    *flags,
                    "--",
                    "--ignored",
                    "--nocapture",
                    "--test-threads=1",
                    *filters,
                ],
                cwd=ROOT / "rust",
                env={**os.environ, "OORT_AUDIT_FIXTURES": directory},
                check=True,
            )


if __name__ == "__main__":
    main()
