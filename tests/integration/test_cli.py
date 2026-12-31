#! /usr/bin/env python

"""End-to-end command-line tests."""

import subprocess
import sys
from pathlib import Path

import pytest

from oort_lang import __version__
from oort_lang.driver.main import main


def _run_cli(monkeypatch, argv: list[str]) -> int:
    monkeypatch.setattr(sys, "argv", ["oort", *argv])
    with pytest.raises(SystemExit) as exc_info:
        main()
    return exc_info.value.code


def test_cmd_uses_vm_by_default(monkeypatch, capsys):
    assert _run_cli(monkeypatch, ["-c", "print(42)"]) == 0
    captured = capsys.readouterr()
    assert captured.out == "42\n"


def test_eval_target_still_available_as_fallback(monkeypatch, capsys):
    assert _run_cli(monkeypatch, ["-t", "eval", "-c", "print(42)"]) == 0
    assert capsys.readouterr().out == "42\n"


def test_file_input(monkeypatch, capsys, tmp_path):
    src = tmp_path / "hello.ort"
    src.write_text('print("hello")\n', encoding="utf-8")
    assert _run_cli(monkeypatch, [str(src)]) == 0
    assert capsys.readouterr().out == "hello\n"


def test_print_ast_target(monkeypatch, capsys):
    assert _run_cli(monkeypatch, ["-t", "ast", "-c", "print(1)"]) == 0
    out = capsys.readouterr().out
    assert "Module" in out
    assert "Call" in out


def test_vm_target_executes_supported_program(monkeypatch, capsys):
    source = """\
def fib(n) {
    if n <= 1: return n
    fib(n - 1) + fib(n - 2)
}
print(fib(10))
"""
    assert _run_cli(monkeypatch, ["-t", "vm", "-c", source]) == 0
    assert capsys.readouterr().out == "55\n"


@pytest.mark.parametrize("options", [["-t", "registers"], ["--explain-registers"]])
def test_register_report_does_not_run_code(monkeypatch, capsys, options):
    source = 'def f(xs) { len(xs) }\nprint("should not run")'
    assert _run_cli(monkeypatch, [*options, "-c", source]) == 0
    out, err = capsys.readouterr()
    assert not err
    assert "should not run" not in out
    assert "f @ <string>:1:1: 3/256 slots = frame 3 + workspace 0" in out
    assert "requests=4 (parameters=1, locals=0, temporaries=3)" in out
    assert "widest input 2 at Call" in out
    assert "<main> @ " in out


@pytest.mark.parametrize("target", ["vm", "bc"])
def test_register_report_does_not_change_stdout(monkeypatch, capsys, target):
    args = ["-t", target, "-c", "print(42)"]
    assert _run_cli(monkeypatch, args) == 0
    expected, err = capsys.readouterr()
    assert not err
    assert _run_cli(monkeypatch, ["--explain-registers", *args]) == 0
    out, err = capsys.readouterr()
    assert out == expected
    assert "<main> @ <string>:1:1" in err


def test_register_report_vm_includes_imports(monkeypatch, capsys, tmp_path):
    lib = tmp_path / "helper.ort"
    lib.write_text("def twice(x) { x * 2 }", encoding="utf-8")
    main = tmp_path / "main.ort"
    main.write_text('from "./helper" import twice\nprint(twice(21))', encoding="utf-8")
    assert _run_cli(monkeypatch, ["--explain-registers", "-t", "vm", str(main)]) == 0
    out, err = capsys.readouterr()
    assert out == "42\n"
    assert "twice @ " in err and "helper.ort:1:1" in err
    assert "main.ort:1:1" in err


@pytest.mark.parametrize("target", ["eval", "hir", "thir", "tbc", "tvm"])
def test_register_report_rejects_other_backends(monkeypatch, capsys, target):
    assert _run_cli(monkeypatch, ["--explain-registers", "-t", target, "-c", "1"]) == 2
    assert "--explain-registers requires" in capsys.readouterr().err


