"""A directory is either published in full or left untouched."""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import patch

import pytest

from oort_lang.driver.compiler import CompilerError
from oort_lang.runtime.stdlib.directory import create_tree


@pytest.fixture(params=["eval", "vm"])
def target(request, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    return request.param


def test_tree(target, run_source, tmp_path):
    (tmp_path / "源").write_bytes(b"\xff\x00")
    result = run_source(
        r"""import "std/io"
import "std/path"
import "std/string"
val texts = {: "文/稿.md": "甲\n乙" :}
print(io.create_tree("父/新", texts, {: "卡面": "源" :}))
print(io.create_tree("父/新", {: "新稿": "x" :}, {:}))
print(string.join(io.list_dir("父/新"), ","))
print(path.relative(path.resolve("父/新/文"), "父"))
print(string.is_alnum("甲0"), string.is_alnum("甲-"), string.is_alnum(""))
""",
        target,
    )
    assert result.stdout == "true\nfalse\n卡面,文\n新/文\ntrue false false\n"
    assert (tmp_path / "父/新/文/稿.md").read_bytes() == "甲\n乙".encode()
    assert (tmp_path / "父/新/卡面").read_bytes() == b"\xff\x00"


def test_failed_copy_and_invalid_names(target, run_source, tmp_path):
    result = run_source(
        """import "std/io"
for name in ["../逃逸", "/absolute", ".", "a/../b", "./same"] {
    try { io.create_tree("out", {: name: "1" :}, {: "same": "source" :}) }
    catch (e: OperationError) { print(e.code) }
}
try { io.create_tree("父/新", {: "a": "x" :}, {: "b": "missing" :}) }
catch (e: OperationError) { print(e.code, e.operation, e.path) }
try { io.list_dir("missing") }
catch (e: OperationError) { print(e.code, e.operation) }
""",
        target,
    )
    assert result.stdout == (
        "io.invalid_path\n" * 5 + "io.not_found io.create_tree 父/新\nio.not_found io.list_dir\n"
    )
    assert not list(tmp_path.iterdir())


def test_failed_write(target, run_source, tmp_path):
    original = Path.open

    def interrupted(path, *args, **kwargs):
        if path.name == "second":
            assert path.with_name("first").is_file()
            raise PermissionError("interrupted")
        return original(path, *args, **kwargs)

    with patch.object(Path, "open", interrupted):
        result = run_source(
            """import "std/io"
try { io.create_tree("edition", {: "first": "A", "second": "B" :}, {:}) }
catch (e: OperationError) { print(e.code, e.operation) }
""",
            target,
        )
    assert result.stdout == "io.permission_denied io.create_tree\n"
    assert not list(tmp_path.iterdir())


@pytest.mark.parametrize(
    "expr",
    [
        "list_dir(42)",
        'create_tree("out", [], {:})',
        'create_tree("out", {: "file": false :}, {:})',
        'create_tree("out", {:}, {: "file": 1 :})',
    ],
)
def test_invalid_types(target, expr, run_source, tmp_path):
    with pytest.raises(CompilerError):
        run_source(f'import "std/io"\nio.{expr}', target)
    assert not list(tmp_path.iterdir())


def test_exclusive_install(tmp_path):
    empty = tmp_path / "empty"
    empty.mkdir()
    assert not create_tree(empty, {Path("x"): "X"}, {})
    assert not list(empty.iterdir())
    dest = tmp_path / "out"

    def publish(n):
        return create_tree(dest, {Path("a"): str(n), Path("b"): str(n)}, {})

    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(publish, range(8)))
    assert sum(results) == 1
    assert {p.read_text(encoding="utf-8") for p in dest.iterdir()} == {str(results.index(True))}
    assert set(tmp_path.iterdir()) == {empty, dest}
