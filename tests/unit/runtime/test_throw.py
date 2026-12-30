"""OP 0035 F4b: throw values before the language exposes catch handlers."""

import gc
import weakref

import pytest

from oort_lang.bytecode import compile_module
from oort_lang.diagnostics.runtime_errors import (
    FaultRecord,
    OortApplicationError,
    OortOperationError,
    OortRuntimeError,
    OortTypeError,
    RuntimeErrorKind,
)
from oort_lang.driver.compiler import CompilerError
from oort_lang.hir import lower_module
from oort_lang.runtime.bytecode_vm import BytecodeVM
from oort_lang.runtime.interpreter import ASTInterpreter
from oort_lang.runtime.stdlib.errors_module import FaultValue
from tests.helpers import build_ast, get_compiler


@pytest.fixture(params=["eval", "vm"])
def execute(request, tmp_path):
    compiler = get_compiler(["NOT_EXIST", "-t", request.param])
    interpreter = ASTInterpreter(compiler.error_handler)
    vm = BytecodeVM(interpreter)
    if request.param == "vm":
        interpreter.module_loader = compiler.make_vm_module_loader(interpreter, vm, tmp_path)
    else:
        interpreter.module_loader = compiler.make_module_loader(interpreter, tmp_path)

    def run(source, **bindings):
        # Reuse the same runtime, but not the globals of an earlier entry.
        env = interpreter.create_module_env("<test>")
        with interpreter.runtime.activate():
            for name, value in bindings.items():
                env.define(name, FaultValue(value) if type(value) is FaultRecord else value)
            tree = build_ast(source)
            if request.param == "vm":
                return vm.run(compile_module(lower_module(tree)), env)
            return interpreter.run_module(tree, env)

    return run


def fault(execute):
    with pytest.raises(OortRuntimeError) as raised:
        execute("def bad(n) { 10 // n }\nbad(0)")
    record = raised.value.catchable
    assert type(record) is FaultRecord
    assert record.origin.start_line == 1
    assert [entry.position.start_line for entry in record.calls] == [2]
    return record


def test_fault_can_escape_in_a_closure_and_be_thrown_twice(execute):
    record = fault(execute)
    saved = execute("val xs = [f]\ndo { xs[0] }", f=record)
    value = execute("saved()", saved=saved)
    assert value.failure is record
    assert value.get("code").host_value == "fault.arithmetic"
    assert value.get("line").host_value == 1
    assert value.get("filename").host_value == "<string>"
    assert value.get("message").host_value == record.message
    assert value.get("cause").host_value is None
    assert value.get("contexts").value == ()
    errors = []
    for line in (3, 6):
        with pytest.raises(OortRuntimeError) as raised:
            execute("\n" * (line - 1) + "throw saved()", saved=saved)
        error = raised.value
        assert error.kind is RuntimeErrorKind.FAULT
        assert error.catchable is record
        assert error.position == record.origin
        assert [n.position.start_line for n in error.notes] == [2, line]
        errors.append(error)
    assert errors[0] is not errors[1]
    assert [e.throw_site.start_line for e in errors] == [3, 6]
    assert len(record.calls) == 1
    assert execute("1 + 2").host_value == 3


@pytest.mark.parametrize(
    "expr",
    [
        'f.message = "forged"',
        "f.line = 1",
        "f.cause = f",
        "f.extra = 42",
        "throw type(f)()",
        'errors.application("x", type(f)())',
        "result.propagate(f)",
    ],
)
def test_fault_is_read_only_and_unforgeable(execute, expr):
    with pytest.raises(OortTypeError) as raised:
        execute('import "std/errors"\nimport "std/result"\n' + expr, f=fault(execute))
    assert type(raised.value.catchable) is FaultRecord


