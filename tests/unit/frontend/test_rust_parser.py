"""Worker failures must leave a usable Python parser at the start of the module."""

import logging
import os
import subprocess
import sys
from pathlib import Path

import pytest
from antlr4.tree.Tree import TerminalNodeImpl

from oort_lang.parser import ast_codec
from oort_lang.parser import rust_backend as backend
from oort_lang.parser.ast_builder import ASTBuilder
from oort_lang.parser.grammar.OortParser import OortParser
from oort_lang.source.input_info import FileInputInfo, StringInputInfo
from tests.helpers import get_compiler

# The normal test matrix does not require Java, Rust, or a built worker.
requires_worker = pytest.mark.skipif(
    os.getenv("OORT_PARSER") != "rust", reason="run with OORT_PARSER=rust and the built worker"
)


def test_selection(monkeypatch):
    monkeypatch.delenv("OORT_PARSER", raising=False)
    assert get_compiler("unused").args.parser == "python"
    monkeypatch.setenv("OORT_PARSER", "rust")
    assert get_compiler("unused").args.parser == "rust"
    assert get_compiler("--parser python unused").args.parser == "python"
    monkeypatch.setenv("OORT_PARSER", "unknown")
    with pytest.raises(SystemExit):
        get_compiler("unused")


def test_unavailable_worker_falls_back_once(monkeypatch, tmp_path, capsys, caplog):
    monkeypatch.setenv("OORT_PARSER_BIN", str(tmp_path / "absent"))
    lib = tmp_path / "helper.ort"
    lib.write_text("def twice(x) { x * 2 }", encoding="utf-8")
    main = tmp_path / "main.ort"
    main.write_text('from "./helper" import twice\nprint(twice(21))', encoding="utf-8")
    get_compiler("--parser rust unused").run_file(main)
    assert capsys.readouterr().out == "42\n"
    assert caplog.text.count("Rust parser unavailable") == 1


def test_skip_incomplete_and_oversized(monkeypatch, capsys):
    def unexpected(*args):
        pytest.fail("should not contact worker")

    monkeypatch.setattr(backend.RustParser, "_request", unexpected)
    compiler = get_compiler("unused --parser rust")
    with pytest.raises(SystemExit) as exc:
        compiler.run_string("print(1")
    assert exc.value.code == 1
    monkeypatch.setattr(backend, "_MAX_TOKENS", 2)
    get_compiler("unused --parser rust").run_string("print(1)")
    assert capsys.readouterr().out == "1\n"


@pytest.mark.parametrize(
    "reply",
    [
        "sys.exit(3)",
        "time.sleep(30)",
        "print('broken')",
        "print(json.dumps(['old', seq, None]))",
        "print(json.dumps([key, seq+1, None]))",
        "print(json.dumps([key, seq, [['StartRuleContext',0,1,1,{}],1]]))",
        "print(json.dumps([key, seq, [['UnknownContext',0,1,1,{}],0]]))",
        "n=len(ids); print(json.dumps([key, seq, [['StartRuleContext',0,n-1,n,{}],*range(n)]]))",
    ],
)
def test_worker_failures_do_not_consume_input(monkeypatch, reply, capsys, caplog):
    popen = subprocess.Popen
    workers = []

    def start(command, **kwargs):
        code = "import sys,json,time; key,seq,ids=json.loads(input()); " + reply
        process = popen([sys.executable, "-u", "-c", code], **kwargs)
        workers.append(process)
        return process

    monkeypatch.setenv("OORT_PARSER_BIN", sys.executable)
    monkeypatch.setattr(backend.subprocess, "Popen", start)
    if reply.startswith("time.sleep"):
        monkeypatch.setattr(backend, "_TIMEOUT", 0.2)
    compiler = get_compiler("--parser rust unused")
    compiler.run_string('print("中文", 1 + 2 * 3)')
    assert capsys.readouterr().out == "中文 7\n"
    assert "Rust parser unavailable" in caplog.text
    assert len(workers) == 1 and workers[0].poll() is not None
    assert compiler._rust_parser is None


