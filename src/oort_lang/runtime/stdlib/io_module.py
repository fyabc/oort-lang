#! /usr/bin/env python

"""Synchronous file metadata and whole-file UTF-8 text I/O."""

import errno
import stat
from collections.abc import Callable
from os import stat as _stat
from pathlib import Path, WindowsPath

from ...diagnostics.runtime_errors import OortHostError, OortOperationError, OortRuntimeError
from ..functions import OortNativeFunction
from ..native import NativeContext, NativeMode, NativeTypeError
from ..objects import OortDict, OortModule, OortNativeMixin, OortString, wrap_value
from ..type_system import OortType
from .directory import create_tree


class _FileInfo(OortNativeMixin):
    """A detached snapshot. No path, file handle or lazy filesystem access."""

    def __init__(self, info_type: OortType, kind: str, size_bytes: int | None):
        super().__init__(info_type)
        self.fields = {"kind": wrap_value(kind), "size_bytes": wrap_value(size_bytes)}

    def __repr__(self) -> str:
        return f"FileInfo(kind={self.get('kind')!r}, size_bytes={self.get('size_bytes')!r})"


def _path(ctx: NativeContext, operation: str, value) -> str:
    if not isinstance(value, OortString):
        raise NativeTypeError("io functions expect a String path")
    path = value.value
    if not path or "\0" in path:
        raise OortOperationError.at(
            f"{operation} requires a non-empty path without NUL characters, got {path!r}",
            ctx.position,
            code="io.invalid_path",
            operation=operation,
            path=path,
        )
    return path


def _file_error(
    ctx: NativeContext, operation: str, path: str, error: OSError | UnicodeError
) -> OortRuntimeError:
    if isinstance(error, FileNotFoundError):
        code = "io.not_found"
    elif isinstance(error, PermissionError):
        code = "io.permission_denied"
    elif isinstance(error, UnicodeDecodeError):
        code = "io.decode"
    elif isinstance(error, UnicodeEncodeError):
        code = "io.encode"
    elif isinstance(error, OSError) and error.errno in (errno.ENOMEM, errno.EMFILE, errno.ENFILE):
        return OortHostError(str(error), ctx.position or ctx.interpreter._builtin_position())
    else:
        code = "io.other"
    return OortOperationError.at(
        str(error), ctx.position, code=code, operation=operation, path=path
    )


def _read_file(ctx: NativeContext, *args):
    if len(args) != 1:
        raise NativeTypeError(f"io.read_file() expects 1 argument, got {len(args)}")
    name = _path(ctx, "io.read_file", args[0])
    try:
        return Path(name).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        raise _file_error(ctx, "io.read_file", name, exc) from exc


def _write_file(ctx: NativeContext, *args):
    if len(args) != 2:
        raise NativeTypeError(f"io.write_file() expects 2 arguments, got {len(args)}")
    path, text = args
    if not isinstance(text, OortString):
        raise NativeTypeError("io.write_file() expects a String text")
    name = _path(ctx, "io.write_file", path)
    try:
        Path(name).write_text(text.value, encoding="utf-8")
    except (OSError, UnicodeEncodeError) as exc:
        raise _file_error(ctx, "io.write_file", name, exc) from exc


def _list_dir(ctx: NativeContext, *args):
    if len(args) != 1:
        raise NativeTypeError(f"io.list_dir() expects 1 argument, got {len(args)}")
    name = _path(ctx, "io.list_dir", args[0])
    try:
        return sorted(p.name for p in Path(name).iterdir())
    except (OSError, UnicodeError) as exc:
        raise _file_error(ctx, "io.list_dir", name, exc) from exc


def _create_tree(ctx: NativeContext, *args):
    op = "io.create_tree"
    if len(args) != 3 or not all(isinstance(a, OortDict) for a in args[1:]):
        raise NativeTypeError("io.create_tree() expects a String path and two Dicts")
    name = _path(ctx, op, args[0])
    texts: dict[Path, str] = {}
    copies: dict[Path, Path] = {}
    for index, entries in enumerate(args[1:]):
        for key, value in entries.value.items():
            raw = _path(ctx, op, key)
            relative = Path(raw)
            if (
                relative.anchor
                or not relative.name
                or ".." in relative.parts
                or relative in texts
                or relative in copies
                or (
                    isinstance(relative, WindowsPath)
                    and (":" in raw or any(part.endswith((" ", ".")) for part in relative.parts))
                )
            ):
                raise OortOperationError.at(
                    f"invalid or duplicate relative file path: {raw!r}",
                    ctx.position,
                    code="io.invalid_path",
                    operation=op,
                    path=raw,
                )
            if index:
                copies[relative] = Path(_path(ctx, op, value))
            else:
                if not isinstance(value, OortString):
                    raise NativeTypeError("io.create_tree() expects String file contents")
                texts[relative] = value.value
    try:
        return create_tree(Path(name), texts, copies)
    except (OSError, UnicodeError) as exc:
        raise _file_error(ctx, op, name, exc) from exc


_FUNCTIONS: dict[str, Callable] = {
    "list_dir": _list_dir,
    "create_tree": _create_tree,
    "read_file": _read_file,
    "write_file": _write_file,
}


def build_io_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        info_type = OortType.create_type_object("<io>::FileInfo")

        def file_stat(ctx: NativeContext, *args) -> _FileInfo:
            if len(args) != 1:
                raise NativeTypeError(f"io.stat() expects 1 argument, got {len(args)}")
            path = _path(ctx, "io.stat", args[0])
            try:
                # Path(path) would silently discard a trailing separator.
                info = _stat(path)  # noqa: PTH116
            except OSError as exc:
                raise _file_error(ctx, "io.stat", path, exc) from exc
            if stat.S_ISREG(info.st_mode):
                return _FileInfo(info_type, "file", info.st_size)
            if stat.S_ISDIR(info.st_mode):
                return _FileInfo(info_type, "directory", None)
            return _FileInfo(info_type, "other", None)

        for name, func in {**_FUNCTIONS, "stat": file_stat}.items():
            env.define(name, OortNativeFunction(func, name=name, mode=NativeMode.CONTEXT))
        return interpreter.new_module(module_name, env)
