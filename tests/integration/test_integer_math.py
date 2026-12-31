"""Public integer math through both dialects and the standalone typed linker."""

import subprocess
from dataclasses import replace

import pytest

from oort_lang.bytecode import (
    build_typed_artifacts,
    build_typed_program,
    read_linked_bundle,
    write_linked_bundle,
    write_typed_artifact,
)
from oort_lang.driver.compiler import CompilerError
from oort_lang.runtime.stdlib import STANDARD_MODULES
from oort_lang.source.module_name import SourceModule
from scripts.rust_vm_check import DEFAULT_RUST_BIN, _frontend, python_program_stdout, rust_stdout
from tests.helpers import EXAMPLES_DIR, get_compiler

# Exact, independent oracles. The >64-bit pair shares a known common factor.
FACTOR = 2**80 + 1
PAIRS = [
    (0, 0, 0, 0),
    (0, -9, 9, 0),
    (-9, 0, 9, 0),
    (-48, 18, 6, 144),
    (18, -48, 6, 144),
    (-12, 18, 6, 36),
    (-4, -6, 2, 12),
    (35, 64, 1, 2240),
    (2**64, 3, 1, 55340232221128654848),
    (FACTOR * -7, FACTOR * 11, FACTOR, FACTOR * 77),
]
ROOTS = [
    (-1, None),
    (0, 0),
    (1, 1),
    (2, 1),
    (3, 1),
    (15, 3),
    (16, 4),
    (17, 4),
    (18014398509481983, 134217727),
    (FACTOR**2 - 1, FACTOR - 1),
    (FACTOR**2, FACTOR),
    (FACTOR**2 + 1, FACTOR),
]
OBJECT = pytest.mark.parametrize("target", ["eval", "vm"])
CORE = pytest.mark.parametrize("target", ["eval", "vm", "tvm"])


def program(dialect):
    header = f'#lang oort-{dialect}\nimport "std/math" as m\nfrom "std/math" import lcm as period\n'
    if dialect == "object":
        header += 'from "std/option" import Some, None\ndef show(n)'
    else:
        header += "def show(n: Int) -> Unit"
    pair = "def pair(a, b)" if dialect == "object" else "def pair(a: Int, b: Int) -> Unit"
    return (
        header
        + """ {
    match m.isqrt(n) {
        Some(r) => print(r)
        None => print("negative")
    }
}
"""
        + pair
        + " { print(m.gcd(a, b), period(a, b)) }\n"
        + "".join(f"pair({a}, {b})\n" for a, b, _, _ in PAIRS)
        + "".join(f"show({n})\n" for n, _ in ROOTS)
    )


def check(output):
    lines = output.splitlines()
    assert len(lines) == len(PAIRS) + len(ROOTS)
    for line, (a, b, expected_gcd, expected_lcm) in zip(lines[: len(PAIRS)], PAIRS, strict=True):
        divisor, multiple = map(int, line.split())
        assert (divisor, multiple) == (expected_gcd, expected_lcm)
        assert divisor * multiple == abs(a * b)
        if divisor:
            assert a % divisor == b % divisor == 0
        if a and b:
            assert multiple % a == multiple % b == 0
    for line, (n, r) in zip(lines[len(PAIRS) :], ROOTS, strict=True):
        if r is None:
            assert line == "negative"
        else:
            root = int(line)
            assert root == r and root >= 0 and root**2 <= n < (root + 1) ** 2


@OBJECT
def test_dynamic_math(run_source, target, boundary):
    check(run_source(program("object"), target).stdout)


@CORE
def test_static_math(run_source, target, monkeypatch):
    math = STANDARD_MODULES["std/math"]

    def forbidden(*args):
        pytest.fail("core instantiated the host factory")

    monkeypatch.setitem(
        STANDARD_MODULES, math.name, replace(math, host=replace(math.host, build=forbidden))
    )
    check(run_source(program("core"), target).stdout)


@pytest.mark.parametrize("native", [False, True])
def test_artifacts_and_isolated_bundle(native, tmp_path):
    if native and not DEFAULT_RUST_BIN.is_file():
        pytest.skip("build the release Rust CLI first")
    entry = tmp_path / "main.ort"
    entry.write_text(program("core"), encoding="utf-8")
    compiler, ast, info = _frontend(entry)
    units = compiler._load_typed_entry(ast, info)
    root, modules = build_typed_artifacts(units)
    assert set(modules) == {"std//math", "main"}
    assert {e.name for e in modules["std//math"].exports} == {"gcd", "lcm", "isqrt"}
    standalone = tmp_path / "alone"
    standalone.mkdir()
    bundle = standalone / "main.obc"
    write_linked_bundle(build_typed_program(units), bundle)
    if native:
        main, dep = tmp_path / "main.obc", tmp_path / "math.obc"
        write_typed_artifact(root, main)
        write_typed_artifact(modules["std//math"], dep)
        check(rust_stdout(DEFAULT_RUST_BIN, main, [dep]))
        check(
            subprocess.check_output(
                [DEFAULT_RUST_BIN.resolve(), bundle.name], cwd=standalone, text=True, timeout=120
            )
        )
    else:
        check(python_program_stdout(read_linked_bundle(bundle)))
    assert list(standalone.iterdir()) == [bundle]


