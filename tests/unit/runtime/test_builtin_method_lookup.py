"""M0: current dispatch behavior before standard methods (Design 28 / OP 0043)."""

import pytest

from oort_lang.driver.compiler import CompilerError

OBJECT = pytest.mark.parametrize("target", ["eval", "vm"])
CORE = pytest.mark.parametrize("target", ["eval", "vm", "tvm"])
METHODS = pytest.mark.parametrize("name", ["startswith", "endswith", "find"])


# Only these missing attributes are expected to change if OP 0043 ships.
@OBJECT
@METHODS
def test_object_missing_before_argument_evaluation(name, target, run_source, capsys, caplog):
    source = f"""\
def argument() {{ print("arg"); "Oo" }}
print("Oort".{name}(argument()))
"""
    with pytest.raises(CompilerError):
        run_source(source, target)
    assert capsys.readouterr().out == ""
    assert "OortAttributeError" in caplog.text
    assert f"'String' object has no attribute '{name}'" in caplog.text


@CORE
@METHODS
def test_core_missing_string_method(name, target, run_source, caplog):
    with pytest.raises(SystemExit) as exc:
        run_source(f'#lang oort-core\nval s = "Oort"\nprint(s.{name}("Oo"))\n', target)
    assert exc.value.code == 1
    assert ":3:7: error[UnsupportedSyntax]" in caplog.text
    assert "Attribute access is only supported" in caplog.text


# The following rules and existing call targets must survive adding defaults.
@CORE
@pytest.mark.parametrize(
    ("source", "category", "message"),
    [
        (
            'import "std/string"\nprint(string.startswith("Oort", "Oo"))',
            "TypeCheckError",
            "Standard library module 'std/string' is not available in oort-core",
        ),
        (
            'def String.startswith(prefix) { false }\nprint("Oort".startswith("Oo"))',
            "UnsupportedSyntax",
            "Extension methods are not supported in oort-core",
        ),
    ],
)
def test_core_does_not_gain_imports_or_user_extensions(
    source, category, message, target, run_source, caplog
):
    with pytest.raises(SystemExit) as exc:
        run_source(f"#lang oort-core\n{source}\n", target)
    assert exc.value.code == 1
    assert f":2:1: error[{category}]" in caplog.text
    assert message in caplog.text


@OBJECT
def test_qualified_module_functions(target, run_source):
    source = """\
import "std/string"
print(string.startswith("Oort", "Oo"))
print(string.endswith("Oort", "rt"))
print(string.find("A😀甲", "甲"))
"""
    assert run_source(source, target).stdout == "true\ntrue\n2\n"


@OBJECT
def test_explicit_function_and_user_extension_choose_different_targets(target, run_source):
    source = """\
import "std/string"
from "std/string" import startswith as standard
def String.startswith(prefix) { false }
print("Oort".startswith("Oo"))
print(string.startswith("Oort", "Oo"))
print(standard("Oort", "Oo"))
"""
    assert run_source(source, target).stdout == "false\ntrue\ntrue\n"


@OBJECT
@METHODS
def test_user_extension_without_import(name, target, run_source):
    source = f'def String.{name}(arg) {{ false }}\nprint("Oort".{name}("Oo"))\n'
    assert run_source(source, target).stdout == "false\n"


@OBJECT
def test_member_still_beats_extension(target, run_source):
    source = "def List.length() { 99 }\nprint([1, 2].length())\n"
    assert run_source(source, target).stdout == "2\n"


@OBJECT
def test_saved_method_captures_receiver(target, run_source):
    source = """\
import "std/string"
def String.startswith(prefix) { string.startswith(this, prefix) }
var s = "Oort"
val f = s.startswith
s = "other"
print(f("Oo"))
print(f("oo"))
"""
    assert run_source(source, target).stdout == "true\nfalse\n"


@OBJECT
@pytest.mark.parametrize("name", ["tag", "startswith"])
def test_saved_method_keeps_lexical_target(name, target, run_source):
    source = f"""\
def String.{name}() {{ "outer" }}
val f = "x".{name}
def use() {{
    def String.{name}() {{ "inner" }}
    print(f())
    print("x".{name}())
}}
use()
"""
    assert run_source(source, target).stdout == "outer\ninner\n"


@OBJECT
def test_receiver_then_argument_once(target, run_source):
    source = """\
import "std/string"
def String.startswith(prefix) { string.startswith(this, prefix) }
def text() { print("text"); "Oort" }
def prefix() { print("prefix"); "Oo" }
print(text().startswith(prefix()))
"""
    assert run_source(source, target).stdout == "text\nprefix\ntrue\n"


@OBJECT
def test_wrong_arity_does_not_retry_another_target(target, run_source, caplog, capsys):
    source = """\
def String.startswith() { false }
print("Oort".startswith("Oo"))
"""
    with pytest.raises(CompilerError):
        run_source(source, target)
    assert capsys.readouterr().out == ""
    assert "OortTypeError" in caplog.text
    assert "startswith() takes 0 positional arguments but 1 were given" in caplog.text


@pytest.fixture
def modules(tmp_path):
    for name, result in [("a", "false"), ("b", "true")]:
        (tmp_path / f"{name}.ort").write_text(
            f"def String.startswith(prefix) {{ {result} }}\ndef helper() {{ 42 }}\n",
            encoding="utf-8",
        )
    return tmp_path / "main.ort"


@OBJECT
@pytest.mark.parametrize(
    ("imports", "expected"),
    [
        ('from "./a" import helper', "false"),
        ('import "./a" as one\nimport "./a" as two', "false"),
        ('import "./a"\nimport "./b"\ndef String.startswith(prefix) { "local" }', "local"),
        ('import "std/string"\nimport "./a"', "false"),
        ('from "std/string" import upper\nimport "./a"', "false"),
    ],
)
def test_import_priority(modules, imports, expected, target, run_file):
    modules.write_text(f'{imports}\nprint("Oort".startswith("Oo"))\n', encoding="utf-8")
    assert run_file(modules, target).stdout == expected + "\n"


@OBJECT
def test_ambiguous_extension_fails_at_use(modules, target, run_file, caplog, capsys):
    modules.write_text(
        'import "./a"\nimport "./b"\nprint("loaded")\nprint("Oort".startswith("Oo"))\n',
        encoding="utf-8",
    )
    with pytest.raises(CompilerError):
        run_file(modules, target)
    assert capsys.readouterr().out == "loaded\n"
    assert "main.ort:4:7:" in caplog.text
    assert "Ambiguous extension method 'startswith' for type 'String'" in caplog.text
