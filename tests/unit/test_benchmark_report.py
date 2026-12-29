#! /usr/bin/env python

"""The benchmark report must be derived from machine-readable inputs."""

import json
import sys

import pytest

from benchmarks import report
from benchmarks.reference import run as reference_run
from benchmarks.report import render


def test_report_renders_pytest_vm_reference_and_history():
    benchmark = {
        "datetime": "2026-11-21T12:00:00+00:00",
        "commit_info": {"id": "abcdef123456", "dirty": False},
        "machine_info": {
            "system": "TestOS",
            "release": "1",
            "python_version": "3.12.0",
            "cpu": {"brand_raw": "Test CPU"},
        },
        "benchmarks": [
            {
                "name": "test_micro_arithmetic",
                "stats": {"median": 0.00005},
            },
            {
                "name": "test_interpreter_fib",
                "stats": {"median": 0.2},
            },
            {
                "name": "test_vm_fib",
                "stats": {"median": 0.1},
            },
            {
                "name": "test_empty_program",
                "stats": {"median": 0.002},
            },
        ],
    }
    reference = {
        "repeat": 3,
        "runtimes": ["oort", "oort-vm", "python"],
        "versions": {
            "oort": "Oort 0.3.1",
            "oort-vm": "Oort 0.3.1",
            "python": "Python 3.12.0",
        },
        "runtime_overrides": {},
        "exec_ms": {
            "oort": {"fib": 100.0, "loop": 50.0, "methods": 25.0},
            "oort-vm": {"fib": 50.0, "loop": 25.0, "methods": 10.0},
            "python": {"fib": 1.0, "loop": 1.0, "methods": 1.0},
        },
        "startup_ms": {"oort": 400.0, "oort-vm": 450.0, "python": 40.0},
    }
    history = [
        {
            "date": "2026-11-21",
            "status": "slice",
            "fib_ms": 20.0,
            "fib_speedup": 5.0,
            "loop_ms": 10.0,
            "loop_speedup": 2.0,
            "note": "test",
        }
    ]
    text = render(
        benchmark,
        reference,
        history,
        benchmark_path="benchmark.json",
        reference_path="reference.json",
    )
    assert "0.050 ms" in text
    assert "200.0 ms" in text
    assert "100.0 ms" in text
    assert "**2.00" in text
    assert "Oort VM" in text
    assert "Python 3.12.0" in text
    assert "Test CPU" in text
    assert "5.00" in text
    assert "benchmarks/report.py" in text


@pytest.fixture
def report_files(tmp_path, monkeypatch):
    benchmark = tmp_path / "benchmark.json"
    reference = tmp_path / "reference.json"
    output = tmp_path / "RESULTS.md"
    clean = {"id": "a" * 40, "dirty": False}
    benchmark.write_text(json.dumps({"commit_info": clean}), encoding="utf-8")
    reference.write_text(
        json.dumps({"commit_info": clean, "versions": {"oort": "Oort 0.3.1"}}),
        encoding="utf-8",
    )
    monkeypatch.setattr(report, "RESULTS", output)
    monkeypatch.setattr(
        sys, "argv", ["report", "--benchmark", str(benchmark), "--reference", str(reference)]
    )
    return benchmark, reference, output


def test_report_checks_recorded_inputs_not_current_checkout(report_files, monkeypatch):
    _, _, output = report_files
    assert report.main() == 0
    text = output.read_text(encoding="utf-8")
    assert "aaaaaaa" in text and "Oort 0.3.1" in text
    monkeypatch.setattr(sys, "argv", [*sys.argv, "--check"])
    assert report.main() == 0
    output.write_text("stale", encoding="utf-8")
    assert report.main() == 1
    assert output.read_text(encoding="utf-8") == "stale"


@pytest.mark.parametrize(
    ("filename", "info", "reason"),
    [
        ("benchmark", {"id": "a" * 40, "dirty": True}, "benchmark: dirty"),
        ("reference", {"id": "a" * 40, "dirty": True}, "reference: dirty"),
        ("reference", None, "missing or invalid"),
        ("benchmark", {"id": "unversioned", "dirty": False}, "missing or invalid"),
        ("benchmark", {"id": "a" * 40}, "unknown working tree"),
        ("reference", {"id": "a" * 39 + "b", "dirty": False}, "different commits"),
    ],
)
def test_unverified_input_never_overwrites_snapshot(
    report_files, monkeypatch, filename, info, reason
):
    benchmark, reference, output = report_files
    path = benchmark if filename == "benchmark" else reference
    path.write_text(json.dumps({"commit_info": info} if info else {}), encoding="utf-8")
    output.write_text("original", encoding="utf-8")
    args = sys.argv
    for flags in ([], ["--check"]):
        monkeypatch.setattr(sys, "argv", [*args, *flags])
        with pytest.raises(SystemExit, match=reason):
            report.main()
    assert output.read_text(encoding="utf-8") == "original"


def test_local_override_requires_separate_destination(report_files, monkeypatch):
    benchmark, _, output = report_files
    benchmark.write_text(
        json.dumps({"commit_info": {"id": "a" * 40, "dirty": True}}), encoding="utf-8"
    )
    monkeypatch.setattr(sys, "argv", [*sys.argv, "--allow-dirty"])
    with pytest.raises(SystemExit, match="separate --output"):
        report.main()
    local = output.with_name("local.md")
    monkeypatch.setattr(sys, "argv", [*sys.argv, "--output", str(local)])
    assert report.main() == 0
    text = local.read_text(encoding="utf-8")
    assert "本地实验" in text and "aaaaaaa+dirty" in text
    assert not output.exists()


def test_reference_discards_provenance_if_checkout_changes(monkeypatch, capsys):
    states = iter([{"id": "a" * 40, "dirty": False}, {"id": "b" * 40, "dirty": False}])
    monkeypatch.setattr(reference_run, "_commit_info", lambda: next(states))
    monkeypatch.setattr(reference_run, "runtime_version", lambda *_: "Python 3.12")
    monkeypatch.setattr(reference_run, "measure", lambda *args, **kwargs: (0.1, 0.01))
    monkeypatch.setattr(sys, "argv", ["run", "--runtime", "python", "--json"])
    assert reference_run.main() == 0
    assert json.loads(capsys.readouterr().out)["commit_info"] == {}
