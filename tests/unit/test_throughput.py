"""The manual performance suite must use equivalent inputs and verified results."""

import pytest

from benchmarks import throughput
from benchmarks.typed_report import render
from oort_lang.bytecode import TypedCodeVM, read_linked_bundle
from oort_lang.diagnostics.error_handler import CompilerErrorHandler
from oort_lang.runtime.interpreter import ASTInterpreter
from oort_lang.runtime.objects import wrap_value
from scripts.compile_obc import compile_file


@pytest.mark.slow
def test_reference_vm_and_python_agree_on_probes(tmp_path):
    bundle = tmp_path / "throughput.obc"
    compile_file(throughput.ROOT / "rust/oort-vm/examples/throughput.ort", bundle, bundle=True)
    program = read_linked_bundle(bundle)
    vm = TypedCodeVM(ASTInterpreter(CompilerErrorHandler()))
    vm.run(program)
    functions = {f.name: f for f in program.functions}

    def call(name, *args):
        f = functions[name]
        with vm.runtime.activate():
            return vm.invoke(f, [wrap_value(a) for a in args], f.positions[0]).host_value

    ts = [-4.0, -3.0, 10.0, 18.0]
    rs = [0.0, 0.2, 0.5, 1.0]
    rows = list(zip(ts, rs, strict=True))
    expected = throughput.expected(rows)
    assert throughput.scalar(rows) == throughput.batch(ts, rs) == expected["vm.scalar"] == 30
    assert call("ingest", ts, rs) == expected["vm.ingest"]
    assert call("batch", ts, rs) == expected["vm.batch"]
    call("preload", ts, rs)
    assert call("resident") == expected["vm.resident"]
    assert call("scan") == expected["vm.scan"]
    for fn in throughput.KERNELS:
        n = 4.0 if fn is throughput.floats else 4
        assert call(fn.__name__, n) == fn(n) == expected[f"vm.{fn.__name__}"]


@pytest.mark.parametrize("bad", ["", "x 3 100", "x 4 100 10", "x 4 100\nx 4 200"])
def test_reject_incomplete_or_incorrect_results(bad):
    with pytest.raises(ValueError):
        throughput.read_samples(bad, {"x": 4}, repeat=1, width=1)


def test_typed_report_only_lists_measured_engines():
    assert "Typed HIR" not in render({"exec_ms": {"vm": {"fib20": 1.0}}})
    assert "Typed HIR" in render({"exec_ms": {"typed-hir": {"fib20": 1.0}}})
