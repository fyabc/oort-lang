"""Rebuild and exercise ordinary and test wheels offline after warming uv's cache."""

import os
import shutil
import subprocess
import sys
import tarfile
import tempfile
import tomllib
import zipfile
from contextlib import ExitStack, contextmanager
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESOURCE = Path("oort_lang/runtime/stdlib/ratio.ort")
SAMPLE = ROOT / "tests/assets/ratio.ort"
MATH = RESOURCE.with_name("math.ort")
METHODS = RESOURCE.with_name("string_methods.ort")
REGISTRATION = """
from ...source.module_name import SourceModule
STANDARD_MODULES["std/integer"] = SourceModule(
    "std/integer", __name__, "ratio.ort", ("oort-core", "oort-object"),
    (("round_div_even", "(Int, Int) -> Option[Int]"),),
)
"""


def make_test_project(project: Path) -> None:
    """Inject the fixture only into a private copy of the distribution inputs."""
    config = tomllib.loads((ROOT / "pyproject.toml").read_text(encoding="utf-8"))
    for name in config["tool"]["hatch"]["build"]["targets"]["sdist"]["include"]:
        src, dest = ROOT / name, project / name
        if src.is_dir():
            shutil.copytree(src, dest, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
        else:
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, dest)
    resource = project / "src" / RESOURCE
    shutil.copyfile(SAMPLE, resource)
    with resource.with_name("__init__.py").open("a", encoding="utf-8") as f:
        f.write(REGISTRATION)


def build(project: Path, work: Path, registered: bool) -> Path:
    dist = work / "dist"
    cmd = ["uv", "build", "--offline", "--out-dir", str(dist)]
    subprocess.run([*cmd, "--sdist", project], cwd=work, check=True)
    (sdist,) = dist.glob("*.tar.gz")
    expected = [SAMPLE.read_bytes()] if registered else []
    with tarfile.open(sdist) as tar:
        for source in (MATH, METHODS):
            (member,) = (m for m in tar if m.name.endswith("/src/" + source.as_posix()))
            assert tar.extractfile(member).read() == (ROOT / "src" / source).read_bytes()
        matches = [m for m in tar if m.name.endswith("/ratio.ort")]
        assert [tar.extractfile(m).read() for m in matches] == expected
    subprocess.run([*cmd, "--wheel", sdist], cwd=work, check=True)
    (wheel,) = dist.glob("*.whl")
    with zipfile.ZipFile(wheel) as archive:
        for source in (MATH, METHODS):
            assert archive.read(source.as_posix()) == (ROOT / "src" / source).read_bytes()
        names = [n for n in archive.namelist() if n.endswith("/ratio.ort")]
        assert names == ([RESOURCE.as_posix()] if registered else [])
        assert [archive.read(name) for name in names] == expected
    return wheel


@contextmanager
def read_only(package: Path):
    """Change only the disposable install. uv installs copies, never cache hard links."""
    with ExitStack() as restore:
        for path in [package, *package.rglob("*")]:
            mode = path.stat().st_mode
            restore.callback(path.chmod, mode)
            path.chmod(mode & ~0o222)
        yield


