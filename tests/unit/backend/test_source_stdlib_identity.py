"""S0 experiment: can a source library coexist with a file of the same name?

The frontend sees ordinary files. Only the typed units and import edges are
relabeled, so this tests the artifact boundary, not a new import spelling.
"""

from dataclasses import replace

import pytest

from oort_lang.bytecode import (
    build_typed_artifacts,
    build_typed_program,
    read_linked_bundle,
    write_linked_bundle,
    write_typed_artifact,
)
from oort_lang.diagnostics.syntax_errors import UnsupportedSyntax
from scripts.rust_vm_check import DEFAULT_RUST_BIN, _frontend, python_program_stdout, rust_stdout

FILE_ID = "std/integer"
RESOURCE_ID = "std//integer"  # Experimental opaque ID, never a filesystem path.


def units_for(tmp_path, *, resource_id=RESOURCE_ID, local_name="local"):
    (tmp_path / "std").mkdir()
    (tmp_path / "std/integer.ort").write_text(
        f"#lang oort-core\ndef {local_name}() -> Int {{ 11 }}\n", encoding="utf-8"
    )
    (tmp_path / "candidate.ort").write_text(
        "#lang oort-core\ndef round_div_even() -> Int { 22 }\n", encoding="utf-8"
    )
    main = tmp_path / "main.ort"
    main.write_text(
        '#lang oort-core\nimport "./std/integer" as file\nimport "./candidate" as lib\n'
        f"print(file.{local_name}(), lib.round_div_even())\n",
        encoding="utf-8",
    )
    compiler, ast, info = _frontend(main)
    units = compiler._load_typed_entry(ast, info)
    assert {u.module_id for u in units} == {FILE_ID, "candidate", "main"}

    def remap(name):
        return resource_id if name == "candidate" else name

    return tuple(
        replace(
            unit,
            module_id=remap(unit.module_id),
            imports=tuple(replace(i, module_id=remap(i.module_id)) for i in unit.imports),
        )
        for unit in units
    )


def test_public_path_alone_collides_with_file(tmp_path):
    units = units_for(tmp_path, resource_id=FILE_ID)
    with pytest.raises(UnsupportedSyntax, match="Duplicate typed module id 'std/integer'"):
        build_typed_artifacts(units)


def test_distinct_module_ids_still_need_distinct_global_symbols(tmp_path):
    units = units_for(tmp_path, local_name="round_div_even")
    with pytest.raises(UnsupportedSyntax, match="Typed function name collision: 'round_div_even'"):
        build_typed_program(units)


def test_bundle_preserves_both_origins(tmp_path):
    path = tmp_path / "linked.obc"
    write_linked_bundle(build_typed_program(units_for(tmp_path)), path)
    program = read_linked_bundle(path)
    assert program.interface is not None
    assert set(program.interface.owners) == {FILE_ID, RESOURCE_ID}
    assert python_program_stdout(program) == "11 22\n"


@pytest.mark.skipif(not DEFAULT_RUST_BIN.is_file(), reason="build release oort-vm first")
def test_rust_bundle_and_native_linker_preserve_both_origins(tmp_path):
    units = units_for(tmp_path)
    path = tmp_path / "linked.obc"
    write_linked_bundle(build_typed_program(units), path)
    assert rust_stdout(DEFAULT_RUST_BIN, path) == "11 22\n"

    root, modules = build_typed_artifacts(units)
    paths = {}
    for index, artifact in enumerate(modules.values()):
        out = tmp_path / f"module-{index}.obc"
        write_typed_artifact(artifact, out)
        paths[artifact.module_id] = out
    entry = paths.pop(root.module_id)
    assert rust_stdout(DEFAULT_RUST_BIN, entry, list(paths.values())) == "11 22\n"
