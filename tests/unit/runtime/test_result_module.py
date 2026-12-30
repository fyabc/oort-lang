"""Protected object calls, with independent expectations for both execution paths."""

import errno
import logging
from dataclasses import FrozenInstanceError, replace
from unittest.mock import patch

import pytest

from oort_lang.diagnostics.runtime_errors import (
    FaultRecord,
    MatchFault,
    OortHostError,
    OortOperationError,
    OortRuntimeError,
    OortTypeError,
)
from oort_lang.driver.compiler import CompilerError
from oort_lang.runtime.objects import OortADT
from oort_lang.runtime.stdlib import io_module
from oort_lang.semantics.core.prelude import CORE_PRELUDE_ORIGIN
from tests.helpers import get_compiler


@pytest.fixture(params=["eval", "vm"])
def target(request):
    return request.param


def failure(target, source):
    compiler = get_compiler(["NOT_EXIST", "-t", target])
    handler = compiler.error_handler
    with patch.object(handler, "add", wraps=handler.add) as add, pytest.raises(CompilerError):
        compiler.run_string(source)
    assert add.call_count == 1
    return add.call_args.args[0]


def payload(value, variant):
    assert type(value) is OortADT
    assert (
        value.type.name
        == f"{CORE_PRELUDE_ORIGIN}::Result[<object>::Dynamic, <result>::OperationError]"
    )
    assert value.variant == variant
    (item,) = value.values
    return item


def test_attempt_calls_once_and_preserves_success_values(target, run_source):
    run = run_source(
        """\
from "std/result" import attempt
val log = [0]
def work() {
    log[0] = log[0] + 1
    return log
}
val a = attempt(work)
val b = attempt() do { return false }
val c = attempt do { "" }
val d = attempt(do { null })
print(log[0])
log[0] = 9
(a, b, c, d)
""",
        target,
    )
    assert run.stdout == "1\n"
    a, b, c, d = run.value
    assert payload(a, "Ok").host_value == [9]
    assert payload(b, "Ok").host_value is False
    assert payload(c, "Ok").host_value == ""
    assert payload(d, "Ok").host_value is None
    assert a.type is b.type is c.type is d.type


def test_process_next_file_and_retry(target, tmp_path, monkeypatch, run_source):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "bad.txt").write_bytes(b"\xff")
    (tmp_path / "good.txt").write_text("正文", encoding="utf-8")
    run = run_source(
        """\
import "std/result"
import "std/io"
val results = map(["./missing.txt", "bad.txt", "good.txt"]) do(path) {
    result.attempt() do {
        print(path)
        io.read_file(path)
    }
}
val written = result.attempt do { io.write_file("./missing.txt", "修订") }
val retry = result.attempt do { io.read_file("./missing.txt") }
(results, written, retry)
""",
        target,
    )
    assert run.stdout == "./missing.txt\nbad.txt\ngood.txt\n"
    (missing, bad, good), written, retry = run.value
    assert missing.type is bad.type is good.type is written.type is retry.type
    err = payload(missing, "Err")
    assert err.get("code").host_value == "io.not_found"
    assert err.get("path").host_value == "./missing.txt"
    assert err.get("operation").host_value == "io.read_file"
    assert err.get("filename").host_value == "<string>"
    assert err.get("line").host_value == 6
    assert err.get("column").host_value == 9
    assert err.get("message").host_value
    assert payload(bad, "Err").failure.code == "io.decode"
    assert payload(good, "Ok").host_value == "正文"
    assert payload(written, "Ok").host_value is None
    assert payload(retry, "Ok").host_value == "修订"


def test_failed_write_preserves_prior_effects(target, tmp_path, monkeypatch, run_source):
    monkeypatch.chdir(tmp_path)
    value = run_source(
        """\
import "std/result"
import "std/io"
val n = [0]
val r = result.attempt do {
    n[0] = n[0] + 1
    io.write_file("first.txt", "留下")
    io.write_file("absent/second.txt", "失败")
    n[0] = 99
}
(n[0], r)
""",
        target,
    ).value
    count, result = value
    assert count == 1
    assert (tmp_path / "first.txt").read_text(encoding="utf-8") == "留下"
    record = payload(result, "Err").failure
    assert (record.operation, record.code, record.path) == (
        "io.write_file",
        "io.not_found",
        "absent/second.txt",
    )


