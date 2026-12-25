"""Compare two decoders and VMs on the very same compiler-produced bytes."""

import contextlib
import io
import re
import subprocess
from dataclasses import dataclass
from pathlib import Path

from oort_lang.bytecode import TypedCodeVM, read_linked_bundle
from oort_lang.bytecode.serialize import read_obc
from oort_lang.diagnostics.error_handler import CompilerErrorHandler
from oort_lang.diagnostics.runtime_errors import OortRuntimeError
from oort_lang.runtime.bytecode_vm import BytecodeVM
from oort_lang.runtime.interpreter import ASTInterpreter
from scripts.rust_vm_check import compile_to_linked_bundle, compile_to_obc


@dataclass(frozen=True)
class Outcome:
    stdout: str
    value: str | None = None
    error: str | None = None
    site: tuple[int, int] | None = None
    detail: str = ""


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


def rust_run(binary: Path, obc: Path) -> Outcome:
    try:
        proc = subprocess.run(
            [binary, obc], capture_output=True, encoding="utf-8", timeout=5, check=False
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


def difference(py: Outcome, rs: Outcome, expected: str | None) -> str | None:
    if py.error != expected or rs.error != expected:
        return f"expected {expected}, python={py.error}, rust={rs.error}"
    if py.stdout != rs.stdout:
        return "stdout"
    if expected is None:
        if py.value != rs.value:
            return "return value"
    elif py.site is None or py.site != rs.site:
        return "error position"
    return None


def compare(source: str, expected: str | None, binary: Path, obc: Path) -> tuple[str, str] | None:
    typed = source.startswith("#lang oort-core\n")
    try:
        (compile_to_linked_bundle if typed else compile_to_obc)(source, obc)
    except (Exception, SystemExit) as exc:
        return f"compile-{type(exc).__name__}", repr(exc)
    py = python_run(obc, typed)
    rs = rust_run(binary, obc)
    reason = difference(py, rs, expected)
    if reason:
        return reason, f"Python: {py!r}\nRust:   {rs!r}"
    return None
