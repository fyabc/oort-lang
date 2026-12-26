"""Build the optional object -> core extension for the current Python interpreter."""

import os
import shutil
import subprocess
import sys
import sysconfig
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "rust" / "target"


def main() -> None:
    env = dict(os.environ, PYO3_PYTHON=sys.executable, CARGO_PROFILE_RELEASE_PANIC="unwind")
    subprocess.run(
        [
            "cargo",
            "rustc",
            "--manifest-path",
            str(ROOT / "rust/oort-vm/Cargo.toml"),
            "--target-dir",
            str(TARGET),
            "--locked",
            "--release",
            "--lib",
            "--features",
            # Only the extension skips linking libpython on Unix. Rust tests embed it.
            "python,pyo3/extension-module",
            "--crate-type",
            "cdylib",
        ],
        env=env,
        check=True,
    )
    if sys.platform == "win32":
        name = "oort_vm.dll"
    else:
        name = "liboort_vm.dylib" if sys.platform == "darwin" else "liboort_vm.so"
    directory = TARGET / "python"
    directory.mkdir(exist_ok=True)
    dest = directory / f"_oort_boundary{sysconfig.get_config_var('EXT_SUFFIX')}"
    shutil.copyfile(TARGET / "release" / name, dest)
    print(f"Built {dest}. Add {directory} to PYTHONPATH to enable the Rust boundary.")


if __name__ == "__main__":
    main()
