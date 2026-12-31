#! /usr/bin/env python

"""Run every example program as an integration test."""

import re
from importlib.util import find_spec
from itertools import pairwise

import pytest
from antlr4 import InputStream

from oort_lang.parser.dialect import DEFAULT_DIALECT_NAME, parse_lang_directive
from oort_lang.parser.grammar.OortLexer import OortLexer
from oort_lang.runtime.stdlib import STANDARD_MODULES, markdown_module
from tests.helpers import EXAMPLES_DIR, REPO_ROOT

MARKDOWN_EXAMPLE = "05_stdlib/05_09_markdown.ort"
MARKDOWN_UNAVAILABLE = "请安装 markdown-it-py\n"

EXPECTED_OUTPUTS = {
    "00_basic/00_00_hello_world.ort": "Hello, world!\n",
    "00_basic/00_01_control_flow.ort": "1\n2\n3\n4\n6\n7\n",
    "00_basic/00_02_lang_directive.ort": "oort-object\n",
    "00_basic/00_03_conversions.ort": (
        "true true\n3 本合计 7.5 元\n'' false\n' ' true\n'false' true\n"
    ),
    "01_functions/01_01_call_with_block.ort": "Before call\nHello, Oort!\nAfter call\nOort!\n",
    "01_functions/01_02_closure.ort": "1\n2\n3\n",
    "01_functions/01_04_receiver_blocks.ort": "文集\n第一章\n2\n初稿\n",
    "01_functions/01_03_parameters.ort": (
        "a.example 80 30 () 2 {:}\n"
        "a.example 443 10 () 2 {:}\n"
        "a.example 443 5 (x, y) 1 {: color: red :}\n"
        "connected\n"
    ),
    "02_collections/02_00_literals.ort": (
        "(1, 2)\n{: a: 1, b: 2 :}\n3 true\n[2, 3]\nello\n[0, 2, 4]\n"
    ),
    "02_collections/02_01_for_loop.ort": ("0\n2\n4\nkey: a\nkey: b\n1 one\n2 two\n1 2 3\n"),
    "02_collections/02_02_lengths.ort": "3 2\n2 2\ntrue 3\n",
    "03_oop/03_00_inheritance.ort": (
        "rect has area 12\nrect has area 25\n<Type 'Factory'>\n<Type 'M'>\n"
    ),
    "03_oop/03_01_object_model.ort": "1\n0\ntrue\nfalse\nA\n",
    "03_oop/03_02_extensions.ort": (
        "3\n6 6\nmember\nbase child\nnamed person\nabab\nouter inner\n"
    ),
    "03_oop/03_03_protocols.ort": "1 2\n11\nmissing:nope\n",
    "04_modules/04_00_imports.ort": "Hello, Oort!\nHello, modules!\n2\n",
    "05_stdlib/05_00_collections.ort": (
        "[6, 2, 4]\n[3, 2]\n[(3, 10), (1, 20)]\n[(0, 3), (1, 1), (2, 2)]\n[1, 2, 3]\n[3, 2, 1]\n"
    ),
    "05_stdlib/05_01_math_string.ort": "3\ntrue\na-b\nOORT\n[a, b, c]\ntrue\ntrue\n2\n-1\n",
    "05_stdlib/05_02_result_attempt.ort": "Ok(true)\n",
    "05_stdlib/05_03_result_match.ort": "nonempty\n",
    "05_stdlib/05_04_file_info.ort": ". directory null\n",
    "05_stdlib/05_05_try_catch.ort": "<空路径> 原稿读取失败 io.invalid_path\n可预览\n",
    "05_stdlib/05_06_catch_guards.ort": "读取失败 io.invalid_path\n请检查路径\n已读取\n",
    "05_stdlib/05_07_json.ort": '{"count":3,"title":"星图"}\n重复键 json.decode\n',
    "05_stdlib/05_08_path.ort": "05_08_path.ort\n跳过 ../outside.ort\n",
    MARKDOWN_EXAMPLE: "h1 星图\nh2 春季\nh2 夏季\n",
    "05_stdlib/05_10_diff.ort": (
        "--- draft.txt\n+++ final.txt\n@@ -1,2 +1,2 @@\n 前言\n-春季\n+春季星图\ntrue\n"
    ),
    "05_stdlib/05_11_option.ort": "空座 2\n满座\n",
    "05_stdlib/05_12_integer_math.ort": "砖边长 12 块数 35\n每边块数 5 剩余 10\n",
    "05_stdlib/05_13_string_methods.ort": (
        "笔记目录 true\n扩展名位置 8\n忽略大小写 true\n严格匹配 false\n之前保存的方法 false\n"
    ),
    "06_iterators/06_00_user_iterators.ort": ("3\n2\n1\n(a, true) (b, true) (null, false)\n1\n"),
    "08_core/08_00_core_basics.ort": "6\ntrue\ntrue\n",
    "08_core/08_01_core_functions.ort": "1\n120\ntrue\n",
    "08_core/08_02_core_modules.ort": "7\n16\n5\n",
    "08_core/08_03_adt_match.ort": "12\n12\n0\nCircle(1)\n",
    "08_core/08_04_function_values.ort": "6\n15\n",
    "08_core/08_05_currying.ort": "5\n15\n",
    "08_core/08_06_scalars.ort": "2.5\n2 2.0\n1.5\nHello, Oort\ntrue true\n",
    "08_core/08_07_collections_loops.ort": (
        "3 3 0\n7 true 2\n2 2 2\n6\na 1\nb 2\no\no\nr\nt\n1\n3\n"
    ),
    "08_core/08_08_slots.ort": "slot\nctor\n3\norigin\n",
    "08_core/08_09_generic_adt.ort": "3\n-1\n3\ntext\ngap\n7\n",
    "08_core/08_10_patterns.ort": (
        "point zero-line negative-line line\n"
        "empty-rect square rect\n"
        "zero small negative large\n"
        "true false\n"
    ),
    "08_core/08_11_equality.ort": "true false false\ntrue\n1 true\ntrue false\n",
    "08_core/08_12_cross_module_types.ort": "box\nwild\nred green blue\n3\n",
    "08_core/08_13_inheritance.ort": "shape+rect 12\nshape+rect+square 25\n1 feature\n",
    "08_core/08_14_interfaces.ort": "point 5\ntag 5\ntrue false\n",
    "08_core/08_15_typed_subset.ort": (
        "120\n55\n10\n0\n4\n15\n1.5\n3.5\n-1 0 1\ntrue false\nfalse true\ntrue\n7 6\n"
    ),
    "08_core/08_16_typed_collections.ort": "10\n18\n4\ntroo\n11\n3 true true\n",
    "08_core/08_17_typed_sets_dicts.ort": ("2 3\n6\n12 3\n0 0\ntrue\ntrue\n{: x: (1, true) :}\n"),
    "08_core/08_18_typed_adts.ort": "12\n12\n0\n6\ntrue false true\nCircle(2)\n",
    "08_core/08_19_typed_generic_adts.ort": "7\n9\n3 9\n7\n",
    "08_core/08_20_typed_modules.ort": "12 9\ncircle square\n",
    "08_core/08_21_typed_collection_surface.ort": (
        "true true true true\n9 3 ort\n[2, 3] (a, true)\n"
        "{. 1, 2, 3 .} {. 2 .}\n{. 1 .} {. 1, 3 .}\n"
        "true true true\n"
    ),
    "08_core/08_22_typed_function_values.ort": (
        "2 0\n3 1\n11\n20\n7 5\n42 15 12\n15 63\n6 12 321\n"
    ),
    "08_core/08_23_typed_list_ordering.ort": (
        "[1, 2, 3] [3, 1, 2]\n[1, 2, 3]\ntrue true true\n[a, b, c]\nfalse\n"
    ),
    "08_core/08_24_generic_functions.ort": (
        "true 2.5\n[7, 7] [a, a]\n(1, x) (false, 2.5)\n1 x\n3 2\n"
    ),
    "08_core/08_25_slices_and_keys.ort": (
        "[7, 5, 8, 3, 9] [9, 8, 7] (true, 2, a)\n[9, 3, 8, 5, 7] db\nA\nC\nB\n[9, 8, 7, 5, 3]\n"
    ),
    "08_core/08_26_integer_math.ort": "共同刻度 6\n下次同步 36\n整数平方根 134217727\n",
    "08_core/08_27_string_methods.ort": "章节标题 true\n分隔符位置 4\n未出现 -1\n",
    "09_boundary/09_00_object_calls_core.ort": "10\n0.6\n4\n3\n(7, x)\n",
    "09_boundary/09_01_object_calls_nested_core.ort": "10\n",
    "09_boundary/09_02_shared_math.ort": "面积平方根 5.0\n总数 25 剩余 0\n总数 26 剩余 1\n总数无效 -1\n",
}