def check_install(wheel: Path, work: Path, registered: bool) -> None:
    venv = work / "venv"
    python = venv / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    cwd = work / "empty"
    cwd.mkdir()
    subprocess.run(
        ["uv", "venv", "--offline", "--python", sys.executable, venv], cwd=cwd, check=True
    )
    subprocess.run(
        ["uv", "pip", "install", "--offline", "--link-mode", "copy", "--python", python, wheel],
        cwd=cwd,
        check=True,
    )
    command = [python, "-I", "-B"]
    location = subprocess.check_output(
        [*command, "-c", "import oort_lang; print(oort_lang.__file__)"], cwd=cwd, text=True
    )
    package = Path(location.strip()).resolve().parent
    assert package.is_relative_to(venv.resolve())
    resource = package.parent / RESOURCE
    assert resource.exists() == registered
    if registered:
        assert resource.read_bytes() == SAMPLE.read_bytes()

    def run(code: str, target: str, backend: str | None = None):
        env = dict(os.environ, OORT_PARSER="python")
        env.pop("OORT_CORE_VM", None)
        if backend:
            env["OORT_CORE_VM"] = backend
        return subprocess.run(
            [*command, "-m", "oort_lang", "--plain", "--no-cache", "-t", target, "-c", code],
            cwd=cwd,
            env=env,
            text=True,
            capture_output=True,
            check=False,
        )

    methods_resource = package.parent / METHODS
    assert methods_resource.read_bytes() == (ROOT / "src" / METHODS).read_bytes()
    math_resource = package.parent / MATH
    assert math_resource.read_bytes() == (ROOT / "src" / MATH).read_bytes()
    subprocess.run(
        [
            *command,
            "-c",
            "from importlib.util import find_spec; assert find_spec('_oort_boundary') is None",
        ],
        cwd=cwd,
        check=True,
    )
    with read_only(package):
        for dialect, target in (
            ("object", "eval"),
            ("object", "vm"),
            ("core", "eval"),
            ("core", "vm"),
            ("core", "tvm"),
        ):
            header = f"#lang oort-{dialect}\n"
            result = run(
                header
                + 'val s = "A😀甲"\nval f = s.find\nprint(s.startswith("A"), s.endswith("甲"), f("甲"))\n',
                target,
            )
            assert result.returncode == 0 and result.stdout == "true true 2\n", result
            if dialect == "object":
                header += 'from "std/option" import Some, None\n'
            result = run(
                header
                + """import "std/math"
print(math.gcd(-48, 18), math.lcm(-12, 18))
match math.isqrt(18014398509481983) { Some(r) => print(r), None => print(0) }
""",
                target,
            )
            assert result.returncode == 0 and result.stdout == "6 36\n134217727\n", result

        host = 'from "std/math" import sqrt\nprint(sqrt(9))\n'
        result = run(host, "vm")
        assert result.returncode == 0 and result.stdout == "3.0\n", result
        result = run(host, "vm", "rust")
        assert result.returncode != 0 and not result.stdout, result
        assert "Cannot load Rust core VM" in result.stderr and "std/math" in result.stderr, result

        for dialect, target in (("object", "eval"), ("object", "vm"), ("core", "tvm")):
            code = f"#lang oort-{dialect}\n"
            if dialect == "object":
                code += 'from "std/option" import Some, None\n'
            code += 'import "std/integer"\n'
            code += "match integer.round_div_even(7, 2) { Some(x) => print(x), None => print(0) }"
            result = run(code, target)
            if registered:
                assert result.returncode == 0 and result.stdout == "4\n", result
            else:
                assert result.returncode != 0 and not result.stdout, result
                assert "Unknown standard library module 'std/integer'" in result.stderr, result
    # Only damage our private copy, never the wheel or uv cache.
    methods_resource.write_bytes(b"\xff")
    with read_only(package):
        result = run('#lang oort-core\nprint(1)\nprint("abc".find("b"))', "tvm")
        assert result.returncode != 0 and not result.stdout, result
        assert "Cannot read standard library resource" in result.stderr, result
        # Dynamic dispatch needs no core source, even with a broken resource.
        result = run('print("abc".find("b"))', "vm")
        assert result.returncode == 0 and result.stdout == "1\n", result
    math_resource.write_bytes(b"\xff")
    with read_only(package):
        for code, target in (
            (host, "eval"),
            ('#lang oort-core\nimport "std/math"\nprint(1)', "tvm"),
        ):
            result = run(code, target)
            assert result.returncode != 0 and not result.stdout, result
            assert "Cannot read standard library resource 'std/math'" in result.stderr, result
    assert not list(cwd.iterdir())


def main() -> None:
    for registered in (False, True):
        with tempfile.TemporaryDirectory() as directory:
            work = Path(directory)
            project = ROOT
            if registered:
                project = work / "fixture"
                make_test_project(project)
            wheel = build(project, work, registered)
            check_install(wheel, work, registered)
            print(f"{wheel.name} (registered={registered}): eval, vm, tvm passed")


if __name__ == "__main__":
    main()