def test_bytecode_target_prints_disassembly(monkeypatch, capsys):
    source = """\
def f(a) { a + 1 }
print(f(2))
"""
    assert _run_cli(monkeypatch, ["-t", "bc", "-c", source]) == 0
    out = capsys.readouterr().out
    assert "Proto <main>" in out
    assert "Proto f" in out
    assert "DEF_FUN" in out
    assert "CALL" in out


def test_bytecode_target_rejects_unsupported_syntax(monkeypatch, caplog):
    source = "...\n"
    assert _run_cli(monkeypatch, ["-t", "bc", "-c", source]) != 0
    assert "HIR backend does not support ellipsis" in caplog.text


@pytest.mark.parametrize(
    ("source", "message"),
    [
        ("'1", "Unterminated string literal"),
        ('"""abc', "Unterminated triple-quoted string literal"),
        ("r'x", "Unterminated string literal"),
        ("\\", "Invalid character '\\\\' (U+005C)"),
        ("`", "Invalid character '`' (U+0060)"),
    ],
)
def test_lexer_error_reports_oort_diagnostic(monkeypatch, caplog, source, message):
    # The source cannot be tokenized. The failure must surface as an Oort
    # diagnostic naming the category and position — not as a raw ANTLR
    # console message — and the process must exit non-zero.
    assert _run_cli(monkeypatch, ["-c", source]) != 0
    assert f"error[OortSyntaxError]: {message}" in caplog.text
    assert "<string>:1:" in caplog.text


@pytest.mark.parametrize(
    ("source", "message", "position"),
    [
        ("{: '1':", "'{:' was never closed", "<string>:1:1:"),
        ("(1 + 2", "'(' was never closed", "<string>:1:1:"),
        ("[1, 2", "'[' was never closed", "<string>:1:1:"),
        ("if true { print(1)", "'{' was never closed", "<string>:1:9:"),
        ("def f( {}", "'(' was never closed", "<string>:1:6:"),
        ("]", "Unmatched ']'", "<string>:1:1:"),
        ("}", "Unmatched '}'", "<string>:1:1:"),
        (")", "Unmatched ')'", "<string>:1:1:"),
    ],
)
def test_delimiter_error_points_at_the_bracket(monkeypatch, caplog, source, message, position):
    # Broken bracket pairs must point at the bracket itself (Python-style
    # "'X' was never closed" / "Unmatched 'X'"), not wherever the parser
    # happened to give up.
    assert _run_cli(monkeypatch, ["-c", source]) != 0
    assert f"error[OortSyntaxError]: {message}" in caplog.text
    assert position in caplog.text


@pytest.mark.parametrize(
    ("source", "hint"),
    [
        ("val _ = {1, 2}", "Did you mean a Set literal '{. item, ... .}'?"),
        ("val _ = {1: 2}", "Did you mean a Dict literal '{: key: value :}'?"),
        ("val _ = {1: 2, 3: 4}", "Did you mean a Dict literal '{: key: value :}'?"),
    ],
)
def test_brace_literal_hint(monkeypatch, caplog, source, hint):
    # Python habits (`{1, 2}` / `{1: 2}`) parse as code blocks; the parser
    # error alone is confusing, so a warning suggests Oort's delimiters.
    assert _run_cli(monkeypatch, ["-c", source]) != 0
    assert "OortSyntaxWarning" in caplog.text
    assert hint in caplog.text


def test_brace_literal_hint_not_fired_for_code_blocks(monkeypatch, caplog):
    # A one-line block wrapping a call (commas nested in parentheses) parses
    # fine and must stay silent; statement keywords are not literal bodies.
    assert _run_cli(monkeypatch, ["-c", "def g(a, b) { a }\nval _ = { g(1, 2) }"]) == 0
    assert _run_cli(monkeypatch, ["-c", "val x = 1\nif true { print(x) }"]) == 0
    assert "OortSyntaxWarning" not in caplog.text


def test_print_ast_with_metadata(monkeypatch, capsys):
    assert _run_cli(monkeypatch, ["-t", "astm", "-c", "print(1)"]) == 0
    out = capsys.readouterr().out
    assert "Module" in out
    assert "[Metadata]" in out


def test_parse_error_exits_nonzero(monkeypatch, caplog):
    assert _run_cli(monkeypatch, ["-c", "print("]) != 0
    assert "OortSyntaxError" in caplog.text