def test_failure_unwinds_nested_map_and_caller_can_resume(
    target, run_source, tmp_path, monkeypatch
):
    monkeypatch.chdir(tmp_path)
    run = run_source(
        """\
import "std/result"
import "std/io"
val failed = result.attempt do {
    map(["missing", "unreached"]) do(path) {
        print(path)
        io.read_file(path)
    }
}
val next = result.attempt do { map([2]) do(n) { n + 1 } }
(failed, next)
""",
        target,
    )
    assert run.stdout == "missing\n"
    failed, resumed = run.value
    record = payload(failed, "Err").failure
    assert (record.code, record.line, record.column) == ("io.not_found", 6, 9)
    assert payload(resumed, "Ok").host_value == [3]


def test_inner_attempt_handles_its_own_failure(target, run_source, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    outer = run_source(
        """\
import "std/result"
import "std/io"
result.attempt do {
    result.attempt do { io.read_file("missing") }
}
""",
        target,
    ).value
    inner = payload(outer, "Ok")
    assert inner.type is outer.type
    assert payload(inner, "Err").failure.code == "io.not_found"


@pytest.mark.parametrize(
    ("body", "kind"),
    [
        ("result.attempt()", OortTypeError),
        ("result.attempt(do { 1 }, do { 2 })", OortTypeError),
        ("result.attempt(42)", OortTypeError),
        ("result.attempt do(n) { n }", OortTypeError),
        ("result.attempt do { io.read_file(42) }", OortTypeError),
        ("result.attempt do { 1 // 0 }", OortRuntimeError),
        ('result.attempt do { result.propagate("io.not_found") }', OortTypeError),
        ("result.attempt do { result.propagate(result.attempt do { 1 }) }", OortTypeError),
        ('result.attempt(io.read_file("missing"))', OortOperationError),
    ],
)
def test_only_marked_operations_inside_the_callback_are_caught(
    target, tmp_path, monkeypatch, body, kind
):
    monkeypatch.chdir(tmp_path)
    error = failure(target, 'import "std/result"\nimport "std/io"\n' + body)
    assert type(error) is kind
    assert error.position.start_line == 3


def test_escaped_closure_is_not_protected(target, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    error = failure(
        target,
        """\
import "std/result"
import "std/io"
val saved = [null]
result.attempt do {
    saved[0] = do { io.read_file("late") }
}
saved[0]()
""",
    )
    assert isinstance(error, OortOperationError)
    assert error.failure.path == "late"
    assert error.failure.line == 5


def test_attempt_does_not_swallow_exit_or_host_failure(target):
    compiler = get_compiler(["NOT_EXIST", "-t", target])
    with pytest.raises(SystemExit) as exited:
        compiler.run_string(
            'import "std/result"\nimport "std/os"\nresult.attempt do { os.exit(3) }'
        )
    assert exited.value.code == 3
    with patch.object(io_module, "Path") as path:
        path.return_value.read_text.side_effect = OSError(errno.ENOMEM, "no memory")
        error = failure(
            target, 'import "std/result"\nimport "std/io"\nresult.attempt do { io.read_file("a") }'
        )
    assert isinstance(error, OortHostError)


def test_propagate_preserves_original_failure(target, tmp_path, monkeypatch, run_source):
    monkeypatch.chdir(tmp_path)
    source = """\
import "std/result"
import "std/io"
val failed = result.attempt do { io.read_file("missing") }
val err = match failed { result.Err(e) => e }
"""
    first, second = run_source(
        source + "val outer = result.attempt do { result.propagate(err) }\n(failed, outer)",
        target,
    ).value
    record = payload(first, "Err").failure
    assert payload(second, "Err").failure is record
    assert record.line == 3
    propagated = failure(target, source + "result.propagate(err)")
    assert isinstance(propagated, OortOperationError)
    assert propagated.failure == record
    assert type(failure(target, source + "result.propagate(failed)")) is OortTypeError
    assert type(failure(target, source + 'err.code = "new"')) is OortTypeError


@pytest.mark.parametrize("call", ['f("x")', 'f(\n    "x"\n)'])
def test_repeated_propagation_keeps_call_span(target, tmp_path, monkeypatch, caplog, call):
    monkeypatch.chdir(tmp_path)
    source = (
        'from "std/io" import read_file as f\n'
        'from "std/result" import attempt, propagate, Err\n'
        f"val cached = attempt do {{ {call} }}\n"
        "val original = match cached { Err(e) => e }\n"
        "val again = attempt do { propagate(original) }\n"
        "match again { Err(e) => propagate(e) }\n"
    )
    error = failure(target, source)
    assert isinstance(error, OortOperationError)
    pos = error.position
    assert (pos.start_line, pos.start_column) == (3, 26)
    if "\n" in call:
        assert (pos.stop_line, pos.stop_column) == (5, 0)
        assert "... (1 lines) ..." in caplog.text
    else:
        assert (pos.stop_line, pos.stop_column) == (3, 31)
        assert "^^^^^^\n" in caplog.text
    assert error.failure.operation == "io.read_file"


def test_cached_failure_can_be_propagated_twice_after_repair(
    target, tmp_path, monkeypatch, run_source
):
    monkeypatch.chdir(tmp_path)
    original, first, second, fresh = run_source(
        """\
import "std/io"
from "std/result" import attempt, propagate, Err
val cache = attempt do { io.read_file("draft") }
def report() { match cache { Err(e) => propagate(e) } }
val a = attempt do { report() }
io.write_file("draft", "ready")
val b = attempt do { report() }
val retry = attempt do { io.read_file("draft") }
(cache, a, b, retry)
""",
        target,
    ).value
    record = payload(original, "Err").failure
    assert record.code == "io.not_found"
    assert payload(first, "Err").failure is payload(second, "Err").failure is record
    assert payload(fresh, "Ok").host_value == "ready"


def test_propagation_uses_imported_source(target, tmp_path, monkeypatch, caplog):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "lib.ort").write_text(
        'from "std/io" import stat as query\n'
        'from "std/result" import attempt\n'
        'def read() { attempt do { query("missing") } }\n',
        encoding="utf-8",
    )
    error = failure(
        target,
        'import "./lib"\nfrom "std/result" import propagate, Err\n'
        "match lib.read() { Err(e) => propagate(e) }",
    )
    assert isinstance(error, OortOperationError)
    assert error.position.filename.endswith("lib.ort")
    assert (error.failure.line, error.failure.column) == (3, 27)
    assert 'query("missing")' in caplog.text
    assert "^" * len('query("missing")') + "\n" in caplog.text


_CACHED_ERROR = """\
import "std/io"
from "std/result" import attempt, propagate, Err
val cached = attempt do { io.stat("") }
val original = match cached { Err(e) => e }
"""


def test_context_is_local_to_one_use_of_a_cached_failure(target, run_source):
    run = run_source(
        _CACHED_ERROR
        + """\
def check(id) { attempt do { propagate(original, "核对 " + id) } }
val first = check("A")
val second = check("B")
val outer = attempt do { match first { Err(e) => propagate(e, "核对 A") } }
val again = attempt do { match outer { Err(e) => propagate(e) } }
print(len(original.contexts))
match again {
    Err(e) if e.code == "io.invalid_path" => {
        print(e.line, e.column, len(e.contexts), e.contexts is e.contexts)
        for n in e.contexts { print(n.message, n.filename, n.line, n.column) }
    }
}
match second { Err(e) => print(e.contexts[0].message) }
(cached, first, second, outer, again)
""",
        target,
    )
    assert run.stdout.splitlines() == [
        "0",
        "3 27 2 true",
        "核对 A <string> 5 30",
        "核对 A <string> 8 50",
        "核对 B",
    ]
    errors = [payload(r, "Err") for r in run.value]
    original, first, second, outer, again = (e.failure for e in errors)
    (note,) = errors[1].get("contexts")
    assert note.get("message").host_value == "核对 A"
    assert not original.contexts
    assert outer is again
    assert replace(outer, contexts=()) == original
    assert len(first.contexts) == len(second.contexts) == 1
    assert first.contexts[0] is outer.contexts[0]
    assert next(iter(errors[3].get("contexts"))) is note
    with pytest.raises(FrozenInstanceError):
        outer.contexts[0].message = "changed"


@pytest.mark.parametrize(
    "body",
    [
        "propagate()",
        'propagate(e, "a", "b")',
        "propagate(e, null)",
        "propagate(e, 42)",
        'propagate(e.contexts[0], "forged")',
        "e.contexts = []",
        'e.contexts[0].message = "changed"',
    ],
)
def test_context_misuse_escapes_attempt(target, body):
    error = failure(
        target,
        _CACHED_ERROR
        + 'val annotated = attempt do { propagate(original, "first") }\n'
        + "val e = match annotated { Err(x) => x }\n"
        + f"attempt do {{ {body} }}",
    )
    assert type(error) is OortTypeError
    assert error.position.start_line == 7


def test_context_tuple_rejects_item_assignment(target):
    error = failure(
        target,
        _CACHED_ERROR
        + 'val annotated = attempt do { propagate(original, "first") }\n'
        + "val e = match annotated { Err(x) => x }\n"
        + "attempt do { e.contexts[0] = null }",
    )
    assert type(error) is OortRuntimeError
    assert "'Tuple' object does not support item assignment" in error.msg


def test_failing_context_argument_preempts_propagation_in_guard(target, run_source):
    run = run_source(
        _CACHED_ERROR
        + """\
def describe() {
    print("once")
    io.read_file("")
}
val next = attempt do {
    match cached {
        Err(e) if propagate(e, describe()) => print("wrong body")
        _ => print("wrong fallback")
    }
}
match next { Err(e) => print(e.operation, e.line, len(e.contexts)) }
print(original.operation, original.line, len(original.contexts))
""",
        target,
    )
    assert run.stdout == "once\nio.read_file 7 0\nio.stat 3 0\n"


def test_uncaught_contexts_are_reported_once_in_propagation_order(
    target, tmp_path, monkeypatch, caplog
):
    monkeypatch.chdir(tmp_path)
    caplog.set_level(logging.WARNING)
    (tmp_path / "lib.ort").write_text(
        _CACHED_ERROR + 'def check() { propagate(original, "inner") }\n', encoding="utf-8"
    )
    error = failure(
        target,
        'import "./lib"\nfrom "std/result" import attempt, propagate as p, Err\n'
        'match attempt(lib.check) { Err(e) => p(\n    e, "outer"\n) }',
    )
    assert isinstance(error, OortOperationError)
    inner, outer = error.failure.contexts
    assert inner.position.filename == error.position.filename
    assert inner.position.filename.endswith("lib.ort")
    assert (outer.position.start_line, outer.position.stop_line) == (3, 5)
    assert caplog.text.count("error[OortRuntimeError]") == 1
    assert caplog.messages[0].splitlines()[-2:] == [
        f"  note: inner at {inner.position.filename}:5:15",
        "  note: outer at <string>:3:38",
    ]
    assert "1 error generated." in caplog.messages


def test_native_import_precedence_and_identity(target, tmp_path, monkeypatch, run_source):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "result.ort").write_text('val marker = "local"\n', encoding="utf-8")
    run = run_source(
        """\
import "std/result" as a
import "std/result" as b
import "./result" as local
print(a is b, local.marker)
a.attempt do { 7 }
""",
        target,
    )
    assert run.stdout == "true local\n"
    other = run_source('import "std/result"\nresult.attempt do { 7 }', target).value
    assert run.value.type is not other.type


