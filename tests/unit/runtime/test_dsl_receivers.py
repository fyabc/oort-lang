"""Object receiver blocks use ordinary lexical closures and member dispatch (OP 0002)."""

import pytest

from oort_lang.bytecode import compile_module
from oort_lang.diagnostics.error_handler import CompilerErrorHandler
from oort_lang.diagnostics.runtime_errors import OortAttributeError
from oort_lang.driver.compiler import CompilerError
from oort_lang.hir import lower_module
from oort_lang.runtime.bytecode_vm import BytecodeVM
from oort_lang.runtime.interpreter import ASTInterpreter
from tests.helpers import build_ast, get_compiler

# The layer determines spelling, not the dynamic class of the value passed by the factory.
LIBRARY = """\
@[Dsl(Publishing)]
class Page {
    def __init__(label) { this.label = label }
    @[Member]
    def title() { this.label }
    @[Member(Page)]
    def section(other, &block) { block(other) }
}
@[Builder(page, Page)]
def edit(value, &block) { block(value) }
@[Builder(defer, Page)]
def save(&block) { block }
"""


@pytest.fixture(params=["eval", "vm"])
def target(request):
    return request.param


def test_actual_receiver_dispatch_and_unregistered_names(run_source, target):
    code = (
        LIBRARY
        + """
class Sub < Page { def title() { "override" } }
class StandIn {
    def on_missing(name) { print("unexpected hook", name) }
}
class Field {}
val field = Field()
field.title = do() { "field" }
def Page.title() { "wrong" }
def StandIn.title() { "extension" }
def StandIn.decorate() { "explicit" }
def decorate() { "ordinary" }
val render = @defer do { title() }
val explicit = save() do(p) { p.title() }
for p in [Page("member"), Sub("ignored"), field, StandIn()] {
    print(render(p), explicit(p))
}
@page(StandIn()) do { print(decorate(), this.decorate()) }
"""
    )
    assert run_source(code, target).stdout == (
        "member member\noverride override\nfield field\nextension extension\nordinary explicit\n"
    )


def test_escaped_receiver_keeps_definition_site_extensions(run_source, target):
    code = (
        LIBRARY
        + """
class Draft { def __init__(label) { this.label = label } }
def Draft.title() { "global-" + this.label }
def capture(prefix) {
    def Draft.title() { prefix + this.label }
    @defer do { title() }
}
def invoke(f, item) {
    def Draft.title() { "caller-" + this.label }
    print(f(item), item.title())
}
val first = capture("first-")
val second = capture("second-")
val draft = Draft("A")
invoke(first, draft)
draft.label = "B"
print(second(draft), first(draft), draft.title())
"""
    )
    assert run_source(code, target).stdout == "first-A caller-A\nsecond-B first-B global-B\n"


def test_reentrant_closure_restores_outer_and_captures_each_invocation(run_source, target):
    code = (
        LIBRARY
        + """
val recur = @defer do {
    print("enter", title())
    val read = do() { this.title() }
    if this.next != null {
        val nested = recur(this.next)
        print("return", nested(), read(), title())
    }
    read
}
val a = Page("A")
val b = Page("B")
val c = Page("C")
a.next = b
b.next = c
c.next = null
val readA = recur(a)
val readC = recur(c)
a.label = "edited"
print(readA(), readC())
"""
    )
    assert run_source(code, target).stdout == (
        "enter A\nenter B\nenter C\nreturn C B B\nreturn B A A\nenter C\nedited C\n"
    )


def test_child_escapes_with_outer_alias_and_bound_method(run_source, target):
    code = (
        LIBRARY
        + """
val root = Page("root")
val leaf = Page("child")
val read = @page(root) do {
    val parent = this
    section(leaf) do {
        val bound = this.title
        do() { parent.title() + "/" + bound() + "/" + this.title() }
    }
}
root.label = "book"
leaf.label = "chapter"
@page(Page("other")) do { print(title(), read(), title()) }
"""
    )
    assert run_source(code, target).stdout == "other book/chapter/chapter other\n"


def test_missing_hook_may_enter_another_receiver_once(run_source, target):
    code = (
        LIBRARY
        + """
class Proxy {
    def __init__(label, next) { this.label = label; this.next = next }
    def on_missing(name) {
        print("missing", this.label, name)
        val suffix = if this.next == null { "!" } else { @page(this.next) do { title() } }
        do() { this.label + suffix }
    }
}
val proxy = Proxy("A", Proxy("B", null))
@page(proxy) do { print(title(), title()) }
"""
    )
    assert run_source(code, target).stdout == (
        "missing A title\nmissing B title\nmissing A title\nmissing B title\nAB! AB!\n"
    )


def test_entry_import_activates_extensions_but_not_ordinary_names(tmp_path, run_file, target):
    (tmp_path / "lib.ort").write_text(
        LIBRARY
        + """
def String.title() { "lib-" + this }
def String.extra() { "extension" }
def extra() { "library helper" }
""",
        encoding="utf-8",
    )
    main = tmp_path / "main.ort"
    main.write_text(
        """
from "./lib" import @page as @edit
def extra() { "caller" }
@edit("A") do { print(title(), this.extra(), extra()) }
""",
        encoding="utf-8",
    )
    assert run_file(main, target).stdout == "lib-A extension caller\n"


