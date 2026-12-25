"""Check bounded programs against a semantic model, shrink and replay differences."""

import argparse
import json
import random
import tempfile
from dataclasses import asdict
from pathlib import Path

import hypothesis
from hypothesis import Phase, find, settings
from hypothesis.errors import NoSuchExample

from scripts.rust_vm_check import DEFAULT_RUST_BIN, ROOT
from tests.property.vm_cases import FAMILIES, Outcome, programs
from tests.property.vm_oracle import compare


def search(name, args, obc):
    first = None
    attempts = 0

    def fails(case):
        nonlocal first, attempts
        attempts += 1
        failure = compare(case.source, case.expected, args.rust_bin, obc, rust_only=args.rust_only)
        if failure is None:
            return False
        # Don't replace a wrong result with a compiler rejection while shrinking.
        if first is None:
            first = failure[0]
        return first == failure[0]

    try:
        reduced = find(
            programs(name),
            fails,
            random=random.Random(f"{args.seed}/{name}"),
            settings=settings(
                max_examples=args.examples,
                database=None,
                deadline=None,
                phases=(Phase.generate, Phase.shrink),
            ),
        )
    except NoSuchExample:
        print(f"  {name}: {attempts} OK", flush=True)
        return True
    failure = compare(
        reduced.source, reduced.expected, args.rust_bin, obc, rust_only=args.rust_only
    )
    args.output.mkdir(parents=True, exist_ok=True)
    path = args.output / f"{name}-{args.seed}.ort"
    path.write_text(reduced.source, encoding="utf-8")
    path.with_suffix(".expected.json").write_text(
        json.dumps(asdict(reduced), ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"  {name} FAIL ({first}) after {attempts} checks\n{reduced.source}", flush=True)
    print(failure[1] if failure else "failure not reproduced on final run")
    print(f'Replay with --replay "{path}"' + (" --rust-only" if args.rust_only else ""))
    return False


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--rust-only",
        action="store_true",
        help="check Rust against the model without running Python VMs",
    )
    parser.add_argument("--rust-bin", type=Path, default=DEFAULT_RUST_BIN)
    parser.add_argument("--family", choices=FAMILIES, action="append")
    parser.add_argument("--examples", type=int, default=20, help="per family")
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument("--output", type=Path, default=ROOT / "rust/target/fuzz")
    parser.add_argument("--replay", type=Path, help="rerun a saved, trusted program")
    parser.add_argument("--expect", choices=["zero", "index", "key", "step", "length"])
    args = parser.parse_args(argv)
    if not args.rust_bin.is_file():
        parser.error(f"Rust binary not found: {args.rust_bin}")
    if args.examples < 1 or (args.expect and not args.replay) or (args.replay and args.family):
        parser.error("use positive --examples, --family or --replay [--expect KIND]")
    with tempfile.TemporaryDirectory() as root:
        obc = Path(root) / "case.obc"
        if args.replay:
            source = args.replay.read_text(encoding="utf-8")
            sidecar = args.replay.with_suffix(".expected.json")
            expected = args.expect
            if sidecar.exists():
                data = json.loads(sidecar.read_text(encoding="utf-8"))
                if data["source"] != source:
                    parser.error("source differs from saved model prediction")
                prediction = data["expected"]
                if prediction["site"] is not None:
                    prediction["site"] = tuple(prediction["site"])
                expected = Outcome(**prediction)
                if args.expect and args.expect != expected.error:
                    parser.error("--expect conflicts with saved model prediction")
            elif args.rust_only:
                parser.error("--rust-only replay needs an adjacent .expected.json")
            failure = compare(source, expected, args.rust_bin, obc, rust_only=args.rust_only)
            print("\n".join(failure) if failure else "Replay OK")
            return int(failure is not None)
        print(f"Hypothesis {hypothesis.__version__}, seed={args.seed}, examples={args.examples}")
        results = [search(name, args, obc) for name in args.family or FAMILIES]
        return int(not all(results))


if __name__ == "__main__":
    raise SystemExit(main())
