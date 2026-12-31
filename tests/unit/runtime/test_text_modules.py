"""Native document tools share the same value boundary on both backends."""

import pytest

from oort_lang.driver.compiler import CompilerError
from oort_lang.runtime.stdlib import markdown_module

pytestmark = pytest.mark.parametrize("target", ["eval", "vm"])


def test_unified(run_source, target):
    result = run_source(
        r"""import "std/diff"
print(len(diff.unified("同", "同", "a", "b")))
print(diff.unified("前\n甲  \n", "前\n乙", "旧", "新"))
""",
        target,
    )
    assert result.stdout == "0\n--- 旧\n+++ 新\n@@ -1,2 +1,2 @@\n 前\n-甲  \n+乙\n"


def test_markdown_tokens(run_source, target):
    pytest.importorskip("markdown_it")
    result = run_source(
        r"""import "std/markdown"
val doc = markdown.parse("3. <i>甲</i>\n\n|列|\n|:-|\n|乙|")
print(doc[0]["tag"], doc[0]["nesting"], doc[0]["attrs"]["start"] == "3")
print(doc[2]["hidden"], doc[3]["children"][0]["type"], doc[3]["children"][0]["content"])
for tok in doc {
    if tok["type"] == "table_open" { print(tok["block"]) }
}
""",
        target,
    )
    assert result.stdout == "ol 1 true\ntrue text <i>甲</i>\ntrue\n"


def test_optional_parser_missing(run_source, target, monkeypatch):
    def unavailable(name):
        raise ModuleNotFoundError(name)

    monkeypatch.setattr(markdown_module, "import_module", unavailable)
    result = run_source(
        """import "std/markdown"
print("loaded")
try { markdown.parse("") } catch (e: OperationError) { print(e.code, e.operation) }
""",
        target,
    )
    assert result.stdout == "loaded\nmarkdown.unavailable markdown.parse\n"


@pytest.mark.parametrize(
    "expr", ["markdown.parse(0)", "markdown.parse()", "diff.unified(1,2,3,4)", "diff.unified()"]
)
def test_text_argument_faults(run_source, caplog, target, expr):
    with pytest.raises(CompilerError):
        run_source('import "std/diff"\nimport "std/markdown"\n' + expr + "\n", target)
    assert "expects" in caplog.text
