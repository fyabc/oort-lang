#! /usr/bin/env python

"""Minimal file I/O native module (UTF-8, whole-file)."""

import errno
from collections.abc import Callable
from pathlib import Path

from ...diagnostics.runtime_errors import OortHostError, OortOperationError, OortRuntimeError
from ..functions import OortNativeFunction
from ..native import NativeContext, NativeMode
from ..objects import OortModule, OortString


def _path(value) -> str:
    if not isinstance(value, OortString):
        raise TypeError("io functions expect a String path")
    return value.value


def _file_error(
    ctx: NativeContext, operation: str, path: str, error: OSError | UnicodeError
) -> OortRuntimeError:
    position = ctx.position or ctx.interpreter._builtin_position()
    if isinstance(error, FileNotFoundError):
        code = "io.not_found"
    elif isinstance(error, PermissionError):
        code = "io.permission_denied"
    elif isinstance(error, UnicodeDecodeError):
        code = "io.decode"
    elif isinstance(error, UnicodeEncodeError):
        code = "io.encode"
    elif isinstance(error, OSError) and error.errno in (errno.ENOMEM, errno.EMFILE, errno.ENFILE):
        return OortHostError(str(error), position)
    else:
        code = "io.other"
    return OortOperationError(str(error), position, code=code, operation=operation, path=path)


def _read_file(ctx: NativeContext, *args):
    if len(args) != 1:
        raise TypeError(f"io.read_file() expects 1 argument, got {len(args)}")
    name = _path(args[0])
    try:
        return Path(name).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        raise _file_error(ctx, "io.read_file", name, exc) from exc


def _write_file(ctx: NativeContext, *args):
    if len(args) != 2:
        raise TypeError(f"io.write_file() expects 2 arguments, got {len(args)}")
    path, text = args
    name = _path(path)
    if not isinstance(text, OortString):
        raise TypeError("io.write_file() expects a String text")
    try:
        Path(name).write_text(text.value, encoding="utf-8")
    except (OSError, UnicodeEncodeError) as exc:
        raise _file_error(ctx, "io.write_file", name, exc) from exc


_FUNCTIONS: dict[str, Callable] = {
    "read_file": _read_file,
    "write_file": _write_file,
}


def build_io_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        for name, func in _FUNCTIONS.items():
            env.define(name, OortNativeFunction(func, name=name, mode=NativeMode.CONTEXT))
        return interpreter.new_module(module_name, env)
