"""OP 0035 F4d: continue the original propagation across lexical handlers."""

from unittest.mock import patch

import pytest

from oort_lang.diagnostics.runtime_errors import OortApplicationError, OortTypeError
from oort_lang.driver.compiler import CompilerError
from tests.helpers import get_compiler


@pytest.fixture(params=["eval", "vm"])
def target(request):
    return request.param


def diagnostic(target, source):
    compiler = get_compiler(["NOT_EXIST", "-t", target])
    handler = compiler.error_handler
    with patch.object(handler, "add", wraps=handler.add) as add, pytest.raises(CompilerError):
        compiler.run_string(source)
    assert add.call_count == 1
    return add.call_args.args[0]


@pytest.mark.parametrize(
    "resume", ["throw", "match 1 { _ => throw }", "match 1 { _ if throw => 1 }"]
)
def test_rethrow_preserves_the_original_throw_and_call_chain(target, resume):
    source = """\
from "std/errors" import application
val saved = application("outer", application("inner"))
def fail() { throw saved }
def work() {
    try { fail() } catch (e: ApplicationError) { RESUME }
}
work()
"""
    original = diagnostic(target, source.replace("RESUME", resume))
    assert isinstance(original, OortApplicationError)
    assert original.throw_site == original.position
    assert original.position.start_line == 3
    assert original.catchable is original.thrown_value
    assert [n.position.start_line for n in original.notes] == [2, 2, 5, 7]
    assert [n.message for n in original.notes] == [
        "application error created here",
        "caused by ApplicationError: inner",
        "call site of fail",
        "call site of work",
    ]
    explicit = diagnostic(target, source.replace("RESUME", "throw e"))
    assert explicit.position.start_line == 5
    assert [n.position.start_line for n in explicit.notes] == [2, 2, 7]


def test_throw_at_end_of_line_resumes_before_next_statement(target, run_source):
    run = run_source(
        """\
from "std/errors" import application
try {
    try { throw application("first") }
    catch (_: Exception) {
        throw
        print("never")
    }
} catch (e: ApplicationError) { e.message }
""",
        target,
    )
    assert run.stdout == ""
    assert run.value == "first"


def test_nested_handlers_restore_outer_even_on_loop_jumps(target, run_source):
    run = run_source(
        """\
from "std/errors" import application
val saved = application("outer")
val result = try {
    try { throw saved } catch (e: Exception) {
        try {
            try { 1 // 0 } catch (_: Fault) { throw }
        } catch (inner: Fault) { print(inner.code) }
        for i in range(2) {
            try { throw application("loop") }
            catch (_: Exception) {
                if i == 0 { continue }
                break
            }
        }
        throw
    }
} catch (again: ApplicationError) { again }
print(result is saved)
""",
        target,
    )
    assert run.stdout == "fault.arithmetic\ntrue\n"


def test_guard_runs_once_after_category_check_and_only_until_success(target, run_source):
    run = run_source(
        """\
import "std/io"
var seen = null
def remember(e) {
    seen = e
    print("remember", e.code)
    false
}
def accept(e) { print("accept", seen is e)
    true }
val value = try { io.stat("") }
catch (_: Fault) if 1 // 0 { "wrong" }
catch (e: OperationError) if remember(e) { "never" }
catch (e: Exception) if accept(e) { e }
catch (e: OperationError) if remember(e) { "later" }
catch (_: Exception) { "wrong fallback" }
print(value is seen)
""",
        target,
    )
    assert run.stdout == "remember io.invalid_path\naccept true\ntrue\n"


def test_false_guards_continue_original_error_into_attempt(target, run_source):
    run = run_source(
        """\
import "std/io"
from "std/result" import attempt, Err
var seen = null
val result = attempt do {
    try { io.stat("") }
    catch (e: OperationError) if { seen = e
                                   false } { "wrong" }
    catch (e: Exception) if false { "wrong" }
}
match result { Err(e) => print(e is seen, e.code, e.line) }
""",
        target,
    )
    assert run.stdout == "true io.invalid_path 5\n"


def test_rethrow_and_false_guard_keep_fault_identity(target, run_source):
    run = run_source(
        """\
var seen = null
def inner() {
    try { 1 // 0 } catch (f: Fault) { seen = f
                                      throw }
}
val caught = try {
    try { inner() } catch (f: Fault) if false { 0 }
} catch (f: Fault) { f }
print(seen is caught, caught.line, caught.code)
""",
        target,
    )
    assert run.stdout == "true 3 fault.arithmetic\n"


@pytest.mark.parametrize(
    ("guard", "actual"),
    [("1", "Int"), ("0", "Int"), ("null", "Null"), ('"ok"', "String"), ("[]", "List")],
)
def test_guard_requires_bool_and_skips_same_group(target, guard, actual):
    source = f"""\
try {{ 1 // 0 }}
catch (f: Fault) if {guard} {{ "wrong" }}
catch (_: Fault) {{ "must skip" }}
"""
    error = diagnostic(target, source)
    assert isinstance(error, OortTypeError)
    assert error.msg == f"Catch guard must be a Bool, got '{actual}'."
    assert error.position.start_line == 2
    assert error.position.start_column == source.splitlines()[1].index(guard)
    assert error.catchable.code == "fault.type"


