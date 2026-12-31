#! /usr/bin/env python

"""Object -> core calls through the Python and optional Rust backends."""

import gc
import sys
import threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import Mock

import pytest

from oort_lang.bytecode import typed_boundary
from oort_lang.diagnostics.runtime_errors import OortHostError
from oort_lang.driver.compiler import CompilerError
from tests.helpers import get_compiler

CORE_LIB = """\
#lang oort-core

print("core init")

def add(a: Int, b: Int) -> Int { a + b }

def total(xs: List[Int]) -> Int {
    var sum: Int = 0
    for x in xs { sum = sum + x }
    sum
}

def doubled_total(xs: List[Int]) -> Int { total(xs) * 2 }

def pair(a: Int, b: String) -> Tuple[Int, String] { (a, b) }

def identity(xs: List[Int]) -> List[Int] { xs }

def ping() -> Unit { print("pong") }

def dict_score(d: Dict[String, Int]) -> Int { d["a"] + len(d) }

def set_count(s: Set[Int]) -> Int { len(s) }
"""


def _write(root: Path, name: str, text: str) -> Path:
    path = root / name
    path.write_text(text, encoding="utf-8")
    return path


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_object_imports_core_module(tmp_path, run_file, target):
    _write(tmp_path, "lib.ort", CORE_LIB)
    main = _write(
        tmp_path,
        "main.ort",
        """\
#lang oort-object

from "./lib" import add, total, doubled_total, pair, identity, ping, dict_score, set_count
import "./lib"

print(add(2, 3))
print(lib.add(4, 5))
print(total([1, 2, 3, 4]))
print(doubled_total([1, 2, 3, 4]))
print(pair(7, "x"))
val xs = [1, 2]
val ys = identity(xs)
xs[0] = 99
print(ys[0], xs[0])
print(ping())
print(dict_score({: "a": 10, "b": 20 :}))
print(set_count({. 1, 2, 2 .}))
""",
    )

    result = run_file(main, target=target)
    assert result.stdout == ("core init\n5\n9\n10\n20\n(7, x)\n1 99\npong\nnull\n12\n2\n")


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_boundary_copies_adts_with_module_origin(tmp_path, run_file, target):
    _write(
        tmp_path,
        "a.ort",
        """#lang oort-core
enum Shape { Circle(radius: Int) }
def make(r: Int) -> Shape { Circle(r) }
def area(s: Shape) -> Int { match s { Circle(r) => r * r * 3 } }
""",
    )
    _write(
        tmp_path,
        "b.ort",
        """#lang oort-core
enum Shape { Square(side: Int) }
def make(side: Int) -> Shape { Square(side) }
def area(s: Shape) -> Int { match s { Square(s) => s * s } }
""",
    )
    main = _write(
        tmp_path,
        "main.ort",
        """#lang oort-object
import "./a"
import "./b"
val sa = a.make(2)
val sb = b.make(4)
print(sa, sb)
print(a.area(sa), b.area(sb))
""",
    )

    assert run_file(main, target=target).stdout == "Circle(2) Square(4)\n12 16\n"


@pytest.mark.parametrize("target", ["eval", "vm"])
@pytest.mark.parametrize(
    ("expression", "attribute"), [("failure()", "error"), ("shape()", "radius")]
)
def test_boundary_adt_missing_attribute(tmp_path, caplog, target, expression, attribute):
    _write(
        tmp_path,
        "lib.ort",
        """#lang oort-core
enum Shape { Circle(radius: Int) }
def shape() -> Shape { Circle(2) }
def failure() -> Result[Int, String] { Err("negative") }
""",
    )
    main = _write(
        tmp_path,
        "main.ort",
        f"""#lang oort-object
import "./lib"
val item = lib.{expression}
print(item.{attribute})
""",
    )

    with pytest.raises(CompilerError):
        get_compiler(["NOT_EXIST", "-t", target]).run_file(main)
    assert "main.ort:4:7:" in caplog.text
    assert "OortAttributeError" in caplog.text
    assert f"has no attribute '{attribute}'" in caplog.text


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_boundary_adt_type_has_metaclass(tmp_path, run_file, target):
    _write(
        tmp_path,
        "lib.ort",
        """#lang oort-core
def make() -> Result[Int, String] { Ok(7) }
def read(r: Result[Int, String]) -> Int { match r { Ok(n) => n, Err(e) => -1 } }
""",
    )
    main = _write(
        tmp_path,
        "main.ort",
        """#lang oort-object
import "./lib"
val r = lib.make()
print(type(type(r)) == Type)
print(type(r).mro()[1] == Object)
print(lib.read(r))
""",
    )

    assert run_file(main, target=target).stdout == "true\ntrue\n7\n"


