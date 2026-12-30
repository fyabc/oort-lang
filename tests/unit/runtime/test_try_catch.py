"""OP 0035 F4c: lexical handlers on the object interpreter and bytecode VM."""

import gc
import weakref

import pytest

from oort_lang.driver.compiler import CompilerError
from oort_lang.runtime.stdlib import io_module
from tests.helpers import get_compiler


@pytest.fixture(params=["eval", "vm"])
def target(request):
    return request.param


def test_normal_values_are_never_wrapped_or_matched(target, run_source):
    run = run_source(
        """\
import "std/io"
from "std/result" import attempt
from "std/errors" import application
val a = application("data")
val r = attempt do { io.stat("") }
print(try {} catch (_: Fault) { 1 })
print(try { 1 // 0 } catch (_: Fault) {})
print(try { val x = 7 } catch (_: Fault) { 1 })
print((try { a } catch (_: Exception) { null }) is a)
print((try { r } catch (_: Exception) { null }) is r)
val x = try {
    print("once")
    40
}
catch (_: Exception) { print("unreachable") }
catch (_: Fault) { print("wrong") }
x + 2
""",
        target,
    )
    assert run.stdout == "null\nnull\nnull\ntrue\ntrue\nonce\n"
    assert run.value == 42


@pytest.mark.parametrize(
    ("expr", "expected"),
    [
        ('io.stat("")', "io.invalid_path"),
        ('throw application("stop")', "stop"),
        ("1 // 0", "fault.arithmetic"),
        ("match 1 {}", "fault.match"),
        ('throw "invalid"', "fault.type"),
        ("map([1]) do(n) { 1 // 0 }", "fault.arithmetic"),
    ],
)
def test_categories_select_first_match_and_ignore_shadowing(target, run_source, expr, expected):
    source = f"""\
import "std/io"
from "std/errors" import application
val Fault = 1
val Exception = null
val OperationError = 0
try {{ {expr} }}
catch (e: OperationError) {{ e.code }}
catch (e: Exception) {{ e.message }}
catch (e: Fault) {{ e.code }}
"""
    assert run_source(source, target).value == expected


def test_saved_fault_survives_catch_and_keeps_its_identity(target, run_source):
    run = run_source(
        """\
from "std/errors" import application
def bad(n) { 10 // n }
val saved = try { bad(0) } catch (f: Fault) { do { f } }
val f = saved()
val first = try { throw f } catch (e: Fault) { e }
val second = try { throw saved() } catch (e: Fault) { e }
print(first is f, second is f, f.code, f.line)
val wrapped = try {
    try { throw application("simulation", f) }
    catch (_: Fault) { "wrong" }
} catch (e: Exception) { e }
print(wrapped.message, wrapped.cause is f, wrapped.cause.line)
print(try { f.code = "fake" } catch (e: Fault) { e.code })
f
""",
        target,
    )
    assert run.stdout == "true true fault.arithmetic 2\nsimulation true 2\nfault.type\n"
    assert [site.position.start_line for site in run.value.failure.calls] == [3]


def test_operation_identity_and_context_across_both_capture_forms(target, run_source):
    run = run_source(
        """\
import "std/io"
from "std/result" import attempt, propagate, Err
val a = try { io.stat("") } catch (e: OperationError) { e }
val b = match attempt do { throw a } { Err(e) => e }
val c = try { propagate(b, "manifest") } catch (e: Exception) { e }
val d = try { throw c } catch (e: OperationError) { e }
print(a is b, c is d, len(a.contexts), d.contexts[0].message, d.line)
val r = attempt do { try { io.stat("") } catch (_: Fault) { 1 } }
match r { Err(e) => e.code }
""",
        target,
    )
    assert run.stdout == "true true 0 manifest 3\n"
    assert run.value == "io.invalid_path"


