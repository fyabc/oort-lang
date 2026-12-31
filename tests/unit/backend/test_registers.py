"""Dynamic virtual IDs, physical frames and contiguous operand windows."""

import pytest

from oort_lang.bytecode import compile_module
from oort_lang.bytecode.opcodes import Op, decode
from oort_lang.bytecode.registers import RegisterUsage
from oort_lang.bytecode.serialize import read_obc, write_obc
from oort_lang.diagnostics.syntax_errors import UnsupportedSyntax
from oort_lang.hir import lower_module, lower_typed_module
from oort_lang.hir.nodes import BuildDict, Call
from tests.helpers import build_ast, get_compiler


def concat(count, *, parameter=False):
    return (
        "#lang oort-object\n"
        + ("def grow(unused) {\n" if parameter else "def grow() {\n")
        + "    var xs = []\n"
        + '    xs = xs + ["x"]\n' * count
        + "    len(xs)\n}\n"
        + ("print(grow(0))" if parameter else "print(grow())")
    )


def table(count):
    pairs = ", ".join(f'"k{i}": {i}' for i in range(count))
    return "def table() {\n  {: " + pairs + " :}\n}\nprint(len(table()))"


def measure(source):
    hir = lower_module(build_ast(source))
    reports: list[RegisterUsage] = []
    module = compile_module(hir, on_registers=reports.append)
    assert [r.total for r in reports] == [
        proto.register_count for proto in (*module.functions, module.main)
    ]
    assert reports[-1].function.is_main
    return reports[0]


@pytest.mark.parametrize(("count", "parameter"), [(62, False), (63, False), (160, True)])
def test_completed_assignments_reuse_two_temporary_slots(count, parameter, capsys):
    source = concat(count, parameter=parameter)
    usage = measure(source)
    stats = usage.function.allocation
    assert stats is not None
    assert stats.requests == 4 * count + 5 + int(parameter)
    assert usage.function.local_count == stats.requests
    assert f"reused={4 * count + 2}" in usage.format()
    assert stats.named == 1 + int(parameter)
    assert isinstance(usage.widest, Call)
    assert usage.workspace == 0 and usage.total == 3 + int(parameter)
    assert usage.widest.position.start_line == count + 4
    for target in ("eval", "vm"):
        get_compiler(f"unused -t {target}").run_string(source)
        assert capsys.readouterr().out == f"{count}\n"


def test_named_slots_never_overlap_temporaries_at_the_limit(capsys):
    def bindings(n):
        body = "".join(f"    val v{i} = {i}\n" for i in range(n))
        return f"def full() {{\n{body}    v254\n}}\nprint(full())"

    source = bindings(255)
    usage = measure(source)
    assert usage.total == 256
    assert usage.function.allocation.named == 255
    assert usage.function.allocation.requests == 511
    get_compiler("unused -t vm").run_string(source)
    assert capsys.readouterr().out == "254\n"

    hir = lower_module(build_ast(bindings(256)))
    assert hir.functions[0].local_count == 513
    with pytest.raises(UnsupportedSyntax, match="Bytecode register limit") as exc:
        compile_module(hir)
    assert "in 'full': 257 slots required" in exc.value.msg
    assert "locals=256" in exc.value.notes[0].message


def test_loop_counts_compiled_slots_not_iterations(capsys):
    source = """def grow() {
    var xs = []
    for i in range(63) { xs = xs + ["x"] }
    len(xs)
}
print(grow())"""
    usage = measure(source)
    assert (usage.function.local_count, usage.workspace, usage.total) == (16, 1, 6)
    # Both calls read inputs in place. Only ITER_NEXT needs scratch.
    assert usage.widest.position.start_line == 3
    assert "workspace peak at IteratorNext" in usage.format()
    get_compiler("unused -t vm").run_string(source)
    assert capsys.readouterr().out == "63\n"


