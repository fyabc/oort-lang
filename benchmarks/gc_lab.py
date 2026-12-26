"""Measure explicit full collections in the standalone Rust GC prototype."""

import argparse
import json
import platform
import subprocess
from pathlib import Path

RUST = Path(__file__).resolve().parents[1] / "rust"
CASES = ("small", "medium", "large", "live", "garbage", "sparse")


def sample(memory: bool) -> dict:
    cmd = ["cargo", "run", "--quiet", "--locked", "--release", "--example", "gc_lab"]
    if memory:
        cmd += ["--features", "gc-lab-heap"]
    raw = subprocess.check_output([*cmd, "--", "--measure"], cwd=RUST)
    report = json.loads(raw)
    if set(report["cases"]) != set(CASES) or (report["drop"] is not None) != memory:
        raise ValueError("unexpected gc_lab build or workload")
    return report


def run(repeat: int) -> dict:
    # Build once per configuration. Never time the counting allocator.
    timings = [sample(False) for _ in range(repeat)]
    memory = sample(True)
    for _ in range(repeat - 1):
        if sample(True) != memory:
            raise ValueError("allocation counts or live bytes changed between runs")
    cases = {}
    for name in CASES:
        layout = memory["cases"][name].copy()
        heap = layout.pop("metrics")
        samples = []
        for report in timings:
            row = report["cases"][name].copy()
            times = row.pop("metrics")
            if (
                row != layout
                or report["warmup"] != memory["warmup"]
                or len(times["pauses_ns"]) != memory["samples"]
            ):
                raise ValueError(f"inconsistent workload for {name}")
            samples.append(times)
        pauses = sorted(ns for times in samples for ns in times["pauses_ns"])
        # Nearest rank, pooled across processes. Keep each raw run for inspection.
        summary = {f"p{p}": pauses[(len(pauses) * p - 1) // 100] for p in (50, 95, 99)}
        cases[name] = {
            **layout,
            "allocations": heap.pop("allocations"),
            "bytes": heap,
            "summary_ns": {**summary, "max": pauses[-1]},
            "runs": samples,
        }
    return {
        "system": platform.system(),
        "machine": platform.machine(),
        "rustc": subprocess.check_output(["rustc", "--version"], cwd=RUST, text=True).strip(),
        "repeat": repeat,
        "samples": memory["samples"],
        "warmup": memory["warmup"],
        "cases": cases,
        "drop": memory["drop"],
    }


def show(report: dict) -> None:
    print(f"{report['repeat']} processes x {report['samples']} full GCs per case, pauses in ms")
    print(
        "case        live    dead     p50     p95     p99     max   peak KiB    idle KiB   drop B"
    )
    for name, row in report["cases"].items():
        t = row["summary_ns"]
        m = row["bytes"]
        print(
            f"{name:9} {row['live']:6} {row['dead']:7} {t['p50'] / 1e6:7.3f} "
            f"{t['p95'] / 1e6:7.3f} {t['p99'] / 1e6:7.3f} {t['max'] / 1e6:7.3f} "
            f"{m['peak'] / 1024:10.1f} {m['idle'] / 1024:11.1f} {m['after_drop']:8}"
        )
    for row in report["drop"]:
        print(f"After 1/100/1000 drops (final GC={row['sweep']}), bytes {row['bytes']}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repeat", type=int, default=3)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    if args.repeat < 1:
        parser.error("repeat must be positive")
    report = run(args.repeat)
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        show(report)


if __name__ == "__main__":
    main()
