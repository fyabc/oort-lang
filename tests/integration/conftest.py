"""Shared execution checks for compiled source libraries."""

import sys
from importlib.util import find_spec

import pytest

from oort_lang.bytecode import typed_boundary


@pytest.fixture(params=["python", "rust"])
def boundary(request, monkeypatch):
    backend = request.param
    if backend == "rust":
        if find_spec("_oort_boundary") is None:
            pytest.skip("build the PyO3 extension and add rust/target/python to PYTHONPATH")
        # A native run must not pass by invoking the Python typed VM.
        monkeypatch.setitem(sys.modules, "oort_lang.bytecode.typed_vm", None)
    monkeypatch.setenv("OORT_CORE_VM", backend)
    observed = set()
    invoke = typed_boundary.TypedBoundaryFunction._invoke

    def record(self, *args):
        observed.add(type(self.callee).__name__)
        return invoke(self, *args)

    monkeypatch.setattr(typed_boundary.TypedBoundaryFunction, "_invoke", record)
    yield
    assert observed == {"_NativeExport" if backend == "rust" else "TypedCodeVM"}
