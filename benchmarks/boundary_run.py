#! /usr/bin/env python

"""Diagnostic benchmark: static core library vs dynamic object library.

This is a manual research benchmark, not a CI gate. It compares four paths:

- ``dynamic``: one ``oort-object`` program containing the library and driver,
  executed by the Python VM;
- ``core-python``: the equivalent ``oort-core`` program (typed bytecode),
  executed by the Python typed VM;
- ``core-rust``: the same typed bytecode, executed by the Rust typed VM;
- ``b1``: an ``oort-object`` driver importing the core library through the B1
  boundary (Python typed VM + guards + copy-on-boundary).

Python variants are measured in-process (compile + execute, no process startup);
the Rust variant uses subprocess wall time minus an empty typed-program startup.
B1 additionally pays container copies at the boundary; the ``identity`` workload
isolates that cost.

Usage:
    uv run --frozen python benchmarks/boundary_run.py --repeat 3
    uv run --frozen python benchmarks/boundary_run.py --json
"""

from __future__ import annotations

import argparse
import contextlib
import dataclasses
import io
import json
import os
import statistics
import subprocess
import sys
import tempfile
import time
import timeit
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from oort_lang.bytecode import compile_typed_module, write_typed_obc
from oort_lang.hir import lower_typed_module
from tests.helpers import build_ast, get_compiler

DEFAULT_RUST_BIN = (
    ROOT / "rust" / "target" / "release" / ("oort-vm.exe" if sys.platform == "win32" else "oort-vm")
)


@dataclasses.dataclass(frozen=True)
class Workload:
    name: str
    expected: str
    imports: tuple[str, ...]
    core_lib: str
    dynamic_lib: str
    object_driver: str
    core_driver: str


def _list_literal(count: int) -> str:
    return "[" + ", ".join(str(index) for index in range(count)) + "]"


def _dict_literal(count: int) -> str:
    items = ", ".join(f'"k{index}": {index}' for index in range(count))
    return "{: " + items + " :}"


def _set_literal(count: int) -> str:
    return "{. " + ", ".join(str(index) for index in range(count)) + " .}"