@pytest.mark.parametrize("target", ["eval", "vm"])
def test_boundary_core_module_can_import_core(tmp_path, run_file, target):
    _write(
        tmp_path,
        "math.ort",
        "#lang oort-core\ndef add(a: Int, b: Int) -> Int { a + b }\n",
    )
    _write(
        tmp_path,
        "lib.ort",
        '#lang oort-core\nfrom "./math" import add\ndef calc(n: Int) -> Int { add(n, 1) }\n',
    )
    main = _write(
        tmp_path,
        "main.ort",
        '#lang oort-object\nfrom "./lib" import calc\nprint(calc(41))\n',
    )

    assert run_file(main, target=target).stdout == "42\n"


def test_boundary_binds_only_module_exports(tmp_path, caplog):
    _write(
        tmp_path,
        "math.ort",
        "#lang oort-core\ndef add(a: Int, b: Int) -> Int { a + b }\n",
    )
    _write(
        tmp_path,
        "lib.ort",
        '#lang oort-core\nfrom "./math" import add\ndef calc(n: Int) -> Int { add(n, 1) }\n',
    )
    main = _write(
        tmp_path,
        "main.ort",
        '#lang oort-object\nfrom "./lib" import calc\nprint(calc(41))\nprint(add(1, 2))\n',
    )

    compiler = get_compiler(["NOT_EXIST", "-t", "vm"])
    with pytest.raises(CompilerError):
        compiler.run_file(main)
    assert "Name 'add' is not defined" in caplog.text


def test_boundary_guard_rejects_wrong_argument_type(tmp_path, caplog):
    _write(
        tmp_path,
        "lib.ort",
        "#lang oort-core\ndef add(a: Int, b: Int) -> Int { a + b }\n",
    )
    main = _write(
        tmp_path,
        "main.ort",
        '#lang oort-object\nfrom "./lib" import add\nprint(add("x", 1))\n',
    )

    compiler = get_compiler(["NOT_EXIST", "-t", "vm"])
    with pytest.raises(CompilerError):
        compiler.run_file(main)
    assert "Boundary guard failed for 'add' argument 0" in caplog.text


def test_core_to_object_import_remains_rejected(tmp_path, caplog):
    _write(tmp_path, "lib.ort", "#lang oort-object\ndef value() { 1 }\n")
    main = _write(
        tmp_path,
        "main.ort",
        '#lang oort-core\nfrom "./lib" import value\nprint(value())\n',
    )

    with pytest.raises(SystemExit):
        get_compiler(["NOT_EXIST", "-t", "vm"]).run_file(main)
    assert "Cannot import a 'oort-object' module from an 'oort-core' module" in caplog.text


def test_boundary_rejects_typed_classes(tmp_path, caplog):
    _write(tmp_path, "lib.ort", "#lang oort-core\nclass Box { val value: Int = 1 }\n")
    main = _write(
        tmp_path, "main.ort", '#lang oort-object\nfrom "./lib" import Box\nprint(Box().value)\n'
    )
    compiler = get_compiler(["NOT_EXIST", "-t", "vm"])
    with pytest.raises((CompilerError, SystemExit)):
        compiler.run_file(main)
    assert "Classes and interfaces cannot cross" in caplog.text


@pytest.mark.parametrize("target", ["vm", "eval"])
def test_boundary_nested_copies_and_exact_values(tmp_path, run_file, target):
    _write(
        tmp_path,
        "lib.ort",
        """#lang oort-core
def echo(xs: List[List[Int]]) -> List[List[Int]] { xs }
def twice(n: Int) -> Int { n * 2 }
def echo_sets(s: Set[Int]) -> Set[Int] { s }
def echo_dict(d: Dict[String, List[Int]]) -> Dict[String, List[Int]] { d }
def flags(x: Bool, n: Float) -> Tuple[Bool, Float] { (x, n) }
""",
    )
    main = _write(
        tmp_path,
        "main.ort",
        """#lang oort-object
import "./lib"
val xs = [[10]]
val ys = lib.echo(xs)
ys[0][0] = 99
print(xs[0][0], ys[0][0])
val d = {: "星": [10] :}
val e = lib.echo_dict(d)
d["星"][0] = 20
print(e["星"][0], len(lib.echo_sets({. 1, 2 .})))
print(lib.twice(1267650600228229401496703205376))
print(lib.flags(true, 0.25))
""",
    )
    assert run_file(main, target=target).stdout == (
        "10 99\n10 2\n2535301200456458802993406410752\n(true, 0.25)\n"
    )