def snapshot(node):
    if isinstance(node, TerminalNodeImpl):
        return node.symbol.tokenIndex
    fields = {
        k: v.start.tokenIndex if hasattr(v, "getRuleIndex") else getattr(v, "tokenIndex", None)
        for k, v in vars(node).items()
    }
    return (
        type(node).__name__,
        node.start.tokenIndex,
        node.stop.tokenIndex if node.stop else None,
        fields,
        [snapshot(child) for child in node.getChildren()],
    )


@requires_worker
def test_all_examples_have_the_same_tree():
    compiler = get_compiler("unused --parser python")
    worker = backend.RustParser()
    examples = sorted((Path(__file__).resolve().parents[3] / "examples").rglob("*.ort"))
    assert examples
    try:
        for path in examples:
            info = FileInputInfo(path)
            expected = compiler.prepare_parser(info)[0].startRule()
            parser, _ = compiler.prepare_parser(info)
            actual = worker.parse(parser)
            assert actual is not None, path
            assert snapshot(actual) == snapshot(expected), path
            dialect = compiler._resolve_dialect(info)

            actual_ast = ASTBuilder(compiler.error_handler, info, dialect).parse(actual)
            expected_ast = ASTBuilder(compiler.error_handler, info, dialect).parse(expected)
            raw = ast_codec.encode(actual_ast)
            assert raw == ast_codec.encode(expected_ast), path
            restored = ast_codec.decode(info.get_input_stream(), raw)
            assert raw == ast_codec.encode(restored), path
            assert parser.getTokenStream().LA(1) == -1
    finally:
        worker.close()


@requires_worker
def test_same_worker_after_syntax_error():
    compiler = get_compiler("unused")
    worker = backend.RustParser()
    try:
        parser, _ = compiler.prepare_parser(StringInputInfo("val = \nval =\n"))
        assert worker.parse(parser) is None
        assert parser.getTokenStream().index == 0
        assert not compiler.error_handler.has_errors
        process = worker._worker
        for text in ["", 'val 中文 = "𠮷😀"\r\nprint(\r\n中文)\r\n', "f()\n.g()"]:
            parser, _ = compiler.prepare_parser(StringInputInfo(text))
            tree = worker.parse(parser)
            assert tree is not None
            py = compiler.prepare_parser(StringInputInfo(text))[0].startRule()
            assert snapshot(tree) == snapshot(py)
            assert worker._worker is process
    finally:
        worker.close()
    assert process is not None and process.poll() is not None


@requires_worker
def test_success_cannot_silently_fall_back(monkeypatch, tmp_path, capsys):
    lib = tmp_path / "lib.ort"
    lib.write_text("def twice(x) { x * 2 }", encoding="utf-8")
    main = tmp_path / "main.ort"
    main.write_text('from "./lib" import twice\nprint(twice(21))', encoding="utf-8")
    monkeypatch.setattr(OortParser, "startRule", lambda self: pytest.fail("unexpected fallback"))
    directory = str(tmp_path / "cache")
    compiler = get_compiler(["unused", "--parser", "rust", "--cache-dir", directory])
    compiler.run_file(main)
    assert compiler.ast_cache.writes == 2
    python = get_compiler(["unused", "--parser", "python", "--cache-dir", directory])
    python.run_file(main)
    assert python.ast_cache.hits == 2
    compiler.run_string("print(1 + 2 * 3)")
    assert compiler._rust_parser is None
    assert capsys.readouterr().out == "42\n42\n7\n"


@requires_worker
def test_original_diagnostics_once(caplog):
    source = "val = \nval =\n"
    messages = []
    for mode in ["python", "rust"]:
        caplog.clear()
        with caplog.at_level(logging.WARNING), pytest.raises(SystemExit) as exc:
            get_compiler(f"unused --parser {mode} --plain").run_string(source)
        assert exc.value.code == 1
        messages.append([r.getMessage() for r in caplog.records])
    assert messages[0] and messages[0] == messages[1]
