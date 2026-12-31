"""OP 0043: public defaults, static binding and standalone closures."""

from dataclasses import replace

import pytest

from oort_lang.bytecode import (
    build_typed_artifacts,
    link_typed_artifacts,
    read_linked_bundle,
    read_typed_artifact,
    write_linked_bundle,
    write_typed_artifact,
)
from oort_lang.runtime.stdlib import string_module
from scripts.rust_vm_check import DEFAULT_RUST_BIN, _frontend, python_program_stdout, rust_stdout

OBJECT = pytest.mark.parametrize("target", ["eval", "vm"])
CORE = pytest.mark.parametrize("target", ["eval", "vm", "tvm"])

CASES = [
    ("", "", "true true 0"),
    ("", "x", "false false -1"),
    ("abc", "", "true true 0"),
    ("a", "aa", "false false -1"),
    ("aaa", "aa", "true true 0"),
    ("Oort", "oo", "false false -1"),
    ("A😀甲", "😀", "false false 1"),
    ("A😀甲", "甲", "false true 2"),
    ("😀甲", "😀", "true false 0"),
    ("é", "é", "false false -1"),
    ("é😀", "😀", "false true 2"),
]
CALLS = "".join(f'check("{s}", "{p}")\n' for s, p, _ in CASES)
EXPECTED = "".join(f"{result}\n" * 2 for _, _, result in CASES)
CHECK = """{
    val starts = s.startswith
    val ends = s.endswith
    val search = s.find
    print(s.startswith(p), s.endswith(p), s.find(p))
    print(starts(p), ends(p), search(p))
}
"""


@OBJECT
def test_dynamic_methods_and_explicit_module(run_source, target):
    source = 'import "std/string" as m\ndef check(s, p) ' + CHECK + CALLS
    source += "".join(
        f'print(m.startswith("{s}", "{p}"), m.endswith("{s}", "{p}"), m.find("{s}", "{p}"))\n'
        for s, p, _ in CASES
    )
    assert run_source(source, target).stdout == EXPECTED + "".join(f"{r}\n" for _, _, r in CASES)


@CORE
def test_static_methods(run_source, target):
    source = "#lang oort-core\ndef check(s: String, p: String) -> Unit " + CHECK + CALLS
    assert run_source(source, target).stdout == EXPECTED


@CORE
def test_evaluate_once_and_capture_value(run_source, target):
    source = """#lang oort-core
def text() -> String { print("receiver"); "A😀甲" }
def part() -> String { print("argument"); "甲" }
def len(x: String) -> Int { 99 }
def apply(f: (String) -> Int, p: String) -> Int { f(p) }
def capture() -> (String) -> Int {
    var s = text()
    val f = s.find
    s = "甲"
    do(p: String) -> Int { apply(f, p) }
}
print(text().endswith(part()))
val saved = capture()
print(saved(part()), saved("A"))
"""
    assert (
        run_source(source, target).stdout == "receiver\nargument\ntrue\nreceiver\nargument\n2 0\n"
    )


@pytest.mark.parametrize(
    ("code", "error"),
    [
        ('"x".startswith(1)', "Expected String, got Int"),
        ('"x".endswith()', "expects 1 arguments, got 0"),
        ('"x".find("x", "x")', "expects 1 arguments, got 2"),
        ('"x".find(needle="x")', "only accepts positional arguments"),
        ('def bad(s: String) -> Bool { s.find("x") }', "Expected Bool, got Int"),
        ('val f: (String) -> Int = "x".startswith', "Expected (String) -> Int"),
        ('def bad[T](x: T) -> Int { x.find("x") }', "Attribute access"),
        ('"x".upper', "Attribute access"),
        ("[1].find", "Attribute access"),
        ("String.startswith", "Unknown name"),
    ],
)
def test_checker_rejects_before_effects(code, error, run_source, caplog, capsys):
    with pytest.raises(SystemExit):
        run_source('#lang oort-core\nprint("before")\n' + code + "\n", "tvm")
    assert not capsys.readouterr().out
    assert ":3:" in caplog.text
    assert error in caplog.text


