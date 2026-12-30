"""Dynamic register accounting and the two independent frame limits."""

import pytest

from oort_lang.bytecode import compile_module
from oort_lang.bytecode.registers import RegisterUsage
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
def test_completed_assignments_reuse_four_temporary_slots(count, parameter, capsys):
    source = concat(count, parameter=parameter)
    usage = measure(source)
    stats = usage.function.allocation
    assert stats is not None
    assert stats.requests == 4 * count + 5 + int(parameter)
    assert usage.function.local_count == 5 + int(parameter)
    assert f"reused={4 * count}" in usage.format()
    assert stats.named == 1 + int(parameter)
    assert isinstance(usage.trigger, Call)
    assert usage.workspace == 2 and usage.total == 7 + int(parameter)
    assert usage.trigger.position.start_line == count + 4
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

    with pytest.raises(UnsupportedSyntax, match="HIR register limit") as exc:
        lower_module(build_ast(bindings(256)))
    err = exc.value
    assert str(err.position) == "<string>:257:9"
    assert "in 'full'" in err.msg
    assert "request #512 for binding 'v255' needs slot R256" in err.msg
    assert "allocated peak 256 (named incl. parameters=255, temporaries=1)" in err.msg


def test_loop_counts_compiled_slots_not_iterations(capsys):
    source = """def grow() {
    var xs = []
    for i in range(63) { xs = xs + ["x"] }
    len(xs)
}
print(grow())"""
    usage = measure(source)
    assert (usage.function.local_count, usage.workspace, usage.total) == (12, 2, 14)
    # Two equally wide calls share a single workspace. Report the first.
    assert usage.trigger.position.start_line == 3
    get_compiler("unused -t vm").run_string(source)
    assert capsys.readouterr().out == "63\n"


def test_dict_workspace_overflow_points_at_literal(capsys):
    usage = measure(table(63))
    assert isinstance(usage.trigger, BuildDict)
    assert (usage.function.local_count, usage.workspace, usage.total) == (127, 126, 253)
    source = table(64)
    hir = lower_module(build_ast(source))
    assert hir.functions[0].local_count == 129
    with pytest.raises(UnsupportedSyntax, match="Bytecode register limit") as exc:
        compile_module(hir)
    err = exc.value
    assert str(err.position) == "<string>:2:3"
    assert "in 'table': 257 slots required" in err.msg
    assert "HIR 129 + workspace 128 for BuildDict (64 pairs x 2)" in err.msg
    assert "temporaries=129" in err.notes[0].message
    get_compiler("unused -t eval").run_string(source)
    assert capsys.readouterr().out == "64\n"


def test_keyword_block_and_shadowed_local_counts_are_per_function():
    usage = measure("""def invoke(f, x) {
    val y = 1
    if x { val y = 2 }
    f(y, named = x) do { y }
}""")
    assert (usage.workspace, type(usage.trigger)) == (4, Call)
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
    assert lower_module(tree).functions[0].local_count < typed.hir.local_count
