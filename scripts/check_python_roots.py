"""Exercise the PyO3 adapter with the Rc root audit and actual typed GC."""

import argparse
import os
import subprocess
import sys
import sysconfig
from unittest import TestCase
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
    from oort_lang.bytecode.typed_boundary import _boundary_types, _rust_exports
    from oort_lang.diagnostics.error_handler import CompilerErrorHandler
    from oort_lang.runtime.interpreter import ASTInterpreter
    from oort_lang.runtime.objects import OortDict, OortInt, OortList, OortSet, OortTuple

    globals_source = NESTED_GLOBALS if nested else "val base = [7]\ndef ping() -> Int { base[0] }\n"
    program = build_linked_program(SOURCE + globals_source)
    runtime = ASTInterpreter(CompilerErrorHandler()).runtime
    with runtime.activate():
        types = _boundary_types(program, {decl.origin: decl.origin for decl in program.adt_decls})
        exports = _rust_exports(program, types, extension.load)
        other = _rust_exports(program, types, extension.load) if nested else None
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


GC_SOURCE = """def echo(first: List[Int], xs: List[List[Int]]) -> List[List[Int]] {
    val extra = [first[0] + 1]
    print(7)
    xs[0][0] = xs[0][0] + 1
    [first, xs[0], xs[1], extra, xs[0]]
}
def current() -> Int { base[0][0] }
"""


def exercise_gc(extension) -> None:
    from oort_lang.bytecode.typed_artifact import encode_linked_bundle
    from oort_lang.diagnostics.error_handler import CompilerErrorHandler
    from oort_lang.runtime.interpreter import ASTInterpreter

    program = build_linked_program("#lang oort-core\n" + NESTED_GLOBALS + GC_SOURCE)
    data = encode_linked_bundle(program)
    runtime = ASTInterpreter(CompilerErrorHandler()).runtime
    with runtime.activate():
        check = TestCase()
        with check.assertRaisesRegex(ValueError, "positive"):
            extension._load_gc(data, min_objects=0)
        default = extension.load(data, [])
        with check.assertRaisesRegex(TypeError, "expected a GC instance"):
            extension._gc_stats(default["ping"], collect=True)
        assert default["ping"](()).value == 17
        unsupported = build_linked_program(
            "#lang oort-core\nprint(7)\ndef flag(x: Bool) -> Bool { x }\n"
        )
        with patch("builtins.print") as output:
            with check.assertRaisesRegex(TypeError, "unsupported GC export 'flag'"):
                extension._load_gc(encode_linked_bundle(unsupported))
            output.assert_not_called()

        for policy in ({}, {"min_objects": 1}):
            outer = extension._load_gc(data, **policy)
            inner = extension._load_gc(data, **policy)
            _check_reentry(extension._gc_stats, outer, inner, not policy)
        # Managed print may only render integers. Never expose an internal ID.
        invalid = build_linked_program("#lang oort-core\ndef bad() -> Int { print([1]); 0 }\n")
        bad = extension._load_gc(encode_linked_bundle(invalid))["bad"]
        with check.assertRaisesRegex(RuntimeError, "print supports only Int"):
            bad(())
        assert extension._gc_stats(bad, collect=True)[0] == 0


def _check_reentry(stats, outer, inner, stress: bool) -> None:
    from oort_lang.runtime.objects import OortInt, OortList

    check = TestCase()
    big = 1 << 100
    first = OortList([OortInt(big)])
    row = OortList([OortInt(2)])
    original = OortList.__init__
    advances = 0
    seen = []
    phases = ["input", "print", "output"]

    def idle(exports):
        function = exports["current"]
        if stress:
            assert stats(function)[0] == 2
        objects, collections, reclaimed = stats(function, collect=True)
        assert objects == 2  # Only base and its current row.
        return collections, reclaimed

    def callback(phase):
        nonlocal advances
        seen.append(phase)
        for operation in (lambda: outer["ping"](()), lambda: stats(outer["ping"], collect=True)):
            with check.assertRaisesRegex(RuntimeError, "^reentrant core call$"):
                operation()
        advances += 1
        replace = advances % 2
        fail_inner = (fail == "inner" and phase == "output") or (
            fail == "recover" and phase == "print"
        )
        before = idle(inner)
        try:
            result = inner["advance"]((OortInt(replace), OortInt(0 if fail_inner else 1)))
        except RuntimeError as err:
            assert fail_inner and "zero" in str(err), str(err)
            if fail == "inner":
                raise
        else:
            assert not fail_inner and result.value == 7 + advances
        finally:
            after = idle(inner)
            assert after[1] - before[1] == 1 + replace
            assert inner["current"](()).value == 7 + advances
        if fail == phase:
            raise stop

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

    # Fail in the outer callback, propagate an inner error, handle one in
    # Python and resume, then repeat successfully on the very same instances.
    for attempt, fail in enumerate(("input", "print", "output", "inner", "recover", None), 1):
        stop = ValueError(f"stop {fail}")
        args = (first, OortList(Input()))
        before = idle(outer)
        seen.clear()
        with patch("builtins.print", emit), patch.object(OortList, "__init__", construct):
            try:
                result = outer["echo"](args)
            except ValueError as err:
                assert fail in ("input", "output") and err is stop
            except RuntimeError as err:
                expected = "zero" if fail == "inner" else "stop print"
                assert fail in ("print", "inner") and expected in str(err), str(err)
            else:
                assert fail in ("recover", None)
                assert [item.value[0].value for item in result.value] == [big, 3, 2, big + 1, 3]
                assert result.value[1] is not result.value[4]
                assert row.value[0].value == 2
        assert seen == (phases[: phases.index(fail) + 1] if fail in phases else phases)
        after = idle(outer)
        # One completed argument with a big integer plus the first row.
        # Then two more lists and extra (list + big integer), then the result.
        assert after[1] - before[1] == {"input": 3, "print": 7}.get(fail, 8)
        assert after[0] - before[0] > 1  # Includes collections inside the call.
        assert outer["ping"](()).value == 7 + 10 * attempt
        assert inner["current"](()).value == 7 + advances
    assert advances == 15
    print(f"PyO3 GC stress={stress}: {advances} nested calls, outer=67 inner=22")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--gc-extension",
        action="store_true",
        help="exercise the release extension built by build_rust_boundary.py --typed-gc",
    )
    if parser.parse_args().gc_extension:
        sys.path.insert(0, str(ROOT / "rust/target/python-gc"))
        import _oort_boundary

        exercise_gc(_oort_boundary)
        return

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
            "python,typed-gc",
            "--lib",
            "root_audit::python::real_python",
            "--",
            "--ignored",
            "--nocapture",
            "--test-threads=1",
        ],
        cwd=ROOT / "rust",
        env=env,
        check=True,
    )


if __name__ == "__main__":
    main()