@CORE
def test_missing_factory_before_effects(monkeypatch, target, run_source, caplog, capsys):
    bad = replace(string_module.CORE_METHODS, resource="absent.ort")
    monkeypatch.setattr(string_module, "CORE_METHODS", bad)
    with pytest.raises(SystemExit):
        run_source('#lang oort-core\nprint("before")\nprint("x".find("x"))\n', target)
    assert not capsys.readouterr().out
    assert "Cannot read standard library resource" in caplog.text


@pytest.fixture
def entry(tmp_path):
    (tmp_path / "search.ort").write_text(
        """#lang oort-core
def bind(s: String) -> (String) -> Int { s.find }
def matches(s: String) -> Bool { s.startswith("A") and s.endswith("甲") }
""",
        encoding="utf-8",
    )
    path = tmp_path / "main.ort"
    path.write_text(
        """#lang oort-core
import "./search" as lib
val f = lib.bind("A😀甲")
print(lib.matches("A😀甲"), f("甲"), f("A"), f("no"))
""",
        encoding="utf-8",
    )
    return path


@CORE
def test_cross_module_value(entry, target, run_file):
    assert run_file(entry, target).stdout == "true 2 0 -1\n"


@pytest.mark.parametrize("rust", [False, True])
def test_standalone_uses_no_method_table(entry, rust, monkeypatch):
    if rust and not DEFAULT_RUST_BIN.is_file():
        pytest.skip("build the release Rust CLI first")
    # Exercise both the root and dependency factories after relocation.
    with entry.open("a", encoding="utf-8") as out_file:
        out_file.write("def check(s: String, p: String) -> Unit " + CHECK + CALLS)
    compiler, ast, info = _frontend(entry)
    units = compiler._load_typed_entry(ast, info)
    root, modules = build_typed_artifacts(units)
    assert set(modules) == {"main", "search"}
    out = entry.parent / "alone"
    out.mkdir()
    main, dep, bundle = out / "main.obc", out / "search.obc", out / "bundle.obc"
    write_typed_artifact(root, main)
    write_typed_artifact(modules["search"], dep)
    monkeypatch.setattr(string_module, "DEFAULT_METHODS", {})
    program = link_typed_artifacts(read_typed_artifact(main), {"search": read_typed_artifact(dep)})
    write_linked_bundle(program, bundle)
    expected = "true 2 0 -1\n" + EXPECTED
    if rust:
        assert rust_stdout(DEFAULT_RUST_BIN, main, [dep]) == expected
        assert rust_stdout(DEFAULT_RUST_BIN, bundle) == expected
    else:
        assert python_program_stdout(program) == expected
        assert python_program_stdout(read_linked_bundle(bundle)) == expected


@OBJECT
def test_object_extensions_cannot_redirect_core(tmp_path, target, run_file, boundary):
    (tmp_path / "search.ort").write_text(
        """#lang oort-core
def search(s: String) -> Int {
    val f = s.find
    if s.startswith("A") and s.endswith("甲") { f("甲") } else { -1 }
}
""",
        encoding="utf-8",
    )
    main = tmp_path / "main.ort"
    main.write_text(
        """#lang oort-object
import "./search" as lib
def String.startswith(p) { false }
def String.endswith(p) { false }
def String.find(p) { 99 }
val s = "A😀甲"
print(s.startswith("A"), s.endswith("甲"), s.find("甲"))
print(lib.search(s), lib.search("nothing"))
""",
        encoding="utf-8",
    )
    assert run_file(main, target).stdout == "false false 99\n2 -1\n"


def test_erased_bytecode_carries_checked_target(tmp_path, monkeypatch, capsys):
    from oort_lang.bytecode import compile_module
    from oort_lang.bytecode.serialize import read_obc, write_obc
    from oort_lang.diagnostics.error_handler import CompilerErrorHandler
    from oort_lang.hir import lower_module
    from oort_lang.runtime.bytecode_vm import BytecodeVM
    from oort_lang.runtime.interpreter import ASTInterpreter
    from tests.helpers import build_ast

    ast = build_ast('#lang oort-core\nval f = "😀甲".find\nprint(f("甲"))\n')
    monkeypatch.setattr(string_module, "DEFAULT_METHODS", {})
    interpreter = ASTInterpreter(CompilerErrorHandler())
    path = tmp_path / "erased.obc"
    write_obc(compile_module(lower_module(ast)), path)
    with interpreter.runtime.activate():
        BytecodeVM(interpreter).run(read_obc(path))
    assert capsys.readouterr().out == "1\n"