def test_version(monkeypatch, capsys):
    assert _run_cli(monkeypatch, ["--version"]) == 0
    assert f"Oort {__version__}" in capsys.readouterr().out


def test_core_dialect_runs(monkeypatch, capsys):
    source = "#lang oort-core\ndef f(x: Int) -> Int { x + 1 }\nprint(f(1))\n"
    assert _run_cli(monkeypatch, ["-c", source]) == 0
    assert capsys.readouterr().out == "2\n"


def test_core_type_error_exits_nonzero(monkeypatch, caplog):
    source = "#lang oort-core\nvar x: Bool = 1\n"
    assert _run_cli(monkeypatch, ["-c", source]) != 0
    assert "TypeCheckError" in caplog.text


def test_core_ast_target_skips_checking(monkeypatch, capsys):
    source = "#lang oort-core\nvar x: Bool = 1\n"
    assert _run_cli(monkeypatch, ["-t", "ast", "-c", source]) == 0
    assert "VarDecl" in capsys.readouterr().out


def test_core_astm_shows_types(monkeypatch, capsys):
    source = "#lang oort-core\nvar x = 1\nprint(x)\n"
    assert _run_cli(monkeypatch, ["-t", "astm", "-c", source]) == 0
    assert "type='Int'" in capsys.readouterr().out


def test_core_astm_shows_class_types(monkeypatch, capsys):
    source = """#lang oort-core
class C {
    val x: Int = 1
}
val c = C()
"""
    assert _run_cli(monkeypatch, ["-t", "astm", "-c", source]) == 0
    out = capsys.readouterr().out
    assert "ClassDef" in out
    assert "type='C'" in out


def test_core_astm_shows_collection_types(monkeypatch, capsys):
    source = """#lang oort-core
val xs = [1, 2]
val pair = (1, true)
"""
    assert _run_cli(monkeypatch, ["-t", "astm", "-c", source]) == 0
    out = capsys.readouterr().out
    assert "type='List[Int]'" in out
    assert "type='Tuple[Int, Bool]'" in out


def test_core_astm_shows_float_and_string_types(monkeypatch, capsys):
    source = """\
#lang oort-core
val x = 1.5
val s = "a" + "b"
"""
    assert _run_cli(monkeypatch, ["-t", "astm", "-c", source]) == 0
    out = capsys.readouterr().out
    assert "type='Float'" in out
    assert "type='String'" in out


def test_core_astm_shows_inferred_function_return_types(monkeypatch, capsys):
    source = """\
#lang oort-core
def add(a: Int, b: Int) { a + b }
def show(n: Int) { print(n) }
val inc = do(x: Int) { x + 1 }
"""
    assert _run_cli(monkeypatch, ["-t", "astm", "-c", source]) == 0
    out = capsys.readouterr().out
    assert "type='(Int, Int) -> Int'" in out
    assert "type='(Int) -> Unit'" in out
    assert "type='(Int) -> Int'" in out


def test_core_astm_shows_inferred_method_return_types(monkeypatch, capsys):
    source = """\
#lang oort-core
class C {
    val x: Int = 1
    def get() { this.x }
    def bump() { this.get() + 1 }
}
"""
    assert _run_cli(monkeypatch, ["-t", "astm", "-c", source]) == 0
    out = capsys.readouterr().out
    assert "type='() -> Int'" in out


def test_core_module_import_from_file(monkeypatch, capsys, tmp_path):
    (tmp_path / "lib.ort").write_text(
        "#lang oort-core\ndef add(a: Int, b: Int) -> Int { a + b }\n",
        encoding="utf-8",
    )
    main = tmp_path / "main.ort"
    main.write_text(
        '#lang oort-core\nfrom "./lib" import add\nprint(add(2, 3))\n',
        encoding="utf-8",
    )
    assert _run_cli(monkeypatch, [str(main)]) == 0
    assert capsys.readouterr().out == "5\n"


def test_relative_import_from_file(monkeypatch, capsys, tmp_path):
    (tmp_path / "lib.ort").write_text("var value = 21\n", encoding="utf-8")
    main = tmp_path / "main.ort"
    main.write_text('import "./lib"\nprint(lib.value * 2)\n', encoding="utf-8")

    assert _run_cli(monkeypatch, [str(main)]) == 0
    assert capsys.readouterr().out == "42\n"


