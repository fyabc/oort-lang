"""M0-M3: preserve dispatch with and without default methods (Design 28 / OP 0043)."""

import pytest

from oort_lang.driver.compiler import CompilerError
from oort_lang.runtime.stdlib import string_module

OBJECT = pytest.mark.parametrize("target", ["eval", "vm"])
CORE = pytest.mark.parametrize("target", ["eval", "vm", "tvm"])
METHODS = pytest.mark.parametrize("name", ["startswith", "endswith", "find"])


@pytest.fixture
def defaults(monkeypatch):
    monkeypatch.setattr(
        string_module, "DEFAULT_METHODS", string_module._default_methods("startswith")
    )


@pytest.fixture
def no_defaults(monkeypatch):
    monkeypatch.setattr(string_module, "DEFAULT_METHODS", string_module._default_methods())


@pytest.fixture(params=[False, True], ids=["baseline", "with-default"])
def lookup_mode(request):
    """Compare the pre-OP 0043 lookup with the installed default table."""
    if not request.param:
        request.getfixturevalue("no_defaults")


# Only these missing attributes are expected to change if OP 0043 ships.
@OBJECT
@METHODS
def test_object_missing_before_argument_evaluation(
    no_defaults, name, target, run_source, capsys, caplog
):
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
def test_core_missing_string_method(no_defaults, name, target, run_source, caplog):
    with pytest.raises(SystemExit) as exc:
        run_source(f'#lang oort-core\nval s = "Oort"\nprint(s.{name}("Oo"))\n', target)
    assert exc.value.code == 1
    assert ":3:7: error[UnsupportedSyntax]" in caplog.text
    assert "Attribute access is only supported" in caplog.text


@CORE
@pytest.mark.parametrize("name", ["endswith", "find"])
def test_partial_registration_keeps_other_core_names_unavailable(
    defaults, name, target, run_source, caplog
):
    with pytest.raises(SystemExit):
        run_source(f'#lang oort-core\nval f = "Oort".{name}\n', target)
    assert "Attribute access" in caplog.text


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
    lookup_mode, source, category, message, target, run_source, caplog
):
    with pytest.raises(SystemExit) as exc:
        run_source(f"#lang oort-core\n{source}\n", target)
    assert exc.value.code == 1
    assert f":2:1: error[{category}]" in caplog.text
    assert message in caplog.text


@OBJECT
def test_qualified_module_functions(lookup_mode, target, run_source):
    source = """\
import "std/string"
print(string.startswith("Oort", "Oo"))
print(string.endswith("Oort", "rt"))
print(string.find("A😀甲", "甲"))
"""
    assert run_source(source, target).stdout == "true\ntrue\n2\n"


@OBJECT
def test_explicit_function_and_user_extension_choose_different_targets(
    lookup_mode, target, run_source
):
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
def test_user_extension_without_import(lookup_mode, name, target, run_source):
    source = f'def String.{name}(arg) {{ false }}\nprint("Oort".{name}("Oo"))\n'
    assert run_source(source, target).stdout == "false\n"


@OBJECT
def test_member_still_beats_extension(lookup_mode, target, run_source):
    source = "def List.length() { 99 }\nprint([1, 2].length())\n"
    assert run_source(source, target).stdout == "2\n"


@OBJECT
def test_saved_method_captures_receiver(lookup_mode, target, run_source):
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
def test_saved_method_keeps_lexical_target(lookup_mode, name, target, run_source):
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
def test_receiver_then_argument_once(lookup_mode, target, run_source):
    source = """\
import "std/string"
def String.startswith(prefix) { string.startswith(this, prefix) }
def text() { print("text"); "Oort" }
def prefix() { print("prefix"); "Oo" }
print(text().startswith(prefix()))
"""
    assert run_source(source, target).stdout == "text\nprefix\ntrue\n"


@OBJECT
def test_wrong_arity_does_not_retry_another_target(lookup_mode, target, run_source, caplog, capsys):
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
def test_import_priority(lookup_mode, modules, imports, expected, target, run_file):
    modules.write_text(f'{imports}\nprint("Oort".startswith("Oo"))\n', encoding="utf-8")
    assert run_file(modules, target).stdout == expected + "\n"


