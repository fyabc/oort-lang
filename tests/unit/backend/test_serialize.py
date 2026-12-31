#! /usr/bin/env python

"""Round-trip and execution tests for the ``.obc`` bytecode serialization."""

import contextlib
import io
from dataclasses import replace

import pytest

from oort_lang.bytecode import compile_module
from oort_lang.bytecode.disasm import disassemble_module
from oort_lang.bytecode.serialize import ObcError, read_obc, write_obc
from oort_lang.diagnostics.error_handler import CompilerErrorHandler
from oort_lang.diagnostics.runtime_errors import (
    OortApplicationError,
    OortOperationError,
    OortTypeError,
)
from oort_lang.hir import lower_module
from oort_lang.hir.dump import format_module
from oort_lang.runtime.bytecode_vm import BytecodeVM
from oort_lang.runtime.interpreter import ASTInterpreter
from tests.helpers import build_ast, get_compiler

_PROGRAMS = [
    "print(1 + 2 * 3)\n",
    "def fib(n) { if n <= 1: return n\nfib(n - 1) + fib(n - 2) }\nprint(fib(10))\n",
    "var total = 0\nfor i in range(100) { total = total + i }\nprint(total)\n",
    (
        "class Counter {\n"
        "    def __init__() { this.value = 0 }\n"
        "    def bump() { this.value = this.value + 1 }\n"
        "}\n"
        "val c = Counter()\nc.bump()\nc.bump()\nprint(c.value)\n"
    ),
    (
        "class Box {\n"
        "    def __init__(value) { this.value = value }\n"
        "    def get() { this.value }\n"
        "    def class.make(value) { this(value) }\n"
        "}\n"
        "print(Box.make(3).get())\n"
    ),
    "val f = do(x) { x + 1 }\nprint(f(4))\n",
    (
        "#lang oort-core\n"
        "enum E { A(x: Int), B(y: Int) }\n"
        "def f(n: Int, e: E) -> Int {\n"
        "    match e {\n"
        "        A(x) | B(x) if x > 0 => x,\n"
        "        _ => match n { 0 => -1, 1 | 2 => -2, _ if n < 0 => -3, _ => -4 }\n"
        "    }\n"
        "}\n"
        "print(f(1, A(5)), f(1, B(2)), f(0, A(-1)), f(-1, B(-2)), f(9, A(-3)))\n"
    ),
    (
        "#lang oort-core\n"
        "def g(p: Tuple[Int, Bool]) -> Int {\n"
        "    match p {\n"
        "        (0, true) => 1,\n"
        "        (0, false) => 2,\n"
        "        (x, true) => 3,\n"
        "        (x, false) => 4\n"
        "    }\n"
        "}\n"
        "print(g((0, true)), g((5, false)))\n"
    ),
    "print(9223372036854775808, -9223372036854775809, 9223372036854775808 * 2)\n",
]


def _compile(source: str):
    return compile_module(lower_module(build_ast(source)))


def _run(program):
    interpreter = ASTInterpreter(CompilerErrorHandler())
    vm = BytecodeVM(interpreter)
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf), interpreter.runtime.activate():
        value = vm.run(program)
    return buf.getvalue(), value.host_value


def _structural(program):
    return [
        (
            proto.name,
            proto.params,
            proto.register_count,
            proto.local_count,
            proto.scratch_base,
            proto.code,
            proto.constants,
            proto.line_table,
            proto.has_this,
            proto.uses_cells,
            proto.defines_extensions,
            proto.signature,
        )
        for proto in (program.main, *program.functions)
    ]


@pytest.mark.parametrize("source", _PROGRAMS)
def test_round_trip_structure(source, tmp_path):
    program = _compile(source)
    path = tmp_path / "module.obc"
    write_obc(program, path)
    restored = read_obc(path)
    assert _structural(restored) == _structural(program)


@pytest.mark.parametrize("source", _PROGRAMS)
def test_round_trip_execution(source, tmp_path):
    program = _compile(source)
    path = tmp_path / "module.obc"
    write_obc(program, path)
    restored = read_obc(path)
    assert _run(restored) == _run(program)


@pytest.mark.parametrize(
    "source",
    [
        'import "std/math"\nfrom "std/math" import sqrt\nmath.floor(sqrt(10))\n',
        'from "std/result" import attempt, Ok\nmatch attempt do { 3 } { Ok(x) => x }\n',
        'from "std/result" import attempt, Ok\n'
        "match attempt do { 3 } { Ok(x) if x < 2 => 0, Ok(x) if x > 2 => x }\n",
    ],
)
def test_standard_imports_keep_full_path_and_bind_leaf_after_round_trip(tmp_path, source):
    program = _compile(source)
    path = tmp_path / "stdlib.obc"
    write_obc(program, path)
    restored = read_obc(path)
    assert _structural(restored) == _structural(program)
    assert _run_with_stdlib(restored, tmp_path).host_value == 3


