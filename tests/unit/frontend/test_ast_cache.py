"""The optional disk cache precedes every semantic pass and never stores diagnostics."""

import hashlib
import json
import os
import subprocess
import sys
import zlib

import pytest
from antlr4 import InputStream

from oort_lang.driver.compiler import Compiler, CompilerError
from oort_lang.parser import ast_cache, ast_codec
from oort_lang.parser.ast_cache import AstCache
from oort_lang.parser.rust_backend import RustParser
from oort_lang.source.input_info import FileInputInfo
from tests.helpers import get_compiler


def compiler(tmp_path, *flags):
    return get_compiler(["unused", "--cache-dir", str(tmp_path / "cache"), *flags])


def test_hit_precedes_lexer_and_rechecks_current_module(tmp_path, monkeypatch, capsys):
    main = tmp_path / "main.ort"
    main.write_bytes(
        b"\xef\xbb\xbf#lang oort-core\r\ndef id[T](x: T) -> T { x }\r\nprint(id(42))\r\n"
    )
    first = compiler(tmp_path, "--parser", "python", "-t", "vm")
    first.run_file(main)
    assert first.ast_cache.writes == 1

    def no_parse(*args):
        pytest.fail("cache hit should not lex or start a parser")

    monkeypatch.setattr(Compiler, "prepare_parser", no_parse)
    monkeypatch.setattr(RustParser, "_request", no_parse)
    second = compiler(tmp_path, "--parser", "rust", "-t", "tvm")
    second.run_file(main)
    second.run_file(main)
    assert second.ast_cache.hits == 2
    assert capsys.readouterr().out == "42\n" * 3


def test_rust_failure_caches_successful_python_retry(tmp_path, monkeypatch, capsys):
    main = tmp_path / "main.ort"
    main.write_text('print("中文")', encoding="utf-8")
    monkeypatch.setenv("OORT_PARSER_BIN", str(tmp_path / "missing"))
    first = compiler(tmp_path, "--parser", "rust")
    first.run_file(main)
    assert first.ast_cache.writes == 1
    second = compiler(tmp_path, "--parser", "python")
    second.run_file(main)
    assert second.ast_cache.hits == 1
    assert capsys.readouterr().out == "中文\n" * 2


def test_snapshot_and_content_invalidation(tmp_path, monkeypatch, capsys):
    path = tmp_path / "main.ort"
    path.write_text("print(1)", encoding="utf-8")
    stat = path.stat()
    original = FileInputInfo.get_input_stream

    def snapshot(info):
        stream = original(info)
        path.write_text("print(2)", encoding="utf-8")
        os.utime(path, ns=(stat.st_atime_ns, stat.st_mtime_ns))
        return stream

    c = compiler(tmp_path)
    with monkeypatch.context() as patch:
        patch.setattr(FileInputInfo, "get_input_stream", snapshot)
        c.run_file(path)
    c.run_file(path)
    assert c.ast_cache.writes == 2
    monkeypatch.setattr(ast_cache, "_frontend_id", lambda: b"new operators")
    c.run_file(path)
    assert c.ast_cache.writes == 3
    assert capsys.readouterr().out == "1\n2\n2\n"


def test_relocation_and_deleted_import(tmp_path, caplog, capsys):
    c = compiler(tmp_path)
    for n in (1, 2):
        folder = tmp_path / str(n)
        folder.mkdir()
        main = folder / "main.ort"
        main.write_bytes(b'from "./dep" import n\r\nprint(n)\r\n')
        dep = folder / "dep.ort"
        dep.write_text(f"val n = {n}", encoding="utf-8")
        c.run_file(main)
    assert c.ast_cache.hits == 1
    assert capsys.readouterr().out == "1\n2\n"
    dep.unlink()
    with pytest.raises(CompilerError):
        c.run_file(main)
    assert f"{main}:1:" in caplog.text


def test_no_cached_warnings_or_syntax_errors(tmp_path, caplog):
    path = tmp_path / "main.ort"
    for _ in range(2):
        caplog.clear()
        path.write_text("val d = {}", encoding="utf-8")
        compiler(tmp_path).run_file(path)
        assert "empty Dict" in caplog.text
        path.write_text("val d = (", encoding="utf-8")
        with pytest.raises(SystemExit):
            compiler(tmp_path).run_file(path)
    assert not list(tmp_path.rglob("*.ast"))


