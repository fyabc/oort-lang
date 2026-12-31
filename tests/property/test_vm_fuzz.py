"""Check the differential test harness without requiring the optional Rust build."""

import sys
from subprocess import CompletedProcess, TimeoutExpired

import pytest

pytest.importorskip("hypothesis")

from hypothesis import given

from tests.property import vm_cases, vm_fuzz, vm_oracle
from tests.property.vm_oracle import Outcome, difference


@given(vm_cases.division_error(True) | vm_cases.division_error(False))
def test_division_model_points_to_the_operator(case):
    line = case.source.splitlines()[0]
    operator = "//" if "//" in line else "%"
    assert case.expected.site == (2, line.index(operator) + 1)


def test_compare_value_output_and_error_location():
    assert difference(Outcome("", "0.0"), Outcome("", "-0.0"), None) == "return value"
    py = Outcome("before\n", error="index", site=(4, 2), detail="list index out of range")
    rs = Outcome("before\n", error="index", site=(4, 2), detail="index out of range")
    assert difference(py, rs, "index") is None
    assert difference(py, Outcome("", error="index", site=(4, 2)), "index") == "stdout"
    assert (
        difference(py, Outcome("before\n", error="index", site=(4, 1)), "index") == "error position"
    )
    assert difference(py, rs, "key")
    assert difference(py, rs, None)
    assert difference(Outcome("", "0"), Outcome("", "0"), "zero")


@pytest.mark.parametrize(
    ("code", "stderr", "error"),
    [
        (0, "", "rust-exit-0"),
        (1, "panic\n", "rust-exit-1"),
        (2, "bad bundle\n", "rust-exit-2"),
        (1, "input:4:3: error: unexpected\n", "unknown"),
    ],
)
def test_abnormal_exits_are_not_language_errors(monkeypatch, code, stderr, error):
    proc = CompletedProcess([], code, stdout="", stderr=stderr)
    monkeypatch.setattr(vm_oracle.subprocess, "run", lambda *a, **kw: proc)
    assert vm_oracle.rust_run(None, None).error == error


def test_timeout_is_a_failure(monkeypatch):
    def hang(*args, **kwargs):
        raise TimeoutExpired("oort-vm", kwargs["timeout"])

    monkeypatch.setattr(vm_oracle.subprocess, "run", hang)
    assert vm_oracle.rust_run(None, None).error == "timeout"


def test_shrink_save_and_replay(tmp_path, monkeypatch):
    seen = []

    def mismatch(source, expected, binary, obc, *, rust_only):
        seen.append((source, expected, rust_only))
        return "error position", "injected difference"

    monkeypatch.setattr(vm_fuzz, "compare", mismatch)
    args = ["--rust-bin", sys.executable, "--output", str(tmp_path)]
    assert vm_fuzz.main([*args, "--family", "write", "--seed", "7", "--examples", "4"]) == 1
    path = tmp_path / "write-7.ort"
    source = path.read_text(encoding="utf-8")
    assert source.startswith("#lang oort-core\n")
    xs = source.splitlines()[1].removeprefix("val xs = ")
    expected = Outcome(f"{xs}\n", error="index", site=(4, 1))
    assert seen[-1] == (source, expected, False)
    seen.clear()
    replay = [*args, "--replay", str(path)]
    assert vm_fuzz.main([*replay, "--rust-only"]) == 1
    assert seen == [(source, expected, True)]
    with pytest.raises(SystemExit):
        vm_fuzz.main([*replay, "--expect", "key"])
    path.write_text(source + "\n", encoding="utf-8")
    with pytest.raises(SystemExit):
        vm_fuzz.main(replay)
    path.with_suffix(".expected.json").unlink()
    with pytest.raises(SystemExit):
        vm_fuzz.main([*replay, "--rust-only"])
    assert vm_fuzz.main([*replay, "--expect", "index"]) == 1
    assert seen[-1] == (source + "\n", "index", False)
    monkeypatch.setattr(vm_fuzz, "compare", lambda *args, **kwargs: None)
    assert vm_fuzz.main([*replay, "--expect", "index"]) == 0


@pytest.mark.parametrize(
    ("expected", "wrong", "reason"),
    [
        (Outcome("", "2"), Outcome("", "null"), "return value"),
        (Outcome("-0.0\n", "-0.0"), Outcome("0.0\n", "-0.0"), "stdout"),
        (
            Outcome("1\n", error="zero", site=(2, 26)),
            Outcome("1\n", error="zero", site=(2, 25)),
            "error position",
        ),
    ],
)
def test_both_vms_can_be_wrong(monkeypatch, expected, wrong, reason):
    monkeypatch.setattr(vm_oracle, "compile_to_linked_bundle", lambda *_: None)
    monkeypatch.setattr(vm_oracle, "python_run", lambda *_: wrong)
    monkeypatch.setattr(vm_oracle, "rust_run", lambda *_: wrong)
    failure = vm_oracle.compare("#lang oort-core\n", expected, None, None)
    assert failure[0] == f"Rust: {reason}, Python: {reason}"
    monkeypatch.setattr(vm_oracle, "python_run", lambda *_: pytest.fail("ran Python VM"))
    failure = vm_oracle.compare("#lang oort-core\n", expected, None, None, rust_only=True)
    assert failure[0] == f"Rust: {reason}"


def test_expression_model():
    from tests.property.vm_cases import expression

    assert expression((("x", "-", 4), "//", 2), 1) == ("((x - 4) // 2)", -2)
    assert expression(("x", "%", -3), 5) == ("(x % -3)", -1)