def _run_with_stdlib(program, tmp_path):
    compiler = get_compiler("NOT_EXIST -t vm")
    interpreter = ASTInterpreter(compiler.error_handler)
    vm = BytecodeVM(interpreter)
    interpreter.module_loader = compiler.make_vm_module_loader(interpreter, vm, tmp_path)
    with interpreter.runtime.activate():
        return vm.run(program)


@pytest.mark.parametrize("strip_positions", [False, True])
def test_application_and_cause_have_independent_bytecode_positions(tmp_path, strip_positions):
    program = _compile(
        'from "std/errors" import application as wrap\n'
        'val leaf = wrap("inner")\n'
        'wrap("outer", leaf)\n'
    )
    if strip_positions:
        program = replace(program, main=replace(program.main, positions=()))
    path = tmp_path / "errors.obc"
    write_obc(program, path)
    outer = _run_with_stdlib(read_obc(path), tmp_path)
    leaf = outer.get("cause")
    assert leaf.get("cause").host_value is None
    assert leaf.get("message").host_value == "inner"
    for error, line, column in ((outer, 3, 1), (leaf, 2, 12)):
        if strip_positions:
            assert error.origin is None
            assert all(error.get(k).host_value is None for k in ("filename", "line", "column"))
        else:
            assert error.get("line").host_value == line
            assert error.get("column").host_value == column


@pytest.mark.parametrize("strip_positions", [False, True])
def test_propagated_operation_uses_only_available_bytecode_coordinates(tmp_path, strip_positions):
    program = _compile(
        'from "std/io" import stat as f\n'
        'from "std/result" import attempt, propagate, Err\n'
        'val r = attempt do { f("") }\n'
        'match r { Err(e) => propagate(e, "checking") }\n'
    )
    if strip_positions:
        program = replace(
            program,
            main=replace(program.main, positions=()),
            functions=tuple(replace(proto, positions=()) for proto in program.functions),
        )
    path = tmp_path / "rethrow.obc"
    write_obc(program, path)
    with pytest.raises(OortOperationError) as raised:
        _run_with_stdlib(read_obc(path), tmp_path)
    error = raised.value
    assert error.failure.code == "io.invalid_path"
    (note,) = error.failure.contexts
    assert note.message == "checking"
    if strip_positions:
        assert note.position is None
        assert error.position is None
        assert (error.failure.filename, error.failure.line, error.failure.column) == (
            None,
            None,
            None,
        )
    else:
        assert note.position.start_line == 4
        assert note.position.start_column == note.position.stop_column == 20
        assert (error.failure.line, error.failure.column) == (3, 22)
        assert error.position.start_column == error.position.stop_column == 21


def test_bad_magic_is_rejected(tmp_path):
    path = tmp_path / "bad.obc"
    path.write_bytes(b"NOPE\x00\x01")
    with pytest.raises(ObcError):
        read_obc(path)


def test_big_int_constants_round_trip(tmp_path):
    program = _compile("print(1)\n")
    values = (1 << 70, -(1 << 70), -(1 << 63) - 1, (1 << 63) - 1)
    object.__setattr__(program.main, "constants", values)
    path = tmp_path / "big.obc"
    write_obc(program, path)
    restored = read_obc(path)
    assert restored.main.constants == values


def test_dynamic_big_int_arithmetic_after_round_trip(tmp_path):
    program = _compile("print(9223372036854775808 // 3, ~9223372036854775808)\n")
    path = tmp_path / "big.obc"
    write_obc(program, path)
    assert _run(read_obc(path))[0] == "3074457345618258602 -9223372036854775809\n"


def test_bad_bytecode_is_not_a_catchable_argument_error():
    program = _compile('import "std/io"')
    broken = replace(program, main=replace(program.main, constants=(None,)))
    with pytest.raises(OortTypeError, match="Invalid import descriptor") as raised:
        _run(broken)
    assert raised.value.catchable is None


@pytest.mark.parametrize("strip_positions", [False, True])
def test_throw_survives_hir_disasm_and_round_trip(tmp_path, strip_positions):
    hir = lower_module(
        build_ast('import "std/errors"\nval saved = errors.application("book")\nthrow saved')
    )
    assert "THROW R" in format_module(hir)
    program = compile_module(hir)
    if strip_positions:
        program = replace(program, main=replace(program.main, positions=()))
    path = tmp_path / "throw.obc"
    write_obc(program, path)
    read = read_obc(path)
    assert "THROW R" in disassemble_module(read)
    with pytest.raises(OortApplicationError) as caught:
        _run_with_stdlib(read, tmp_path)
    error = caught.value
    assert error.msg == "book"
    if strip_positions:
        assert error.position is error.throw_site is error.catchable.origin is None
        assert not error.notes
    else:
        assert error.position.start_line == 3
        assert error.catchable.origin.start_line == 2