# The JSON showcase is covered by `test_json_example.py`, which compiles it
# once and reuses the AST. Running it here as well doubles a ~13s compile.
SEPARATE_EXAMPLES = {"07_showcase/07_00_json.ort"}

EXAMPLE_NAME = re.compile(r"^\d{2}_\d{2}_")
ALL_EXAMPLE_FILES = sorted(
    p.relative_to(EXAMPLES_DIR).as_posix()
    for p in EXAMPLES_DIR.rglob("*.ort")
    if EXAMPLE_NAME.match(p.name)
)
EXAMPLE_FILES = [path for path in ALL_EXAMPLE_FILES if path not in SEPARATE_EXAMPLES]


@pytest.mark.parametrize("rel_path", EXAMPLE_FILES)
@pytest.mark.parametrize("target", ["eval", "vm"])
def test_example_runs(rel_path: str, target: str, run_file):
    result = run_file(EXAMPLES_DIR / rel_path, target=target)

    if rel_path == "01_functions/01_00_fibonacci.ort":
        # The elapsed time is non-deterministic; check the result only.
        assert result.stdout.startswith("Time elapsed:")
        assert result.stdout.endswith("6765\n")
    elif rel_path == MARKDOWN_EXAMPLE and find_spec("markdown_it") is None:
        assert result.stdout == MARKDOWN_UNAVAILABLE
    else:
        assert result.stdout == EXPECTED_OUTPUTS[rel_path]


