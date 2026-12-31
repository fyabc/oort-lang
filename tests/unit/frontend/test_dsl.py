"""OP 0002 finite DSL declarations, hygienic binding and frontend errors."""

from pathlib import Path

import pytest

from oort_lang.diagnostics.error_handler import CompilerErrorHandler
from oort_lang.runtime.interpreter import ASTInterpreter
from oort_lang.semantics.dsl import _OBJECT_NAMES
from tests.helpers import get_compiler

OBJECT = """\
@[Dsl(Pub)]
class Book {
    @[Member]
    def title(x) { x + "!" }
    @[Member(Chapter)]
    def chapter(&cb) { cb(Chapter()) }
}
@[Dsl(Pub)]
class Chapter {
    @[Member]
    def text(x) { x + "?" }
}
@[Builder(book, Book)]
def create(&cb) { cb(Book()) }
"""
CORE = """\
#lang oort-core
@[Dsl(Pub)]
class Chapter {
    @[Member]
    def text(x: String) -> String { x + "?" }
}
@[Dsl(Pub)]
class Book {
    @[Member]
    def title(x: String) -> String { x + "!" }
    @[Member(Chapter)]
    def chapter(cb: (Chapter) -> String) -> String { cb(Chapter()) }
}
@[Builder(book, Book)]
def create(cb: (Book) -> String) -> String { cb(Book()) }
"""


@pytest.mark.parametrize(
    ("library", "target"),
    [
        (OBJECT, "eval"),
        (OBJECT, "vm"),
        (CORE, "eval"),
        (CORE, "vm"),
        (CORE, "tvm"),
    ],
)
def test_receiver_matches_explicit_calls(library, target, capsys):
    code = (
        library
        + """
def helper(x: String) -> String { x + "-" }
val b = "outer"
print(@book() do {
    val full = this
    val a = title(helper(b))
    chapter() do { text(a + full.title("x")) }
})
val compact = @book do {
    val full = this
    val a = title(helper(b))
    chapter do { text(a + full.title("x")) }
}
print(compact)
"""
    )
    get_compiler(f"unused -t {target}").run_string(code)
    assert capsys.readouterr().out == "outer-!x!?\n" * 2


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_scope_barriers_and_evaluation_order(target, capsys):
    code = (
        OBJECT.replace("chapter(&cb)", "chapter(x, &cb)").replace(
            "cb(Chapter())", "print(x)\n cb(Chapter())"
        )
        + """
def helper(x) { print(x)
    x }
def chapter() { "ordinary" }
def text(x) { "helper" }
def use(f) { f() }
def run(create) {
    @book() do {
        this.chapter(title(helper("first"))) do {
            val part = this
            use() do { print(text("x"), this.text("y"), part.text("z")) }
        }
        this.chapter("explicit") do(c) { print(c.text("manual")) }
    }
}
run(0)
"""
    )
    get_compiler(f"unused -t {target}").run_string(code)
    assert capsys.readouterr().out == "first\nfirst!\nhelper y? z?\nexplicit\nmanual?\n"


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_explicit_entry_imports_keep_definition_module(tmp_path: Path, target, capsys):
    for name in ("a", "b"):
        directory = tmp_path / name
        directory.mkdir()
        code = f'print("init-{name}")\n' + OBJECT.replace('x + "!"', f'"{name}" + x')
        (directory / "pub.ort").write_text(code, encoding="utf-8")
    main = tmp_path / "main.ort"
    main.write_text(
        """\
from "./a/pub" import @book as @manual
from "./b/pub" import @book as @other
from "./a/../a/pub.ort" import @book as @manual, @book as @again
def manual() { "local" }
def create() { "wrong factory" }
print(@manual do { title(manual()) })
print(@other() do { title("2") })
print(@again() do { title("3") })
""",
        encoding="utf-8",
    )
    get_compiler(f"unused -t {target}").run_file(main)
    assert capsys.readouterr().out == "init-a\ninit-b\nalocal\nb2\na3\n"


