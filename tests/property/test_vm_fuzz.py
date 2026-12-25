"""Check the differential test harness without requiring the optional Rust build."""

import sys
from subprocess import CompletedProcess, TimeoutExpired

import pytest

pytest.importorskip("hypothesis")

from tests.property import vm_fuzz, vm_oracle
from tests.property.vm_oracle import Outcome, difference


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

    def mismatch(source, expected, binary, obc):
        seen.append((source, expected))
        return "error position", "injected difference"

    monkeypatch.setattr(vm_fuzz, "compare", mismatch)
    args = ["--rust-bin", sys.executable, "--output", str(tmp_path)]
    assert vm_fuzz.main([*args, "--family", "write", "--seed", "7", "--examples", "4"]) == 1
    path = tmp_path / "write-7.ort"
    source = path.read_text(encoding="utf-8")
    assert source.startswith("#lang oort-core\n")
    assert seen[-1] == (source, "index")
    seen.clear()
    assert vm_fuzz.main([*args, "--replay", str(path), "--expect", "index"]) == 1
    assert seen == [(source, "index")]
    monkeypatch.setattr(vm_fuzz, "compare", lambda *args: None)
    assert vm_fuzz.main([*args, "--replay", str(path), "--expect", "index"]) == 0