def test_module_path_option(monkeypatch, capsys, tmp_path):
    libs = tmp_path / "libs"
    libs.mkdir()
    (libs / "extra.ort").write_text("var value = 7\n", encoding="utf-8")
    main = tmp_path / "main.ort"
    main.write_text('import "extra"\nprint(extra.value)\n', encoding="utf-8")

    assert _run_cli(monkeypatch, ["-I", str(libs), str(main)]) == 0
    assert capsys.readouterr().out == "7\n"


def test_vm_module_path_option(monkeypatch, capsys, tmp_path):
    libs = tmp_path / "libs"
    libs.mkdir()
    (libs / "extra.ort").write_text(
        "var value = 11\ndef double(x) { x * 2 }\n",
        encoding="utf-8",
    )
    main = tmp_path / "main.ort"
    main.write_text(
        'import "extra"\nfrom "extra" import double\nprint(extra.value, double(3))\n',
        encoding="utf-8",
    )

    assert _run_cli(monkeypatch, ["-t", "vm", "-I", str(libs), str(main)]) == 0
    assert capsys.readouterr().out == "11 6\n"


def test_typed_cache_stats_and_clean(monkeypatch, capsys, tmp_path):
    (tmp_path / "lib.ort").write_text(
        "#lang oort-core\ndef add(a: Int, b: Int) -> Int { a + b }\n",
        encoding="utf-8",
    )
    main = tmp_path / "main.ort"
    main.write_text(
        '#lang oort-core\nfrom "./lib" import add\nprint(add(2, 3))\n',
        encoding="utf-8",
    )
    cache_dir = tmp_path / "cache"

    assert _run_cli(monkeypatch, ["-t", "tvm", "--cache-dir", str(cache_dir), str(main)]) == 0
    assert capsys.readouterr().out == "5\n"

    assert _run_cli(monkeypatch, ["--cache-dir", str(cache_dir), "--cache-stats"]) == 0
    assert "cache: 2 entries" in capsys.readouterr().err

    assert _run_cli(monkeypatch, ["--cache-dir", str(cache_dir), "--cache-clean"]) == 0
    assert "cache: removed 4 file(s)" in capsys.readouterr().err
    assert not list(cache_dir.rglob("*.obc"))


def test_cache_max_size_option_is_wired(monkeypatch, capsys, tmp_path):
    lib = tmp_path / "lib.ort"
    lib.write_text(
        "#lang oort-core\ndef add(a: Int, b: Int) -> Int { a + b }\n",
        encoding="utf-8",
    )
    main = tmp_path / "main.ort"
    main.write_text(
        '#lang oort-core\nfrom "./lib" import add\nprint(add(2, 3))\n',
        encoding="utf-8",
    )
    cache_dir = tmp_path / "cache"

    assert (
        _run_cli(
            monkeypatch,
            ["-t", "tvm", "--cache-dir", str(cache_dir), "--cache-max-size", "1", str(main)],
        )
        == 0
    )
    assert capsys.readouterr().out == "5\n"
    assert _run_cli(monkeypatch, ["--cache-dir", str(cache_dir), "--cache-stats"]) == 0
    assert "cache: 1 entries" in capsys.readouterr().err


def test_cache_env_var_supplies_directory(monkeypatch, capsys, tmp_path):
    (tmp_path / "lib.ort").write_text(
        "#lang oort-core\ndef add(a: Int, b: Int) -> Int { a + b }\n",
        encoding="utf-8",
    )
    main = tmp_path / "main.ort"
    main.write_text(
        '#lang oort-core\nfrom "./lib" import add\nprint(add(2, 3))\n',
        encoding="utf-8",
    )
    cache_dir = tmp_path / "cache"
    monkeypatch.setenv("OORT_CACHE_DIR", str(cache_dir))

    assert _run_cli(monkeypatch, ["-t", "tvm", str(main)]) == 0
    assert capsys.readouterr().out == "5\n"

    assert _run_cli(monkeypatch, ["--cache-stats"]) == 0
    assert "cache: 2 entries" in capsys.readouterr().err
    assert _run_cli(monkeypatch, ["--cache-stats", "--no-cache"]) != 0