def test_core_result_is_data_and_dynamic_result_cannot_cross_back(
    target, tmp_path, monkeypatch, run_source
):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "lib.ort").write_text(
        """\
#lang oort-core
def bad() -> Result[Int, String] { Err("negative") }
def consume(x: Result[Int, String]) -> Int { 1 }
def divide(n: Int) -> Int { 12 // n }
""",
        encoding="utf-8",
    )
    imports = 'import "std/result"\nimport "./lib"\n'
    value = run_source(imports + "result.attempt do { lib.bad() }", target).value
    business = payload(value, "Ok")
    assert business.variant == "Err"
    assert business.values[0].host_value == "negative"
    assert business.type.name == f"{CORE_PRELUDE_ORIGIN}::Result[Int, String]"
    guard = failure(target, imports + "result.attempt do { lib.consume(result.attempt do { 1 }) }")
    assert isinstance(guard, OortTypeError)
    assert isinstance(guard.catchable, FaultRecord)
    assert "Boundary guard failed" in guard.msg
    arithmetic = failure(target, imports + "result.attempt do { lib.divide(0) }")
    assert type(arithmetic) is OortRuntimeError
    assert arithmetic.catchable is None
    assert arithmetic.position.filename.endswith("lib.ort")


@pytest.mark.parametrize(
    ("body", "actual"),
    [
        ("match 1 { result.Ok(x) => x }", "Int"),
        ("match result.attempt do { false } { result.Err(e) => e }", "variant Ok"),
        ('match result.attempt do { io.read_file("bad") } { result.Ok(x) => x }', "variant Err"),
        ("match null {}", "Null"),
        ("match 1 { _ if false => 0 }", "Int"),
    ],
)
def test_match_fault_escapes_attempt(target, tmp_path, monkeypatch, body, actual):
    monkeypatch.chdir(tmp_path)
    source = 'import "std/io"\nimport "std/result"\nresult.attempt do {\n    ' + body + "\n}"
    error = failure(target, source)
    assert type(error) is MatchFault
    assert isinstance(error.catchable, FaultRecord)
    assert error.position.start_line == 4 and error.position.start_column == 4
    assert actual in error.msg


