"""Dynamic register accounting and the two independent frame limits."""

import pytest

from oort_lang.bytecode import compile_module
from oort_lang.bytecode.registers import RegisterUsage
from oort_lang.diagnostics.syntax_errors import UnsupportedSyntax
from oort_lang.hir import lower_module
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


@pytest.mark.parametrize("parameter", [False, True])
def test_boundaries_include_last_encodable_register(parameter, capsys):
    source = concat(62, parameter=parameter)
    usage = measure(source)
    stats = usage.function.allocation
    assert stats is not None
    assert stats.requests == usage.function.local_count == 253 + int(parameter)
    assert stats.named == 1 + int(parameter)
    assert isinstance(usage.trigger, Call)
    assert usage.workspace == 2 and usage.total == 255 + int(parameter)
    assert usage.trigger.position.start_line == 66
    get_compiler("unused -t vm").run_string(source)
    assert capsys.readouterr().out == "62\n"


def test_hir_limit_names_the_first_unallocated_request(capsys):
    source = concat(63)
    with pytest.raises(UnsupportedSyntax, match="HIR register limit") as exc:
        lower_module(build_ast(source))
    err = exc.value
    assert str(err.position) == "<string>:67:5"
    assert "in 'grow'" in err.msg
    assert "request #257 for Call needs slot R256" in err.msg
    assert "allocated peak 256 (named incl. parameters=1, temporaries=255)" in err.msg
    get_compiler("unused -t eval").run_string(source)
    assert capsys.readouterr().out == "63\n"


def test_loop_counts_compiled_slots_not_iterations(capsys):
    source = """def grow() {
    var xs = []
    for i in range(63) { xs = xs + ["x"] }
    len(xs)
}
print(grow())"""
    usage = measure(source)
    assert (usage.function.local_count, usage.workspace, usage.total) == (16, 2, 18)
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
