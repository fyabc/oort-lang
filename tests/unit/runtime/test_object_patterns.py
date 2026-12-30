"""Object pattern imports, nominal matching, guards and propagation."""

import pytest

from oort_lang.runtime.adt import constructor_fields
from oort_lang.runtime.interpreter import ASTInterpreter
from oort_lang.runtime.objects import OortADT, OortInt
from oort_lang.runtime.type_system import OortType
from oort_lang.semantics.core.prelude import core_prelude_statements
from oort_lang.source.prelude import CORE_PRELUDE_ORIGIN, PRELUDE_PATTERNS
from oort_lang.source.source_position import SourcePosition
from tests.helpers import get_compiler


@pytest.fixture(params=["eval", "vm"])
def target(request):
    return request.param


def test_pattern_imports_agree_with_core_declarations():
    decls = core_prelude_statements()
    assert all(d.declaration_origin == CORE_PRELUDE_ORIGIN for d in decls)
    assert dict(PRELUDE_PATTERNS.values()) == {
        d.name: {c.name: len(c.fields) for c in d.constructors} for d in decls
    }


def test_same_tag_from_different_declaration_is_not_a_match():
    interpreter = ASTInterpreter(get_compiler("unused -t vm").error_handler)
    with interpreter.runtime.activate():
        value = OortADT(
            OortType.create_type_object("other::Result[Int, String]"), "Ok", (OortInt(1),)
        )
        pos = SourcePosition.from_location(1, 0, "match")
        assert constructor_fields(f"{CORE_PRELUDE_ORIGIN}::Result::Ok", 1, value, pos) is None


def test_patterns_are_separate_from_ordinary_names(target, run_source):
    code = """\
from "std/result" import Ok, attempt
val Ok = "ordinary"
def read(r) {
    match r {
        Ok(x) => {
            for i in [1] { break }
            val get = do { return x }
            print(Ok, get())
        }
    }
}
read(attempt do { 7 })
"""
    assert run_source(code, target).stdout == "ordinary 7\n"


def test_result_matches_once_and_closure_keeps_binding(target, run_source):
    code = """\
from "std/result" import attempt, Ok as Good, Err
import "std/result" as r
val x = "outer"
val visits = [0]
def step() {
    visits[0] = visits[0] + 1
    attempt do { attempt do { false } }
}
val f = match step() {
    Good(r.Err(e)) => do { "wrong" }
    r.Ok(Good(x)) => do { x }
    _ => do { "fallback" }
}
print(visits[0], f(), x)
print(match attempt do { null } { Good(v) => v })
"""
    assert run_source(code, target).stdout == "1 false outer\nnull\n"


def test_dynamic_success_preserves_identity(target, run_source):
    code = """\
from "std/result" import attempt, Ok
val xs = [12]
val x = match attempt do { xs } { Ok(payload) => payload }
x[0] = 42
print(xs, x is xs)
"""
    assert run_source(code, target).stdout == "[42] true\n"


def test_guard_order_scope_and_escaping_bindings(target, run_source):
    code = """\
from "std/result" import attempt, Ok, Err
val x = "outer"
val saved = [null]
def read() {
    print("read")
    attempt do { attempt do { 7 } }
}
def reject(f) {
    saved[0] = f
    print("reject", f())
    false
}
def choose(limit) {
    match read() {
        Ok(Err(e)) if print("wrong shape") => 0
        Ok(Ok(x)) if reject(do { x }) => print("rejected")
        Ok(Ok(n)) if n > limit => {
            print("accept", x)
            n
        }
        _ if print("too late") => 0
    }
}
print(choose(6), saved[0](), x)
print(match null { _ if false => 1, _ if true => 2 })
print(if 1 { "ordinary" } else { "unexpected" })
"""
    assert (
        run_source(code, target).stdout == "read\nreject 7\naccept outer\n7 7 outer\n2\nordinary\n"
    )


def test_guard_does_not_roll_back_dynamic_mutations(target, run_source):
    code = """\
from "std/result" import attempt, Ok
def touch(xs, accept) {
    xs[0] = xs[0] + 1
    accept
}
val data = [0]
match attempt do { data } {
    Ok(xs) if touch(xs, false) => print("wrong")
    Ok(xs) if touch(xs, true) => print(xs[0], xs is data)
}
"""
    assert run_source(code, target).stdout == "2 true\n"


