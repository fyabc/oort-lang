"""Fixed expectations for both linkers. Run with a release CLI and Hypothesis."""

import os
import subprocess
import sys

import pytest

pytest.importorskip("hypothesis")

from scripts.rust_vm_check import (
    DEFAULT_RUST_BIN,
    ROOT,
    TYPED_MODULE_DIFF_PROGRAMS,
    compile_files_to_artifacts,
    compile_files_to_bundle,
)
from tests.property.vm_oracle import Outcome, rust_run

pytestmark = pytest.mark.skipif(
    not DEFAULT_RUST_BIN.is_file(), reason="build release oort-vm first"
)


@pytest.mark.parametrize(
    ("name", "output"),
    [
        ("typed_imported_class", "base! base\n"),
        ("typed_imported_ctors", "1 2\n"),
        ("typed_same_named_adts", "1 2\n"),
        ("typed_module_lambdas", "10 20\n"),
        ("private_generics", "lib\n"),
    ],
)
def test_linkers_against_handwritten_results(tmp_path, name, output, monkeypatch):
    monkeypatch.setitem(sys.modules, "oort_lang.bytecode.typed_vm", None)
    if name == "private_generics":
        deps = {
            "lib.ort": '#lang oort-core\ndef label[T](x: T) -> String { "lib" }\ndef show() -> String { label(1) }\n'
        }
        source = '#lang oort-core\nfrom "./lib" import show\ndef label[T](x: T) -> String { "main" }\nprint(show())\nlabel(1)\n'
        expected = Outcome(output, "main")
    else:
        deps, source = TYPED_MODULE_DIFF_PROGRAMS[name]
        expected = Outcome(output, "null")

    for filename, text in deps.items():
        (tmp_path / filename).write_text(text, encoding="utf-8")
    entry = tmp_path / "main.ort"
    entry.write_text(source, encoding="utf-8")
    bundle = tmp_path / "main.obc"
    compile_files_to_bundle(entry, bundle)
    assert rust_run(DEFAULT_RUST_BIN, bundle) == expected
    root, paths = compile_files_to_artifacts(entry, tmp_path / "artifacts")
    assert rust_run(DEFAULT_RUST_BIN, root, link_deps=paths) == expected


@pytest.mark.slow
def test_without_python_typed_vm():
    # Start clean so import side effects from other tests cannot hide a dependency.
    probe = """
import sys
sys.modules["oort_lang.bytecode.typed_vm"] = None
from tests.property.vm_fuzz import main
raise SystemExit(main(["--rust-only", "--seed", "81357", "--examples", "2"]))
"""
    subprocess.run([sys.executable, "-c", probe], cwd=ROOT, check=True, timeout=120)


def test_native_boundary_without_python_typed_vm(tmp_path):
    if os.getenv("OORT_CORE_VM") != "rust":
        pytest.skip("requires the PyO3 extension and forced Rust backend")
    (tmp_path / "lib.ort").write_text(
        "#lang oort-core\ndef inc(n: Int) -> Int { n + 1 }\n", encoding="utf-8"
    )
    main = tmp_path / "main.ort"
    main.write_text(
        '#lang oort-object\nfrom "./lib" import inc\nprint(inc(41))\n', encoding="utf-8"
    )
    probe = """
import sys
sys.modules["oort_lang.bytecode.typed_vm"] = None
from pathlib import Path
from tests.helpers import get_compiler
get_compiler(["-t", "vm", "NOT_EXIST", sys.argv[1]]).run_file(Path(sys.argv[1]))
"""
    proc = subprocess.run(
        [sys.executable, "-c", probe, main],
        cwd=ROOT,
        check=True,
        stdout=subprocess.PIPE,
        text=True,
        timeout=30,
    )
    assert proc.stdout == "42\n"