@pytest.mark.parametrize("guard", ["1", "len(1)", "1 // 0"])
def test_guard_failure_can_only_reach_outer_handler(target, guard, run_source):
    run = run_source(
        f"""\
from "std/errors" import application
try {{
    try {{ throw application("first") }}
    catch (e: Exception) if {guard} {{ print("wrong") }}
    catch (f: Fault) {{ print("sibling") }}
}} catch (f: Fault) {{ print(f.cause, f.line) }}
""",
        target,
    )
    assert run.stdout == "null 4\n"


def test_failed_handler_does_not_try_a_later_guard(target, run_source):
    run = run_source(
        """\
from "std/errors" import application
try {
    try { throw application("first") }
    catch (e: Exception) if true { throw application("second") }
    catch (_: Exception) if 1 // 0 { "wrong" }
} catch (e: ApplicationError) { print(e.message, e.cause) }
""",
        target,
    )
    assert run.stdout == "second null\n"


def test_callback_and_local_loop_in_guard_have_own_jump_targets(target, run_source):
    run = run_source(
        """\
def check() {
    val yes = do { return true }
    try { 1 // 0 }
    catch (_: Fault) if while true { break yes() } { return 7 }
}
check()
""",
        target,
    )
    assert run.value == 7


def test_nested_handler_inside_guard_can_rethrow_its_own_error(target, run_source):
    run = run_source(
        """\
import "std/io"
try {
    try { io.stat("") }
    catch (e: OperationError) if try { 1 // 0 } catch (_: Fault) { throw } { 1 }
} catch (f: Fault) { f.code }
""",
        target,
    )
    assert run.value == "fault.arithmetic"


@pytest.mark.parametrize(
    ("source", "part"),
    [
        ("try { 1 } catch (e: Fault) if throw { 2 }", "Bare throw"),
        ("try { 1 } catch (e: Fault) { do { throw } }", "Bare throw"),
        ("try { 1 } catch (e: Fault) { def f() { throw } }", "Bare throw"),
        ("try { 1 } catch (_: Fault) {}\nthrow", "Bare throw"),
        ("def f() { try {} catch (_: Fault) if return true {} }", "Cannot return"),
        ("while true { try {} catch (_: Fault) if break true {} }", "Cannot jump"),
        ("for n in range(1) { try {} catch (_: Fault) if continue {} }", "Cannot jump"),
        (
            "try {} catch (_: Exception) {} catch (_: ApplicationError) if true {}",
            "Unreachable catch",
        ),
        (
            "try {} catch (_: Fault) if false {} catch (_: Fault) {} catch (_: Fault) if true {}",
            "Unreachable catch",
        ),
    ],
)
def test_illegal_contexts_and_unreachable_guarded_clauses(target, source, part, caplog, capsys):
    with pytest.raises(SystemExit):
        get_compiler(["NOT_EXIST", "-t", target]).run_string("print(99)\n" + source)
    assert part in caplog.text and "UnsupportedSyntax" in caplog.text
    assert capsys.readouterr().out == ""


def test_rethrow_preserves_operation_position_context_and_first_callers(target):
    error = diagnostic(
        target,
        """\
import "std/io"
from "std/result" import attempt, propagate, Err
def read() { io.stat("") }
val r = attempt do { read() }
try { match r { Err(e) => propagate(e, "book") } }
catch (e: OperationError) if e.code == "io.invalid_path" { throw }
""",
    )
    assert error.throw_site is None
    assert error.position.start_line == 3
    assert [c.position.start_line for c in error.failure.calls] == [4]
    assert [(c.message, c.position.start_line) for c in error.contexts] == [("book", 5)]
    assert not error.notes


def test_guard_and_body_share_binding_and_restore_outer_name(target, run_source):
    run = run_source(
        """\
from "std/errors" import application
var saved = null
val e = "outer"
def remember(f) { saved = f
                  false }
val result = try { throw application("inner") }
catch (e: Exception) if remember(do { e }) { 1 }
catch (e: ApplicationError) if e is saved() { e.message }
print(e, result, saved().message)
""",
        target,
    )
    assert run.stdout == "outer inner inner\n"


def test_recursion_has_independent_rethrow_state(target, run_source):
    run = run_source(
        """\
from "std/errors" import application
def work(n) {
    try { throw application(str(n)) }
    catch (e: ApplicationError) {
        if n > 0 {
            try { work(n - 1) } catch (x: Exception) { print(x.message) }
        }
        throw
    }
}
try { work(3) } catch (e: Exception) { print(e.message) }
""",
        target,
    )
    assert run.stdout == "0\n1\n2\n3\n"