def test_core_string_methods_typed(run_file):
    example = "08_core/08_27_string_methods.ort"
    assert run_file(EXAMPLES_DIR / example, target="tvm").stdout == EXPECTED_OUTPUTS[example]


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_markdown_example_without_parser(target, run_file, monkeypatch):
    def unavailable(name):
        raise ModuleNotFoundError(name)

    monkeypatch.setattr(markdown_module, "import_module", unavailable)
    assert run_file(EXAMPLES_DIR / MARKDOWN_EXAMPLE, target).stdout == MARKDOWN_UNAVAILABLE


def test_example_index_matches_entry_points():
    index = (REPO_ROOT / "docs/examples.md").read_text(encoding="utf-8")
    links = re.findall(r"/examples/(\d{2}_[^/]+/\d{2}_\d{2}_[^)]*\.ort)\)", index)
    assert sorted(links) == ALL_EXAMPLE_FILES


def test_examples_import_all_standard_modules():
    # Inspect real import tokens, ignoring comments and quoted snippets.
    imports = set()
    for name in ALL_EXAMPLE_FILES:
        source = (EXAMPLES_DIR / name).read_text(encoding="utf-8")
        dialect = parse_lang_directive(source).dialect_name or DEFAULT_DIALECT_NAME
        for keyword, path in pairwise(OortLexer(InputStream(source)).getAllTokens()):
            if (
                keyword.type in (OortLexer.IMPORT, OortLexer.FROM)
                and path.type == OortLexer.STRING_LITERAL
            ):
                spec = path.text[1:-1]
                if spec.startswith("std/"):
                    imports.add((dialect, spec))
    assert imports == {
        (dialect, name) for name, module in STANDARD_MODULES.items() for dialect in module.dialects
    }


def test_all_examples_have_expected_output():
    assert set(EXAMPLE_FILES) == set(EXPECTED_OUTPUTS) | {"01_functions/01_00_fibonacci.ort"}