def test_fault_wrapping_changes_only_outer_category(execute):
    record = fault(execute)
    wrapped = execute('import "std/errors"\nerrors.application("simulation failed", f)', f=record)
    assert wrapped.get("cause").failure is record
    with pytest.raises(OortApplicationError) as raised:
        execute('from "std/result" import attempt\nattempt do { throw wrapped }', wrapped=wrapped)
    assert raised.value.kind is RuntimeErrorKind.APPLICATION
    assert raised.value.catchable is wrapped
    assert any("caused by Fault" in n.message for n in raised.value.notes)
    assert wrapped.get("cause").failure is record


def test_application_repeat_does_not_accumulate_callers(execute):
    saved = execute('import "std/errors"\nerrors.application("outer", errors.application("inner"))')
    errors = []
    for line in (4, 7):
        with pytest.raises(OortApplicationError) as raised:
            execute("\n" * (line - 1) + "def run() { throw saved }\nrun()", saved=saved)
        e = raised.value
        assert e.catchable is saved
        assert e.position.start_line == line
        assert e.throw_site == e.position
        assert [n.position.start_line for n in e.notes] == [2, 2, line + 1]
        errors.append(e)
    assert [n.position.start_line for n in errors[0].notes] == [2, 2, 5]
    assert saved.get("cause").message == "inner"
    assert saved.get("contexts").value == ()


def test_operation_thrown_in_match_can_be_protected_again(execute):
    leaf = execute("""\
import "std/io"
from "std/result" import attempt, Err, propagate
def read() { io.stat("") }
val r = attempt do { read() }
val annotated = attempt do { match r { Err(e) => propagate(e, "manifest") } }
match annotated { Err(e) => e }
""")
    original = leaf.failure
    assert [n.position.start_line for n in original.calls] == [4]
    assert [n.message for n in original.contexts] == ["manifest"]
    again = execute(
        """\
from "std/result" import attempt, Err
val r = attempt do { match 1 { _ => throw leaf } }
match r { Err(e) => e }
""",
        leaf=leaf,
    )
    assert again is leaf
    assert again.failure is original
    for line in (2, 5):
        with pytest.raises(OortOperationError) as raised:
            execute("\n" * (line - 1) + "throw leaf", leaf=again)
        err = raised.value
        assert err.catchable is original
        assert err.position.start_line == 3
        assert err.throw_site.start_line == line
        assert [note.position.start_line for note in err.notes] == [4, line]
    assert len(original.contexts) == len(original.calls) == 1


@pytest.mark.parametrize(
    "expr", ['"bad"', "null", "42", 'type(errors.application("real"))()', "result.attempt do { 1 }"]
)
def test_invalid_throw_is_a_fault_and_escapes_attempt(execute, expr):
    with pytest.raises(OortTypeError, match="throw expects") as raised:
        execute(
            'import "std/errors"\nimport "std/result"\nresult.attempt do { throw ' + expr + " }"
        )
    assert raised.value.kind is RuntimeErrorKind.FAULT
    assert raised.value.position.start_line == 3


def test_control_leaving_the_operand_preempts_throw(execute):
    assert execute("def f() { throw return 3 }\nf()").host_value == 3
    assert execute("while true { throw break 7 }").host_value == 7
    assert execute("for i in range(2) { throw continue }\n42").host_value == 42