def _workloads() -> list[Workload]:
    return [
        Workload(
            name="calls",
            expected="20000",
            imports=("add",),
            core_lib="def add(a: Int, b: Int) -> Int { a + b }\n",
            dynamic_lib="def add(a, b) { a + b }\n",
            object_driver="""\
def run() {
    var total = 0
    var i = 0
    while i < 20000 {
        total = add(total, 1)
        i = i + 1
    }
    total
}

print(run())
""",
            core_driver="""\
def run() -> Int {
    var total: Int = 0
    var i: Int = 0
    while i < 20000 {
        total = add(total, 1)
        i = i + 1
    }
    total
}

print(run())
""",
        ),
        Workload(
            name="fib20",
            expected="6765",
            imports=("fib",),
            core_lib="""\
def fib(n: Int) -> Int {
    if n < 2 { n } else { fib(n - 1) + fib(n - 2) }
}
""",
            dynamic_lib="""\
def fib(n) {
    if n < 2 { n } else { fib(n - 1) + fib(n - 2) }
}
""",
            object_driver="print(fib(20))\n",
            core_driver="print(fib(20))\n",
        ),
        Workload(
            name="list-sum-100",
            expected=str(sum(range(100))),
            imports=("total",),
            core_lib="""\
def total(values: List[Int]) -> Int {
    var sum: Int = 0
    for value in values { sum = sum + value }
    sum
}
""",
            dynamic_lib="""\
def total(values) {
    var sum = 0
    for value in values { sum = sum + value }
    sum
}
""",
            object_driver=f"print(total({_list_literal(100)}))\n",
            core_driver=f"print(total({_list_literal(100)}))\n",
        ),
        Workload(
            name="identity-100x500",
            expected="50000",
            imports=("identity",),
            core_lib="""\
def identity(values: List[Int]) -> List[Int] { values }
""",
            dynamic_lib="""\
def identity(values) { values }
""",
            object_driver=f"""\
def run() {{
    val values = {_list_literal(100)}
    var total = 0
    var i = 0
    while i < 500 {{
        total = total + len(identity(values))
        i = i + 1
    }}
    total
}}

print(run())
""",
            core_driver=f"""\
def run() -> Int {{
    var values: List[Int] = {_list_literal(100)}
    var total: Int = 0
    var i: Int = 0
    while i < 500 {{
        total = total + len(identity(values))
        i = i + 1
    }}
    total
}}

print(run())
""",
        ),
        Workload(
            name="dict-lookup-32x1000",
            expected=str(31 * 1000),
            imports=("score",),
            core_lib="""\
def score(scores: Dict[String, Int], key: String) -> Int { scores[key] }
""",
            dynamic_lib="""\
def score(scores, key) { scores[key] }
""",
            object_driver=f"""\
def run() {{
    val scores = {_dict_literal(32)}
    var total = 0
    var i = 0
    while i < 1000 {{
        total = total + score(scores, "k31")
        i = i + 1
    }}
    total
}}

print(run())
""",
            core_driver=f"""\
def run() -> Int {{
    var scores: Dict[String, Int] = {_dict_literal(32)}
    var total: Int = 0
    var i: Int = 0
    while i < 1000 {{
        total = total + score(scores, "k31")
        i = i + 1
    }}
    total
}}

print(run())
""",
        ),
        Workload(
            name="set-count-32x1000",
            expected=str(32 * 1000),
            imports=("count",),
            core_lib="""\
def count(values: Set[Int]) -> Int { len(values) }
""",
            dynamic_lib="""\
def count(values) { len(values) }
""",
            object_driver=f"""\
def run() {{
    val values = {_set_literal(32)}
    var total = 0
    var i = 0
    while i < 1000 {{
        total = total + count(values)
        i = i + 1
    }}
    total
}}

print(run())
""",
            core_driver=f"""\
def run() -> Int {{
    var values: Set[Int] = {_set_literal(32)}
    var total: Int = 0
    var i: Int = 0
    while i < 1000 {{
        total = total + count(values)
        i = i + 1
    }}
    total
}}

print(run())
""",
        ),
        Workload(
            name="concat-2000",
            expected="2000",
            imports=("pair",),
            core_lib="""\
def pair(a: String, b: String) -> String { a + b }
""",
            dynamic_lib="""\
def pair(a, b) { a + b }
""",
            object_driver="""\
def run() {
    var total = 0
    var i = 0
    while i < 2000 {
        if pair("a", "b") == "ab" {
            total = total + 1
        }
        i = i + 1
    }
    total
}

print(run())
""",
            core_driver="""\
def run() -> Int {
    var total: Int = 0
    var i: Int = 0
    while i < 2000 {
        if pair("a", "b") == "ab" {
            total = total + 1
        }
        i = i + 1
    }
    total
}

print(run())
""",
        ),
    ]


def _run(command: list[str], *, expected: str | None = None) -> float:
    started = time.perf_counter()
    proc = subprocess.run(
        command,
        cwd=ROOT,
        capture_output=True,
        text=True,
        timeout=300,
        check=False,
    )
    elapsed = (time.perf_counter() - started) * 1000
    if proc.returncode != 0:
        raise RuntimeError(
            f"command failed ({proc.returncode}): {' '.join(command)}\n{proc.stderr.strip()}"
        )
    if expected is not None and proc.stdout.strip() != expected:
        raise RuntimeError(
            f"unexpected output for {' '.join(command)}: {proc.stdout!r}, expected {expected!r}"
        )
    return elapsed


def _median_ms(command: list[str], repeat: int, *, expected: str | None = None) -> float:
    _run(command, expected=expected)
    return statistics.median(_run(command, expected=expected) for _ in range(repeat))


