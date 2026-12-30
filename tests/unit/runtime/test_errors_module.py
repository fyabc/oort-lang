"""OP 0035 F3c: error values, declaration identity and explicit causes."""

from unittest.mock import patch

import pytest

from oort_lang.diagnostics.runtime_errors import OortApplicationError, OortTypeError
from oort_lang.driver.compiler import CompilerError
from tests.helpers import get_compiler


@pytest.fixture(params=["eval", "vm"])
def target(request):
    return request.param


def rejected(target, source, expected=OortTypeError):
    compiler = get_compiler(["NOT_EXIST", "-t", target])
    handler = compiler.error_handler
    with patch.object(handler, "add", wraps=handler.add) as add, pytest.raises(CompilerError):
        compiler.run_string(source)
    assert add.call_count == 1
    error = add.call_args.args[0]
    assert type(error) is expected
    return error


def test_application_is_data_and_keeps_cause_and_context_separate(target, run_source):
    run = run_source(
        """\
import "std/errors"
from "std/errors" import application as wrap
from "std/result" import attempt, propagate, Ok, Err
import "std/io"
val cached = attempt do { io.stat("") }
val annotated = attempt do { match cached { Err(e) => propagate(e, "核对原稿") } }
val root = match annotated { Err(e) => e }
val inner = wrap("无法读取清单", root)
val outer = match attempt do { errors.application("无法出版", inner) } { Ok(e) => e }
print(outer.message, outer.cause is inner, inner.cause is root, outer.detail)
print(outer.filename, outer.line, inner.line, inner.column, len(outer.contexts))
print(outer.cause.cause.code, root.operation, root.line, root.contexts[0].message)
val plain = wrap("独立错误")
print(plain.cause, plain.detail, type(plain) is type(inner))
print(match cached { Err(e) => len(e.contexts) })
outer
""",
        target,
    )
    assert run.stdout.splitlines() == [
        "无法出版 true true null",
        "<string> 9 8 13 0",
        "io.invalid_path io.stat 5 核对原稿",
        "null null true",
        "0",
    ]
    assert run.value.origin.start_line == 9
    assert run.value.get("cause").get("cause").failure.line == 5


@pytest.mark.parametrize(
    "body",
    [
        "application()",
        "application(1)",
        'application("a", null)',
        'application("a", "io.not_found")',
        'application("a", err, err)',
        'application("a", {: "message": "forged" :})',
        'application("a", attempt do { 1 })',
        'application([1], "mutable")',
        'application(attempt do { 1 }, "business")',
        'application(err, "detail")',
        'application("a", type(err)())',
        'err.message = "new"',
        "err.detail = null",
        "err.cause = err",
        'err.code = "io.not_found"',
        'err.cause.message = "new"',
        "propagate(err)",
    ],
)
def test_invalid_construction_writes_and_propagation_escape_attempt(target, body):
    error = rejected(
        target,
        'from "std/errors" import application\n'
        'from "std/result" import attempt, propagate\n'
        'val err = application("outer", application("inner"))\n'
        f"attempt do {{ {body} }}",
    )
    assert error.position.start_line == 4


def test_cause_walk_ends_at_null_without_branching_on_error_kind(target, run_source):
    run = run_source(
        """\
import "std/errors"
import "std/io"
from "std/result" import attempt, Err
val root = match attempt do { io.stat("") } { Err(e) => e }
var item = root
for i in range(1000) { item = errors.application(str(i), item) }
var count = 0
while item != null {
    if count == 0 or count == 999 { print(item.message) }
    if item is root { print(item.code, item.cause) }
    count = count + 1
    item = item.cause
}
print(count)
""",
        target,
    )
    assert run.stdout == "999\n0\nio.invalid_path null\n1001\n"


def test_argument_failure_precedes_construction(target, run_source):
    run = run_source(
        """\
import "std/errors"
import "std/io"
from "std/result" import attempt, Err
val r = attempt do { errors.application(io.read_file("")) }
match r { Err(e) => print(e.operation, e.code, e.line) }
""",
        target,
    )
    assert run.stdout == "io.read_file io.invalid_path 4\n"


def test_cause_does_not_make_an_application_error_propagatable(target):
    error = rejected(
        target,
        """\
from "std/errors" import application
from "std/result" import attempt, propagate, Err
import "std/io"
val root = match attempt do { io.read_file("") } { Err(e) => e }
val outer = application("required manifest", root)
attempt do { propagate(outer) }
""",
    )
    assert "expects an operation error" in error.msg
    assert error.position.start_line == 6


_BOOK = """\
#lang oort-core
enum Issue { Missing(path: String), Duplicate(id: Int) }
def check() -> Result[Int, Issue] { Err(Missing("draft.md")) }
def second() -> Issue { Duplicate(2) }
def brief(issue: Issue) -> String { match issue { Missing(p) => p, Duplicate(_) => "id" } }
def consume(r: Result[Int, Issue]) -> Int { 1 }
"""


