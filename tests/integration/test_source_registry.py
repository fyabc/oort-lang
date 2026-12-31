"""S1b: exercise the standard path with an isolated resource registration."""

import sys
from dataclasses import replace

import pytest

from oort_lang.bytecode import (
    build_typed_artifacts,
    build_typed_program,
    read_linked_bundle,
    read_typed_artifact,
    write_linked_bundle,
    write_typed_artifact,
)
from oort_lang.bytecode.typed_cache import TypedArtifactCache
from oort_lang.driver.compiler import CompilerError
from oort_lang.runtime.stdlib import STANDARD_MODULES
from oort_lang.source.module_name import SourceModule
from scripts.rust_vm_check import DEFAULT_RUST_BIN, _frontend, python_program_stdout, rust_stdout
from tests.helpers import get_compiler
from tests.integration.source_sample import RATIO, mixed_sample

BOTH = pytest.mark.parametrize(
    ("dialect", "target"),
    [("core", "eval"), ("core", "vm"), ("core", "tvm"), ("object", "eval"), ("object", "vm")],
)
LIBRARY = """#lang oort-core
def helper() -> Int { 20 }
def value() -> Int { helper() + 2 }
"""


@pytest.fixture
def registered(monkeypatch):
    monkeypatch.setitem(STANDARD_MODULES, RATIO.name, RATIO)
    return RATIO


@BOTH
def test_packaged_source(registered, dialect, target, run_source):
    option = 'from "std/option" import Some, None\n' if dialect == "object" else ""
    source = f"""#lang oort-{dialect}
{option}import "std/integer"
from "std/integer" import round_div_even as rounded
match integer.round_div_even(-7, 2) {{ Some(x) => print(x), None => print("bad") }}
match rounded(5, 0) {{ Some(x) => print(x), None => print("undefined") }}
"""
    assert run_source(source, target).stdout == "-4\nundefined\n"


@BOTH
def test_prelude_not_exported(registered, dialect, target, run_source, caplog):
    with pytest.raises(SystemExit if dialect == "core" else CompilerError):
        run_source(f'#lang oort-{dialect}\nfrom "std/integer" import Some\n', target)
    assert ":2:1: error[" in caplog.text
    assert "Module 'std/integer' does not export 'Some'" in caplog.text


@pytest.fixture(params=["source", "mixed"])
def collision(registered, tmp_path, monkeypatch, request):
    library = replace(registered, exports=(("helper", "() -> Int"), ("value", "() -> Int")))
    if request.param == "mixed":
        library = mixed_sample(library, [])
    monkeypatch.setitem(STANDARD_MODULES, library.name, library)
    reads = []

    def read(module):
        reads.append(module.name)
        return LIBRARY

    monkeypatch.setattr(SourceModule, "read_source", read)
    (tmp_path / "std").mkdir()
    (tmp_path / "std/integer.ort").write_text(LIBRARY.replace("20", "9"), encoding="utf-8")
    return tmp_path / "main.ort", reads


def write_collision(entry, dialect, reverse):
    imports = ['import "std/integer" as lib', 'import "./std/integer" as file']
    if reverse:
        imports.reverse()
    entry.write_text(
        f"#lang oort-{dialect}\n"
        + "\n".join(imports)
        + """
from "std/integer" import value as standard
from "./std/integer" import value as local
print(file.value(), lib.value(), local(), standard())
""",
        encoding="utf-8",
    )


@BOTH
@pytest.mark.parametrize("reverse", [False, True])
def test_same_file_and_function_names(collision, dialect, target, reverse, run_file):
    entry, reads = collision
    write_collision(entry, dialect, reverse)
    assert run_file(entry, target).stdout == "11 22 11 22\n"
    assert reads == ["std/integer"]


@pytest.mark.parametrize("target", ["tvm", "eval", "vm"])
def test_diamond_uses_one_snapshot(collision, target, run_file):
    entry, reads = collision
    for name in ("left", "right"):
        (entry.parent / f"{name}.ort").write_text(
            '#lang oort-core\nfrom "std/integer" import value as v\n'
            f"def {name}() -> Int {{ v() }}\n",
            encoding="utf-8",
        )
    entry.write_text(
        '#lang oort-core\nfrom "./left" import left\nfrom "./right" import right\n'
        "print(left(), right())\n",
        encoding="utf-8",
    )
    assert run_file(entry, target).stdout == "22 22\n"
    assert reads == ["std/integer"]