@pytest.mark.parametrize(
    ("expr", "actual"),
    [("1", "Int"), ("0", "Int"), ('""', "String"), ("null", "Null"), ("[1]", "List")],
)
def test_guard_requires_bool_at_guard_position(target, expr, actual):
    source = f"""\
from "std/result" import attempt, Ok
attempt do {{
    match attempt do {{ {expr} }} {{
        Ok(x) if x => 1
        _ => 2
    }}
}}
"""
    error = failure(target, source)
    assert type(error) is OortTypeError
    assert error.msg == f"Match guard must be a Bool, got '{actual}'."
    assert (error.position.start_line, error.position.start_column) == (4, 17)


def test_guard_error_distinguishes_result_from_inner_failure(target):
    source = "match 0 {\n    _ if 1 + 2 => 0\n    _ => 1\n}"
    error = failure(target, source)
    assert type(error) is OortTypeError
    assert (error.position.start_line, error.position.start_column, error.position.stop_column) == (
        2,
        9,
        13,
    )
    error = failure(target, source.replace("1 + 2", "1 // 0 == 1"))
    assert type(error) is OortRuntimeError
    assert (error.position.start_line, error.position.start_column) == (2, 11)


def test_guard_failure_is_not_a_mismatch(target, tmp_path, monkeypatch, run_source):
    monkeypatch.chdir(tmp_path)
    source = """\
import "std/io"
from "std/result" import attempt, Ok, Err
val outcome = attempt do {
    match attempt do { "missing" } {
        Ok(path) if io.stat(path).kind == "file" => print("wrong body")
        _ => print("wrong fallback")
    }
}
match outcome {
    Err(e) if e.code == "io.not_found" => print(e.operation, e.path, e.line)
}
"""
    assert run_source(source, target).stdout == "io.stat missing 5\n"


def test_branch_failure_is_not_a_mismatch(target, tmp_path, monkeypatch, run_source):
    monkeypatch.chdir(tmp_path)
    run = run_source(
        """\
from "std/result" import attempt, Ok, Err
import "std/io"
val result = attempt do {
    match attempt do { 42 } {
        Ok(n) => io.read_file("missing")
        _ => print("wrong fallback")
    }
}
match result {
    Err(e) => print(e.code, e.operation, e.path, e.line)
}
""",
        target,
    )
    assert run.stdout == "io.not_found io.read_file missing 5\n"
