"""Compare whole linked programs on Rc, stress GC and automatic GC."""

import argparse
import subprocess
import sys
import tempfile
from pathlib import Path

from rust_vm_check import CORE_EXAMPLES, ROOT, compile_files_to_bundle

# Expectations are independent of the VM used as the differential reference.
OUTPUT = {
    "08_00": "6\ntrue\ntrue\n",
    "08_01": "1\n120\ntrue\n",
    "08_03": "12\n12\n0\nCircle(1)\n",
    "08_04": "6\n15\n",
    "08_05": "5\n15\n",
    "08_18": "12\n12\n0\n6\ntrue false true\nCircle(2)\n",
    "08_19": "7\n9\n3 9\n7\n",
    "08_26": "共同刻度 6\n下次同步 36\n整数平方根 134217727\n",
}

# The examples all end in Unit. Exercise values that must survive main's
# frame exit, and errors after an observable side effect.
CASES = {
    "equality": """#lang oort-core
enum Item[T] { First(value: T), Second(value: T), Empty, Missing }
enum Pair { Both(left: Item[List[Int]], right: Item[List[Int]]) }
val n = 1267650600228229401496703205376
val row = [n, 2]
val shared = First(row)
val x = Both(shared, shared)
val y = Both(First([n, 2]), First([n, 2]))
val z = Both(First([n, 2]), First([n, 3]))
val empty: Item[Int] = Empty
val missing: Item[Int] = Missing
print(empty == empty, empty != missing, First(1) == Second(1))
print(x == y, x != y, x == z, z != x)
print(First([n]) == First([n + 1]), First([n]) != First([n, 2]))
row[1] = 3
print(x == y, x != y)
row[1] = 2
x == y
""",
    "identity": """#lang oort-core
class Point {
    var n: Int
    def __init__(n: Int) { this.n = n }
}
enum Box { Hold(point: Point) }
val a = Point(1)
val b = Point(1)
val alias = a
print(a == alias, a == b, a != b)
print(Hold(a) == Hold(alias), Hold(a) == Hold(b))
Hold(a) != Hold(b)
""",
    "rings": """#lang oort-core
enum Chain { Stop, Link(rows: List[Chain], label: Int) }
def ring(n: Int) -> Chain {
    val rows = [Stop]
    val c = Link(rows, n)
    rows[0] = c
    c
}
val x = ring(7)
val y = ring(7)
val z = ring(8)
print(x == x, x == y, x != y)
print(x == z, x != z)
val row = [y]
val other = Link(row, 7)
print(x == other)
row[0] = z
x != other
""",
    "nested": """#lang oort-core
enum Tree { Leaf(row: List[Int]), Node(left: Tree, right: Tree), Empty }
enum Box[T] { Wrap(item: T) }
def make() -> Box[Tree] {
    val row = [1, 1267650600228229401496703205376]
    val branch = Leaf(row)
    val tree = Node(branch, Node(Empty, branch))
    print(tree)
    row[0] = 4
    Wrap(tree)
}
make()
""",
    "rows": """#lang oort-core
def copy() -> List[List[Int]] {
    val row = [1, 2]
    print(row, true)
    [row, row, [3]]
}
copy()
""",
    "object": """#lang oort-core
class Counter {
    var n: Int
    def __init__(n: Int) { this.n = n }
    def read() -> Int { this.n }
}
val c = Counter(7)
print(c.read())
c
""",
    "divide": """#lang oort-core
enum Answer { Start, Found(n: Int) }
def divide(n: Int) -> Int {
    print(Found(4))
    7 // n
}
def outer(n: Int) -> Int { divide(n) }
print(Start)
outer(0)
print(99)
""",
    "bounds": """#lang oort-core
def take(rows: List[List[Int]], i: Int) -> Int {
    print(rows)
    rows[i][0]
}
take([[7], [8]], 2)
print(99)
""",
    "function": """#lang oort-core
def id(n: Int) -> Int { n }
print(id(5))
id
""",
}

TREE = "Node(Leaf([1, 1267650600228229401496703205376]), Node(Empty, Leaf([1, 1267650600228229401496703205376])))"
EXPECTED = {
    "equality": (
        0,
        "true true false\ntrue false false true\nfalse true\nfalse true\n",
        "value: true\n",
    ),
    "identity": (0, "true false true\ntrue false\n", "value: true\n"),
    "rings": (0, "true true false\nfalse true\ntrue\n", "value: true\n"),
    "nested": (0, TREE + "\n", "value: Wrap(" + TREE.replace("[1,", "[4,") + ")\n"),
    "rows": (0, "[1, 2] true\n", "value: [[1, 2], [1, 2], [3]]\n"),
    "object": (0, "7\n", "value: <Counter object>\n"),
    "divide": (
        1,
        "Start\nFound(4)\n",
        "{file}:5:7: error: division or modulo by zero\n"
        "  note: called from outer at {file}:7:28\n"
        "  note: called from <main> at {file}:9:1\n",
    ),
    "bounds": (
        1,
        "[[7], [8]]\n",
        "{file}:4:5: error: index out of range\n  note: called from <main> at {file}:6:1\n",
    ),
    "function": (1, "5\n", "typed main returned an iterable or function value\n"),
}

