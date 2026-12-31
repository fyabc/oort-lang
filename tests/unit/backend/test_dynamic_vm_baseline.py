"""DVM0: independent outcomes for Python and the experimental Rust dynamic CLI."""

import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

import pytest

from oort_lang.bytecode.code import ImportSpec
from oort_lang.bytecode.serialize import read_obc
from oort_lang.driver.main import main
from scripts.compile_obc import compile_file
from scripts.rust_vm_check import DEFAULT_RUST_BIN


@dataclass(frozen=True)
class Rejection:
    """Current Rust limitation, separate from the language-level expectation."""

    diagnostic: str
    prior_output: str = ""


def opcode(number: int, site: str, prior_output: str = "") -> Rejection:
    return Rejection(f"{site}: error: Bytecode VM does not support opcode {number}\n", prior_output)


def function_entry(reason: str) -> Rejection:
    return Rejection(f"error: {reason}\n  note: called from <main> at {{entry}}:2:7\n")


@dataclass(frozen=True)
class Case:
    name: str
    source: str
    output: str
    rejection: Rejection | None = None
    imports: tuple[str, ...] = ()
    dependency: str | None = None


CASES = (
    Case("arithmetic", "print(1 + 2)", "3\n"),
    Case("method", "class A { def f() { 7 } }\nprint(A().f())", "7\n"),
    Case("list", "print([1, 2][0])", "1\n", opcode(50, "{entry}:1:7")),
    Case(
        "standard_import",
        'import "std/string"\nprint(string.upper("ab"))',
        "AB\n",
        opcode(63, "{entry}:1:1"),
        imports=("std/string",),
    ),
    Case(
        "file_import",
        'from "./dep" import twice\nprint(twice(3))',
        "6\n",
        opcode(63, "{entry}:1:1"),
        imports=("./dep",),
        dependency="def twice(x) { x * 2 }\n",
    ),
    Case(
        "default_argument",
        "def inc(x = 3) { x + 1 }\nprint(inc())",
        "4\n",
        function_entry("unsupported parameter kind in spike (inc)"),
    ),
    Case(
        "closure",
        "def outer(x) { return do(y) { x + y } }\nprint(outer(2)(5))",
        "7\n",
        function_entry("closure cells not supported in spike (outer)"),
    ),
    Case(
        "keyword",
        "def inc(x) { x + 1 }\nprint(inc(x = 5))",
        "6\n",
        opcode(66, "{entry}:2:7"),
    ),
    Case(
        "partial_output",
        'print("before")\nprint([3])',
        "before\n[3]\n",
        opcode(50, "{entry}:2:7", prior_output="before\n"),
    ),
    # Erased core goes through kind=0 here, never the typed VM.
    Case("erased_core", "#lang oort-core\nprint(2 + 1)", "3\n", opcode(64, "<core-prelude>:1:1")),
)


@pytest.fixture(params=CASES, ids=lambda case: case.name)
def case(request):
    return request.param


@pytest.fixture
def entry(case: Case, tmp_path: Path) -> Path:
    if case.dependency is not None:
        (tmp_path / "dep.ort").write_text(case.dependency, encoding="utf-8")
    path = tmp_path / "main.ort"
    path.write_text(case.source + "\n", encoding="utf-8")
    return path


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_python_cli(case, entry, target, capsys, monkeypatch):
    args = ["oort", "--no-cache", "--plain", "-t", target, str(entry)]
    monkeypatch.setattr(sys, "argv", args)
    with pytest.raises(SystemExit) as exit_info:
        main()
    streams = capsys.readouterr()
    assert (exit_info.value.code, streams.out, streams.err) == (0, case.output, "")


@pytest.fixture
def artifact(case: Case, entry: Path) -> Path:
    path = entry.with_suffix(".obc")
    compile_file(entry, path, bundle=False)
    # read_obc rejects any kind other than dynamic, including a typed bundle.
    module = read_obc(path)
    imports = tuple(c.module_path for c in module.main.constants if isinstance(c, ImportSpec))
    assert imports == case.imports
    return path


@pytest.mark.skipif(not DEFAULT_RUST_BIN.is_file(), reason="build release oort-vm first")
def test_rust_dynamic_cli(case: Case, entry: Path, artifact: Path):
    def run(*flags):
        return subprocess.run(
            [DEFAULT_RUST_BIN, *flags, artifact],
            capture_output=True,
            encoding="utf-8",
            timeout=10,
            check=False,
        )

    # A decode failure must never satisfy an expected execution rejection.
    decoded = run("--disasm")
    assert decoded.returncode == 0, decoded.stderr
    assert "Proto <main>" in decoded.stdout
    assert decoded.stderr == ""

    result = run()
    if case.rejection is None:
        expected = (0, case.output, "value: null\n")
    else:
        rejection = case.rejection
        expected = (1, rejection.prior_output, rejection.diagnostic.format(entry=entry))
    assert (result.returncode, result.stdout, result.stderr) == expected