def test_ambiguous_extensions_do_not_fall_through(tmp_path, run_file, target, caplog, capsys):
    (tmp_path / "model.ort").write_text(
        'class Proxy { def on_missing(name) { print("wrong fallback") } }', encoding="utf-8"
    )
    for lib in ["a", "b"]:
        (tmp_path / f"{lib}.ort").write_text(
            'from "./model" import Proxy\ndef Proxy.title() { print("wrong extension") }',
            encoding="utf-8",
        )
    main = tmp_path / "main.ort"
    main.write_text(
        LIBRARY
        + """
import "./a"
import "./b"
from "./model" import Proxy
@page(Proxy()) do { title() }
""",
        encoding="utf-8",
    )
    with pytest.raises(CompilerError):
        run_file(main, target)
    assert "Ambiguous extension method 'title' for type 'Proxy'" in caplog.text
    assert capsys.readouterr().out == ""


@pytest.mark.parametrize(
    ("definition", "call", "kind", "message", "output"),
    [
        ("", "title()", "OortAttributeError", "has no attribute 'title'", ""),
        (
            "def on_missing(name) { print(name); 1 }",
            "title()",
            "OortTypeError",
            "not callable",
            "title\n",
        ),
        (
            "def on_missing(name) { print(name); 1 }",
            "unknown()",
            "OortNameError",
            "not defined",
            "",
        ),
        (
            'def title(required) { print("wrong") }',
            "title()",
            "OortTypeError",
            "missing required argument 'required'",
            "",
        ),
        (
            'def title() { print("method"); 1 // 0 }',
            "title()",
            "OortRuntimeError",
            "zero",
            "method\n",
        ),
    ],
)
def test_failed_member_never_retries_outer_or_ordinary(
    target, definition, call, kind, message, output, caplog, capsys
):
    # A valid outer title must not rescue a missing or failing inner one.
    extension = ""
    if definition.startswith("def title"):
        # Both of these would otherwise mask a failure in the selected method.
        definition += '\n    def on_missing(name) { print("retried hook") }'
        extension = 'def Inner.title() { print("retried extension") }'
    code = (
        LIBRARY
        + f"""
class Inner {{
    {definition}
}}
{extension}
@page(Page("outer")) do {{
    section(Inner()) do {{
        print({call})
    }}
}}
"""
    )
    with pytest.raises(CompilerError):
        get_compiler(f"unused -t {target}").run_string(code)
    assert kind in caplog.text and message in caplog.text
    # A failure in the body points at the division. Dispatch failures point
    # at the author's bare call, including the generated attribute read.
    origin = "1 // 0" if kind == "OortRuntimeError" else f"print({call})"
    line = code[: code.index(origin)].count("\n") + 1
    assert f"<string>:{line}:" in caplog.text
    assert capsys.readouterr().out == output


def test_failed_hook_unwinds_and_same_closure_can_retry(target, capsys):
    # Catch in the host. Neither recompiling nor constructing a fresh VM here
    # would reveal a stuck receiver guard, a stale environment or a lost frame.
    code = (
        LIBRARY
        + """
class Proxy {
    def __init__() { this.attempts = 0 }
    def on_missing(name) {
        this.attempts = this.attempts + 1
        print("attempt", this.attempts, name)
        if this.attempts == 1 { return this.missingAgain }
        do() { "recovered" }
    }
}
val proxy = Proxy()
val outer = Page("outer")
val retry = @defer do {
    val before = title()
    val inner = section(proxy) do { title() }
    before + "/" + inner + "/" + title()
}
do() { retry(outer) }
"""
    )
    interpreter = ASTInterpreter(CompilerErrorHandler())
    env = interpreter.env
    ast = build_ast(code)
    if target == "vm":
        callback = BytecodeVM(interpreter).run(compile_module(lower_module(ast)))
    else:
        callback = interpreter.run(ast)
    with interpreter.runtime.activate():
        with pytest.raises(OortAttributeError) as caught:
            interpreter.call_value(callback, [])
        assert "missingAgain" in caught.value.msg
        assert (
            caught.value.position.start_line
            == code[: code.index("this.missingAgain")].count("\n") + 1
        )
        assert capsys.readouterr().out == "attempt 1 title\n"
        assert interpreter.env is env
        assert interpreter._current_method is None
        assert not interpreter._missing_hook_receivers
        for attempt in (2, 3):
            result = interpreter.call_value(callback, [])
            assert result.host_value == "outer/recovered/outer"
            assert capsys.readouterr().out == f"attempt {attempt} title\n"


def test_catch_guard_recovers_outer_receiver_and_retries_inner_hook(run_source, target):
    code = (
        LIBRARY
        + """
class Proxy {
    def __init__() { this.count = 0 }
    def on_missing(name) {
        this.count += 1
        if this.count == 1 { return this.title }
        do() { "child" }
    }
}
val child = Proxy()
@page(Page("outer")) do {
    val name = try { section(child) do { title() } }
    catch (e: Fault) if title() == "outer" {
        print(title(), e.code)
        section(child) do { title() }
    }
    print(title(), name, child.count)
}
"""
    )
    assert run_source(code, target).stdout == "outer fault.attribute\nouter child 2\n"