@pytest.mark.parametrize(
    ("old", "new", "error"),
    [
        ("def find(", "def other(", "export mismatch"),
        ("var offset = 0", "var offset = len(text)", "requires a closed factory"),
    ],
)
def test_factory_contract_before_effects(monkeypatch, run_source, capsys, caplog, old, new, error):
    library = string_module.CORE_METHODS
    source = library.read_source().replace(old, new)
    monkeypatch.setattr(type(library), "read_source", lambda self: source)
    with pytest.raises(SystemExit):
        run_source('#lang oort-core\nprint("before")\nprint("abc".find("x"))\n')
    assert not capsys.readouterr().out
    assert error in caplog.text
    assert "Attribute access" not in caplog.text


@OBJECT
def test_method_cannot_cross_as_object_callback(tmp_path, target, run_file, caplog, capsys):
    from oort_lang.driver.compiler import CompilerError

    (tmp_path / "lib.ort").write_text(
        """#lang oort-core
def apply(f: (String) -> Int) -> Int { print("entered"); f("甲") }
""",
        encoding="utf-8",
    )
    main = tmp_path / "main.ort"
    main.write_text(
        '#lang oort-object\nimport "./lib"\nprint(lib.apply("😀甲".find))\n', encoding="utf-8"
    )
    with pytest.raises(CompilerError):
        run_file(main, target)
    assert "entered" not in capsys.readouterr().out
    assert "Boundary guard failed" in caplog.text


@pytest.mark.parametrize(("dialect", "target"), [("core", "tvm"), ("object", "vm")])
def test_cache_tracks_only_modules_embedding_method_bodies(
    tmp_path, monkeypatch, capsys, caplog, dialect, target
):
    from oort_lang.bytecode.typed_cache import TypedArtifactCache
    from oort_lang.driver.compiler import CompilerError
    from oort_lang.source.module_name import SourceModule
    from tests.helpers import get_compiler

    library = string_module.CORE_METHODS
    original = library.read_source()
    changed = original.replace("return offset", "return offset + 10")
    assert changed != original
    dependency = tmp_path / "search.ort"
    dependency.write_text(
        '#lang oort-core\ndef locate(s: String) -> Int { s.find("甲") }\n', encoding="utf-8"
    )
    main = tmp_path / "main.ort"
    main.write_text(
        f'#lang oort-{dialect}\nimport "./search"\nprint(search.locate("A😀甲"))\n',
        encoding="utf-8",
    )
    compiler = get_compiler(["NOT_EXIST", "-t", target, "--cache-dir", str(tmp_path / "cache")])
    observed = []
    load = TypedArtifactCache.load

    def record(cache, unit, dependencies):
        result = load(cache, unit, dependencies)
        observed.append((unit.module_id, result is not None))
        return result

    monkeypatch.setattr(TypedArtifactCache, "load", record)
    snapshots = iter([original, original, changed, original])
    monkeypatch.setattr(SourceModule, "read_source", lambda self: next(snapshots))
    for expected, hit in [(2, False), (2, True), (12, False), (2, True)]:
        observed.clear()
        compiler.run_file(main)
        assert capsys.readouterr().out == f"{expected}\n"
        assert ("search", hit) in observed
        if dialect == "core" and expected == 12:
            assert ("main", True) in observed
    assert compiler.ast_cache.hits >= 3

    def missing(self):
        raise FileNotFoundError(self.resource)

    monkeypatch.setattr(SourceModule, "read_source", missing)
    with pytest.raises((SystemExit, CompilerError)):
        compiler.run_file(main)
    assert not capsys.readouterr().out
    assert "Cannot read standard library resource" in caplog.text
