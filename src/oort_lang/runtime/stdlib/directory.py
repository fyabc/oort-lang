"""Create a new directory tree from text and regular files without replacing a target."""

import os
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory


def _install(staged: Path, target: Path) -> bool:
    # Windows rename refuses an existing destination. POSIX rename would replace
    # an empty directory, so reserve the name exclusively before renaming.
    try:
        if os.name == "nt":
            staged.rename(target)
            return True
        target.mkdir()
    except FileExistsError:
        return False

    try:
        staged.rename(target)
    except OSError:
        target.rmdir()
        raise
    return True


def create_tree(target: Path, texts: dict[Path, str], copies: dict[Path, Path]) -> bool:
    if target.exists() or target.is_symlink():
        return False
    # Stage on the destination volume. A failed copy must not leave even a new
    # output parent behind. Ancestors created by other publishers are reusable.
    parent = target.parent
    while not parent.exists():
        if parent == parent.parent:
            raise FileNotFoundError(str(parent))
        parent = parent.parent
    with TemporaryDirectory(prefix=".oort-", dir=parent) as tmp:
        staged = Path(tmp) / "tree"
        staged.mkdir()
        for name, text in texts.items():
            out = staged / name
            out.parent.mkdir(parents=True, exist_ok=True)
            with out.open("x", encoding="utf-8", newline="\n") as stream:
                stream.write(text)
        for name, source in copies.items():
            if not source.is_file():
                if not source.exists():
                    raise FileNotFoundError(str(source))
                raise OSError(f"expected a regular file: {source}")
            out = staged / name
            out.parent.mkdir(parents=True, exist_ok=True)
            with source.open("rb") as src, out.open("xb") as dst:
                shutil.copyfileobj(src, dst)
        target.parent.mkdir(parents=True, exist_ok=True)
        return _install(staged, target)
