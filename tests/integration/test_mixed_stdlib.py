"""Mixed standard modules use isolated manifests, never the release registry."""

import sys
from dataclasses import replace

import pytest

from oort_lang.diagnostics.runtime_errors import OortHostError, OortImportError
from oort_lang.driver.compiler import CompilerError
from oort_lang.runtime.interpreter import ASTInterpreter
from oort_lang.runtime.modules import ModuleLoader
from oort_lang.runtime.stdlib import STANDARD_MODULES
from oort_lang.source.module_name import SourceModule
from oort_lang.source.source_position import SourcePosition
from tests.helpers import get_compiler
from tests.integration.source_sample import RATIO, mixed_sample

OBJECT = pytest.mark.parametrize("target", ["eval", "vm"])
CORE = pytest.mark.parametrize("target", ["eval", "vm", "tvm"])


@pytest.fixture
def mixed(monkeypatch):
    calls = []
    module = mixed_sample(RATIO, calls)
    monkeypatch.setitem(STANDARD_MODULES, module.name, module)
    return module, calls


@OBJECT
@pytest.mark.parametrize("reverse", [True, False])
def test_object_import_order_and_sessions(mixed, reverse, run_source, target):
    module, calls = mixed
    imports = [
        'import "std/integer" as lib',
        'from "std/integer" import double as twice, offset, round_div_even as rounded',
    ]
    if reverse:
        imports.reverse()
    source = (
        '#lang oort-object\nfrom "std/option" import Some, None\n'
        + "\n".join(imports)
        + """
print(lib.offset, twice(offset), lib.double(2))
match rounded(5, 2) { Some(n) => print(n), None => print("bad") }
match lib.round_div_even(7, 2) { Some(n) => print(n), None => print("bad") }
"""
    )
    for count in (1, 2):
        assert run_source(source, target).stdout == "7 14 4\n2\n4\n"
        assert calls == [module.name] * count


@CORE
def test_core_never_builds_host(mixed, run_source, target):
    _, calls = mixed
    source = """#lang oort-core
import "std/integer" as lib
from "std/integer" import round_div_even as rounded
match rounded(5, 2) { Some(n) => print(n), None => print("bad") }
match lib.round_div_even(7, 2) { Some(n) => print(n), None => print("bad") }
"""
    assert run_source(source, target).stdout == "2\n4\n"
    assert calls == []


@CORE
@pytest.mark.parametrize("name", ["offset", "double", "typo"])
@pytest.mark.parametrize("named", [True, False])
def test_core_visibility(mixed, target, name, named, run_source, caplog, capsys):
    _, calls = mixed
    source = (
        f'from "std/integer" import {name} as hidden'
        if named
        else f'import "std/integer" as lib\nprint(lib.{name})'
    )
    with pytest.raises(SystemExit):
        run_source("#lang oort-core\n" + source + "\n", target)
    assert ("does not export" if name == "typo" else "not available in oort-core") in caplog.text
    assert name in caplog.text and "std/integer" in caplog.text
    assert (":2:1:" if named else ":3:") in caplog.text
    assert not calls and not capsys.readouterr().out


@OBJECT
@pytest.mark.parametrize("reverse", [True, False])
def test_reexports_in_diamond(mixed, target, reverse, tmp_path, run_file, monkeypatch):
    module, calls = mixed
    reads = []
    read = SourceModule.read_source

    def snapshot(source):
        reads.append(source.name)
        return read(source)

    monkeypatch.setattr(SourceModule, "read_source", snapshot)
    (tmp_path / "left.ort").write_text(
        '#lang oort-object\nfrom "std/integer" import double as twice, round_div_even as rounded\n',
        encoding="utf-8",
    )
    (tmp_path / "right.ort").write_text(
        '#lang oort-object\nimport "std/integer" as other\n', encoding="utf-8"
    )
    imports = ['from "./left" import twice, rounded', 'from "./right" import other']
    if reverse:
        imports.reverse()
    entry = tmp_path / "main.ort"
    entry.write_text(
        '#lang oort-object\nfrom "std/option" import Some, None\n'
        + "\n".join(imports)
        + """
print(twice(other.offset))
match rounded(9, 2) { Some(n) => print(n), None => print("bad") }
""",
        encoding="utf-8",
    )
    assert run_file(entry, target).stdout == "14\n4\n"
    assert reads == calls == [module.name]