@pytest.mark.parametrize(
    ("code", "message"),
    [
        ("@[Unknown]\nclass C {}", "Compiler attributes"),
        (OBJECT + "def create(x) { 0 }", "unique module binding"),
        (OBJECT + "class Book {}", "Duplicate DSL layer"),
        ("@[Dsl(G)]", "precede a declaration"),
        ("@[Dsl(G)]\n@[Dsl(G)]\nclass C {}", "stacked"),
        ("@[Dsl(G)]\ndef f() {}", "top-level class"),
        ("@[Member]\ndef f() {}", "Compiler attributes"),
        ("@[Dsl(G)]\nclass C { @[Member]\nval x = 1 }", "instance method"),
        ("@[Builder(x, Missing)]\ndef f(&cb) {}", "Unknown initial layer"),
        (OBJECT.replace("Member(Chapter)", "Member(Other)"), "Unknown child layer"),
        (OBJECT.replace("Dsl(Pub)", "Dsl(Other)", 1), "across DSL groups"),
        (OBJECT + "@[Builder(book, Book)]\ndef other(&cb) {}", "Duplicate DSL entry"),
        (OBJECT.replace("chapter(&cb)", "chapter()"), "final callback"),
        (
            OBJECT.replace("def title", "def title() {}\n @[Member]\n def title"),
            "Duplicate DSL operation",
        ),
        (CORE.replace("cb: (Book)", "cb: (Chapter)"), "Expected a (Book) -> R"),
        (OBJECT + "@book()", "requires a trailing"),
        (OBJECT + "@book { 1 }", "requires a trailing"),
        (OBJECT + "@book do(x) { x }", "without parameters"),
        (OBJECT + "@book do { $0 }", "without parameters"),
        (OBJECT + "@other do {}", "Unknown DSL entry"),
        (OBJECT + "@book() do(x) { x }", "without parameters"),
        (OBJECT + "@book() do { $0 }", "without parameters"),
        (OBJECT + '@book() do { super.title("x") }', "super"),
        (OBJECT + "@other() do {}", "Unknown DSL entry"),
        ('from "./x" import @book as manual', "both names"),
        ('from "./x" import book as @manual', "both names"),
        ('#lang oort-core\nfrom "./x" import @book', "Cross-module DSL entries"),
    ],
)
def test_reject_invalid_dsl(code, message, caplog):
    with pytest.raises(SystemExit):
        get_compiler("unused -t vm").run_string(code)
    assert message in caplog.text


@pytest.mark.parametrize("library", [OBJECT, CORE])
@pytest.mark.parametrize(
    ("prefix", "call", "message"),
    [
        ("def title(x) { x }", 'chapter() do { title("x") }', "not the current layer 'Chapter'"),
        ("val title = 2", 'title("x")', "Ambiguous 'title'"),
        ("", 'val title = 1\n title("x")', "Ambiguous 'title'"),
        ("", 'text("x")', "belongs to Chapter"),
    ],
)
def test_conflicts_report_the_original_line(library, prefix, call, message, caplog):
    code = library + prefix + "\n@book() do {\n " + call + "\n}"
    with pytest.raises(SystemExit):
        get_compiler("unused -t vm").run_string(code)
    assert message in caplog.text
    assert f"<string>:{code.count(chr(10))}:" in caplog.text


def test_builtin_collision_only_for_registered_operation(capsys, caplog):
    lib = OBJECT.replace("def title(x)", "def len(x)")
    get_compiler("unused -t vm").run_string(lib + '@book() do { print(this.len("s")) }')
    assert capsys.readouterr().out == "s!\n"
    with pytest.raises(SystemExit):
        get_compiler("unused -t vm").run_string(lib + '@book() do { len("s") }')
    assert "Ambiguous 'len'" in caplog.text


def test_dsl_builtin_names_match_the_runtime():
    installed = ASTInterpreter(CompilerErrorHandler()).builtins_env.values
    assert set(installed) - {"true", "false", "null"} == _OBJECT_NAMES