def _python_measure(
    path: Path,
    target: str,
    repeat: int,
    *,
    expected: str,
) -> float:
    """Median in-process compile+execution time; avoids process startup noise."""
    compiler = get_compiler(["NOT_EXIST", "-t", target])

    def invoke() -> str:
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            compiler.run_file(path)
        return output.getvalue()

    first = invoke()
    if first.strip() != expected:
        raise RuntimeError(f"unexpected output for {path}: {first!r}, expected {expected!r}")
    samples = []
    for _ in range(repeat):
        started = time.perf_counter()
        invoke()
        samples.append((time.perf_counter() - started) * 1000)
    return statistics.median(samples)


def _compile_rust(source: str, path: Path) -> None:
    typed = lower_typed_module(build_ast(source))
    write_typed_obc(compile_typed_module(typed), path)


def _cell(name: str, value: float) -> str:
    if name == "core-rust" and value < 0.01:
        return f"{'<0.01':>11s}"
    return f"{value:11.2f}"


def _embedding(repeat: int) -> dict[str, float]:
    """Measure the in-process Rust API separately from the CLI wall times."""
    from scripts.compile_obc import compile_file

    samples: dict[str, list[float]] = {}
    with tempfile.TemporaryDirectory() as temp:
        bundle = Path(temp) / "rules.obc"
        compile_file(ROOT / "rust/oort-vm/examples/rules.ort", bundle, bundle=True)
        command = [
            "cargo",
            "run",
            "--quiet",
            "--release",
            "--manifest-path",
            str(ROOT / "rust/Cargo.toml"),
            "--example",
            "embed",
            "--",
            str(bundle),
            "--bench",
        ]
        for _ in range(repeat):
            result = subprocess.run(command, check=True, stdout=subprocess.PIPE, text=True)
            for line in result.stdout.splitlines():
                name, value = line.split()
                samples.setdefault(name, []).append(float(value))
    return {k: statistics.median(v) for k, v in samples.items()}


def _echo_probes(env, interpreter, inputs, repeat):
    """Measure the shared guards and one-way conversions on validated data."""
    from oort_lang.bytecode.typed_boundary import _BOUNDARY_POSITION, _copy_value, _guard
    from oort_lang.bytecode.typed_vm import TypedCodeVM

    echo = env.values["echo"].value
    result = echo(interpreter, inputs)
    env.values["save"].value(interpreter, inputs)

    def guards():
        _guard(echo.expected[0], inputs[0], "'echo' argument 0", _BOUNDARY_POSITION)
        _guard(
            echo.proto.types[echo.proto.ret_type], result, "'echo' return value", _BOUNDARY_POSITION
        )

    def without_guards(name, args):
        fn = env.values[name].value
        if isinstance(fn.callee, TypedCodeVM):
            copied = [_copy_value(v) for v in args]
            return _copy_value(fn.callee.invoke(fn.proto, copied, _BOUNDARY_POSITION))
        return fn.callee(args)

    probes = {"echo_guards": guards}
    for name, args, expected in [
        ("consume", tuple(inputs), len(inputs[0].value)),
        ("emit", (), inputs[0].host_value),
        ("echo", tuple(inputs), inputs[0].host_value),
    ]:
        if without_guards(name, args).host_value != expected:
            raise RuntimeError(f"incorrect conversion probe: {name}")
        probes[f"{name}_unguarded"] = lambda name=name, args=args: without_guards(name, args)
    return {
        name: statistics.median(timeit.repeat(op, repeat=repeat, number=30)) * 1e6 / 30
        for name, op in probes.items()
    }