def test_handler_failure_bypasses_siblings_and_unmatched_unwinds(target, run_source):
    run = run_source(
        """\
import "std/io"
from "std/errors" import application
def read() { io.stat("") }
val saved = try {
    try {
        try { read() } catch (_: Fault) { print("wrong kind") }
    } catch (e: OperationError) {
        throw application("cannot publish", e)
    } catch (_: ApplicationError) { print("wrong group") }
} catch (e: ApplicationError) { e }
print(saved.message, saved.cause.line)
try {
    try { throw saved } catch (_: Exception) { 1 // 0 }
    catch (_: Fault) { print("wrong group") }
} catch (e: Fault) { e.code }
""",
        target,
    )
    assert run.stdout == "cannot publish 3\n"
    assert run.value == "fault.arithmetic"


def test_bindings_are_local_and_discard_does_not_shadow(target, run_source):
    run = run_source(
        """\
def check(e) {
    val _ = "outer"
    val x = try { val e = 20
                  e // 0 } catch (_: Fault) { _ }
    val y = try { 1 // 0 } catch (e: Fault) { e.code }
    print(x, y, e)
}
check(9)
""",
        target,
    )
    assert run.stdout == "outer fault.arithmetic 9\n"


def test_jumps_respect_lexical_ranges_and_failed_jump_operands(target, run_source):
    run = run_source(
        """\
def work(n) {
    try { return 10 // n } catch (e: Fault) { return e.code }
    return "wrong"
}
print(work(2), work(0))
val x = while true {
    try { break 1 // 0 } catch (_: Fault) { break 17 }
}
print(x)
for i in range(3) {
    val y = try { 10 // i } catch (_: Fault) { continue }
    print(y)
}
try { while true { break }
      1 // 0 } catch (_: Fault) { 9 }
""",
        target,
    )
    assert run.stdout == "5 fault.arithmetic\n17\n10\n5\n"
    assert run.value == 9


def test_closure_uses_only_the_callers_active_handlers(target, run_source):
    run = run_source(
        """\
val fail = try { do { 1 // 0 } } catch (_: Fault) { print("stale") }
try { fail() } catch (f: Fault) { f.line }
""",
        target,
    )
    assert run.stdout == ""
    assert run.value == 1


@pytest.mark.parametrize(
    ("body", "part"),
    [
        ("try {} catch (e) {}", "explicit error category"),
        ("try {} catch (e: Throwable) {}", "Unknown catch category"),
        ("try {} catch (e: Error) {}", "Unknown catch category"),
        ("try {} catch (e: Fault) {} catch (_: Fault) {}", "Unreachable catch"),
        ("try {} catch (_: Exception) {} catch (_: OperationError) {}", "Unreachable catch"),
        (
            "try {} catch (_: OperationError) {} catch (_: ApplicationError) {} catch (_: Exception) {}",
            "Unreachable catch",
        ),
        ("try {} catch (e: Fault) if true {}", "catch guards"),
        ("try { throw } catch (e: Fault) {}", "Bare throw"),
        (
            "#lang oort-core\ndef f() -> Int { try { 1 } catch (_: Fault) { 2 } }",
            "not supported in oort-core",
        ),
    ],
)
def test_reject_before_execution(target, body, part, caplog, capsys):
    source = body if body.startswith("#") else 'print("unexpected")\n' + body
    with pytest.raises(SystemExit):
        get_compiler(["NOT_EXIST", "-t", target]).run_string(source)
    assert part in caplog.text and "UnsupportedSyntax" in caplog.text
    assert capsys.readouterr().out == ""


def test_unmarked_native_error_and_process_exit_escape(target, monkeypatch):
    def buggy(*args):
        raise TypeError("not a checked operation")

    monkeypatch.setitem(io_module._FUNCTIONS, "read_file", buggy)
    handlers = " catch (_: Fault) { 1 } catch (_: Exception) { 2 }"
    with pytest.raises(CompilerError):
        get_compiler(["NOT_EXIST", "-t", target]).run_string(
            'import "std/io"\ntry { io.read_file("x") }' + handlers
        )
    with pytest.raises(SystemExit) as raised:
        get_compiler(["NOT_EXIST", "-t", target]).run_string(
            'import "std/os"\ntry { os.exit(3) }' + handlers
        )
    assert raised.value.code == 3


