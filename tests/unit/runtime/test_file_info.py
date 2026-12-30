"""OP 0038: metadata is a read-only snapshot, independent of text I/O."""

import errno
import os
import stat
from types import SimpleNamespace
from unittest.mock import patch

import pytest

from oort_lang.runtime.stdlib import io_module


@pytest.fixture(params=["eval", "vm"])
def target(request):
    return request.param


def test_snapshot_and_type_lifetime(target, run_source, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "图.bin").write_bytes(b"\xff\x00")
    source = """\
import "std/io"
from "std/io" import stat as query
val first = query("./图.bin")
io.write_file("图.bin", "文")
val second = io.stat("图.bin")
io.write_file("图.bin", "")
val empty = query("图.bin")
val dir = io.stat(".")
print(first.kind, first.size_bytes, second.size_bytes, empty.size_bytes)
print(dir.kind, dir.size_bytes, type(first) is type(dir))
first
"""
    a = run_source(source, target)
    assert a.stdout == "file 2 3 0\ndirectory null true\n"
    b = run_source('import "std/io"\nio.stat(".")', target)
    assert a.value.type is not b.value.type


def test_stat_queries_once_and_preserves_path(target, run_source):
    # A non-regular file may have a nonzero platform-dependent size.
    special = SimpleNamespace(st_mode=stat.S_IFIFO, st_size=31)
    with patch.object(io_module, "_stat", return_value=special) as query:
        result = run_source(
            'import "std/io"\nval f = io.stat("./pipe/")\nprint(f.kind, f.size_bytes, f.kind)',
            target,
        )
    query.assert_called_once_with("./pipe/")
    assert result.stdout == "other null other\n"


def test_symbolic_links_follow_target(target, run_source, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "target").write_bytes(b"\xff")
    try:
        (tmp_path / "link").symlink_to("target")
        (tmp_path / "broken").symlink_to("missing")
    except (OSError, NotImplementedError) as error:
        pytest.skip(f"cannot create symlinks here: {error}")
    result = run_source(
        """\
import "std/io"
from "std/result" import attempt, Ok, Err
for path in ["broken", "link"] {
    match attempt do { io.stat(path) } {
        Ok(f) => print(f.kind, f.size_bytes)
        Err(e) => print(e.code, e.path)
    }
}
""",
        target,
    )
    assert result.stdout == "io.not_found broken\nfile 1\n"


@pytest.mark.skipif(os.name != "posix", reason="requires POSIX directory permissions")
def test_real_permission_denied(target, run_source, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    parent = tmp_path / "closed"
    parent.mkdir()
    child = parent / "image"
    child.touch()
    mode = stat.S_IMODE(parent.stat().st_mode)
    try:
        parent.chmod(0)
        if os.access(parent, os.X_OK):
            pytest.skip("current user can traverse directories without search permission")
        result = run_source(
            'import "std/io"\nfrom "std/result" import attempt, Err\n'
            'match attempt do { io.stat("closed/image") } { Err(e) => print(e.code) }',
            target,
        )
        assert result.stdout == "io.permission_denied\n"
    finally:
        parent.chmod(mode)


def test_recoverable_failures_and_retry(target, run_source, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    real_stat = io_module._stat

    def query(path):
        if path == "denied":
            raise PermissionError(errno.EACCES, "denied", path)
        if path == "loop":
            raise OSError(errno.ELOOP, "loop", path)
        return real_stat(path)

    with patch.object(io_module, "_stat", side_effect=query):
        result = run_source(
            """\
import "std/io"
from "std/result" import attempt, Ok, Err
for path in ["denied", "loop", "./missing", "./missing"] {
    match attempt do { io.stat(path) } {
        Ok(info) => print(info.kind, info.size_bytes)
        Err(e) => {
            print(e.operation, e.path, e.code)
            if e.code == "io.not_found" { io.write_file(path, "ok") }
        }
    }
}
""",
            target,
        )
    assert result.stdout == (
        "io.stat denied io.permission_denied\n"
        "io.stat loop io.other\n"
        "io.stat ./missing io.not_found\n"
        "file 2\n"
    )


@pytest.mark.parametrize("call", ["stat(path)", "read_file(path)", 'write_file(path, "x")'])
def test_invalid_paths_fail_before_access(target, run_source, call):
    code = f"""\
import "std/io"
import "std/string"
from "std/result" import attempt, Err
for path in ["", "before" + string.chr(0) + "after"] {{
    match attempt do {{ io.{call} }} {{
        Err(e) => print(e.code, e.operation, e.path == path, e.line)
    }}
}}
"""
    with patch.object(io_module, "_stat") as query, patch.object(io_module, "Path") as file:
        result = run_source(code, target)
    query.assert_not_called()
    file.assert_not_called()
    assert result.stdout == f"io.invalid_path io.{call.split('(')[0]} true 5\n" * 2