@OBJECT
def test_original_math_exports(target, run_source):
    code = """import "std/math" as m
print(m.pi > 3.14, m.e > 2.71, m.tau > 6.28)
print(m.sqrt(9), m.pow(2, 3), m.fabs(-4))
print(m.floor(2.6), m.ceil(2.2), m.trunc(-2.9))
print(m.exp(0), m.log(1), m.log(8, 2), m.log10(100))
print(m.sin(0), m.cos(0), m.tan(0), m.atan2(0, 1))
"""
    assert run_source(code, target).stdout == (
        "true true true\n3.0 8.0 4.0\n2 3 -2\n1.0 0.0 3.0 2.0\n0.0 1.0 0.0 0.0\n"
    )


@OBJECT
def test_nested_math_example(target, boundary, run_file):
    entry = EXAMPLES_DIR / "09_boundary/09_02_shared_math.ort"
    assert (
        run_file(entry, target).stdout
        == "面积平方根 5.0\n总数 25 剩余 0\n总数 26 剩余 1\n总数无效 -1\n"
    )


BAD_CALLS = [
    ("gcd(true, 2)", "Bool"),
    ("lcm(1, 2.0)", "Float"),
    ("isqrt(false)", "Bool"),
    ("isqrt(1.5)", "Float"),
    ("gcd(1)", "expects 2 arguments"),
    ("lcm(1, 2, 3)", "expects 2 arguments"),
    ("isqrt()", "expects 1 argument"),
]


@pytest.mark.parametrize(("call", "reason"), BAD_CALLS)
def test_static_rejects_before_execution(call, reason, caplog, capsys):
    with pytest.raises(SystemExit):
        get_compiler("NOT_EXIST -t tvm").run_string(
            f'#lang oort-core\nfrom "std/math" import gcd, lcm, isqrt\nprint("before")\nprint({call})\n'
        )
    assert not capsys.readouterr().out
    assert "<string>:4:" in caplog.text and "TypeCheckError" in caplog.text
    assert reason in caplog.text


@pytest.mark.parametrize(("call", "reason"), BAD_CALLS)
def test_dynamic_rejects_at_call(call, reason, boundary, caplog, capsys):
    with pytest.raises(CompilerError):
        get_compiler("NOT_EXIST -t vm").run_string(
            f'#lang oort-object\nfrom "std/math" import gcd, lcm, isqrt\nprint("before")\nprint({call})\n'
        )
    assert capsys.readouterr().out == "before\n"
    assert "<string>:4:7: error[OortTypeError]" in caplog.text and reason in caplog.text


@OBJECT
def test_arguments_run_once_in_order(target, boundary, run_source):
    code = """import "std/math"
def mark(n) { print(n); n }
val cycle = math.lcm
print(cycle(mark(-12), mark(18)))
"""
    assert run_source(code, target).stdout == "-12\n18\n36\n"


@CORE
@pytest.mark.parametrize(
    ("source", "reason"),
    [
        (
            'from "std/math" import sqrt as root',
            "'sqrt' of module 'std/math' is not available in oort-core",
        ),
        (
            'import "std/math" as m\nprint(m.pi)',
            "'pi' of module 'std/math' is not available in oort-core",
        ),
        ('import "std/math" as m\nprint(m.gdc(2,3))', "does not export 'gdc'"),
    ],
)
def test_core_visibility(target, source, reason, caplog, capsys):
    with pytest.raises(SystemExit):
        get_compiler(f"NOT_EXIST -t {target}").run_string("#lang oort-core\n" + source + "\n")
    assert reason in caplog.text and not capsys.readouterr().out


@pytest.mark.parametrize(("dialect", "target"), [("object", "vm"), ("core", "tvm")])
def test_cached_caller_rechecks_resource_and_visibility(
    tmp_path, monkeypatch, dialect, target, capsys, caplog
):
    main = tmp_path / "main.ort"
    main.write_text(
        f'#lang oort-{dialect}\nfrom "std/math" import lcm\nprint(lcm(12, 18))\n', encoding="utf-8"
    )
    compiler = get_compiler(["NOT_EXIST", "-t", target, "--cache-dir", str(tmp_path / "cache")])
    math = STANDARD_MODULES["std/math"]
    original = math.source.read_source()
    changed = original.replace("a // gcd(a, b)", "a // gcd(a, b) + 1")
    assert original != changed
    sources = iter([original, original, changed])
    monkeypatch.setattr(SourceModule, "read_source", lambda self: next(sources))
    for expected in (36, 36, 54):
        compiler.run_file(main)
        assert capsys.readouterr().out == f"{expected}\n"
    assert compiler.ast_cache.hits >= 2
    # Restrict the module to its original host-only registration on the next run.
    monkeypatch.setitem(STANDARD_MODULES, math.name, math.host)
    with pytest.raises(SystemExit if dialect == "core" else CompilerError):
        compiler.run_file(main)
    assert "std/math" in caplog.text and not capsys.readouterr().out


@CORE
def test_local_gcd_does_not_replace_internal_call(tmp_path, target, run_file):
    (tmp_path / "std").mkdir()
    (tmp_path / "std/math.ort").write_text(
        "#lang oort-core\ndef gcd(a: Int, b: Int) -> Int { 99 }\n", encoding="utf-8"
    )
    main = tmp_path / "main.ort"
    main.write_text(
        """#lang oort-core
import "./std/math" as local
import "std/math" as lib
print(local.gcd(12, 18), lib.gcd(12, 18), lib.lcm(12, 18))
""",
        encoding="utf-8",
    )
    assert run_file(main, target).stdout == "99 6 36\n"