def test_structural_validation_and_source_ranges(tmp_path):
    path = tmp_path / "source.ort"
    path.write_bytes('val 名 = "𠮷"\r\nprint(名)'.encode())
    c = compiler(tmp_path)
    c.run_file(path)
    stream = FileInputInfo(path).get_input_stream()
    raw = ast_cache._payload(next(tmp_path.rglob("*.ast")))
    assert str(tmp_path).encode() not in raw
    tree = ast_codec.decode(stream, raw)
    assert tree.position.filename == str(path)
    assert tree.body.statements[1].position.start_line == 2
    assert tree.body.statements[1].position.start_column == 0
    assert ast_codec.encode(tree) == raw
    rows, root = json.loads(raw)
    for damaged in (
        [rows, ["UnknownNode", *root[1:]]],
        [rows, ["ModuleNode", [-1, 0], *root[2:]]],
        [rows, root[:-1]],
        [rows, [*root, 123]],
        [rows, [root[0], root[1], False]],
        [[[1, 0, 99999, 0]], root],
    ):
        with pytest.raises((ValueError, KeyError)):
            ast_codec.decode(stream, json.dumps(damaged).encode())


def test_damaged_or_oversize_entry_is_replaced(tmp_path, monkeypatch, capsys):
    path = tmp_path / "main.ort"
    path.write_text("print(7)", encoding="utf-8")
    c = compiler(tmp_path)
    c.run_file(path)
    cached = next(tmp_path.rglob("*.ast"))
    pristine = cached.read_bytes()
    cached.write_bytes(pristine[:25])
    c.run_file(path)
    assert cached.read_bytes() == pristine
    monkeypatch.setattr(ast_cache, "_MAX_RAW", 4096)
    blob = zlib.compress(b" " * 4097)
    cached.write_bytes(hashlib.sha256(cached.stem.encode() + blob).digest() + blob)
    c.run_file(path)
    assert cached.read_bytes() == pristine
    c.run_file(path)
    assert c.ast_cache.hits == 1
    assert capsys.readouterr().out == "7\n" * 4


@pytest.mark.parametrize("target", ["vm", "tvm"])
def test_unavailable_cache_is_not_fatal(tmp_path, capsys, target):
    path = tmp_path / "main.ort"
    path.write_text("#lang oort-core\nprint(42)", encoding="utf-8")
    (tmp_path / "cache").write_bytes(b"occupied")
    compiler(tmp_path, "-t", target).run_file(path)
    assert capsys.readouterr().out == "42\n"
    assert (tmp_path / "cache").read_bytes() == b"occupied"


def test_prune_lru_and_versioned_cleanup(tmp_path):
    cache = AstCache(tmp_path)
    path = tmp_path / "main.ort"
    files = []
    for number in (1, 2):
        text = f"print({number})"
        path.write_text(text, encoding="utf-8")
        get_compiler(["unused", "--cache-dir", str(tmp_path)]).run_file(path)
        files.append(cache.path_for(InputStream(text), "oort-object"))
    old, new = files
    os.utime(old, (1, 1))
    cache.max_size = new.stat().st_size
    cache.prune()
    assert not old.exists() and new.exists()
    unrelated = new.with_name("note.ast")
    unrelated.write_bytes(b"preserve")
    assert cache.clean() == 1
    assert unrelated.read_bytes() == b"preserve"


def test_concurrent_processes(tmp_path):
    path = tmp_path / "main.ort"
    path.write_text("print(42)", encoding="utf-8")
    root = tmp_path / "cache"
    args = [
        sys.executable,
        "-m",
        "oort_lang",
        "--cache-dir",
        str(root),
        "--parser",
        "python",
        str(path),
    ]
    processes = [
        subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        for _ in range(3)
    ]
    for process in processes:
        assert process.communicate(timeout=30) == ("42\n", "")
        assert process.returncode == 0
    assert len([p for p in root.rglob("*") if p.is_file()]) == 1
    c = compiler(tmp_path)
    c.run_file(path)
    assert c.ast_cache.hits == 1