def test_named_import_aliases_and_explicit_child(tmp_path, capsys, caplog):
    (tmp_path / "lib.ort").write_text(OBJECT + 'def helper() { "helper" }', encoding="utf-8")
    main = tmp_path / "main.ort"
    program = """\
from "./lib" import @book as @manual, helper as chapter
@manual() do {
    this.chapter() do { print(text("ok")) }
}
"""
    main.write_text(program, encoding="utf-8")
    get_compiler("unused -t vm").run_file(main)
    assert capsys.readouterr().out == "ok?\n"
    main.write_text(program.replace("this.chapter", "chapter"), encoding="utf-8")
    with pytest.raises(SystemExit):
        get_compiler("unused -t vm").run_file(main)
    assert "Ambiguous 'chapter'" in caplog.text


@pytest.mark.parametrize(
    ("second", "imports", "message"),
    [
        (OBJECT, 'from "./a" import @book\nfrom "./b" import @book', "Conflicting entry"),
        ('from "./a" import @book', 'from "./b" import @book', "does not declare"),
        ('from "./b" import @book', 'from "./b" import @book', "Circular import detected"),
        (CORE, 'from "./b" import @book', "Cross-dialect DSL entries"),
        (OBJECT, 'from "std/math" import @book', "does not declare '@book'"),
        (OBJECT, 'from "std/unknown" import @book', "Unknown standard library module"),
        (OBJECT, 'import "./b" as b\n@book() do {}', "Unknown DSL entry"),
    ],
)
def test_import_errors_do_not_execute_libraries(tmp_path, second, imports, message, caplog, capsys):
    (tmp_path / "a.ort").write_text('print("loaded")\n' + OBJECT, encoding="utf-8")
    (tmp_path / "b.ort").write_text(second, encoding="utf-8")
    main = tmp_path / "main.ort"
    main.write_text(imports, encoding="utf-8")
    with pytest.raises(SystemExit):
        get_compiler("unused -t vm").run_file(main)
    assert message in caplog.text
    assert not capsys.readouterr().out


@pytest.mark.parametrize("cached", [False, True])
def test_interface_change_rechecks_the_entire_group(tmp_path, capsys, caplog, cached, monkeypatch):
    if cached:
        monkeypatch.setenv("OORT_CACHE_DIR", str(tmp_path / "cache"))
    else:
        monkeypatch.delenv("OORT_CACHE_DIR", raising=False)
    caplog.set_level("INFO")
    library = tmp_path / "pub.ort"
    library.write_text(OBJECT.replace("@[Member]\n    def text", "def text"), encoding="utf-8")
    main = tmp_path / "main.ort"
    main.write_text(
        'from "./pub" import @book\ndef text(x) { x }\n@book() do { print(text(7)) }',
        encoding="utf-8",
    )
    compiler = get_compiler("unused -t vm")
    compiler.run_file(main)
    assert capsys.readouterr().out == "7\n"
    library.write_text(OBJECT, encoding="utf-8")
    with pytest.raises(SystemExit):
        compiler.run_file(main)
    if cached:
        assert compiler.ast_cache.hits == 1
        assert compiler.ast_cache.writes == 3
    assert "main.ort:3:" in caplog.text and "belongs to Chapter" in caplog.text
    assert "pub.ort:" in caplog.text and "Declared on 'Chapter'" in caplog.text
    assert not capsys.readouterr().out


def test_standalone_child_entry_still_knows_sibling_operations(caplog):
    code = (
        OBJECT
        + """
@[Builder(part, Chapter)]
def fragment(&cb) { cb(Chapter()) }
@part() do { title("misplaced") }
"""
    )
    with pytest.raises(SystemExit):
        get_compiler("unused -t vm").run_string(code)
    assert "belongs to Book" in caplog.text


@pytest.mark.parametrize("target", ["eval", "vm", "tvm"])
def test_factory_is_not_captured_by_local_parameter(target, capsys):
    code = (
        CORE
        + """
def run(create: Int) -> String { @book() do { title("good") } }
print(run(42))
"""
    )
    get_compiler(f"unused -t {target}").run_string(code)
    assert capsys.readouterr().out == "good!\n"
