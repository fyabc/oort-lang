"""Check VM observations against a prediction or replay a legacy VM pair."""

import contextlib
import io
import re
import subprocess
from pathlib import Path

from oort_lang.bytecode import read_linked_bundle
from oort_lang.bytecode.serialize import read_obc
from oort_lang.diagnostics.error_handler import CompilerErrorHandler
from oort_lang.diagnostics.runtime_errors import OortRuntimeError
from oort_lang.runtime.bytecode_vm import BytecodeVM
from oort_lang.runtime.interpreter import ASTInterpreter
from scripts.rust_vm_check import compile_to_linked_bundle, compile_to_obc
from tests.property.vm_cases import Outcome


def category(message: str, cause: BaseException | None = None) -> str:
    # Python can expose host exception text (notably just the key for KeyError).
    if isinstance(cause, KeyError) or message == "key not found":
        return "key"
    if isinstance(cause, IndexError) or message in {
        "index out of range",
        "integer index is too large",
    }:
        return "index"
    if isinstance(cause, ZeroDivisionError) or message in {
        "division or modulo by zero",
        "division by zero",
        "modulo by zero",
    }:
        return "zero"
    if message == "slice step cannot be zero":
        return "step"
    if re.fullmatch(
        r"attempt to assign sequence of size \d+ to extended slice of size \d+", message
    ):
        return "length"
    return "unknown"


def python_run(obc: Path, typed: bool) -> Outcome:
    from oort_lang.bytecode import TypedCodeVM

    buf = io.StringIO()
    interpreter = ASTInterpreter(CompilerErrorHandler())
    try:
        program = read_linked_bundle(obc) if typed else read_obc(obc)
        vm = (TypedCodeVM if typed else BytecodeVM)(interpreter)
        with contextlib.redirect_stdout(buf), interpreter.runtime.activate():
            value = str(vm.run(program))
        return Outcome(buf.getvalue(), value=value)
    except OortRuntimeError as exc:
        pos = exc.position
        return Outcome(
            buf.getvalue(),
            error=category(exc.msg, exc.__cause__),
            site=(pos.start_line, pos.start_column + 1),
            detail=exc.msg,
        )
    except Exception as exc:
        # A leaked host exception must never count as an expected language error.
        return Outcome(buf.getvalue(), error=f"python-{type(exc).__name__}", detail=repr(exc))


def rust_run(binary: Path, obc: Path, *, link_deps: list[Path] | None = None) -> Outcome:
    command = [binary, obc] if link_deps is None else [binary, "--link", obc, *link_deps]
    try:
        proc = subprocess.run(
            command, capture_output=True, encoding="utf-8", timeout=5, check=False
        )
    except subprocess.TimeoutExpired:
        return Outcome("", error="timeout")
    if proc.returncode == 0:
        match = re.fullmatch(r"value: (.*)\n", proc.stderr)
        if match:
            return Outcome(proc.stdout, value=match[1])
    if proc.returncode == 1:
        match = re.match(r"^(?:.*:)?(\d+):(\d+): error: ([^\n]+)", proc.stderr)
        if match:
            line, column, message = match.groups()
            return Outcome(
                proc.stdout,
                error=category(message),
                site=(int(line), int(column)),
                detail=proc.stderr,
            )
    return Outcome(proc.stdout, error=f"rust-exit-{proc.returncode}", detail=proc.stderr)


def difference(left: Outcome, right: Outcome, expected: str | None) -> str | None:
    if left.error != expected or right.error != expected:
        return f"expected {expected}, got {left.error} and {right.error}"
    if left.stdout != right.stdout:
        return "stdout"
    if expected is None:
        if left.value != right.value:
            return "return value"
    elif left.site is None or left.site != right.site:
        return "error position"
    return None


def compare(
    source: str, expected: Outcome | str | None, binary: Path, obc: Path, *, rust_only: bool = False
) -> tuple[str, str] | None:
    typed = source.startswith("#lang oort-core\n")
    if rust_only and not isinstance(expected, Outcome):
        raise ValueError("Rust-only checks require a model prediction")
    try:
        (compile_to_linked_bundle if typed else compile_to_obc)(source, obc)
    except (Exception, SystemExit) as exc:
        return f"compile-{type(exc).__name__}", repr(exc)
    rs = rust_run(binary, obc)
    if not isinstance(expected, Outcome):
        # Standalone .ort replay from before predictions were saved.
        py = python_run(obc, typed)
        reason = difference(py, rs, expected)
        return (reason, f"Python: {py!r}\nRust:   {rs!r}") if reason else None

    actual = {"Rust": rs}
    if not rust_only:
        actual["Python"] = python_run(obc, typed)
    failures = []
    for backend, result in actual.items():
        reason = difference(expected, result, expected.error)
        if reason:
            failures.append(f"{backend}: {reason}")
    if failures:
        details = [f"Model: {expected!r}", *(f"{k}: {v!r}" for k, v in actual.items())]
        return ", ".join(failures), "\n".join(details)
    return None