@OBJECT
def test_ambiguous_extension_fails_at_use(lookup_mode, modules, target, run_file, caplog, capsys):
    modules.write_text(
        'import "./a"\nimport "./b"\nprint("loaded")\nprint("Oort".startswith("Oo"))\n',
        encoding="utf-8",
    )
    with pytest.raises(CompilerError):
        run_file(modules, target)
    assert capsys.readouterr().out == "loaded\n"
    assert "main.ort:4:7:" in caplog.text
    assert "Ambiguous extension method 'startswith' for type 'String'" in caplog.text


@OBJECT
@pytest.mark.parametrize(
    "imports",
    [
        "",
        'import "std/string" as text',
        'from "std/string" import upper',
        'from "std/string" import startswith as prefix',
    ],
)
def test_default_needs_no_import(defaults, target, run_source, imports):
    source = (
        imports
        + """
print("Oort".startswith("Oo"))
print("Oort".startswith("oo"))
"""
    )
    assert run_source(source, target).stdout == "true\nfalse\n"


@OBJECT
def test_default_and_module_agree(defaults, target, run_source):
    source = """\
import "std/string" as text
from "std/string" import startswith as standard
def check(s, p) {
    val method = s.startswith
    print(s.startswith(p), method(p), text.startswith(s, p), standard(s, p))
}
check("", "")
check("abc", "")
check("", "a")
check("😀甲", "😀")
check("é", "é")
check("Oort", "o")
"""
    assert run_source(source, target).stdout == (
        "true true true true\n" * 2
        + "false false false false\n"
        + "true true true true\n"
        + "false false false false\n" * 2
    )


@OBJECT
def test_default_order_and_escaping_method(defaults, target, run_source):
    source = """\
def text() { print("text"); "Oort" }
def arg() { print("arg"); "Oo" }
print(text().startswith(arg()))
def save() {
    var s = text()
    val saved = s.startswith
    s = "changed"
    saved
}
val test = save()
def use(f) {
    def String.startswith(p) { false }
    print(f("Oo"), "Oort".startswith("Oo"))
}
use(test)
"""
    assert run_source(source, target).stdout == "text\narg\ntrue\ntext\ntrue false\n"


@OBJECT
@pytest.mark.parametrize("args", ["", "1", '"O", "o"', 'prefix = "O"'])
@pytest.mark.parametrize("method", [False, True])
@METHODS
def test_default_and_module_errors(name, target, run_source, caplog, capsys, args, method):
    call = (
        f'"Oort".{name}({args})'
        if method
        else (f'text.{name}("Oort"' + (", " + args if args else "") + ")")
    )
    with pytest.raises(CompilerError):
        run_source(f'import "std/string" as text\nprint("before")\n{call}\n', target)
    assert capsys.readouterr().out == "before\n"
    assert ":3:1: error[OortTypeError]" in caplog.text
    if args == "1":
        assert "string functions expect String values" in caplog.text
    elif "=" in args:
        assert "does not accept keyword arguments" in caplog.text


@OBJECT
@pytest.mark.parametrize(
    ("source", "error"),
    [
        ('print("Oort".endswith("rt"))', "OortAttributeError"),
        ('print("Oort".find("or"))', "OortAttributeError"),
        ('print("Oort".upper())', "OortAttributeError"),
        ('print(String.startswith("Oort", "Oo"))', "OortAttributeError"),
        ('class String {}\nprint(String().startswith("Oo"))', "OortAttributeError"),
        ('print([1].startswith("O"))', "OortAttributeError"),
        ('print(startswith("Oort", "O"))', "OortNameError"),
    ],
)
def test_default_does_not_widen_other_lookups(defaults, target, source, error, run_source, caplog):
    with pytest.raises(CompilerError):
        run_source(source + "\n", target)
    assert error in caplog.text


@OBJECT
def test_throwing_extension_is_not_retried(defaults, run_source, capsys, caplog, target):
    source = """\
def String.startswith(p) { print("chosen"); 1 // 0 }
print("a".startswith("a"))
"""
    with pytest.raises(CompilerError):
        run_source(source, target)
    assert capsys.readouterr().out == "chosen\n"
    assert "error[OortRuntimeError]" in caplog.text


def test_unreviewed_default_registration_is_invalid():
    with pytest.raises(ValueError, match="Unknown default String method"):
        string_module._default_methods("upper")


def test_duplicate_default_registration_is_invalid():
    with pytest.raises(ValueError, match="Duplicate default String method"):
        string_module._default_methods("startswith", "startswith")
