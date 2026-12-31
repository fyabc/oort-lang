"""Optional per-source cache of clean, unchecked syntax trees.

The key deliberately excludes the source path, imported interfaces and parser
backend. A hit still goes through the normal prelude, resolver and checker.
The directory is local trusted compiler state, just like the typed cache.
"""

from __future__ import annotations

import hashlib
import logging
import os
import sys
import tempfile
import zlib
from contextlib import suppress
from functools import cache
from pathlib import Path
from typing import TYPE_CHECKING

from .. import __version__
from ..ast import nodes
from . import ast_codec

if TYPE_CHECKING:
    from antlr4 import InputStream

_LOG = logging.getLogger(__name__)
_SCHEMA = "parse-v1"
_MAX_RAW = 8 * 1024 * 1024
_MAX_STORED = 4 * 1024 * 1024
_ERRORS = (OSError, ValueError, LookupError, TypeError, RecursionError, OverflowError, zlib.error)


@cache
def _frontend_id() -> bytes:
    """Invalidate editable installs even before the next release."""
    parser = Path(__file__).parent
    digest = hashlib.sha256(__version__.encode())
    for folder in (parser, parser / "grammar", Path(nodes.__file__).parent):
        for path in sorted(folder.glob("*.py")):
            digest.update(path.name.encode())
            digest.update(path.read_bytes())
    return digest.digest()


def _payload(path: Path) -> bytes:
    with path.open("rb") as stream:
        data = stream.read(_MAX_STORED + 1)
    if (
        len(data) > _MAX_STORED
        or hashlib.sha256(path.stem.encode() + data[32:]).digest() != data[:32]
    ):
        raise ValueError("damaged AST cache entry")
    decoder = zlib.decompressobj()
    raw = decoder.decompress(data[32:], _MAX_RAW + 1)
    if len(raw) > _MAX_RAW or not decoder.eof or decoder.unused_data:
        raise ValueError("invalid compressed AST")
    return raw


class AstCache:
    def __init__(self, directory: str | Path, max_size: int | None = None):
        self.directory = Path(directory) / _SCHEMA
        self.max_size = max_size
        self.hits = self.misses = self.writes = 0

    def path_for(self, source: InputStream, dialect: str) -> Path | None:
        try:
            digest = hashlib.sha256(_frontend_id())
        except OSError:
            return None
        digest.update(f"{_SCHEMA}:{dialect}:{sys.get_int_max_str_digits()}:".encode())
        digest.update(source.strdata.encode())
        key = digest.hexdigest()
        return self.directory / key[:2] / f"{key}.ast"

    def load(self, path: Path, source: InputStream) -> nodes.ModuleNode | None:
        try:
            tree = ast_codec.decode(source, _payload(path))
        except _ERRORS as exc:
            _LOG.debug("AST cache miss %s: %s", path, exc)
            self.misses += 1
            return None
        self.hits += 1
        _LOG.debug("AST cache hit %s", path)
        with suppress(OSError):
            os.utime(path, None)
        return tree

    def store(self, path: Path, tree: nodes.ModuleNode) -> None:
        # Same-key writers may race. Publish only complete files, using unique
        # temporary names on the target volume. No reader needs to wait on a lock.
        try:
            raw = ast_codec.encode(tree)
            if len(raw) > _MAX_RAW:
                return
            data = zlib.compress(raw, level=1)
            if len(data) + 32 > _MAX_STORED:
                return
            path.parent.mkdir(parents=True, exist_ok=True)
            tmp = None
            try:
                with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
                    tmp = Path(f.name)
                    f.write(hashlib.sha256(path.stem.encode() + data).digest())
                    f.write(data)
                tmp.replace(path)
            finally:
                if tmp is not None:
                    tmp.unlink(missing_ok=True)
            self.writes += 1
        except _ERRORS as exc:
            _LOG.debug("Cannot cache AST %s: %s", path, exc)

    def _entries(self) -> list[tuple[float, int, Path]]:
        entries = []
        for path in self.directory.glob("??/*.ast"):
            if (
                len(path.stem) != 64
                or path.stem[:2] != path.parent.name
                or not set(path.stem) <= set("0123456789abcdef")
            ):
                continue
            with suppress(OSError):
                stat = path.stat()
                entries.append((stat.st_mtime, stat.st_size, path))
        return entries

    def stats(self) -> tuple[int, int]:
        entries = self._entries()
        return len(entries), sum(size for _, size, _ in entries)

    def clean(self) -> int:
        removed = 0
        for _, _, path in self._entries():
            with suppress(OSError):
                path.unlink()
                removed += 1
        return removed

    def prune(self) -> None:
        if not self.max_size:
            return
        entries = self._entries()
        total = sum(size for _, size, _ in entries)
        for modified, size, path in sorted(entries):
            if total <= self.max_size:
                break
            with suppress(OSError):
                if path.stat().st_mtime == modified:
                    path.unlink()
                    total -= size
