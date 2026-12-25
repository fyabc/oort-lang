"""Generate bounded programs, compare Python and Rust, shrink and replay differences."""

import argparse
import random
import tempfile
from pathlib import Path

import hypothesis
from hypothesis import Phase, find, settings
from hypothesis import strategies as st
from hypothesis.errors import NoSuchExample

from scripts.rust_vm_check import DEFAULT_RUST_BIN, ROOT
from tests.property.vm_oracle import compare

SMALL = st.integers(-20, 20)
INT = st.one_of(SMALL, st.sampled_from([2**53 + 1, 2**63, -(2**63), 2**80 + 7]))
NONZERO = st.one_of(st.integers(1, 8), st.integers(-8, -1))
LIST = st.lists(INT, min_size=1, max_size=6)
BOUND = st.one_of(st.just(""), INT.map(str))


def combine(children):
    return st.one_of(
        st.builds(lambda a, op, b: f"({a} {op} {b})", children, st.sampled_from("+-*"), children),
        st.builds(
            lambda a, op, b: f"({a} {op} {b})", children, st.sampled_from(["//", "%"]), NONZERO
        ),
    )


EXPR = st.recursive(st.one_of(st.just("x"), INT.map(str)), combine, max_leaves=6)


@st.composite
def arithmetic(draw):
    a, b = draw(EXPR), draw(EXPR)
    return f"val x = {draw(INT)}\nval y = {a}\nprint(y, y < x)\nif y < x {{ {b} }} else {{ y + x }}"


@st.composite
def floats(draw):
    a = draw(st.integers(-100, 100)) / 10
    b = draw(NONZERO) / 10
    return f"val a = {a}\nval b = {b}\nprint(a // b)\na % b"


@st.composite
def slices(draw):
    start, stop = draw(BOUND), draw(BOUND)
    step = draw(st.one_of(NONZERO, st.sampled_from([2**80, -(2**80)])))
    text = draw(st.text(alphabet="a中β🌕", min_size=1, max_size=6))
    span = f"{start}:{stop}:{step}"
    return f"""val xs = {draw(LIST)}
val alias = xs
print(xs[{span}], "{text}"[{span}])
xs[{start}:{stop}] = alias[{span}]
print(alias)
len(xs)"""


@st.composite
def closures(draw):
    reverse = draw(st.sampled_from(["false", "true"]))
    return f"""def run(xs: List[Int]) -> Int {{
    var count = 0
    val key = do(x: Int) -> Int {{ count = count + 1; x % {draw(NONZERO)} }}
    print(sorted(xs, key, {reverse}), xs)
    count
}}
run({draw(LIST)})"""


@st.composite
def patterns(draw):
    return f"""enum Item {{ Entry(x: Int), Empty }}
def id[T](x: T) -> T {{ x }}
def run(xs: List[Int]) -> Int {{
    var total = 0
    for i in xs {{
        val item = if i < {draw(SMALL)} {{ Empty }} else {{ Entry(id(i)) }}
        total = total + match item {{ Entry(x) => x, Empty => {draw(SMALL)} }}
    }}
    total
}}
run({draw(LIST)})"""


@st.composite
def index_error(draw, write):
    xs = draw(LIST)
    i = draw(st.one_of(st.integers(len(xs), 10), st.integers(-10, -len(xs) - 1), st.just(2**80)))
    action = f"xs[{i}]" + (f" = {draw(SMALL)}" if write else "")
    return f"val xs = {xs}\nprint(xs)\n{action}"


@st.composite
def division_error(draw, typed):
    arg = "n: Int" if typed else "n"
    result = " -> Int" if typed else ""
    op = draw(st.sampled_from(["//", "%"]))
    return f"def bad({arg}){result} {{ {draw(INT)} {op} (n - n) }}\nprint(1)\nbad({draw(INT)})"


# Each family gets its own budget, including each kind of intentional runtime error.
FAMILIES = {
    "arithmetic": (arithmetic(), None),
    "floats": (floats(), None),
    "slices": (slices(), None),
    "closures": (closures(), None),
    "patterns": (patterns(), None),
    "read": (index_error(False), "index"),
    "write": (index_error(True), "index"),
    "division": (division_error(True), "zero"),
    "step": (LIST.map(lambda xs: f"val step = 0\nval xs = {xs}\nprint(xs)\nxs[::step]"), "step"),
    "length": (LIST.map(lambda xs: f"val xs = {xs}\nprint(xs)\nxs[::2] = []"), "length"),
    "key": (INT.map(lambda i: f"val d = {{: {i}: 1 :}}\nprint(len(d))\nd[{i + 1}]"), "key"),
    "dynamic-arithmetic": (arithmetic(), None),
    "dynamic-floats": (floats(), None),
    "dynamic-division": (division_error(False), "zero"),
}


def search(name, args, obc):
    bodies, expected = FAMILIES[name]
    dialect = "object" if name.startswith("dynamic-") else "core"
    programs = bodies.map(lambda body: f"#lang oort-{dialect}\n{body}\n")
    first = None
    attempts = 0

    def fails(source):
        nonlocal first, attempts
        attempts += 1
        failure = compare(source, expected, args.rust_bin, obc)
        if failure is None:
            return False
        # Don't replace a wrong result with a compiler rejection while shrinking.
        if first is None:
            first = failure[0]
        return first == failure[0]

    try:
        reduced = find(
            programs,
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
    failure = compare(reduced, expected, args.rust_bin, obc)
    args.output.mkdir(parents=True, exist_ok=True)
    path = args.output / f"{name}-{args.seed}.ort"
    path.write_text(reduced, encoding="utf-8")
    print(f"  {name} FAIL ({first}) after {attempts} checks\n{reduced}", flush=True)
    print(failure[1] if failure else "failure not reproduced on final run")
    print(f'Replay with --replay "{path}"' + (f" --expect {expected}" if expected else ""))
    return False


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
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
            failure = compare(
                args.replay.read_text(encoding="utf-8"), args.expect, args.rust_bin, obc
            )
            print("\n".join(failure) if failure else "Replay OK")
            return int(failure is not None)
        print(f"Hypothesis {hypothesis.__version__}, seed={args.seed}, examples={args.examples}")
        results = [search(name, args, obc) for name in args.family or FAMILIES]
        return int(not all(results))


if __name__ == "__main__":
    raise SystemExit(main())
