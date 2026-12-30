"""OP 0035 F4e: long-lived object executors and escaped handler values."""

import gc
import weakref
from pathlib import Path

import pytest

from oort_lang.bytecode import compile_module
from oort_lang.diagnostics.runtime_errors import OortHostError, OortOperationError, OortRuntimeError
from oort_lang.hir import lower_module
from oort_lang.runtime.bytecode_vm import BytecodeVM
from oort_lang.runtime.context import get_runtime
from oort_lang.runtime.functions import OortNativeFunction
from oort_lang.runtime.interpreter import ASTInterpreter
from oort_lang.runtime.native import NativeMode
from oort_lang.runtime.objects import OortString
from tests.helpers import build_ast, get_compiler


@pytest.fixture(params=["eval", "vm"])
def target(request):
    return request.param


def mount(target, source, **callbacks):
    """Load once so retries exercise the original closure, globals and runtime."""
    compiler = get_compiler(["unused", "-t", target])
    it = ASTInterpreter(compiler.error_handler)
    vm = BytecodeVM(it) if target == "vm" else None
    it.module_loader = (
        compiler.make_vm_module_loader(it, vm, Path.cwd())
        if vm
        else compiler.make_module_loader(it, Path.cwd())
    )
    env = it.create_module_env("fixture")
    tree = build_ast(source)
    with it.runtime.activate():
        for name, fun in callbacks.items():
            env.define(name, OortNativeFunction(fun, name, mode=NativeMode.CONTEXT))
        entry = (
            vm.run_module(compile_module(lower_module(tree)), env)
            if vm
            else it.run_module(tree, env)
        )
    return it, entry


def test_escaped_guard_and_handler_bindings_survive_continue(run_source, target):
    code = """
from "std/errors" import application
val handlers = [null, null, null, null, null, null]
for i in range(3) {
    try { throw application(str(i)) }
    catch (e: ApplicationError) if {
        handlers[2*i] = do() { e.message }
        false
    } { print("bad") }
    catch (e: Exception) {
        handlers[2*i+1] = do() { throw e }
        continue
    }
}
for f in handlers {
    print(try { f() } catch (e: ApplicationError) { e.message })
}
"""
    assert run_source(code, target).stdout == "0\n0\n1\n1\n2\n2\n"


def test_condition_closures_capture_each_catch(run_source, target):
    code = """
from "std/errors" import application
val fs = [null, null, null]
var i = 0
while try { throw application(str(i)) } catch (e: Exception) {
    fs[i] = do { e.message }
    i < 2
} { i += 1 }
for f in fs { print(f()) }
"""
    assert run_source(code, target).stdout == "0\n1\n2\n"


def test_inner_loop_jumps_keep_outer_handler(run_source, target):
    code = """
from "std/errors" import application
def work() {
    try {
        val result = for j in range(4) {
            try { 1 // 0 } catch (_: Fault) {
                if j < 2 { continue }
                break j + 6
            }
        }
        throw application("after " + str(result))
    } catch (e: ApplicationError) { return e.message }
}
print(work())
"""
    assert run_source(code, target).stdout == "after 8\n"


def test_failed_break_value_escapes_current_handler(run_source, target):
    code = """
print(try {
    while true {
        try { 1 // 0 }
        catch (_: Fault) {
            break 1 // 0
        }
    }
} catch (f: Fault) { f.line })
"""
    assert run_source(code, target).stdout == "6\n"


def test_escaped_closure_keeps_value_but_releases_original_propagation(target):
    signals = []

    def fail(ctx):
        error = OortOperationError.at(
            "draft", ctx.position, code="io.other", operation="read", path="draft.txt"
        )
        signals.append(weakref.ref(error))
        raise error

    it, entry = mount(
        target,
        """
do {
    try {
        try { fail() }
        catch (e: OperationError) {
            for i in range(3) {
                try { 1 // 0 } catch (_: Fault) {
                    if i == 0 { continue }
                    break
                }
            }
            throw
        }
    } catch (saved: OperationError) { do { throw saved } }
}
""",
        fail=fail,
    )
    with it.runtime.activate():
        escaped = it.call_value(entry, [])
        gc.collect()
        assert len(signals) == 1 and signals[0]() is None
        with pytest.raises(OortOperationError) as raised:
            it.call_value(escaped, [])
        assert raised.value.failure.path == "draft.txt"
        assert raised.value.failure.line == 4
        assert raised.value.throw_site.start_line == 14


