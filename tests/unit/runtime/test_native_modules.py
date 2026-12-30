#! /usr/bin/env python

"""Import behavior for trusted native standard-library modules."""

from pathlib import Path

import pytest

from oort_lang.driver.compiler import CompilerError
from tests.helpers import get_compiler


def _write(root: Path, name: str, text: str) -> Path:
    path = root / name
    path.write_text(text, encoding="utf-8")
    return path


def _run(main: Path):
    return get_compiler(["NOT_EXIST", "-t", "eval"]).run_file(main)


def test_import_and_from_native_module(tmp_path, run_file):
    main = _write(
        tmp_path,
        "main.ort",
        """\
import "std/math"
from "std/math" import sqrt
import "std/string" as text
print(math.floor(math.sqrt(10)))
print(sqrt(9))
print(text.upper("oort"))
""",
    )

    assert run_file(main).stdout == "3\n3.0\nOORT\n"


def test_native_module_is_cached_per_session(tmp_path, run_file):
    main = _write(
        tmp_path,
        "main.ort",
        """\
import "std/math" as first
import "std/math" as second
print(first is second)
""",
    )

    assert run_file(main).stdout == "true\n"


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_standard_bare_and_relative_imports_have_separate_identities(tmp_path, run_file, target):
    _write(tmp_path, "math.ort", 'var marker = "local"\n')
    (tmp_path / "std").mkdir()
    _write(tmp_path / "std", "math.ort", 'var marker = "subdir"\n')
    _write(tmp_path, "lib.ort", 'import "std/math" as exported\n')
    main = _write(
        tmp_path,
        "main.ort",
        """\
import "std/math"
import "math" as project
import "./math" as local_math
import "./std/math" as subdir
from "lib" import exported
print(math.floor(math.sqrt(10)))
print(project.marker, subdir.marker)
print(project is local_math, math is exported, math is subdir)
""",
    )

    assert run_file(main, target).stdout == "3\nlocal subdir\ntrue true false\n"


@pytest.mark.parametrize("target", ["eval", "vm"])
@pytest.mark.parametrize("name", ["math", "os", "string", "io", "result"])
def test_old_names_use_search_paths_without_standard_aliases(tmp_path, target, name):
    extra = tmp_path / "extra"
    extra.mkdir()
    _write(extra, name + ".ort", "val marker = 42\n")
    main = _write(tmp_path, "main.ort", f'from "{name}" import marker\nmarker\n')
    compiler = get_compiler(["NOT_EXIST", "-t", target, "-I", str(extra)])
    assert compiler.run_file(main) == 42


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_unknown_standard_module_does_not_load_user_file(tmp_path, caplog, target):
    (tmp_path / "std").mkdir()
    _write(tmp_path / "std", "missing.ort", 'print("loaded")\n')
    main = _write(tmp_path, "main.ort", 'import "std/missing"\n')
    with pytest.raises(CompilerError):
        get_compiler(["NOT_EXIST", "-t", target]).run_file(main)
    assert "Unknown standard library module 'std/missing'." in caplog.text
    assert "Searched:" not in caplog.text


def test_missing_native_export_is_reported(tmp_path, caplog):
    main = _write(tmp_path, "main.ort", 'from "std/math" import nope\n')

    with pytest.raises(CompilerError):
        _run(main)
    assert "does not export 'nope'" in caplog.text


def test_native_module_from_string_input(tmp_path, monkeypatch, capsys):
    monkeypatch.chdir(tmp_path)
    get_compiler(["NOT_EXIST", "-t", "eval"]).run_string(
        'import "std/math"\nprint(math.floor(math.sqrt(10)))\n'
    )

    assert capsys.readouterr().out == "3\n"