def _boundary_comparison(repeat: int) -> dict[str, dict[str, float]]:
    """Time identical object-side calls after both backends are initialized."""
    from oort_lang.bytecode import read_linked_bundle
    from oort_lang.bytecode.typed_boundary import execute_core_module
    from oort_lang.diagnostics.error_handler import CompilerErrorHandler
    from oort_lang.runtime.environment import Environment
    from oort_lang.runtime.interpreter import ASTInterpreter
    from oort_lang.runtime.objects import wrap_value
    from scripts.compile_obc import compile_file

    with tempfile.TemporaryDirectory() as temp:
        source = Path(temp) / "rules.ort"
        source.write_text(
            (ROOT / "rust/oort-vm/examples/rules.ort").read_text(encoding="utf-8")
            + """
def add(a: Int, b: Int) -> Int { a + b }
var saved: List[Float] = [0.0]
def save(xs: List[Float]) -> Unit { saved = xs }
def consume(xs: List[Float]) -> Int { len(xs) }
def emit() -> List[Float] { saved }
""",
            encoding="utf-8",
        )
        bundle = source.with_suffix(".obc")
        compile_file(source, bundle, bundle=True)
        program = read_linked_bundle(bundle)
    flags = [bool(0xABC & (1 << i)) for i in range(12)]
    days = [31.0, 28.0, 31.0, 30.0, 31.0, 30.0, 31.0, 31.0, 30.0, 31.0, 30.0, 31.0]
    data = [float(i) for i in range(1024)]
    cases = {
        "add": ([40, 2], 42, 3000),
        "classify": ([15.0, 0.7], 10, 1000),
        "windows": ([flags, days], (215 / 365, 215.0, 4), 100),
        "echo": ([data], data, 30),
    }
    rows: dict[str, dict[str, float]] = {name: {} for name in cases}
    for backend in ("python", "rust"):
        interpreter = ASTInterpreter(CompilerErrorHandler())
        env = Environment()
        with interpreter.runtime.activate(), patch.dict(os.environ, OORT_CORE_VM=backend):
            execute_core_module(env, interpreter, program, (*cases, "save", "consume", "emit"))
            for name, (args, expected, n) in cases.items():
                fn = env.values[name].value
                inputs = [wrap_value(arg) for arg in args]
                if fn(interpreter, inputs).host_value != expected:
                    raise RuntimeError(f"incorrect {backend} result for {name}")
                timer = timeit.Timer(
                    "fn(interpreter, inputs)",
                    globals={"fn": fn, "interpreter": interpreter, "inputs": inputs},
                )
                samples = timer.repeat(repeat, n)
                rows[name][backend] = statistics.median(samples) * 1e6 / n
            probes = _echo_probes(env, interpreter, [wrap_value(data)], repeat)
            for name, us in probes.items():
                rows.setdefault(name, {})[backend] = us
    return rows


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--repeat", type=int, default=3)
    parser.add_argument("--rust-bin", type=Path, default=DEFAULT_RUST_BIN)
    parser.add_argument("--json", action="store_true")
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument(
        "--b3", action="store_true", help="compare warm Python/Rust object -> core calls"
    )
    parser.add_argument(
        "--check", action="store_true", help="require B3 to beat B1 on add and windows"
    )
    modes.add_argument(
        "--embed", action="store_true", help="measure only the Rust library, in ns/op"
    )
    args = parser.parse_args()

    if args.repeat < 1:
        parser.error("--repeat must be positive")
    if args.check and not args.b3:
        parser.error("--check requires --b3")
    if args.b3:
        rows = _boundary_comparison(args.repeat)
        passed = all(rows[k]["rust"] < rows[k]["python"] for k in ("add", "windows"))
        if args.json:
            print(
                json.dumps({"repeat": args.repeat, "boundary_us": rows, "passed": passed}, indent=2)
            )
        else:
            print("warm object -> core (us/call)    Python       Rust    speedup")
            for name, row in rows.items():
                py, rust = row["python"], row["rust"]
                print(f"{name:29s} {py:9.2f} {rust:10.2f} {py / rust:9.2f}x")
        return int(args.check and not passed)
    if args.embed:
        metrics = _embedding(args.repeat)
        if args.json:
            print(json.dumps({"repeat": args.repeat, "embedding_ns": metrics}, indent=2))
        else:
            for name, ns in metrics.items():
                print(f"{name:18s} {ns:10.1f} ns/op")
        return 0

    rust_bin = args.rust_bin if args.rust_bin.exists() else None
    if rust_bin is None:
        print(f"warning: rust binary not found: {args.rust_bin}", file=sys.stderr)

    rows: dict[str, dict[str, float]] = {}
    startup: dict[str, float] = {}

    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp = Path(tmp_dir)
        if rust_bin is not None:
            empty_obc = tmp / "empty.obc"
            _compile_rust("#lang oort-core\n0\n", empty_obc)
            startup["core-rust"] = _median_ms([str(rust_bin), str(empty_obc)], args.repeat)

        for workload in _workloads():
            source_dir = tmp / workload.name
            source_dir.mkdir()
            core_source = f"#lang oort-core\n\n{workload.core_lib}\n{workload.core_driver}"
            dynamic_source = (
                f"#lang oort-object\n\n{workload.dynamic_lib}\n{workload.object_driver}"
            )
            core_program = source_dir / "core.ort"
            core_program.write_text(core_source, encoding="utf-8")
            dynamic_program = source_dir / "dynamic.ort"
            dynamic_program.write_text(dynamic_source, encoding="utf-8")

            core_lib = source_dir / "lib.ort"
            core_lib.write_text(f"#lang oort-core\n\n{workload.core_lib}", encoding="utf-8")
            imports = ", ".join(workload.imports)
            b1_program = source_dir / "b1.ort"
            b1_program.write_text(
                f'#lang oort-object\n\nfrom "./lib" import {imports}\n\n{workload.object_driver}',
                encoding="utf-8",
            )

            measurements: dict[str, float] = {}
            measurements["dynamic"] = _python_measure(
                dynamic_program,
                "vm",
                args.repeat,
                expected=workload.expected,
            )
            measurements["core-python"] = _python_measure(
                core_program,
                "tvm",
                args.repeat,
                expected=workload.expected,
            )
            with patch.dict(os.environ, OORT_CORE_VM="python"):
                measurements["b1"] = _python_measure(
                    b1_program,
                    "vm",
                    args.repeat,
                    expected=workload.expected,
                )
            if rust_bin is not None:
                obc = source_dir / "core.obc"
                _compile_rust(core_source, obc)
                measurements["core-rust"] = (
                    _median_ms(
                        [str(rust_bin), str(obc)],
                        args.repeat,
                        expected=workload.expected,
                    )
                    - startup["core-rust"]
                )
            rows[workload.name] = {name: max(value, 0.001) for name, value in measurements.items()}

    if args.json:
        print(
            json.dumps(
                {
                    "repeat": args.repeat,
                    "startup_ms": startup,
                    "workloads_ms": rows,
                    "notes": (
                        "Python in-process compile+exec; Rust wall minus empty startup; "
                        "b1 includes guards and copy-on-boundary"
                    ),
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    columns = ["dynamic", "core-python", "core-rust", "b1"]
    if startup:
        print(
            "rust startup (ms):",
            ", ".join(f"{name}={value:.1f}" for name, value in startup.items()),
        )
        print()
    print(f"{'workload':22s} " + " ".join(f"{name:>11s}" for name in columns) + "  b1/dyn")
    for name, values in rows.items():
        cells = " ".join(
            _cell(name, values[name]) if name in values else f"{'-':>11s}" for name in columns
        )
        ratio = values["b1"] / values["dynamic"] if "dynamic" in values else float("nan")
        print(f"{name:22s} {cells}  {ratio:6.2f}x")
    print()
    print("Python: in-process compile+exec; Rust: wall minus empty startup.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