@pytest.mark.parametrize(("dialect", "target"), [("object", "vm"), ("core", "tvm")])
@pytest.mark.parametrize(
    ("change", "message"),
    [
        ("host_repeat", "duplicate export"),
        ("source_repeat", "duplicate export"),
        ("both", "duplicate export"),
        ("bad_kind", "invalid host export kind"),
        ("host_visible", "object-only"),
        ("source_hidden", "shared by both"),
        ("bad_host", "invalid host factory"),
        ("no_factory", "invalid host factory"),
    ],
)
def test_validate_whole_manifest(
    mixed, dialect, target, change, message, monkeypatch, run_source, caplog, capsys
):
    module, calls = mixed
    changes = {
        "host_repeat": {"host_exports": (*module.host_exports, ("double", "constant"))},
        "source_repeat": {"source": replace(RATIO, exports=RATIO.exports * 2)},
        "both": {"host_exports": (("round_div_even", "constant"),)},
        "bad_kind": {"host_exports": (("offset", "unknown"),)},
        "host_visible": {"host": replace(module.host, dialects=RATIO.dialects)},
        "source_hidden": {"source": replace(RATIO, dialects=("oort-core",))},
        "bad_host": {"host": replace(module.host, name="std/other")},
        "no_factory": {"host": replace(module.host, build=None)},
    }
    monkeypatch.setitem(STANDARD_MODULES, module.name, replace(module, **changes[change]))
    with pytest.raises(SystemExit if dialect == "core" else CompilerError):
        run_source(
            f'#lang oort-{dialect}\nfrom "std/integer" import round_div_even\nprint(1)\n', target
        )
    assert message in caplog.text and "std/integer" in caplog.text
    assert not calls and not capsys.readouterr().out


@OBJECT
@pytest.mark.parametrize("indirect", [False, True])
@pytest.mark.parametrize(
    ("problem", "message"),
    [
        ("missing", "Cannot read standard library resource"),
        ("signature", "export mismatch"),
        ("backend", "Cannot load Rust core VM"),
        ("name", "does not export"),
    ],
)
def test_named_host_import_preflights_source(
    mixed, target, problem, message, indirect, tmp_path, run_file, monkeypatch, capsys, caplog
):
    module, calls = mixed
    if problem == "backend":
        monkeypatch.setenv("OORT_CORE_VM", "rust")
        monkeypatch.setitem(sys.modules, "_oort_boundary", None)
    elif problem in ("missing", "signature"):
        source = (
            replace(RATIO, resource="missing.ort")
            if problem == "missing"
            else replace(RATIO, exports=(("round_div_even", "(Int, Float) -> Int"),))
        )
        monkeypatch.setitem(STANDARD_MODULES, module.name, replace(module, source=source))
    name = "typo" if problem == "name" else "double"
    dependency = f'from "std/integer" import {name}'
    if indirect:
        (tmp_path / "via.ort").write_text(f"#lang oort-object\n{dependency}\n", encoding="utf-8")
        dependency = 'import "./via"'
    (tmp_path / "first.ort").write_text('#lang oort-object\nprint("first")\n', encoding="utf-8")
    entry = tmp_path / "main.ort"
    entry.write_text(
        f'#lang oort-object\nimport "./first"\n{dependency}\nprint("main")\n', encoding="utf-8"
    )
    with pytest.raises(CompilerError):
        run_file(entry, target)
    assert message in caplog.text and "std/integer" in caplog.text
    assert ("via.ort:2:1" if indirect else "main.ort:3:1") in caplog.text
    assert not calls and not capsys.readouterr().out