def test_cache_maintenance_requires_cache_dir(monkeypatch, tmp_path):
    monkeypatch.setenv("OORT_CACHE_DIR", "")
    assert _run_cli(monkeypatch, ["--cache-stats"]) != 0


def test_import_failure_exits_nonzero(monkeypatch, caplog, tmp_path):
    main = tmp_path / "main.ort"
    main.write_text('import "./missing"\n', encoding="utf-8")

    assert _run_cli(monkeypatch, [str(main)]) != 0
    assert "Cannot find module './missing'" in caplog.text


def test_print_ast_shows_import(monkeypatch, capsys, tmp_path):
    main = tmp_path / "main.ort"
    main.write_text('import "./lib" as l\n', encoding="utf-8")

    assert _run_cli(monkeypatch, ["-t", "ast", str(main)]) == 0
    assert "ImportStmt(module_path='./lib', alias='l')" in capsys.readouterr().out


def _run_repl_subprocess(stdin: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-m", "oort_lang"],
        input=stdin,
        check=False,
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=60,
    )


def test_repl_piped_input_evaluates_and_eof_exits_cleanly():
    proc = _run_repl_subprocess("1 + 2\nprint(4)\n")
    assert proc.returncode == 0
    assert "Out[0]: 3" in proc.stdout
    assert "4\n" in proc.stdout
    assert "Traceback" not in proc.stdout
    assert "Traceback" not in proc.stderr


def test_repl_piped_multiline_input():
    proc = _run_repl_subprocess("var xs = [\n1,\n2,\n]\nprint(xs[1])\n")
    assert proc.returncode == 0
    assert "2\n" in proc.stdout
    assert "Traceback" not in proc.stderr


def test_repl_piped_error_recovers():
    proc = _run_repl_subprocess("1 +\nprint(7)\n")
    assert proc.returncode == 0
    assert "7\n" in proc.stdout
    assert "Traceback" not in proc.stdout
    assert "Traceback" not in proc.stderr


def test_repl_empty_piped_input_exits_zero():
    proc = _run_repl_subprocess("")
    assert proc.returncode == 0
    assert "Traceback" not in proc.stderr


def test_repl_incomplete_input_at_eof_reports_syntax_error():
    proc = _run_repl_subprocess("print(\n")
    assert proc.returncode == 0
    # Diagnostics go to stderr; the REPL prompt stays on stdout.
    combined = proc.stdout + proc.stderr
    assert "OortSyntaxError" in combined
    assert "was never closed" in combined
    assert "print(" in combined
    assert "Traceback" not in proc.stdout
    assert "Traceback" not in proc.stderr


def test_print_ast_with_metadata_accepts_import(monkeypatch, capsys, tmp_path):
    main = tmp_path / "main.ort"
    main.write_text('from "./lib" import value\n', encoding="utf-8")

    assert _run_cli(monkeypatch, ["-t", "astm", str(main)]) == 0
    assert "ImportFromStmt(module_path='./lib', names=[value])" in capsys.readouterr().out


def test_core_enum_match_eval(monkeypatch, capsys):
    source = "#lang oort-core\nenum E { A, B(x: Int) }\nprint(match B(3) { A => 0, B(v) => v })\n"
    assert _run_cli(monkeypatch, ["-c", source]) == 0
    assert capsys.readouterr().out == "3\n"


def test_core_enum_match_astm(monkeypatch, capsys):
    source = "#lang oort-core\nenum E { A }\nval x = match A { A => 1 }\n"
    assert _run_cli(monkeypatch, ["-t", "astm", "-c", source]) == 0
    out = capsys.readouterr().out
    assert "EnumDef" in out
    assert "MatchExpr" in out
    assert "type='Int'" in out


def test_core_astm_hides_prelude(monkeypatch, capsys):
    source = (
        "#lang oort-core\n"
        "val a: Option[Int] = Some(1)\n"
        "print(match a { Some(v) => v, None => 0 })\n"
    )
    assert _run_cli(monkeypatch, ["-t", "astm", "-c", source]) == 0
    out = capsys.readouterr().out
    assert "type='Option[Int]'" in out
    assert "EnumDef(name='Option')" not in out
    assert "EnumDef(name='Result')" not in out