@pytest.mark.parametrize("count", [63, 64, 128])
def test_dictionary_window_reuses_inputs_through_r255(count, tmp_path, run_source):
    source = table(count) + f'\nprint(table()["k0"], table()["k{count - 1}"])'
    hir = lower_module(build_ast(source))
    fn = hir.functions[0]
    assert fn.local_count == 2 * count + 1
    usage = RegisterUsage.measure(fn)
    assert isinstance(usage.widest, BuildDict)
    assert (usage.frame, usage.workspace, usage.width) == (2 * count, 0, 2 * count)
    module = compile_module(hir)
    path = tmp_path / "table.obc"
    write_obc(module, path)
    proto = read_obc(path).functions[0]
    assert proto.register_count == count * 2
    words = [decode(word) for word in proto.code]
    assert not any(w.op == Op.MOVE for w in words)
    build = next(w for w in words if w.op == Op.NEW_DICT)
    assert (build.a, build.b, build.c) == (0, 0, count)
    for target in ("vm", "eval"):
        assert run_source(source, target).stdout == f"{count}\n0 {count - 1}\n"


def test_dictionary_overflow_points_at_literal_after_layout():
    hir = lower_module(build_ast(table(129)))
    assert hir.functions[0].local_count == 259
    with pytest.raises(UnsupportedSyntax, match="Bytecode register limit") as exc:
        compile_module(hir)
    err = exc.value
    assert str(err.position) == "<string>:2:3"
    assert "in 'table': 258 slots required" in err.msg
    assert "BuildDict (129 pairs x 2)" in err.msg
    assert "temporaries=259" in err.notes[0].message


def test_keyword_block_and_shadowed_local_counts_are_per_function():
    usage = measure("""def invoke(f, x) {
    val y = 1
    if x { val y = 2 }
    f(y, named = x) do { y }
}""")
    assert (usage.width, usage.workspace, type(usage.widest)) == (4, 0, Call)
    assert "parameters=2, locals=2" in usage.format()
    assert "callee + 1 positional + 1 keyword + 1 block" in usage.format()


def test_method_includes_receiver_and_default_is_separate():
    source = """class Box {
    def read(y, x = y) { this.value + x }
}"""
    hir = lower_module(build_ast(source))
    method, default = [RegisterUsage.measure(fn) for fn in hir.functions]
    assert method.function.name == "read"
    assert "parameters=3, locals=0" in method.format()
    assert default.function.name == "<default x>"
    assert "parameters=1, locals=0" in default.format()
    assert default.workspace == 0


@pytest.mark.parametrize(
    ("source", "stdout", "result"),
    [
        pytest.param(
            """def mark(n) { print(n)
    n }
def combine(a, b, c) { a * 100 + b * 10 + c }
combine(mark(1), if true { mark(8)
    mark(2) } else { 0 }, c = mark(3))""",
            "1\n8\n2\n3\n",
            123,
            id="outer-call-and-earlier-arguments",
        ),
        pytest.param(
            """def build() {
    var n = 10
    val add = do(x) { n = n + x
        n }
    val get = do { n }
    if true { val n = 111
        print(n) }
    print(7 + 8)
    [add, get]
}
val fs = build()
print(fs[0](2), fs[1](), fs[0](3))
fs[1]()""",
            "111\n15\n12 12 15\n",
            15,
            id="escaped-shared-cell-and-shadowing",
        ),
        pytest.param(
            """def build() {
    var fs = []
    val stop = for k, v in [(1, 2), (3, 4), (5, 6)] {
        val x = k * 10 + v
        if k == 5 { break x }
        fs = fs + [do { x }]
    }
    print(stop)
    fs
}
val fs = build()
fs[0]() * 100 + fs[1]()""",
            "56\n",
            1234,
            id="iterator-unpack-break-and-per-iteration-cells",
        ),
        pytest.param(
            """val x = try {
    try { 1 // 0 } catch (f: Fault) {
        print(3 + 4)
        throw
    }
} catch (e: Fault) if false { 0 } catch (e: Fault) {
    print(e.code)
    5
}
match x { _ if x == 5 => x + 1, _ => 0 }""",
            "7\nfault.arithmetic\n",
            6,
            id="rethrow-catch-and-match-guards",
        ),
    ],
)
def test_block_reuse_preserves_observable_values(run_source, source, stdout, result):
    for target in ("eval", "vm"):
        run = run_source(source, target)
        assert run.stdout == stdout
        assert run.value == result