Outcome = tuple[int, str, str]


def run(command: list[str], bundle: Path, *, trace: bool = False) -> Outcome:
    result = subprocess.run(
        [*command, bundle, *(["--trace"] if trace else [])],
        capture_output=True,
        encoding="utf-8",
        timeout=20,
        check=False,
    )
    return result.returncode, result.stdout, result.stderr


def check(work: Path, target: Path) -> None:
    suffix = ".exe" if sys.platform == "win32" else ""
    rc = [str(target / f"oort-vm{suffix}")]
    gc = str(target / "examples" / f"gc_program{suffix}")
    modes = [[gc, "stress"], [gc, "auto"]]

    def compare(source: Path, expected: Outcome) -> None:
        bundle = work / (source.stem + ".obc")
        compile_files_to_bundle(source, bundle)
        for cmd in (rc, *modes):
            actual = run(cmd, bundle)
            assert actual == expected, (source.name, cmd, actual, expected)
        if source.name.startswith(("08_03", "08_18")) or source.stem in ("nested", "equality"):
            traced = run(rc, bundle, trace=True)
            assert traced[0:2] == expected[0:2] and traced[2].endswith(expected[2])
            if source.stem == "equality":
                assert "EQ_ADT" in traced[2] and "NE_ADT" in traced[2]
            for cmd in modes:
                assert run(cmd, bundle, trace=True) == traced, (source.name, cmd, "trace")

    # As in rust_vm_check, 08_02 imports a module-level value outside the ABI.
    passed = set()
    rejected = set()
    for source in sorted(CORE_EXAMPLES.glob("08_*.ort")):
        key = source.stem[:5]
        if key == "08_02":
            continue
        if key in OUTPUT:
            compare(source, (0, OUTPUT[key], "value: null\n"))
            passed.add(key)
            continue
        bundle = work / (source.stem + ".obc")
        compile_files_to_bundle(source, bundle)
        for cmd in modes:
            code, stdout, stderr = run(cmd, bundle)
            assert code == 1 and stdout == "" and stderr.startswith("unsupported typed GC type "), (
                source.name,
                cmd,
                code,
                stdout,
                stderr,
            )
        rejected.add(key)
    assert passed == OUTPUT.keys()
    assert rejected == {f"08_{i:02}" for i in range(6, 28)} - OUTPUT.keys()
    print(f"Core examples: {len(passed)} matched, {len(rejected)} rejected before main")

    for name, source in CASES.items():
        path = work / f"{name}.ort"
        path.write_text(source, encoding="utf-8")
        code, stdout, stderr = EXPECTED[name]
        compare(path, (code, stdout, stderr.format(file=name)))
    # A recursive enum can point back to itself through a mutable list.
    # The Rc formatter does not handle cycles. Exercise only the GC guard.
    cycle = work / "cycle.ort"
    cycle.write_text(
        """#lang oort-core
enum Tree { Branch(rows: List[Tree]), Empty }
val rows = [Empty]
val x = Branch(rows)
rows[0] = x
print(7)
print(x)
""",
        encoding="utf-8",
    )
    bundle = work / "cycle.obc"
    compile_files_to_bundle(cycle, bundle)
    for cmd in modes:
        expected = "cycle:7:1: error: cannot display a cyclic typed value\n"
        assert run(cmd, bundle) == (1, "7\n", expected)
        code, stdout, stderr = run(cmd, bundle, trace=True)
        assert (code, stdout) == (1, "7\n") and stderr.endswith(expected)
    print(f"Program results and errors: {len(CASES)} matched on Rc, stress and automatic GC")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--release", action="store_true")
    args = parser.parse_args()
    subprocess.run(
        [
            "cargo",
            "build",
            "--locked",
            "--features",
            "typed-gc",
            "--bin",
            "oort-vm",
            "--example",
            "gc_program",
            *(["--release"] if args.release else []),
        ],
        cwd=ROOT / "rust",
        check=True,
    )
    with tempfile.TemporaryDirectory() as directory:
        check(
            Path(directory).resolve(),
            ROOT / "rust/target" / ("release" if args.release else "debug"),
        )


if __name__ == "__main__":
    main()