@pytest.mark.parametrize(
    ("source", "message"),
    [
        ("print(None)", "Name 'None' is not defined (did you mean 'null'?)"),
        ("print(True)", "Name 'True' is not defined (did you mean 'true'?)"),
        ("val x = self", "Name 'self' is not defined (did you mean 'this'?)"),
        # Operators: the VM rejects these at compile time (subset boundary)
        # while the interpreter reports them at runtime, so the prefixes
        # differ; assert the did-you-mean suffix common to both backends.
        ("print(1 && 2)", "(did you mean 'and'?)"),
        ("print(!true)", "(did you mean 'not'?)"),
    ],
)
def test_habit_name_and_operator_suggestions(monkeypatch, caplog, source, message):
    # Python spellings of built-ins and boolean operators get a suffix
    # suggesting the Oort spelling.
    assert _run_cli(monkeypatch, ["-c", source]) != 0
    assert message in caplog.text


def test_habit_name_suggestion_also_on_vm(monkeypatch, caplog):
    assert _run_cli(monkeypatch, ["-t", "vm", "-c", "print(None)"]) != 0
    assert "did you mean 'null'?" in caplog.text


def test_empty_brace_hint_on_valid_program(monkeypatch, caplog):
    # `val d = {}` parses (an empty block evaluates to null) but is almost
    # certainly a mistyped empty Dict/Set: warn while still exiting zero.
    assert _run_cli(monkeypatch, ["-c", "val d = {}"]) == 0
    assert "Did you mean an empty Dict '{:}' or Set '{.}'?" in caplog.text


@pytest.mark.parametrize(
    ("source", "hint"),
    [
        ("// comment\nprint(1)", "Did you mean a comment? Comments start with '#';"),
        ("var i = 0\ni++", "Oort has no postfix '++'; use += 1."),
        ("val f = lambda(x): x", "'lambda' is not a keyword"),
        ("if x = 1 { }", "did you mean '==' in the condition?"),
    ],
)
def test_habit_hints(monkeypatch, caplog, source, hint):
    assert _run_cli(monkeypatch, ["-c", source]) != 0
    assert "OortSyntaxWarning" in caplog.text
    assert hint in caplog.text


def test_habit_hints_not_fired_for_valid_code(monkeypatch, caplog):
    source = """\
class D {}
def D.operator "++"(other) { 2 }
def f() {}
val xs = {. 1 .}
val d = {: "a": 1 :}
print(f(), xs, d)
"""
    assert _run_cli(monkeypatch, ["-c", source]) == 0
    assert "OortSyntaxWarning" not in caplog.text


def test_plain_output_has_no_ansi_and_keeps_messages_together():
    proc = subprocess.run(
        [sys.executable, "-m", "oort_lang", "--plain", "-c", "if true { print(1)"],
        capture_output=True,
        text=True,
        timeout=30,
        check=False,
    )
    assert proc.returncode != 0
    # Plain output is uncolored; the message must stay contiguous.
    combined = proc.stdout + proc.stderr
    assert "'{' was never closed" in combined
    assert "\x1b[" not in combined
    assert "Traceback" not in proc.stderr


def test_color_always_forces_ansi():
    proc = subprocess.run(
        [sys.executable, "-m", "oort_lang", "--color", "always", "-c", "if true { print(1)"],
        capture_output=True,
        text=True,
        timeout=30,
        check=False,
    )
    assert proc.returncode != 0
    assert "\x1b[" in proc.stderr


@pytest.mark.parametrize(
    ("source", "message"),
    [
        ("{.5}", "Unmatched '}': expected '.}' to close '{.'"),
        ("{: 'a': 1}", "Unmatched '}': expected ':}' to close '{:'"),
        ("(]", "Unmatched ']': expected ')' to close '('"),
    ],
)
def test_mismatched_delimiter_pairs(monkeypatch, caplog, source, message):
    # When a closer does not match the pending opener, name the closer the
    # opener expects (Python 3.12 pairs closing/opening objects the same way).
    assert _run_cli(monkeypatch, ["-c", source]) != 0
    assert message in caplog.text