def test_throw_retains_business_detail_and_rejects_raw_enum(target, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "book.ort").write_text(_BOOK, encoding="utf-8")
    source = """\
import "./book"
from "std/result" import attempt, Err
from "std/errors" import application
val issue = match book.check() { Err(x) => x }
"""
    err = rejected(
        target,
        source + 'attempt do { throw application(issue, "publish", application("missing")) }',
        OortApplicationError,
    )
    assert err.catchable is err.thrown_value
    detail = err.catchable.get("detail")
    assert detail.variant == "Missing"
    assert detail.values[0].host_value == "draft.md"
    assert err.catchable.get("cause").message == "missing"
    assert "throw expects" in rejected(target, source + "throw issue").msg


def test_same_named_modules_have_distinct_error_families(target, run_source, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    for folder in ("left", "right"):
        (tmp_path / folder).mkdir()
        (tmp_path / folder / "book.ort").write_text(_BOOK, encoding="utf-8")
    source = """\
import "./left/book" as a
import "./right/book" as b
from "std/result" import attempt, Ok, Err
from "std/errors" import application
val issue = match attempt do { a.check() } { Ok(Err(x)) => x }
val plain = application("cause")
val first = application(issue, "A", plain)
val next = application(a.second(), "A2")
val other = application(b.second(), "B")
"""
    run = run_source(
        source
        + """\
print(first.detail is issue, a.brief(first.detail), first.cause is plain)
print(type(first) is type(next), type(next) is type(other), type(first) is type(plain))
print(next.detail == other.detail, a.check() == b.check())
""",
        target,
    )
    assert run.stdout == "true draft.md true\ntrue false false\nfalse false\n"
    for call in ("b.brief(first.detail)", "b.consume(a.check())"):
        assert "Boundary guard failed" in rejected(target, source + call).msg


@pytest.mark.parametrize(
    ("bad", "reason"),
    [
        ("book.unused()", "Unsafe.Hidden"),
        ("book.nested()", "Unsafe.Hidden"),
        ("book.mutable()", "Unsafe.Hidden"),
        ("book.generic()", "non-generic"),
        ("book.business()", "non-generic"),
    ],
)
def test_all_variants_must_qualify_even_after_cache_hit(target, tmp_path, monkeypatch, bad, reason):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("OORT_CACHE_DIR", str(tmp_path / "cache"))
    (tmp_path / "book.ort").write_text(
        """\
#lang oort-core
enum Unsafe { Text(s: String), Hidden(xs: List[Int]) }
enum Nested { Safe(n: Int), Unused(pair: Tuple[Int, Unsafe]) }
enum Box[T] { Pack(x: T) }
def unused() -> Unsafe { Text("text") }
def nested() -> Nested { Safe(42) }
def mutable() -> Unsafe { Hidden([1]) }
def generic() -> Box[Int] { Pack(1) }
def business() -> Result[Int, Unsafe] { Err(Hidden([1])) }
""",
        encoding="utf-8",
    )
    source = (
        'import "./book"\nimport "std/errors"\nfrom "std/result" import attempt\n'
        f'attempt do {{ errors.application({bad}, "invalid") }}'
    )
    for _ in range(2):
        error = rejected(target, source)
        assert reason in error.msg
        assert error.position.start_line == 4
    assert list((tmp_path / "cache").rglob("*.obc"))


def test_nested_recursive_details_round_trip_and_survive_cache_hits(
    target, run_source, tmp_path, monkeypatch
):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("OORT_CACHE_DIR", str(tmp_path / "cache"))
    (tmp_path / "book.ort").write_text(
        """\
#lang oort-core
enum Location { Line(n: Int), Parent(prev: Location) }
enum Issue { Missing(pair: Tuple[String, Location]) }
def make() -> Issue { Missing(("draft", Parent(Line(17)))) }
def brief(issue: Issue) -> String { match issue { Missing(pair) => pair[0] } }
""",
        encoding="utf-8",
    )
    source = """\
import "./book"
from "std/errors" import application
val err = application(book.make(), "invalid")
print(book.brief(err.detail), err.detail)
"""
    expected = "draft Missing(('draft', Parent(Line(17))))\n"
    assert run_source(source, target).stdout == expected
    with patch(
        "oort_lang.bytecode.typed_artifact.build_typed_artifact", side_effect=AssertionError
    ):
        assert run_source(source, target).stdout == expected


def test_direct_and_transitive_detail_share_one_declaration(
    target, run_source, tmp_path, monkeypatch
):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("OORT_CACHE_DIR", str(tmp_path / "cache"))
    (tmp_path / "lib").mkdir()
    (tmp_path / "lib/book.ort").write_text(_BOOK, encoding="utf-8")
    facade = tmp_path / "facade.ort"
    forward = (
        '#lang oort-core\nimport "./lib/book"\ndef forward() -> book.Issue { book.second() }\n'
    )
    source = """\
import "./lib/book"
import "./facade"
from "std/errors" import application
val direct = application(book.second(), "direct")
val indirect = application(facade.forward(), "indirect")
print(type(direct) is type(indirect), direct.detail == indirect.detail, book.brief(indirect.detail))
"""
    # The direct import warms the dependency before the facade is linked.
    # Rebuilding only the facade must still agree with the cached declaration.
    for suffix in ("", "\n"):
        facade.write_text(forward + suffix, encoding="utf-8")
        assert run_source(source, target).stdout == "true true id\n"
