"""Cross-backend checks for filesystem paths and containment."""

import json
import sys

import pytest

from oort_lang.driver.compiler import CompilerError

pytestmark = pytest.mark.parametrize("target", ["eval", "vm"])


def test_local_and_resolved_paths(run_source, target, tmp_path):
    root = tmp_path / "目录 A"
    root.mkdir()
    out = run_source(
        f"""import "std/path"
val root = {json.dumps(root.as_posix(), ensure_ascii=False)}
val file = path.resolve("章节/../正文.md", root)
print(path.parent(file))
print(path.is_local("章节/正文.md"), path.is_local("../正文.md"), path.is_local(root))
print(path.is_within(file, root), path.is_within(root, root))
print(path.is_within(root + "2/file", root), path.is_within(root + "/../other", root))
print(path.resolve(file) == file)
""",
        target,
    )
    assert out.stdout == f"{root.resolve()}\ntrue false false\ntrue true\nfalse false\ntrue\n"


def test_link_outside_base(run_source, target, tmp_path):
    base = tmp_path / "base"
    base.mkdir()
    outside = tmp_path / "outside"
    outside.mkdir()
    if sys.platform == "win32":
        # A junction does not require the symlink privilege on Windows.
        import _winapi

        _winapi.CreateJunction(str(outside), str(base / "link"))
    else:
        (base / "link").symlink_to(outside, target_is_directory=True)
    out = run_source(
        f"""import "std/path"
val base = {json.dumps(base.as_posix(), ensure_ascii=False)}
print(path.is_within(base + "/link/missing", base))
""",
        target,
    )
    assert out.stdout == "false\n"


def test_invalid_path(run_source, target):
    out = run_source(
        """import "std/path"
import "std/string"
for p in ["", "bad" + string.chr(0)] {
    try { path.resolve(p) }
    catch (e: OperationError) { print(e.code, e.operation, e.path == p) }
}
""",
        target,
    )
    assert out.stdout == "io.invalid_path path.resolve true\n" * 2


@pytest.mark.parametrize("expr", ["resolve(1)", "parent()", "is_local(null)", 'is_within(".")'])
def test_bad_argument(run_source, target, caplog, expr):
    with pytest.raises(CompilerError):
        run_source(f'import "std/path"\npath.{expr}\n', target)
    assert "expects" in caplog.text