def test_leading_dot_float_is_rejected(monkeypatch, caplog):
    # PointFloat requires a digit before the point (OP 0021): `.5` is a
    # parse error with a did-you-mean hint; `0.5`/`1.5e3` stay valid.
    assert _run_cli(monkeypatch, ["-c", "val x = .5"]) != 0
    assert "Leading-dot floats are not supported; did you mean '0.5'?" in caplog.text


def test_float_literals_with_integer_part_stay_valid(monkeypatch, caplog):
    assert (
        _run_cli(monkeypatch, ["-c", "val a = 0.5\nval b = 1.5e3\nval c = 2e3\nprint(a, b, c)"])
        == 0
    )
    assert "OortSyntaxWarning" not in caplog.text


_ANIMALS = """\
#lang oort-core
class Animal {}
class Dog < Animal {}
"""


@pytest.mark.parametrize("opts", [["-t", "types"], ["--explain-types"]])
def test_type_explanation_context_and_alias(monkeypatch, capsys, opts):
    source = (
        _ANIMALS
        + """\
val animals: List[Animal] = [Dog()]
val alias: List[Animal] = animals
print(12345)
"""
    )
    assert _run_cli(monkeypatch, [*opts, "-c", source]) == 0
    captured = capsys.readouterr()
    assert "<string>:4:5: declare animals: List[Animal]" in captured.out
    assert "context: new List[Animal] literal" in captured.out
    assert "accept: expected Animal, got Dog (subtype)" in captured.out
    assert "accept: expected List[Animal], got List[Animal]" in captured.out
    assert "type check complete" in captured.out
    assert "12345" not in captured.out
    assert captured.err == ""


@pytest.mark.parametrize(
    ("code", "explanation"),
    [
        (
            "val x: List[Animal] = dogs",
            "List element [invariant, requires equal types]: expected Animal, got Dog",
        ),
        ("val x: Set[Animal] = keys", "Set element [invariant"),
        ("val x: Dict[Animal, Dog] = table", "Dict key [invariant"),
        ("val x: Dict[Dog, Animal] = table", "Dict value [invariant"),
        ("val x: Tuple[List[Animal], Int] = pair", "List element [invariant"),
        ("enum Bad[out T] { Pack(xs: List[T]) }", "T declared covariant in invariant position"),
        (
            "val x = if true { dogs } else { animals }",
            "join if: List[Dog] + List[Animal] -> incompatible",
        ),
        (
            "enum Box[T] { Pack(xs: List[T]) }\n"
            "val x = if true { Pack(dogs) } else { Pack(animals) }",
            "Box argument 1 [invariant, requires equal types]",
        ),
    ],
)
def test_type_explanation_rejection_preserves_diagnostic(
    monkeypatch, capsys, caplog, code, explanation
):
    source = (
        _ANIMALS
        + """\
val dogs = [Dog()]
val animals: List[Animal] = []
val keys = {. Dog() .}
val table = {: Dog(): Dog() :}
val pair = (dogs, 1)
"""
        + code
    )
    assert _run_cli(monkeypatch, ["-c", source]) == 1
    diagnostic = caplog.messages.copy()
    assert "TypeCheckError" in caplog.text
    assert capsys.readouterr().out == ""
    caplog.clear()
    assert _run_cli(monkeypatch, ["--explain-types", "-c", source]) == 1
    out = capsys.readouterr().out
    assert "infer dogs: List[Dog]" in out
    assert explanation in out
    assert "type check complete" not in out
    assert caplog.messages == diagnostic


def test_type_explanation_inference(monkeypatch, capsys):
    source = (
        _ANIMALS
        + """\
def pick(flag: Bool) { if flag { Dog() } else { Animal() } }
val x: Option[Int] = Some(1)
pick(true)
"""
    )
    assert _run_cli(monkeypatch, ["-t", "types", "-c", source]) == 0
    out = capsys.readouterr().out
    assert "join if: Dog + Animal -> Animal" in out
    assert "infer return pick: Animal" in out
    assert "context Some: Option[Int]" in out
    assert "infer expression: Animal" in out
    assert "specialize" not in out


