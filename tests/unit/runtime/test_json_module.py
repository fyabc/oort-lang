"""JSON is a value boundary shared by the object evaluator and VM."""

import json

import pytest

from oort_lang.driver.compiler import CompilerError

pytestmark = pytest.mark.parametrize("target", ["eval", "vm"])


def test_json_round_trip(run_source, target):
    result = run_source(
        r"""import "std/json"
val xs = [null, true, false, -23, 1.25, "行\n\"\\😀"]
val text = json.encode({: "乙": xs, "a": xs, "空": {:} :})
print(text)
val data = json.decode(text)
data["a"][1] = false
print(data["乙"][1], data["a"][1])
print(json.decode("\"\\ud83d\\ude00\""))
""",
        target,
    )
    xs = [None, True, False, -23, 1.25, '行\n"\\😀']
    expected = json.dumps({"a": xs, "乙": xs, "空": {}}, ensure_ascii=False, separators=(",", ":"))
    assert result.stdout == expected + "\ntrue false\n😀\n"


@pytest.mark.parametrize(
    "text",
    [
        '{"a": 1, "\\u0061": 2}',
        "[1,]",
        "null null",
        "NaN",
        "-Infinity",
        "1e400",
        '"\\ud800"',
        '{"\\udc00": 1}',
        "[" * 129 + "]" * 129,
    ],
)
def test_bad_json_is_catchable(run_source, target, text):
    result = run_source(
        'import "std/json"\n'
        f"try {{ json.decode({json.dumps(text)}) }} "
        "catch (e: OperationError) { print(e.code, e.operation, len(e.path)) }\n",
        target,
    )
    assert result.stdout == "json.decode json.decode 0\n"


@pytest.mark.parametrize("value", ["x", '{: 3: "bad" :}', "(1, 2)", "json.encode", "json", "[x]"])
def test_unencodable_json(run_source, target, value):
    result = run_source(
        'import "std/json"\nval x = [null]\nx[0] = x\n'
        f"try {{ json.encode({value}) }} catch (e: OperationError) {{ print(e.code) }}\n",
        target,
    )
    assert result.stdout == "json.encode\n"


@pytest.mark.parametrize("expr", ["decode(1)", "decode()", "encode(1, 2)"])
def test_bad_json_call_is_a_fault(run_source, caplog, target, expr):
    with pytest.raises(CompilerError):
        run_source(
            'import "std/json"\ntry { json.' + expr + " } catch (e: OperationError) { print(e) }\n",
            target,
        )
    assert "expects one" in caplog.text


@pytest.mark.parametrize("target_depth", [128, 129])
def test_json_depth_limit_on_both_paths(run_source, target, target_depth):
    text = "[" * target_depth + "]" * target_depth
    out = run_source(
        f'''import "std/json"
var value = []
for i in range({target_depth - 1}) {{ value = [value] }}
try {{ print(json.encode(value)) }} catch (e: OperationError) {{ print(e.code) }}
try {{ print(json.encode(json.decode("{text}"))) }} catch (e: OperationError) {{ print(e.code) }}
''',
        target,
    ).stdout
    assert out == ((text + "\n") * 2 if target_depth == 128 else "json.encode\njson.decode\n")


def test_json_decode_attempt(run_source, target):
    out = run_source(
        """import "std/json"
import "std/result"
val r = result.attempt() do { json.decode("[") }
match r {
    result.Ok(x) => print(x),
    result.Err(e) => print(e.code, e.line)
}
""",
        target,
    ).stdout
    assert out == "json.decode 3\n"