@pytest.mark.parametrize("strip_positions", [False, True])
def test_nested_handler_tables_round_trip(tmp_path, strip_positions):
    hir = lower_module(
        build_ast("""\
try {
    try { 1 // 0 }
    catch (_: Exception) { "wrong" }
    catch (f: Fault) { throw f }
} catch (e: Fault) { e }
""")
    )
    dump = format_module(hir)
    program = compile_module(hir)
    if strip_positions:
        program = replace(program, main=replace(program.main, positions=()))
    path = tmp_path / "handlers.obc"
    write_obc(program, path)
    restored = read_obc(path)
    assert not restored.functions  # No synthetic functions for protected blocks.
    for text in (dump, disassemble_module(restored)):
        assert text.count("TRY R") == 2
        assert text.count("CATCH Fault") == 2
        assert "CATCH Exception" in text
    error = _run_with_stdlib(restored, tmp_path)
    assert error.get("code").host_value == "fault.arithmetic"
    assert error.get("line").host_value == (None if strip_positions else 2)


@pytest.mark.parametrize("invalid", ["category", "target", "range", "register"])
def test_invalid_handler_data_cannot_be_caught(invalid):
    from oort_lang.bytecode.opcodes import Op, encode_asbx

    program = _compile("try { try { 1 // 0 } catch (_: Fault) { 1 } } catch (_: Fault) { 2 }")
    code = list(program.main.code)
    op = Op.CATCH if invalid in ("target", "category") else Op.TRY
    pc = next(i for i, instr in enumerate(program.main.decoded) if instr.op is op and i > 2)
    original = program.main.decoded[pc]
    a = 255 if invalid in ("category", "register") else original.a
    offset = -1 if invalid in ("range", "target") else original.sbx
    code[pc] = encode_asbx(op, a, offset)
    broken = replace(program, main=replace(program.main, code=tuple(code)))
    with pytest.raises(OortTypeError, match="Invalid exception table") as raised:
        _run(broken)
    assert raised.value.catchable is None


@pytest.mark.parametrize("strip_positions", [False, True])
def test_guard_and_rethrow_round_trip(tmp_path, strip_positions):
    hir = lower_module(
        build_ast("""\
try {
    try { 1 // 0 }
    catch (e: Fault) if false { 1 }
    catch (e: Fault) if e.code == "fault.arithmetic" { throw }
} catch (f: Fault) { f }
""")
    )
    program = compile_module(hir)
    if strip_positions:
        program = replace(program, main=replace(program.main, positions=()))
    path = tmp_path / "rethrow.obc"
    write_obc(program, path)
    restored = read_obc(path)
    for text in (format_module(hir), disassemble_module(restored)):
        assert text.count("CATCH_GUARD R") == 2
        assert "RETHROW" in text
    value = _run_with_stdlib(restored, tmp_path)
    assert value.get("line").host_value == (None if strip_positions else 2)
    assert value.get("code").host_value == "fault.arithmetic"


@pytest.mark.parametrize("opcode", ["CATCH_GUARD", "RETHROW"])
def test_handler_instructions_require_active_state(opcode):
    from oort_lang.bytecode.opcodes import Op, encode_abc

    program = _compile("try { 1 } catch (_: Fault) { 2 }")
    code = list(program.main.code)
    pc = next(i for i, instr in enumerate(program.main.decoded) if instr.op is Op.TRY)
    code[pc + 1] = encode_abc(Op[opcode], 0, 0, 0)
    with pytest.raises(OortTypeError, match="outside a handler") as raised:
        _run(replace(program, main=replace(program.main, code=tuple(code))))
    assert raised.value.catchable is None


def test_string_lookup_version_is_preserved_across_rewrites(tmp_path):
    # Same code and pool, but only the new version consults the fallback table.
    program = _compile(
        'def lookup(s) { try { s.find("甲") } catch (e: Fault) { -2 } }\nprint(lookup("A😀甲"))\n'
    )
    path = tmp_path / "lookup.obc"
    write_obc(program, path)
    assert path.read_bytes()[:5] == b"OBC\x00\x03"
    assert _run(read_obc(path))[0] == "2\n"
    legacy = bytearray(path.read_bytes())
    legacy[4] = 2
    path.write_bytes(legacy)
    restored = read_obc(path)
    assert _run(restored)[0] == "-2\n"
    write_obc(restored, path)
    assert path.read_bytes()[4] == 2
    assert _run(read_obc(path))[0] == "-2\n"


@pytest.mark.parametrize("version", [1, 2])
def test_legacy_string_extension_still_wins(tmp_path, version):
    path = tmp_path / "lookup.obc"
    program = _compile('def String.find(part) { 99 }\nprint("abc".find("b"))\n')
    write_obc(program, path)
    legacy = bytearray(path.read_bytes())
    legacy[4] = version  # No patterns or guards in this fixture.
    path.write_bytes(legacy)
    assert _run(read_obc(path))[0] == "99\n"


def test_names_alone_do_not_require_new_lookup(tmp_path):
    path = tmp_path / "ordinary.obc"
    write_obc(_compile('print("find", "startswith", "endswith")\n'), path)
    assert path.read_bytes()[4] == 2
