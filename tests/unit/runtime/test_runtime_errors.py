"""OP 0035 F0/F4a: inspect the failure before the CLI renders it."""

import errno
import gc
import weakref
from dataclasses import FrozenInstanceError, asdict
from unittest.mock import patch

import pytest

from oort_lang.bytecode import typed_boundary
from oort_lang.diagnostics.runtime_errors import (
    FaultRecord,
    OortAttributeError,
    OortHostError,
    OortImportError,
    OortOperationError,
    OortRuntimeError,
    OortTypeError,
    RuntimeErrorKind,
)
from oort_lang.driver.compiler import CompilerError
from oort_lang.runtime.objects import OortString
from oort_lang.runtime.stdlib import io_module
from tests.helpers import get_compiler


@pytest.fixture(params=["eval", "vm"])
def compiler(request):
    return get_compiler(["NOT_EXIST", "-t", request.param])


def diagnostic(compiler, source):
    handler = compiler.error_handler
    with patch.object(handler, "add", wraps=handler.add) as add, pytest.raises(CompilerError):
        compiler.run_string(source)
    assert add.call_count == 1
    return add.call_args.args[0]


@pytest.mark.parametrize(
    ("call", "operation", "code"),
    [
        ("io.stat(path)", "io.stat", "io.not_found"),
        ("io.read_file(path)", "io.read_file", "io.not_found"),
        ('io.write_file(path, "x")', "io.write_file", "io.not_found"),
        ("io.read_file(path)", "io.read_file", "io.decode"),
    ],
)
def test_file_failure_survives_callback(compiler, tmp_path, caplog, call, operation, code):
    path = tmp_path / "稿件" / "片段.txt"
    if code == "io.decode":
        path.parent.mkdir()
        path.write_bytes(b"\xff")
    source = f'import "std/io"\nval path = {path.as_posix()!r}\nmap([1]) do(n) {{\n    {call}\n}}\n'
    error = diagnostic(compiler, source)
    assert isinstance(error, OortOperationError)
    assert error.catchable is error.failure
    assert error.kind is RuntimeErrorKind.OPERATION
    assert asdict(error.failure) == {
        "code": code,
        "message": error.msg,
        "operation": operation,
        "path": path.as_posix(),
        "contexts": (),
        "calls": (
            {
                "message": "call site of map",
                "position": {
                    "filename": "<string>",
                    "start_line": 3,
                    "start_column": 0,
                    "stop_line": 5,
                    "stop_column": 0,
                },
            },
        ),
        "origin": {
            "filename": "<string>",
            "start_line": 4,
            "start_column": 4,
            "stop_line": 4,
            "stop_column": 4 + len(call) - 1,
        },
    }
    with pytest.raises(FrozenInstanceError):
        error.failure.origin.stop_column = 99
    with pytest.raises(FrozenInstanceError):
        error.failure.code = "changed"
    assert "<string>:4:5: error[OortRuntimeError]" in caplog.text
    assert "Traceback" not in caplog.text


@pytest.mark.parametrize(
    ("method", "exc", "code"),
    [
        ("read_text", PermissionError("same message"), "io.permission_denied"),
        ("write_text", PermissionError("same message"), "io.permission_denied"),
        ("write_text", OSError("same message"), "io.other"),
        ("write_text", UnicodeEncodeError("utf-8", "\ud800", 0, 1, "invalid"), "io.encode"),
    ],
)
def test_io_classification_uses_origin_and_error_type(compiler, method, exc, code):
    call = 'io.read_file("./a")' if method == "read_text" else 'io.write_file("./a", "x")'
    with patch.object(io_module, "Path") as path:
        action = getattr(path.return_value, method)
        action.side_effect = exc
        error = diagnostic(compiler, f'import "std/io"\n{call}')
        action.assert_called_once()
    assert isinstance(error, OortOperationError)
    assert error.failure.code == code
    assert error.failure.path == "./a"


@pytest.mark.parametrize(
    ("expr", "error_type"),
    [
        ('io.read_file("x", "y")', OortTypeError),
        ("io.write_file()", OortTypeError),
        ("io.read_file(42)", OortTypeError),
        ('io.write_file("a", false)', OortTypeError),
        ("1 // 0", OortRuntimeError),
        ("io.missing", OortAttributeError),
        ("[1][3]", OortRuntimeError),
    ],
)
def test_program_faults_are_not_operation_failures(compiler, expr, error_type):
    with patch.object(io_module, "Path") as path:
        error = diagnostic(compiler, f'import "std/io"\nmap([1]) do(n) {{ {expr} }}')
        path.assert_not_called()
    assert type(error) is error_type
    assert isinstance(error.catchable, FaultRecord)
    assert error.kind is RuntimeErrorKind.FAULT
    assert not isinstance(error, OortOperationError)