def test_contract_guard_is_catchable_before_core_entry(target, tmp_path, monkeypatch, run_source):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "lib.ort").write_text(
        '#lang oort-core\ndef f(n: Int) -> Int { print("entered")\nn }', encoding="utf-8"
    )
    run = run_source('import "./lib"\ntry { lib.f("bad") } catch (f: Fault) { f.code }', target)
    assert run.stdout == ""
    assert run.value == "fault.contract"


def test_saved_fault_from_real_handler_releases_compiler(target):
    def capture():
        compiler = get_compiler(["NOT_EXIST", "-t", target])
        return weakref.ref(compiler), compiler.run_string(
            "def bad() { 1 // 0 }\ntry { bad() } catch (f: Fault) { f }"
        )

    compiler_ref, saved = capture()
    gc.collect()
    assert compiler_ref() is None
    assert saved.get("line").host_value == 1


def test_try_inside_module_and_unprotected_call_after_it(target, tmp_path, monkeypatch, caplog):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "book.ort").write_text(
        'import "std/io"\nval problem = try { io.stat("") } catch (e: OperationError) { e }',
        encoding="utf-8",
    )
    with pytest.raises(CompilerError):
        get_compiler(["NOT_EXIST", "-t", target]).run_string(
            'import "./book"\nfrom "std/result" import propagate\n'
            "try { 0 } catch (_: Exception) { 1 }\npropagate(book.problem)"
        )
    assert "book.ort:2:" in caplog.text
    assert caplog.text.count("error[") == 1


def test_nested_call_recovery_does_not_protect_later_iterations(target, run_source):
    run = run_source(
        """\
def divide(n) { 10 // n }
var count = 0
for n in range(1000) {
    try {
        try { divide(n=n % 2) }
        catch (_: OperationError) { print("unreachable") }
    } catch (_: Fault) { count += 1 }
}
count
""",
        target,
    )
    assert run.stdout == ""
    assert run.value == 500


def test_only_fault_catches_a_contract_violation_but_not_core_failure(
    target, tmp_path, monkeypatch
):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "lib.ort").write_text(
        "#lang oort-core\ndef f(n: Int) -> Int { 10 // n }", encoding="utf-8"
    )
    with pytest.raises(CompilerError):
        get_compiler(["NOT_EXIST", "-t", target]).run_string(
            'import "./lib"\ntry { lib.f(0) } catch (_: Fault) { 1 } catch (_: Exception) { 2 }'
        )


def test_application_with_business_payload_can_cross_a_handler(
    target, run_source, tmp_path, monkeypatch
):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "book.ort").write_text(
        "#lang oort-core\nenum Issue { Missing(id: Int) }\ndef issue() -> Issue { Missing(3) }\n",
        encoding="utf-8",
    )
    run = run_source(
        """\
import "./book"
from "std/errors" import application
val issue = book.issue()
val problem = application(issue, "invalid")
val got = try { throw problem } catch (e: ApplicationError) { e }
print(got is problem, got.detail is issue)
""",
        target,
    )
    assert run.stdout == "true true\n"


@pytest.mark.parametrize("stmt", ["f = 1", "f += 1", "val replace = do { f = 1 }"])
def test_catch_binding_cannot_be_reassigned_even_on_an_untaken_path(target, stmt, caplog):
    with pytest.raises(SystemExit):
        get_compiler(["NOT_EXIST", "-t", target]).run_string(
            f"try {{ 1 }} catch (f: Fault) {{ {stmt} }}"
        )
    assert "Cannot assign to catch binding 'f'" in caplog.text


@pytest.mark.parametrize("source", ["try { print(1) }", "try { print(1) } catch { 2 }"])
def test_requires_at_least_one_typed_handler(target, source, capsys):
    with pytest.raises(SystemExit):
        get_compiler(["NOT_EXIST", "-t", target]).run_string(source)
    assert capsys.readouterr().out == ""