@pytest.mark.parametrize("native", [False, True])
def test_artifact_identity_and_bindings(collision, native):
    if native and not DEFAULT_RUST_BIN.is_file():
        pytest.skip("build release oort-vm first")
    entry, reads = collision
    write_collision(entry, "core", True)
    compiler, ast, info = _frontend(entry)
    units = compiler._load_typed_entry(ast, info)
    assert reads == ["std/integer"]
    assert {u.module_id for u in units} == {"main", "std/integer", "std//integer"}
    root, modules = build_typed_artifacts(units)
    paths = {}
    for i, artifact in enumerate(modules.values()):
        path = entry.parent / f"{i}.obc"
        write_typed_artifact(artifact, path)
        assert read_typed_artifact(path).exports == artifact.exports
        paths[artifact.module_id] = path
    bundle = entry.with_suffix(".obc")
    write_linked_bundle(build_typed_program(units), bundle)
    if native:
        main = paths.pop(root.module_id)
        assert rust_stdout(DEFAULT_RUST_BIN, main, list(paths.values())) == "11 22 11 22\n"
        assert rust_stdout(DEFAULT_RUST_BIN, bundle) == "11 22 11 22\n"
    else:
        program = read_linked_bundle(bundle)
        assert set(program.interface.owners) == {"std/integer", "std//integer"}
        assert python_program_stdout(program) == "11 22 11 22\n"


@pytest.mark.parametrize(
    ("dialect", "target", "error"),
    [
        ("core", "tvm", SystemExit),
        ("object", "vm", CompilerError),
    ],
)
@pytest.mark.parametrize(
    ("change", "message"),
    [
        ({"resource": "assets/missing.ort"}, "Cannot read standard library resource"),
        ({"package": "_missing_oort_package"}, "Cannot read standard library resource"),
        ({"definition": "oort-object"}, "must define an oort-core module"),
        ({"dialects": ()}, "is not available"),
        ({"name": "std/mismatch"}, "Invalid standard library registration"),
        ({"exports": ()}, "export mismatch"),
        ({"exports": (("round_div_even", "(Float, Int) -> Option[Int]"),)}, "export mismatch"),
        ({"exports": RATIO.exports * 2}, "export mismatch"),
    ],
)
def test_invalid_registration_never_falls_back(
    registered, tmp_path, monkeypatch, dialect, target, error, change, message, caplog, capsys
):
    monkeypatch.setitem(STANDARD_MODULES, registered.name, replace(registered, **change))
    (tmp_path / "std").mkdir()
    (tmp_path / "std/integer.ort").write_text(LIBRARY, encoding="utf-8")
    entry = tmp_path / "main.ort"
    entry.write_text(f'#lang oort-{dialect}\nimport "std/integer"\nprint(42)\n', encoding="utf-8")
    with pytest.raises(error):
        get_compiler(f"NOT_EXIST -t {target}").run_file(entry)
    assert message in caplog.text
    assert "std/integer" in caplog.text
    assert capsys.readouterr().out == ""


@pytest.mark.parametrize(
    ("source", "message"),
    [
        ("#lang oort-object\ndef value() { 3 }", "must define an oort-core module"),
        ('#lang oort-core\nimport "./missing"', "non-generic top-level functions"),
        ('#lang oort-core\nprint("unexpected")', "non-generic top-level functions"),
        ("#lang oort-core\nval n = 1", "non-generic top-level functions"),
        ("#lang oort-core\ndef f(x: Int) { x }", "non-generic top-level functions"),
        ("#lang oort-core\ndef f[T](x: T) -> T { x }", "non-generic top-level functions"),
        (LIBRARY + "def extra() -> Int { 3 }", "export mismatch"),
        ("#lang oort-core\ndef value() -> Int { false }", "Failed to compile"),
        ("#lang oort-core\ndef broken(", "Failed to compile"),
    ],
)
def test_invalid_source(collision, monkeypatch, source, message, run_source, caplog, capsys):
    monkeypatch.setattr(SourceModule, "read_source", lambda self: source)
    with pytest.raises(SystemExit):
        run_source('#lang oort-core\nimport "std/integer"\n', "tvm")
    assert message in caplog.text
    assert "std/integer" in caplog.text
    assert capsys.readouterr().out == ""