def test_type_explanation_conflicting_bindings(monkeypatch, capsys):
    source = """\
#lang oort-core
def choose[T](x: T, y: T) -> T { x }
val q = choose(1, true)
"""
    assert _run_cli(monkeypatch, ["-t", "types", "-c", source]) == 1
    out = capsys.readouterr().out
    assert "unify choose argument 1: T ~ Int -> T=Int" in out
    assert "conflict for T: expected Int, got Bool" in out
    assert "substitute choose" not in out
    assert "infer q" not in out


@pytest.mark.parametrize("target", ["thir", "tbc"])
def test_type_explanation_specializations_match_dump(monkeypatch, capsys, target):
    source = str(Path(__file__).parents[2] / "examples/08_core/08_24_generic_functions.ort")
    assert _run_cli(monkeypatch, ["-t", "types", source]) == 0
    check = capsys.readouterr().out
    assert "List[List[T]] ~ List[List[Int]] -> T=Int" in check
    assert "substitute depth[T=Int]: (List[List[Int]]) -> Int" in check
    assert "specialize" not in check
    assert _run_cli(monkeypatch, ["-t", target, source]) == 0
    baseline = capsys.readouterr()
    assert baseline.err == ""
    assert _run_cli(monkeypatch, ["--explain-types", "-t", target, source]) == 0
    dump = capsys.readouterr()
    assert dump.out == baseline.out
    assert "unify depth" in dump.err
    for kind in ("Int", "String"):
        prefix = f"specialize count_all[{kind}] -> "
        assert dump.err.count(prefix) == 1
        symbol = dump.err.split(prefix)[1].splitlines()[0]
        assert symbol in dump.out
        assert f"reuse count_all[{kind}] -> {symbol}" in dump.err


def test_type_explanation_import_location(monkeypatch, capsys, tmp_path):
    lib = tmp_path / "lib.ort"
    lib.write_text("#lang oort-core\ndef f() -> Int { val n = 1\n n }\n", encoding="utf-8")
    entry = tmp_path / "main.ort"
    entry.write_text('#lang oort-core\nfrom "./lib" import f\nval i = f()\n', encoding="utf-8")
    assert _run_cli(monkeypatch, ["-t", "types", str(entry)]) == 0
    out = capsys.readouterr().out
    assert "lib.ort:2:" in out and "infer n: Int" in out
    assert "main.ort:3:5: infer i: Int" in out


def test_type_explanation_requires_core(monkeypatch, caplog, capsys):
    assert _run_cli(monkeypatch, ["-t", "types", "-c", "print(42)"]) == 1
    assert "Type explanations require #lang oort-core" in caplog.text
    assert capsys.readouterr().out == ""


@pytest.mark.parametrize("args", [[], ["-t", "vm", "-c", "print(42)"]])
def test_type_explanation_arg_errors(monkeypatch, capsys, args):
    assert _run_cli(monkeypatch, ["--explain-types", *args]) == 2
    assert capsys.readouterr().out == ""


def test_ast_cache_cli(monkeypatch, capsys, tmp_path):
    main = tmp_path / "main.ort"
    main.write_text("print(42)", encoding="utf-8")
    root = tmp_path / "cache"
    monkeypatch.setenv("OORT_CACHE_DIR", str(root))
    assert _run_cli(monkeypatch, ["--no-cache", str(main)]) == 0
    assert not root.exists()
    capsys.readouterr()
    for expected in ("0 hits, 1 misses, 1 writes", "1 hits, 0 misses, 0 writes"):
        assert _run_cli(monkeypatch, ["--cache-stats", str(main)]) == 0
        out, err = capsys.readouterr()
        assert out == "42\n" and f"AST cache: {expected}" in err
    assert _run_cli(monkeypatch, ["--cache-clean", "--cache-stats"]) == 0
    assert "AST cache: 0 entries" in capsys.readouterr().err
    assert not list(root.rglob("*.ast"))
    assert _run_cli(monkeypatch, ["--cache-max-size", "1", str(main)]) == 0
    assert not list(root.rglob("*.ast"))