@OBJECT
@pytest.mark.parametrize("problem", ["missing", "extra", "kind", "raise"])
def test_failed_host_is_never_published(
    mixed, target, problem, tmp_path, monkeypatch, caplog, capsys, run_file
):
    module, calls = mixed
    attempts = []
    original = ModuleLoader._load_source

    def observe(loader, path, dialect, position):
        attempts.append((loader, position))
        return original(loader, path, dialect, position)

    def factory(interpreter, name):
        host = module.host.build(interpreter, name)
        if problem == "raise":
            raise ValueError("factory stopped")
        if problem == "missing":
            del host.env.values["double"]
        elif problem == "extra":
            host.env.values["extra"] = host.env.values["offset"]
        else:
            host.env.values["double"] = host.env.values["offset"]
        return host

    invalid = replace(module, host=replace(module.host, build=factory))
    monkeypatch.setitem(STANDARD_MODULES, module.name, invalid)
    monkeypatch.setattr(ModuleLoader, "_load_source", observe)
    (tmp_path / "first.ort").write_text('#lang oort-object\nprint("first")\n', encoding="utf-8")
    entry = tmp_path / "main.ort"
    entry.write_text(
        '#lang oort-object\nimport "./first"\nfrom "std/integer" import round_div_even\nprint("main")\n',
        encoding="utf-8",
    )
    with pytest.raises(CompilerError):
        run_file(entry, target)
    assert capsys.readouterr().out == "first\n"
    assert ("factory stopped" if problem == "raise" else "Host export mismatch") in caplog.text
    assert "main.ort:3:1" in caplog.text and module.name in caplog.text
    [(loader, position)] = attempts
    with pytest.raises(OortImportError, match="failed to initialize"):
        loader.import_module(module.name, position)
    assert calls == [module.name]


@pytest.mark.parametrize("first", ["oort-core", "oort-object"])
def test_one_loader_separates_dialects(mixed, tmp_path, first):
    module, calls = mixed
    compiler = get_compiler("NOT_EXIST -t eval --no-cache")
    interpreter = ASTInterpreter(compiler.error_handler)
    loader = compiler.make_module_loader(interpreter, tmp_path)
    position = SourcePosition.from_location(1, 0, "import")
    with interpreter.runtime.activate():
        initial = loader._load_source(module, first, position)
        assert calls == ([] if first == "oort-core" else [module.name])
        core = loader._load_source(module, "oort-core", position)
        dynamic = loader._load_source(module, "oort-object", position)
        assert initial is (core if first == "oort-core" else dynamic)
        assert set(core.env.values) == {"round_div_even"}
        assert set(dynamic.env.values) == {"round_div_even", "offset", "double"}
        assert core.get("round_div_even") is not dynamic.get("round_div_even")
        assert calls == [module.name]


@OBJECT
def test_unknown_member_is_dynamic(mixed, run_source, target, caplog, capsys):
    module, calls = mixed
    with pytest.raises(CompilerError):
        run_source(
            '#lang oort-object\nimport "std/integer"\nprint("ready")\nprint(integer.unknown)\n',
            target,
        )
    assert "OortAttributeError" in caplog.text
    assert capsys.readouterr().out == "ready\n"
    assert calls == [module.name]


@OBJECT
def test_host_only_import_checks_all_then_initializes_once(mixed, target, run_source):
    module, calls = mixed
    assert (
        run_source(
            '#lang oort-object\nfrom "std/integer" import offset\nprint(offset)\n', target
        ).stdout
        == "7\n"
    )
    assert calls == [module.name]


@OBJECT
@pytest.mark.parametrize("problem", ["missing", "wrong_kind", "extra", "error"])
def test_failed_core_never_publishes_or_builds_host(
    mixed, target, problem, monkeypatch, run_source, caplog, capsys
):
    _, calls = mixed
    run = ModuleLoader._run_core

    def broken(loader, ast, path, env):
        run(loader, ast, path, env)
        if problem == "error":
            raise OortHostError("backend stopped", ast.position)
        if problem == "missing":
            del env.values["round_div_even"]
        elif problem == "extra":
            env.values["extra"] = env.values["round_div_even"]
        else:
            env.values["round_div_even"].value = None

    monkeypatch.setattr(ModuleLoader, "_run_core", broken)
    with pytest.raises(CompilerError):
        run_source('#lang oort-object\nfrom "std/integer" import double\nprint("main")\n', target)
    assert "std/integer" in caplog.text and ":2:1: error[OortImportError]" in caplog.text
    assert ("backend stopped" if problem == "error" else "export") in caplog.text
    assert not calls and not capsys.readouterr().out