def test_escaped_errors_release_frames_and_runtime(target):
    refs = []

    def watch(ctx, *values):
        refs.extend(weakref.ref(value) for value in values)

    def capture():
        source = """\
import "std/io"
from "std/errors" import application
from "std/result" import attempt, propagate
class Draft {
    def check() {
        val rows = [this]
        watch(this, rows, do { rows })
        try { io.stat("") }
        catch (e: OperationError) { propagate(e, "draft") }
    }
}
do {
    try { Draft().check() }
    catch (e: OperationError) {
        val fault = try { 1 // 0 } catch (f: Fault) { f }
        (application("review", e), fault, attempt do { io.read_file("") })
    }
}
"""
        it, entry = mount(target, source, watch=watch)
        with it.runtime.activate():
            reports = [it.call_value(entry, []) for _ in range(32)]
        gc.collect()
        assert len(refs) == 3 * 32
        assert all(ref() is None for ref in refs)
        return reports, [weakref.ref(obj) for obj in (it, it.runtime, entry)]

    reports, owners = capture()
    gc.collect()
    assert all(ref() is None for ref in owners)
    report, fault, cached = reports[-1]
    assert fault.get("line").host_value == 15
    assert cached.variant == "Err"
    error = report.get("cause")
    assert error.get("line").host_value == 8
    (note,) = error.get("contexts")
    assert note.get("message").host_value == "draft"
    assert note.get("line").host_value == 9


def test_reentrant_callback_restores_original_propagation(target):
    other, nested = mount(
        target,
        """
var n = 0
do {
    n += 1
    if n == 1 { 1 // 0 }
    n
}
""",
    )
    visits = []

    def bridge(ctx, callback):
        outer = ctx.interpreter
        env, handler = outer.env, outer._handled_error
        with pytest.raises(OortRuntimeError) as caught:
            ctx.call(callback, ())
        visits.append(("callback", caught.value.position.start_line))
        try:
            with other.runtime.activate():
                visits.append(other.call_value(nested, []).host_value)
        except OortRuntimeError as exc:
            visits.append(("other", exc.position.start_line))
        assert get_runtime() is outer.runtime
        assert outer.env is env
        assert outer._handled_error is handler

    it, entry = mount(
        target,
        """\
from "std/errors" import application
do {
    try {
        try { throw application("outer") }
        catch (e: Exception) {
            bridge(do { try { 1 // 0 } catch (_: Fault) { throw } })
            throw
        }
    } catch (e: ApplicationError) { e.message }
}
""",
        bridge=bridge,
    )
    with it.runtime.activate():
        for _ in range(2):
            assert it.call_value(entry, []).host_value == "outer"
            assert it._handled_error is None
    assert visits == [("callback", 6), ("other", 5), ("callback", 6), 2]


@pytest.mark.parametrize(
    ("failure", "expected"), [(RuntimeError, OortHostError), (SystemExit, SystemExit)]
)
def test_host_exit_in_handler_allows_same_entry_to_retry(target, failure, expected):
    def interrupt(ctx):
        raise failure("stop")

    it, entry = mount(
        target,
        """
class Draft {
    def on_missing(name) {
        try { 1 // 0 } catch (_: Fault) {
            if attempts == 1 { interrupt() }
            "ready"
        }
    }
}
var attempts = 0
val draft = Draft()
do {
    attempts += 1
    try { draft.title }
    catch (_: Exception) { "wrong" }
    catch (_: Fault) { "wrong" }
}
""",
        interrupt=interrupt,
    )
    with it.runtime.activate():
        env = it.env
        with pytest.raises(expected, match="stop"):
            it.call_value(entry, [])
        assert it.env is env
        assert it._current_method is None
        assert it._handled_error is None
        assert not it._missing_hook_receivers
        assert it.call_value(entry, []).host_value == "ready"


def test_io_closes_files_before_guard_and_retry(target, tmp_path, monkeypatch):
    path = tmp_path / "draft.txt"
    path.write_bytes(b"\xff")
    streams = []
    original = Path.open

    def track(self, *args, **kwargs):
        stream = original(self, *args, **kwargs)
        if self == path:
            streams.append(stream)
        return stream

    checks = []

    def closed(ctx, code):
        checks.append((code.host_value, len(streams)))
        return all(stream.closed for stream in streams)

    it, entry = mount(
        target,
        """
import "std/io"
do(path, bad) {
    try { io.read_file(path) }
    catch (e: OperationError) if closed(e.code) {
        try { io.write_file(path, bad) }
        catch (w: OperationError) if closed(w.code) {
            io.write_file(path, "ok")
            io.read_file(path)
        }
    }
}
""",
        closed=closed,
    )
    # Keep the real streams alive so finalization cannot mask a missed close.
    monkeypatch.setattr(Path, "open", track)
    with it.runtime.activate():
        args = [OortString(str(path)), OortString("\ud800")]
        assert it.call_value(entry, args).host_value == "ok"
    assert checks == [("io.decode", 1), ("io.encode", 2)]
    assert len(streams) == 4
    assert all(stream.closed for stream in streams)