@pytest.mark.parametrize(
    "expr",
    [
        "io.stat()",
        "io.stat(1)",
        'io.stat(".", true)',
        'io.write_file("", false)',
        'io.stat(".").kind = "file"',
        'io.stat(".").size_bytes = 0',
        'io.stat(".").extra = 1',
    ],
)
def test_metadata_faults_escape_attempt(compiler, expr):
    error = diagnostic(
        compiler, f'import "std/io"\nimport "std/result"\nresult.attempt do {{ {expr} }}'
    )
    assert type(error) is OortTypeError
    assert isinstance(error.catchable, FaultRecord)


@pytest.mark.parametrize(
    "exc, expected",
    [
        (OSError(errno.EMFILE, "too many files"), OortHostError),
        (ValueError("unrelated failure"), OortRuntimeError),
    ],
)
def test_stat_does_not_hide_unrelated_failures(compiler, exc, expected):
    with patch.object(io_module, "_stat", side_effect=exc):
        error = diagnostic(
            compiler, 'import "std/io"\nimport "std/result"\nresult.attempt do { io.stat(".") }'
        )
    assert type(error) is expected
    assert error.catchable is None


def test_stat_propagates_original_position(compiler, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    error = diagnostic(
        compiler,
        """\
import "std/io"
import "std/result"
val checked = result.attempt do {
    io.stat("./lost.jpg")
}
match checked { result.Err(e) => result.propagate(e) }
""",
    )
    assert isinstance(error, OortOperationError)
    record = error.failure
    assert (record.code, record.operation, record.path) == ("io.not_found", "io.stat", "./lost.jpg")
    assert (record.line, record.column) == (4, 5)


def test_import_is_not_a_file_operation(compiler):
    error = diagnostic(compiler, 'import "./missing-f0-module"')
    assert isinstance(error, OortImportError)
    assert error.catchable is None
    assert error.kind is RuntimeErrorKind.IMPORT


@pytest.mark.parametrize("exc", [MemoryError(), OSError(errno.ENOMEM, "no memory"), RuntimeError()])
def test_host_failure_inside_read(compiler, exc):
    with patch.object(io_module, "Path") as path:
        path.return_value.read_text.side_effect = exc
        error = diagnostic(compiler, 'import "std/io"\nio.read_file("a")')
    assert isinstance(error, OortHostError)
    assert error.catchable is None
    assert error.kind is RuntimeErrorKind.HOST


def test_unmarked_native_os_error_stays_a_host_failure(compiler, monkeypatch):
    def fail(*args):
        raise FileNotFoundError("io.not_found")

    monkeypatch.setitem(io_module._FUNCTIONS, "read_file", fail)
    error = diagnostic(compiler, 'import "std/io"\nio.read_file("a")')
    assert isinstance(error, OortHostError)
    assert error.catchable is None
    assert error.kind is RuntimeErrorKind.HOST


@pytest.mark.parametrize("exc", [KeyboardInterrupt(), SystemExit(4)])
def test_host_interrupt_bypasses_io_classification(compiler, exc):
    with patch.object(io_module, "Path") as path:
        path.return_value.read_text.side_effect = exc
        with pytest.raises(type(exc)) as caught:
            compiler.run_string('import "std/io"\nio.read_file("a")')
    assert caught.value is exc


def test_exit_crosses_native_callback(compiler):
    with pytest.raises(SystemExit) as exit_info:
        compiler.run_string('import "std/os"\nmap([1]) do(n) { os.exit(3) }')
    assert exit_info.value.code == 3


def test_boundary_guard_fails_before_core_entry(compiler, tmp_path, monkeypatch, capsys):
    (tmp_path / "lib.ort").write_text(
        '#lang oort-core\ndef check(n: Int) -> Int { print("entered")\nn }\n',
        encoding="utf-8",
    )
    monkeypatch.chdir(tmp_path)
    error = diagnostic(compiler, 'import "./lib"\nlib.check("0")')
    assert isinstance(error, OortTypeError)
    assert isinstance(error.catchable, FaultRecord)
    assert error.kind is RuntimeErrorKind.FAULT
    assert error.position.start_line == 2
    assert "entered" not in capsys.readouterr().out


def test_invalid_host_configuration_cannot_be_recovered_as_io(compiler, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("OORT_CORE_VM", "invalid")
    (tmp_path / "lib.ort").write_text("#lang oort-core\ndef ok() -> Int { 1 }\n", encoding="utf-8")
    error = diagnostic(compiler, 'import "./lib"')
    assert isinstance(error, OortHostError)
    assert error.catchable is None
    assert error.kind is RuntimeErrorKind.HOST


def test_same_diagnostic_is_not_proof_of_a_program_fault():
    diagnostic_only = OortTypeError("same message", None)
    program_error = OortTypeError.fault("same message", None)
    assert diagnostic_only.kind is RuntimeErrorKind.UNCLASSIFIED
    assert diagnostic_only.catchable is None
    assert program_error.catchable == FaultRecord(
        "OortTypeError", "same message", None, "fault.type"
    )


@pytest.mark.parametrize("exc", [TypeError, ValueError, ZeroDivisionError, KeyError])
def test_unmarked_native_failure_does_not_gain_fault_status(compiler, exc, monkeypatch):
    def buggy_native(*args):
        raise exc("integer division or modulo by zero")

    monkeypatch.setitem(io_module._FUNCTIONS, "read_file", buggy_native)
    error = diagnostic(
        compiler,
        'import "std/io"\nfrom "std/result" import attempt\n'
        'attempt do { map([1]) do(n) { io.read_file("file") } }',
    )
    assert error.catchable is None
    assert error.kind is RuntimeErrorKind.UNCLASSIFIED


@pytest.mark.parametrize(
    "expression",
    [
        "len(1)",
        "len()",
        "map([1])",
        '"a".missing',
        "range(0, 1, 0)",
        'int("oops")',
        'string.split("a", "")',
        "math.sqrt(-1)",
        "match 1 { _ if 1 => 7 }",
        "match 1 {}",
        "1 // 0",
        "1.0 / 0.0",
        "1 + true",
        "errors.application(1)",
        'result.propagate("fake")',
        "string.chr(-1)",
        "math.sqrt(false)",
        "os.exit(-1)",
    ],
)
def test_checked_faults_escape_attempt_with_original_location(compiler, expression):
    imports = "".join(
        f'import "std/{name}"\n' for name in ("result", "errors", "string", "math", "os")
    )
    error = diagnostic(compiler, imports + f"result.attempt do {{\n    {expression}\n}}")
    record = error.catchable
    assert isinstance(record, FaultRecord)
    assert record.diagnostic == type(error).__name__
    assert record.message == error.msg
    assert record.origin.start_line == 7
    with pytest.raises(FrozenInstanceError):
        record.message = "changed"


@pytest.mark.parametrize(
    ("body", "kind"),
    [('io.stat("")', RuntimeErrorKind.OPERATION), ("1 // 0", RuntimeErrorKind.FAULT)],
)
def test_import_blocks_capture_but_keeps_original_diagnostic(
    compiler, tmp_path, monkeypatch, body, kind
):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "broken.ort").write_text(f'import "std/io"\n{body}\n', encoding="utf-8")
    error = diagnostic(compiler, 'import "./broken"')
    assert error.kind is kind
    assert error.catchable is None
    assert error.position.filename.endswith("broken.ort")
    assert error.position.start_line == 2


def test_module_can_protect_its_own_operation(compiler, tmp_path, monkeypatch, capsys):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "ok.ort").write_text(
        'import "std/io"\nimport "std/result"\n'
        'val saved = result.attempt do { io.stat("") }\n'
        "val code = match saved { result.Err(e) => e.code }\n",
        encoding="utf-8",
    )
    compiler.run_string('import "./ok"\nprint(ok.code)')
    assert capsys.readouterr().out == "io.invalid_path\n"


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_retained_fault_record_releases_compiler(target):
    def capture():
        compiler = get_compiler(["NOT_EXIST", "-t", target])
        error = diagnostic(compiler, "def divide(n) { 1 // n }\ndivide(0)")
        return weakref.ref(compiler), error.catchable

    compiler_ref, record = capture()
    gc.collect()
    assert compiler_ref() is None
    assert isinstance(record, FaultRecord)
    assert record.origin.start_line == 1
    assert record.message


@pytest.mark.parametrize("mode", ["escape", "operation", "wrong_result", "text"])
def test_core_export_cannot_confer_capture_rights(compiler, tmp_path, monkeypatch, mode):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "lib.ort").write_text("#lang oort-core\ndef f() -> Int { 1 }\n", encoding="utf-8")

    def export(args):
        if mode == "escape":
            raise OortTypeError.fault("backend error", None)
        if mode == "operation":
            raise OortOperationError.at(
                "missing", None, code="io.not_found", operation="io.stat", path="x"
            )
        if mode == "wrong_result":
            return OortString("bad result")
        raise RuntimeError("lib.ort:2:18: error: integer division or modulo by zero")

    monkeypatch.setattr(typed_boundary, "_rust_loader", lambda: lambda *args: {"f": export})
    error = diagnostic(
        compiler, 'import "./lib"\nfrom "std/result" import attempt\nattempt do { lib.f() }'
    )
    assert error.catchable is None
    if mode == "operation":
        assert error.failure.code == "io.not_found"
    if mode == "wrong_result":
        assert "return value" in error.msg