def test_throw_operand_evaluated_once_and_its_failure_wins(execute, capsys):
    with pytest.raises(OortApplicationError, match="halt"):
        execute(
            'import "std/errors"\ndef make() { print(1)\nerrors.application("halt") }\nthrow (\n make()\n)\nprint(2)'
        )
    assert capsys.readouterr().out == "1\n"
    with pytest.raises(OortOperationError) as raised:
        execute('import "std/io"\nthrow io.stat("")')
    assert raised.value.thrown_value is None


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_uncaught_chain_reports_origins_context_and_one_error(
    target, tmp_path, monkeypatch, caplog
):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "book.ort").write_text(
        """\
import "std/io"
import "std/errors"
from "std/result" import attempt, Err, propagate
def read() { io.stat("") }
val first = attempt do { read() }
val r = attempt do { match first { Err(e) => propagate(e, "checking manifest") } }
val problem = match r { Err(e) => errors.application("load failed", e) }
""",
        encoding="utf-8",
    )
    compiler = get_compiler(["NOT_EXIST", "-t", target])
    with pytest.raises(CompilerError):
        compiler.run_string(
            'import "./book"\nimport "std/errors"\nval e = errors.application("publish failed", book.problem)\nthrow e'
        )
    text = caplog.text
    assert text.count("error[") == 1
    assert "<string>:4:1: error[ApplicationError]: publish failed" in text
    assert "application error created here at <string>:3:" in text
    notes = [line for line in text.splitlines() if "note:" in line]
    assert len(notes) == 5
    for note, message, line in zip(
        notes[1:],
        [
            "caused by ApplicationError: load failed",
            "caused by io.invalid_path",
            "checking manifest",
            "call site of read",
        ],
        [7, 4, 6, 5],
        strict=True,
    ):
        assert message in note and f"book.ort:{line}:" in note
    assert "Traceback" not in text


@pytest.mark.parametrize("target", ["eval", "vm"])
@pytest.mark.parametrize(
    ("source", "part"),
    [
        ("throw\nprint(1)", "Bare throw"),
        ("def f() { throw }", "Bare throw"),
        ("#lang oort-core\ndef bad() -> Int { throw 1 }", "not supported in oort-core"),
    ],
)
def test_rejected_forms_stop_before_execution(target, source, part, caplog, capsys):
    with pytest.raises(SystemExit):
        get_compiler(["NOT_EXIST", "-t", target]).run_string(source)
    assert "UnsupportedSyntax" in caplog.text and part in caplog.text
    assert not capsys.readouterr().out


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_multiline_messages_do_not_inject_diagnostics(target, caplog):
    with pytest.raises(CompilerError):
        get_compiler(["NOT_EXIST", "-t", target]).run_string(
            'from "std/errors" import application\n'
            'throw application("outer\\nline", application("inner\\rline"))'
        )
    assert r"error[ApplicationError]: outer\nline" in caplog.text
    assert r"caused by ApplicationError: inner\rline" in caplog.text


def test_deep_cause_chain_has_iterative_diagnostics(execute):
    with pytest.raises(OortApplicationError) as raised:
        execute(
            'from "std/errors" import application\nvar e = application("root")\nfor i in range(1000) { e = application(str(i), e) }\nthrow e'
        )
    assert len(raised.value.notes) == 1001
    assert raised.value.notes[-1].message == "caused by ApplicationError: root"


def test_throw_in_unselected_branch_and_normal_return_are_data(execute):
    result = execute(
        'from "std/errors" import application\nfrom "std/result" import attempt, Ok\nval e = application("skip")\nval r = attempt do { if false { throw e } else { e } }\nmatch r { Ok(x) => x is e }'
    )
    assert result.host_value is True


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_boxed_fault_does_not_retain_interpreter_or_vm(target):
    def capture():
        compiler = get_compiler(["NOT_EXIST", "-t", target])
        interpreter = ASTInterpreter(compiler.error_handler)
        vm = BytecodeVM(interpreter)
        ast = build_ast("def bad(n) { 1 // n }\nbad(0)")
        with interpreter.runtime.activate(), pytest.raises(OortRuntimeError) as raised:
            if target == "eval":
                interpreter.run(ast)
            else:
                vm.run(compile_module(lower_module(ast)))
        with interpreter.runtime.activate():
            return FaultValue(raised.value.catchable), weakref.ref(vm), weakref.ref(interpreter)

    saved, vm_ref, interpreter_ref = capture()
    gc.collect()
    assert vm_ref() is None and interpreter_ref() is None
    assert saved.get("line").host_value == 1
    assert saved.failure.calls[0].position.start_line == 2
