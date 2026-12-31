"""Generate source and independent expectations from the same raw inputs.

Keep this module free of compiler and runtime imports. Sites count the #lang line.
"""

import operator
from dataclasses import dataclass

from hypothesis import strategies as st


@dataclass(frozen=True)
class Outcome:
    stdout: str
    value: str | None = None
    error: str | None = None
    site: tuple[int, int] | None = None
    detail: str = ""


@dataclass(frozen=True)
class Case:
    source: str
    expected: Outcome


SMALL = st.integers(-20, 20)
INT = st.one_of(SMALL, st.sampled_from([2**53 + 1, 2**63, -(2**63), 2**80 + 7]))
NONZERO = st.one_of(st.integers(1, 8), st.integers(-8, -1))
LIST = st.lists(INT, min_size=1, max_size=6)
BOUND = st.one_of(st.none(), INT)


OPS = {
    "+": operator.add,
    "-": operator.sub,
    "*": operator.mul,
    "//": operator.floordiv,
    "%": operator.mod,
}


def combine(children):
    return st.one_of(
        st.tuples(children, st.sampled_from("+-*"), children),
        st.tuples(children, st.sampled_from(["//", "%"]), NONZERO),
    )


EXPR = st.recursive(st.one_of(st.just("x"), INT), combine, max_leaves=6)


def expression(tree, x):
    if not isinstance(tree, tuple):
        return str(tree), x if tree == "x" else tree
    left, op, right = tree
    a, first = expression(left, x)
    b, second = expression(right, x)
    return f"({a} {op} {b})", OPS[op](first, second)


@st.composite
def arithmetic(draw):
    left, right, x = draw(EXPR), draw(EXPR), draw(INT)
    a, y = expression(left, x)
    b, other = expression(right, x)
    source = f"val x = {x}\nval y = {a}\nprint(y, y < x)\nif y < x {{ {b} }} else {{ y + x }}"
    return Case(source, Outcome(f"{y} {str(y < x).lower()}\n", str(other if y < x else y + x)))


@st.composite
def floats(draw):
    a = draw(st.integers(-100, 100)) / 10
    b = draw(NONZERO) / 10
    q, r = divmod(a, b)
    return Case(f"val a = {a}\nval b = {b}\nprint(a // b)\na % b", Outcome(f"{q}\n", str(r)))


@st.composite
def slices(draw):
    start, stop = draw(BOUND), draw(BOUND)
    step = draw(st.one_of(NONZERO, st.sampled_from([2**80, -(2**80)])))
    text = draw(st.text(alphabet="a中β🌕", min_size=1, max_size=6))
    xs = draw(LIST)
    bounds = ":".join("" if i is None else str(i) for i in (start, stop))
    span = f"{bounds}:{step}"
    source = f"""val xs = {xs}
val alias = xs
print(xs[{span}], "{text}"[{span}])
xs[{bounds}] = alias[{span}]
print(alias)
len(xs)"""
    piece = xs[start:stop:step]
    changed = xs.copy()
    changed[start:stop] = piece
    return Case(source, Outcome(f"{piece} {text[start:stop:step]}\n{changed}\n", str(len(changed))))


@st.composite
def closures(draw):
    reverse, divisor, xs = draw(st.booleans()), draw(NONZERO), draw(LIST)
    source = f"""def run(xs: List[Int]) -> Int {{
    var count = 0
    val key = do(x: Int) -> Int {{ count = count + 1; x % {divisor} }}
    print(sorted(xs, key, {str(reverse).lower()}), xs)
    count
}}
run({xs})"""
    ordered = sorted(xs, key=lambda x: x % divisor, reverse=reverse)
    return Case(source, Outcome(f"{ordered} {xs}\n", str(len(xs))))


@st.composite
def patterns(draw):
    cutoff, fallback, xs = draw(SMALL), draw(SMALL), draw(LIST)
    source = f"""enum Item {{ Entry(x: Int), Empty }}
def id[T](x: T) -> T {{ x }}
def run(xs: List[Int]) -> Int {{
    var total = 0
    for i in xs {{
        val item = if i < {cutoff} {{ Empty }} else {{ Entry(id(i)) }}
        total = total + match item {{ Entry(x) => x, Empty => {fallback} }}
    }}
    total
}}
run({xs})"""
    total = sum(fallback if i < cutoff else i for i in xs)
    return Case(source, Outcome("", str(total)))


@st.composite
def index_error(draw, write):
    xs = draw(LIST)
    i = draw(st.one_of(st.integers(len(xs), 10), st.integers(-10, -len(xs) - 1), st.just(2**80)))
    action = f"xs[{i}]" + (f" = {draw(SMALL)}" if write else "")
    return Case(
        f"val xs = {xs}\nprint(xs)\n{action}", Outcome(f"{xs}\n", error="index", site=(4, 1))
    )


@st.composite
def division_error(draw, typed):
    prefix = "def bad(n: Int) -> Int { " if typed else "def bad(n) { "
    op = draw(st.sampled_from(["//", "%"]))
    prefix += f"{draw(INT)} "  # Report the operator, after the entire signed operand.
    source = f"{prefix}{op} (n - n) }}\nprint(1)\nbad({draw(INT)})"
    return Case(source, Outcome("1\n", error="zero", site=(2, len(prefix) + 1)))


def step_error(xs):
    return Case(
        f"val step = 0\nval xs = {xs}\nprint(xs)\nxs[::step]",
        Outcome(f"{xs}\n", error="step", site=(5, 1)),
    )


def length_error(xs):
    return Case(
        f"val xs = {xs}\nprint(xs)\nxs[::2] = []", Outcome(f"{xs}\n", error="length", site=(4, 1))
    )


def key_error(i):
    return Case(
        f"val d = {{: {i}: 1 :}}\nprint(len(d))\nd[{i + 1}]",
        Outcome("1\n", error="key", site=(4, 1)),
    )


FAMILIES = {
    "arithmetic": arithmetic(),
    "floats": floats(),
    "slices": slices(),
    "closures": closures(),
    "patterns": patterns(),
    "read": index_error(False),
    "write": index_error(True),
    "division": division_error(True),
    "step": LIST.map(step_error),
    "length": LIST.map(length_error),
    "key": INT.map(key_error),
    "dynamic-arithmetic": arithmetic(),
    "dynamic-floats": floats(),
    "dynamic-division": division_error(False),
}


def programs(name):
    dialect = "object" if name.startswith("dynamic-") else "core"
    return FAMILIES[name].map(
        lambda case: Case(f"#lang oort-{dialect}\n{case.source}\n", case.expected)
    )