def test_objects_never_impersonate_variants(target, run_source):
    code = """\
import "std/result"
class Fake {
    def on_missing(name) { print("unexpected") }
}
val fake = Fake()
fake.tag = "Ok"
fake.value = 7
for item in [fake, {: "tag": "Ok" :}, null, 1] {
    print(match item { result.Ok(x) => x, _ => "other" })
}
"""
    assert run_source(code, target).stdout == "other\n" * 4


def test_core_prelude_and_nested_results(target, run_source, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "lib.ort").write_text(
        """\
#lang oort-core
def some() -> Option[Int] { Some(7) }
def empty() -> Option[String] { None }
def bad() -> Result[Int, String] { Err("business") }
def nested() -> Result[Option[Int], Int] { Ok(Some(9)) }
def other() -> Result[String, Int] { Ok("text") }
""",
        encoding="utf-8",
    )
    code = """\
from "std/result" import Ok, Err, attempt
import "std/option" as opt
from "std/option" import Some as Present, None as Empty
import "./lib"
print(match lib.some() { opt.None => 0, Present(n) => n })
print(match lib.empty() { Empty if true => "empty" })
print(match lib.nested() { Ok(opt.Some(n)) if n > 0 => n })
print(match lib.other() { Ok(s) => s })
print(match attempt do { lib.bad() } { Ok(Err(msg)) => msg })
"""
    assert run_source(code, target).stdout == "7\nempty\n9\ntext\nbusiness\n"


def test_core_mutable_payload_is_detached(target, run_source, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "lib.ort").write_text(
        """\
#lang oort-core
def rows() -> Result[List[List[Int]], String] { Ok([[7]]) }
def inspect(r: Result[List[List[Int]], String]) -> Int {
    match r { Ok(xs) => xs[0][0], Err(msg) => 0 }
}
""",
        encoding="utf-8",
    )
    code = """\
import "./lib"
from "std/result" import Ok
val r = lib.rows()
def change(rows, accept) {
    print(rows[0][0])
    rows[0][0] = "guard"
    accept
}
match r {
    Ok(xs) if change(xs, false) => print("wrong")
    Ok(xs) if change(xs, true) => print(xs[0][0])
}
val xs = match r { Ok(rows) => rows }
xs[0][0] = "changed"
print(xs[0][0], lib.inspect(r), match r { Ok(ys) => ys[0][0] })
"""
    assert run_source(code, target).stdout == "7\n7\nguard\nchanged 7 7\n"


@pytest.mark.parametrize(
    "source, message",
    [
        ("match 1 { typo => 0 }", "Unknown object pattern"),
        ("match 1 { Ok(n) => n }", "Unknown object pattern"),
        ('import "std/result"\nmatch 1 { result.Okk(n) => n }', "Unknown object pattern"),
        ('import "std/result"\nmatch 1 { result.Err => 1 }', "expects 1 field"),
        ('from "std/option" import None\nmatch 1 { None(n) => n }', "expects 0 field"),
        ('from "std/result" import Ok\nmatch 1 { Ok(x, y) => x }', "expects 1 field"),
        (
            'from "std/result" import Ok as X, Err as X\nmatch 1 { X(n) => n }',
            "Conflicting pattern",
        ),
        ("match 1 { 1 => 0 }", "Only Result"),
        ("match 1 { _ | _ => 0 }", "Only Result"),
        ("match 1 { (x, y) => 0 }", "Only Result"),
        ("for i in [1] { match i { _ => { continue } } }", "Cannot jump"),
        ("while true { match 1 { _ => { break } } }", "Cannot jump"),
        ("def f() { match 1 { _ => { return 2 } } }", "Cannot return"),
        ("#lang oort-core\nmatch 1 { m.Ok(n) => n }", "Qualified patterns"),
    ],
)
def test_invalid_patterns_rejected_before_execution(source, message, caplog):
    with pytest.raises(SystemExit):
        get_compiler("unused -t vm").run_string(source)
    assert message in caplog.text
