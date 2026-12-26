"""Exercise the PyO3 adapter inside the Rust test-only root audit."""

import os
import subprocess
import sys
import sysconfig
from unittest.mock import patch

from rust_vm_check import ROOT, build_linked_program

SOURCE = """#lang oort-core
enum Box { Rows(items: List[List[Int]]) }
def make() -> Box { Rows([[9]]) }
def echo(box: Box, xs: List[List[Int]], rest: Tuple[Dict[Int, List[Int]], Set[Int]]) -> Tuple[Box, List[List[Int]], Tuple[Dict[Int, List[Int]], Set[Int]]] {
    print(7)
    (box, xs, rest)
}
"""

NESTED_GLOBALS = """var base = [[7]]
def ping() -> Int {
    base[0][0] = base[0][0] + 10
    base[0][0]
}
def advance(replace: Int, divisor: Int) -> Int {
    val n = base[0][0] + 1
    if replace == 1 {
        base = [[n]]
    } else {
        base[0] = [n]
    }
    base[0][0] // divisor
}
"""


def exercise(extension, checkpoint, nested: bool) -> None:
    from oort_lang.bytecode.typed_boundary import _rust_exports
    from oort_lang.diagnostics.error_handler import CompilerErrorHandler
    from oort_lang.runtime.interpreter import ASTInterpreter
    from oort_lang.runtime.objects import OortDict, OortInt, OortList, OortSet, OortTuple

    globals_source = NESTED_GLOBALS if nested else "val base = [7]\ndef ping() -> Int { base[0] }\n"
    program = build_linked_program(SOURCE + globals_source)
    runtime = ASTInterpreter(CompilerErrorHandler()).runtime
    with runtime.activate(), patch.dict(sys.modules, _oort_boundary=extension):
        exports = _rust_exports(program)
        other = _rust_exports(program) if nested else None
        box = exports["make"](())
        row = OortList([OortInt(2)])
        s = OortSet({OortInt(4)})
        seen = []
        advances = 0
        original = OortList.__init__

        def callback(phase):
            nonlocal advances
            seen.append(phase)
            checkpoint()
            try:
                exports["ping"](())
            except RuntimeError as err:
                assert str(err) == "reentrant core call"
            else:
                raise AssertionError(f"same-instance reentry during {phase}")
            if other is not None:
                # Alternate replacing the whole binding and one nested edge.
                advances += 1
                # The next call must see the committed write even when the
                # inner frame failed and the outer callback also unwound.
                inner_failure = fail == phase == "print"
                args = (OortInt(advances % 2), OortInt(0 if inner_failure else 1))
                try:
                    updated = other["advance"](args)
                except RuntimeError as err:
                    assert inner_failure and "zero" in str(err), str(err)
                else:
                    assert not inner_failure and updated.value == 7 + advances
            checkpoint()
            if fail == phase:
                raise RuntimeError(f"stop {phase}")

        class Input(list):
            def __iter__(self):
                yield row
                callback("input")
                yield row

        def emit(line):
            assert line == "7"
            callback("print")

        def construct(self, items):
            if "output" not in seen:
                callback("output")
            original(self, items)

        class MutatingInput(list):
            def __iter__(self):
                # Iterating a live PyDict across this callback can panic in Rust.
                d.value.clear()
                return super().__iter__()

        for attempt, fail in enumerate(("input", "print", "output", None), 1):
            d = OortDict({OortInt(3): OortList(MutatingInput(row.value)), OortInt(5): row})
            args = (box, OortList(Input()), OortTuple((d, s)))
            seen.clear()
            with patch("builtins.print", emit), patch.object(OortList, "__init__", construct):
                try:
                    result = exports["echo"](args)
                except RuntimeError as err:
                    assert fail is not None and f"stop {fail}" in str(err), str(err)
                else:
                    assert fail is None
                    copied, rows, rest = result.value
                    mapping, items = rest.value
                    assert copied.type is box.type and copied.values[0].value[0].value[0].value == 9
                    assert [r.value[0].value for r in rows.value] == [2, 2]
                    assert mapping.value[OortInt(3)].value[0].value == 2
                    assert mapping.value[OortInt(5)].value[0].value == 2
                    assert items.value == {OortInt(4)}
            phases = ["input", "print", "output"]
            assert seen == (phases[: phases.index(fail) + 1] if fail else phases)
            assert exports["ping"](()).value == (7 + 10 * attempt if nested else 7)

        if other is not None:
            assert advances == 9
            # One remaining PyO3 callable still owns its instance.
            last = other["ping"]
            other.clear()
            checkpoint()
            del last
            checkpoint()
            exports.clear()
            checkpoint()


def main() -> None:
    env = dict(os.environ, PYO3_PYTHON=sys.executable, OORT_CORE_VM="rust")
    env["PYTHONPATH"] = os.pathsep.join(sys.path)
    # The test executable embeds the same interpreter as this virtualenv.
    if sys.platform == "win32":
        env["PATH"] = os.pathsep.join([sys.base_prefix, env["PATH"]])
    elif libdir := sysconfig.get_config_var("LIBDIR"):
        env["LD_LIBRARY_PATH"] = os.pathsep.join([libdir, env.get("LD_LIBRARY_PATH", "")])
    subprocess.run(
        [
            "cargo",
            "test",
            "--locked",
            "--features",
            "python",
            "--lib",
            "root_audit::python::real_python",
            "--",
            "--ignored",
            "--nocapture",
        ],
        cwd=ROOT / "rust",
        env=env,
        check=True,
    )


if __name__ == "__main__":
    main()