@pytest.mark.parametrize("target", ["eval", "vm"])
@pytest.mark.parametrize("via", [None, "object", "core"])
@pytest.mark.parametrize("problem", ["missing", "unknown", "bad_export", "bad_body"])
def test_preflight_before_any_initializer(
    registered, tmp_path, monkeypatch, target, via, problem, caplog, capsys
):
    if problem == "unknown":
        monkeypatch.delitem(STANDARD_MODULES, registered.name)
    elif problem == "missing":
        module = replace(registered, resource="assets/missing.ort")
        monkeypatch.setitem(STANDARD_MODULES, module.name, module)
    elif problem == "bad_body":
        monkeypatch.setattr(SourceModule, "read_source", lambda self: LIBRARY.replace("20", "true"))
    dependency = (
        'from "std/integer" import absent' if problem == "bad_export" else 'import "std/integer"'
    )
    if via:
        (tmp_path / "second.ort").write_text(f"#lang oort-{via}\n{dependency}\n", encoding="utf-8")
        dependency = 'import "./second"'
    (tmp_path / "first.ort").write_text('#lang oort-object\nprint("leaked")\n', encoding="utf-8")
    entry = tmp_path / "main.ort"
    entry.write_text(
        f'#lang oort-object\nimport "./first"\n{dependency}\nprint("entry")\n', encoding="utf-8"
    )
    with pytest.raises(CompilerError):
        get_compiler(f"NOT_EXIST -t {target}").run_file(entry)
    assert capsys.readouterr().out == ""
    assert "std/integer" in caplog.text
    assert ("second.ort:2:1" if via else "main.ort:3:1") in caplog.text
    if problem == "bad_body":
        assert "std/integer:2:" in caplog.text


@pytest.mark.parametrize("target", ["eval", "vm"])
@pytest.mark.parametrize(
    ("backend", "module", "label"),
    [("rust", "_oort_boundary", "Rust"), ("python", "oort_lang.bytecode.typed_vm", "Python")],
)
def test_preflight_missing_backend(
    collision, target, monkeypatch, backend, module, label, caplog, capsys
):
    entry, _ = collision
    (entry.parent / "first.ort").write_text(
        '#lang oort-object\nprint("leaked")\n', encoding="utf-8"
    )
    entry.write_text(
        '#lang oort-object\nimport "./first"\nimport "std/integer"\n', encoding="utf-8"
    )
    monkeypatch.setenv("OORT_CORE_VM", backend)
    monkeypatch.setitem(sys.modules, module, None)
    with pytest.raises(CompilerError):
        get_compiler(f"NOT_EXIST -t {target}").run_file(entry)
    assert capsys.readouterr().out == ""
    assert f"Cannot load {label} core VM" in caplog.text


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_preflight_preserves_initialization_order(collision, target, run_file):
    entry, reads = collision
    (entry.parent / "first.ort").write_text('#lang oort-object\nprint("first")\n', encoding="utf-8")
    (entry.parent / "second.ort").write_text(
        '#lang oort-object\nfrom "std/integer" import value\nimport "./first"\nprint(value())\n',
        encoding="utf-8",
    )
    (entry.parent / "third.ort").write_text(
        '#lang oort-core\nimport "std/integer"\nprint("core")\n', encoding="utf-8"
    )
    entry.write_text(
        '#lang oort-object\nimport "./first"\nimport "./second"\nimport "./third"\n'
        'import "std/integer"\nprint("last")\n',
        encoding="utf-8",
    )
    assert run_file(entry, target).stdout == "first\n22\ncore\nlast\n"
    assert reads == ["std/integer"]


@pytest.mark.parametrize(
    ("dialect", "target"), [("core", "tvm"), ("object", "eval"), ("object", "vm")]
)
def test_body_edit_relinks_with_warm_file_cache(collision, dialect, target, monkeypatch, capsys):
    entry, _ = collision
    wrapper = entry.parent / "wrapper.ort"
    wrapper.write_text(
        '#lang oort-core\nimport "std/integer"\ndef answer() -> Int { integer.value() }\n',
        encoding="utf-8",
    )
    entry.write_text(
        f'#lang oort-{dialect}\nfrom "./wrapper" import answer\nprint(answer())\n', encoding="utf-8"
    )
    compiler = get_compiler(["NOT_EXIST", "-t", target, "--cache-dir", str(entry.parent / "cache")])
    hits = []
    load = TypedArtifactCache.load

    def record(cache, unit, dependencies):
        artifact = load(cache, unit, dependencies)
        if artifact is not None:
            hits.append(unit.module_id)
        return artifact

    monkeypatch.setattr(TypedArtifactCache, "load", record)
    sources = iter([LIBRARY, LIBRARY, LIBRARY.replace("20", "30")])
    monkeypatch.setattr(SourceModule, "read_source", lambda self: next(sources))
    for warm, expected in [(False, "22"), (True, "22"), (True, "32")]:
        hits.clear()
        before = compiler.ast_cache.hits
        compiler.run_file(entry)
        assert capsys.readouterr().out == f"{expected}\n"
        assert (compiler.ast_cache.hits > before) == warm
        assert ("wrapper" in hits) == warm
        assert "std//integer" not in hits
    assert not list(sources)