def test_typed_registers_keep_their_fixed_types():
    tree = build_ast("""#lang oort-core
def check(n: Int) -> Bool {
    val x = n + 1
    val ok = x > n
    ok
}
check(2)""")
    typed = lower_typed_module(tree).functions[0]
    assert typed.hir.local_count == len(typed.register_types) == typed.hir.allocation.requests
    assert RegisterUsage.measure(lower_module(tree).functions[0]).frame < typed.hir.local_count


def arguments(n):
    return ", ".join(str(i) for i in range(n))


def test_call_can_fill_all_256_slots_and_return_in_the_callee_slot(run_source):
    source = "def edges(*xs) { xs[0] + xs[254] }\nedges(" + arguments(255) + ")"
    hir = lower_module(build_ast(source))
    assert hir.main.local_count > 256
    proto = compile_module(hir).main
    assert proto.register_count == 256
    words = [decode(w) for w in proto.code]
    assert not any(w.op == Op.MOVE for w in words)
    call = next(w for w in words if w.op == Op.CALL)
    assert (call.a, call.c) == (0, 255)
    for target in ("eval", "vm"):
        assert run_source(source, target).value == 254


@pytest.mark.parametrize(
    ("source", "message"),
    [
        ("print(" + arguments(256) + ")", "255 positional arguments"),
        ("[" + arguments(256) + "]", "255 elements"),
        ("print(0, [" + arguments(255) + "])", "257 slots required"),
    ],
)
def test_count_fields_are_distinct_from_slot_pressure(source, message):
    with pytest.raises(UnsupportedSyntax, match=message):
        compile_module(lower_module(build_ast(source)))


def test_nested_positional_keyword_and_block_windows(run_source):
    source = """def mark(x) { print(x)
    x }
def join(a, b, &block) { a * 100 + b * 10 + block() }
join(mark(1), b = mark(2)) do { mark(3) }"""
    hir = lower_module(build_ast(source))
    proto = compile_module(hir).main
    words = [decode(w) for w in proto.code]
    assert any(w.op == Op.CALL_KW for w in words)
    assert not any(w.op == Op.MOVE for w in words)
    for target in ("eval", "vm"):
        run = run_source(source, target)
        assert (run.stdout, run.value) == ("1\n2\n3\n", 123)


def test_reordered_sorted_args_use_disjoint_workspace(run_source):
    source = """#lang oort-core
def order() -> List[Int] {
    sorted([1, 3, 2], reverse=true, key=do(x: Int) -> Int { x })
}
print(order())"""
    usage = measure(source)
    assert usage.workspace == 4
    assert isinstance(usage.trigger, Call)
    for target in ("eval", "vm"):
        assert run_source(source, target).stdout == "[3, 2, 1]\n"


def test_high_virtual_binding_survives_two_capture_levels_and_exception(run_source):
    source = (
        "def factory() {\n"
        + "    1 + 2\n" * 90
        + """    var n = 10
    def make() {
        do(x) {
            try { n = n + 12 // x } catch (e: Fault) { print(e.code) }
            n
        }
    }
    make()
}
val f = factory()
print(f(2), f(0), f(3))"""
    )
    hir = lower_module(build_ast(source))
    assert hir.functions[0].allocation.bindings[0] > 255
    proto = compile_module(hir).functions[0]
    assert proto.uses_cells and proto.register_count < 10
    for target in ("eval", "vm"):
        assert run_source(source, target).stdout == "fault.arithmetic\n16 16 20\n"
