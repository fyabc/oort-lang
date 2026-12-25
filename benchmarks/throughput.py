"""Manual release benchmark for the Rust host, typed VM and CPython."""

import argparse
import json
import platform
import statistics
import subprocess
import sys
import tempfile
import time
from bisect import bisect_right
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.compile_obc import compile_file


def classify(t, r):
    a = 0 if t < -3.0 else 1 if t < 10.0 else 2 if t < 18.0 else 3
    b = 0 if r < 0.2 else 1 if r < 0.5 else 2 if r < 1.0 else 3
    return a * 4 + b


def scalar(rows):
    total = 0
    for t, r in rows:
        total += classify(t, r)
    return total


def batch(ts, rs):
    n = len(ts)
    i = total = 0
    while i < n:
        total += classify(ts[i], rs[i])
        i += 1
    return total


def integers(n):
    i = total = 0
    while i < n:
        total += i + 1
        i += 1
    return total


def floats(n):
    n = float(n)
    i = total = 0.0
    while i < n:
        total += i + 1.0
        i += 1.0
    return total


def inc(i):
    return i + 1


def plain(n):
    i = total = 0
    while i < n:
        total += inc(i)
        i += 1
    return total


def descend(i, depth):
    return i + 1 if depth == 0 else descend(i, depth - 1)


def recursive(n):
    i = total = 0
    while i < n:
        total += descend(i, 3)
        i += 1
    return total


def closure(n):
    step = 1

    def add(x):
        return x + step

    i = total = 0
    while i < n:
        total += add(i)
        i += 1
    return total


class Adder:
    def __init__(self):
        self.step = 1

    def add(self, i):
        return i + self.step


def method(n):
    a = Adder()
    i = total = 0
    while i < n:
        total += a.add(i)
        i += 1
    return total


@dataclass(slots=True)
class Entry:
    x: int


def adt(n):
    i = total = 0
    while i < n:
        match Entry(i):
            case Entry(x):
                total += x + 1
        i += 1
    return total


KERNELS = (integers, floats, plain, recursive, closure, method, adt)


def expected(rows):
    n = len(rows)
    score = sum(
        4 * bisect_right((-3.0, 10.0, 18.0), t) + bisect_right((0.2, 0.5, 1.0), r) for t, r in rows
    )
    return {
        "native.classify": score,
        "vm.scalar": score,
        "vm.batch": score,
        "vm.resident": score,
        "vm.constant": n,
        "vm.ingest": 2 * n,
        "vm.scan": sum(t < r for t, r in rows),
        **{f"{rt}.{fn.__name__}": n * (n + 1) // 2 for rt in ("native", "vm") for fn in KERNELS},
    }


def check(name, result, want):
    if result != want:
        raise ValueError(f"{name}: expected {want}, got {result}")


def python_samples(ts, rs, rows, repeat, answers):
    def measure(fn, args, want):
        check(fn.__name__, fn(*args), want)
        ns = []
        for _ in range(repeat):
            start = time.perf_counter_ns()
            result = fn(*args)
            ns.append(time.perf_counter_ns() - start)
            check(fn.__name__, result, want)
        return ns

    samples = {
        "python.scalar": measure(scalar, (rows,), answers["vm.scalar"]),
        "python.batch": measure(batch, (ts, rs), answers["vm.batch"]),
    }
    for fn in KERNELS:
        samples[f"python.{fn.__name__}"] = measure(fn, (len(rows),), answers[f"vm.{fn.__name__}"])
    return samples


def read_samples(output, answers, repeat, width):
    samples = {k: [] for k in answers}
    for line in output.splitlines():
        name, result, *metrics = line.split()
        check(name, int(result), answers[name])
        check(f"{name} fields", len(metrics), width)
        samples[name].append(tuple(map(int, metrics)))
    for name, values in samples.items():
        check(f"{name} samples", len(values), repeat)
    return samples


def run(n, repeat):
    ts = [(i * 37 % 160) / 4.0 - 10.0 for i in range(n)]
    rs = [(i * 13 % 121) / 100.0 for i in range(n)]
    rows = list(zip(ts, rs, strict=True))
    answers = expected(rows)
    examples = ROOT / "rust/oort-vm/examples"
    with tempfile.TemporaryDirectory() as tmp:
        for stem in ("rules", "throughput"):
            compile_file(examples / f"{stem}.ort", Path(tmp) / f"{stem}.obc", bundle=True)

        def rust(binary):
            suffix = ".exe" if sys.platform == "win32" else ""
            exe = ROOT / "rust/target/release/examples" / (binary + suffix)
            return subprocess.check_output([exe, tmp, str(n), str(repeat)], text=True)

        timed = read_samples(rust("typed_perf"), answers, repeat, 1)
        heap = read_samples(rust("typed_heap"), answers, 1, 2)

    samples = {k: [ns for (ns,) in v] for k, v in timed.items()}
    samples.update(python_samples(ts, rs, rows, repeat, answers))
    return {
        "rows": n,
        "repeat": repeat,
        "python": platform.python_version(),
        "system": platform.system(),
        "machine": platform.machine(),
        "checksums": answers,
        "samples_ns": samples,
        "median_ns_per_row": {k: statistics.median(v) / n for k, v in samples.items()},
        "heap": {k: {"allocations": v[0][0], "peak_extra_bytes": v[0][1]} for k, v in heap.items()},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rows", type=int, default=200_000)
    parser.add_argument("--repeat", type=int, default=5)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    if not 1 <= args.rows <= 1_000_000 or args.repeat < 1:
        parser.error("expected 1..1000000 rows and a positive repeat count")
    report = run(args.rows, args.repeat)
    if args.json:
        print(json.dumps(report, indent=2))
        return
    print(f"{args.rows} rows, median of {args.repeat} runs, CPython {report['python']}")
    print(f"{'case':20} {'ms':>10} {'ns/row':>10} {'allocs':>12} {'peak +B':>12}")
    for name, ns in report["median_ns_per_row"].items():
        m = report["heap"].get(name, {})
        print(
            f"{name:20} {ns * args.rows / 1e6:10.3f} {ns:10.2f} "
            f"{m.get('allocations', '-'):>12} {m.get('peak_extra_bytes', '-'):>12}"
        )


if __name__ == "__main__":
    main()
