"""S1a: use an ordinary core file, with no production stdlib registration."""

import shutil
import sys
from fractions import Fraction
from importlib.util import find_spec
from itertools import product
from typing import NamedTuple

import pytest

from oort_lang.driver.compiler import CompilerError
from scripts.compile_obc import compile_file
from scripts.rust_vm_check import DEFAULT_RUST_BIN, rust_stdout
from tests.helpers import TEST_ASSETS_DIR, get_compiler

# Keep the seven Design 25 cases first. None is a deliberate test-only contract.
EXAMPLES = [
    (5, 2, 2),
    (7, 2, 4),
    (-5, 2, -2),
    (7, -2, -4),
    (-7, -2, 4),
    (1, 0, None),
    (18446744073709551619, 2, 9223372036854775810),
    (0, 0, None),
    (0, -3, 0),
    (-8, 4, -2),
    (7, 3, 2),
    (8, 3, 3),
    (-7, 3, -2),
    (-8, 3, -3),
    (1, 2, 0),
    (-1, 2, 0),
]


def near_ties():
    """Generate exact half-integers and the closest numerators on each side."""
    for d, half_units in product((10, -10, 2**127, -(2**127)), (-7, -5, 5, 7)):
        mid = half_units * (abs(d) // 2)
        for n in (mid - 1, mid, mid + 1):
            yield n, d, round(Fraction(n, d))


CASES = [*EXAMPLES, *near_ties()]
IMPORT = 'from "./ratio" import round_div_even\n'


@pytest.fixture
def entry(tmp_path):
    shutil.copyfile(TEST_ASSETS_DIR / "ratio.ort", tmp_path / "ratio.ort")
    return tmp_path / "main.ort"


@pytest.mark.parametrize(
    ("dialect", "target", "error", "category"),
    [
        ("object", "vm", CompilerError, "OortImportError"),
        ("core", "tvm", SystemExit, "TypeCheckError"),
    ],
)
def test_sample_does_not_register_a_public_module(entry, dialect, target, error, category, caplog):
    entry.write_text(f'#lang oort-{dialect}\nimport "std/integer"\n', encoding="utf-8")
    with pytest.raises(error):
        get_compiler(f"NOT_EXIST -t {target}").run_file(entry)
    assert f"main.ort:2:1: error[{category}]" in caplog.text
    assert "Unknown standard library module 'std/integer'" in caplog.text


@pytest.fixture(params=["python", "rust"])
def boundary(request, monkeypatch):
    backend = request.param
    if backend == "rust":
        if find_spec("_oort_boundary") is None:
            pytest.skip("build the PyO3 extension and add rust/target/python to PYTHONPATH")
        # A native run must not pass by invoking the Python typed VM.
        monkeypatch.setitem(sys.modules, "oort_lang.bytecode.typed_vm", None)
    monkeypatch.setenv("OORT_CORE_VM", backend)


def write_program(entry, dialect):
    if dialect == "object":
        header = 'from "std/option" import Some, None\ndef show(n, d)'
    else:
        header = "def show(n: Int, d: Int) -> Unit"
    body = """ {
    match round_div_even(n, d) {
        Some(x) => print(x),
        None => print("undefined")
    }
}
"""
    # A flat main with all calls exceeds the typed per-function register limit.
    result = " -> Unit" if dialect == "core" else ""
    program = [f"#lang oort-{dialect}\n{IMPORT}{header}{body}"]
    calls = []
    for start in range(0, len(CASES), 16):
        name = f"batch_{start}"
        program.append(f"def {name}(){result} {{")
        program.extend(f"    show({n}, {d})" for n, d, _ in CASES[start : start + 16])
        program.append("}")
        calls.append(f"{name}()")
    entry.write_text("\n".join(program + calls) + "\n", encoding="utf-8")


def check_output(output):
    lines = output.splitlines(keepends=True)
    assert len(lines) == len(CASES)
    for (n, d, expected), line in zip(CASES, lines, strict=True):
        want = "undefined" if expected is None else str(expected)
        assert line == f"{want}\n", (n, d)


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_object_calls_core_file(entry, boundary, run_file, target):
    write_program(entry, "object")
    check_output(run_file(entry, target).stdout)


def test_python_typed_entry(entry, run_file):
    write_program(entry, "core")
    check_output(run_file(entry, "tvm").stdout)


@pytest.mark.skipif(not DEFAULT_RUST_BIN.is_file(), reason="build release oort-vm first")
def test_rust_typed_bundle(entry):
    write_program(entry, "core")
    bundle = entry.with_suffix(".obc")
    compile_file(entry, bundle, bundle=True)
    check_output(rust_stdout(DEFAULT_RUST_BIN, bundle))


class BadCall(NamedTuple):
    args: str
    column: int
    static: str
    dynamic: str


BAD_CALLS = [
    BadCall("7", 7, "expects 2 arguments, got 1", "expects 2 arguments, got 1"),
    BadCall("7, 2, 3", 7, "expects 2 arguments, got 3", "expects 2 arguments, got 3"),
    BadCall("true, 2", 22, "Expected Int, got Bool", "argument 0: expected Int, got Bool"),
    BadCall("1, false", 25, "Expected Int, got Bool", "argument 1: expected Int, got Bool"),
    BadCall("1.5, 2", 22, "Expected Int, got Float", "argument 0: expected Int, got Float"),
    BadCall("7, 2.0", 25, "Expected Int, got Float", "argument 1: expected Int, got Float"),
]


def bad_program(entry, dialect, args):
    entry.write_text(
        f'#lang oort-{dialect}\n{IMPORT}print("before")\nprint(round_div_even({args}))\n',
        encoding="utf-8",
    )


@pytest.mark.parametrize("case", BAD_CALLS, ids=lambda c: c.args)
def test_core_rejects_before_execution(entry, case, caplog, capsys):
    bad_program(entry, "core", case.args)
    with pytest.raises(SystemExit) as exc:
        get_compiler("NOT_EXIST -t tvm").run_file(entry)
    assert exc.value.code == 1
    assert capsys.readouterr().out == ""
    assert f"main.ort:4:{case.column}: error[TypeCheckError]" in caplog.text
    assert case.static in caplog.text


@pytest.mark.parametrize("target", ["eval", "vm"])
@pytest.mark.parametrize("case", BAD_CALLS, ids=lambda c: c.args)
def test_object_rejects_at_call(entry, boundary, target, case, caplog, capsys):
    bad_program(entry, "object", case.args)
    with pytest.raises(CompilerError):
        get_compiler(f"NOT_EXIST -t {target}").run_file(entry)
    assert capsys.readouterr().out == "before\n"
    assert "main.ort:4:7: error[OortTypeError]" in caplog.text
    assert "'round_div_even'" in caplog.text
    assert case.dynamic in caplog.text