def test_boundary_runtime_failure_keeps_core_position(tmp_path, caplog):
    _write(
        tmp_path,
        "lib.ort",
        "#lang oort-core\ndef divide(n: Int) -> Int { 1 // n }\n",
    )
    main = _write(
        tmp_path,
        "main.ort",
        '#lang oort-object\nimport "./lib"\nprint(lib.divide(0))\n',
    )
    with pytest.raises(CompilerError):
        get_compiler(["NOT_EXIST", "-t", "vm"]).run_file(main)
    assert "lib.ort:2:" in caplog.text
    assert "zero" in caplog.text.lower()


def test_boundary_rejects_foreign_adt(tmp_path, caplog):
    for module in ("a", "b"):
        _write(
            tmp_path,
            f"{module}.ort",
            """#lang oort-core
enum Shape { Circle(radius: Int) }
def make(n: Int) -> Shape { Circle(n) }
def radius(s: Shape) -> Int { match s { Circle(r) => r } }
""",
        )
    main = _write(
        tmp_path,
        "main.ort",
        '#lang oort-object\nimport "./a"\nimport "./b"\nprint(b.radius(a.make(5)))\n',
    )
    with pytest.raises(CompilerError):
        get_compiler(["NOT_EXIST", "-t", "vm"]).run_file(main)
    assert "Boundary guard failed for 'radius' argument 0" in caplog.text
    assert "main.ort:4:" in caplog.text


@pytest.fixture
def boundary_main(tmp_path):
    _write(tmp_path, "lib.ort", "#lang oort-core\ndef f() -> Int { 1 }\n")
    return _write(tmp_path, "main.ort", '#lang oort-object\nimport "./lib"\nprint(lib.f())\n')


def test_native_exports_are_released_by_the_owner():
    owner = threading.get_ident()
    released = []

    class Function:
        def __call__(self, args):
            return args

        def __del__(self):
            released.append(threading.get_ident())

    # Retain the callables in a cycle, like bound methods in a module environment.
    cycle = [typed_boundary._NativeExport(Function())]
    cycle.append(cycle)
    live = typed_boundary._NativeExport(lambda args: args)

    def collect_on_worker():
        with pytest.raises(OortHostError, match="another thread"):
            live(())
        # Drop the last outside reference on this thread and collect the cycle.
        nonlocal cycle
        cycle = None
        gc.collect()

    with ThreadPoolExecutor(max_workers=1) as pool:
        pool.submit(collect_on_worker).result()
    assert released == []
    assert live(()) == ()
    assert released == [owner]


def test_missing_extension_only_falls_back_in_auto(boundary_main, monkeypatch, caplog, run_file):
    monkeypatch.setitem(sys.modules, "_oort_boundary", None)
    monkeypatch.delenv("OORT_CORE_VM", raising=False)
    assert run_file(boundary_main).stdout == "1\n"

    monkeypatch.setenv("OORT_CORE_VM", "rust")
    with pytest.raises(CompilerError):
        run_file(boundary_main)
    assert "Cannot load Rust core VM" in caplog.text


@pytest.mark.parametrize(
    "error", [ImportError("incompatible extension"), ModuleNotFoundError(name="missing_dependency")]
)
def test_auto_reports_broken_extension(boundary_main, monkeypatch, caplog, run_file, error):
    monkeypatch.setenv("OORT_CORE_VM", "auto")
    monkeypatch.setattr(typed_boundary, "import_module", Mock(side_effect=error))
    with pytest.raises(CompilerError):
        run_file(boundary_main)
    assert "Cannot load Rust core VM" in caplog.text


def test_default_uses_extension_once_and_python_bypasses_it(
    boundary_main, monkeypatch, caplog, run_file
):
    # Initializers can have side effects. Never retry a failed load on the other VM.
    extension = Mock()
    extension.load.side_effect = RuntimeError("initialization failed")
    monkeypatch.setitem(sys.modules, "_oort_boundary", extension)
    monkeypatch.delenv("OORT_CORE_VM", raising=False)
    with pytest.raises(CompilerError):
        run_file(boundary_main)
    assert "initialization failed" in caplog.text
    extension.load.assert_called_once()

    monkeypatch.setenv("OORT_CORE_VM", "python")
    assert run_file(boundary_main).stdout == "1\n"
    extension.load.assert_called_once()
