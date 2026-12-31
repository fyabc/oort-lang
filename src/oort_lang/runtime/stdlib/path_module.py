"""Host filesystem paths. Lexical locality and resolved containment are distinct."""

import os
from pathlib import Path

from ...diagnostics.runtime_errors import OortOperationError
from ..functions import OortNativeFunction
from ..native import NativeContext, NativeMode, NativeTypeError
from ..objects import OortModule, OortString


def _check(ctx: NativeContext, operation: str, value) -> Path:
    if not isinstance(value, OortString):
        raise NativeTypeError(f"{operation}() expects String paths")
    text = value.value
    if not text or "\0" in text:
        raise OortOperationError.at(
            "expected a non-empty path without NUL",
            ctx.position,
            code="io.invalid_path",
            operation=operation,
            path=text,
        )
    return Path(text)


def _absolute(ctx: NativeContext, operation: str, path: Path) -> Path:
    try:
        return path.resolve()
    except (OSError, RuntimeError, ValueError) as exc:
        raise OortOperationError.at(
            str(exc), ctx.position, code="io.other", operation=operation, path=str(path)
        ) from exc


def _parent(ctx: NativeContext, *args):
    if len(args) != 1:
        raise NativeTypeError("path.parent() expects 1 argument")
    return str(_check(ctx, "path.parent", args[0]).parent)


def _is_local(ctx: NativeContext, *args):
    if len(args) != 1:
        raise NativeTypeError("path.is_local() expects 1 argument")
    name = _check(ctx, "path.is_local", args[0])
    return not name.anchor and ".." not in name.parts


def _resolve(ctx: NativeContext, *args):
    if len(args) not in (1, 2):
        raise NativeTypeError("path.resolve() expects 1 or 2 arguments")
    name = _check(ctx, "path.resolve", args[0])
    if len(args) == 2:
        name = _check(ctx, "path.resolve", args[1]) / name
    return str(_absolute(ctx, "path.resolve", name))


def _relative(ctx: NativeContext, *args):
    if len(args) != 2:
        raise NativeTypeError("path.relative() expects 2 arguments")
    name, base = (_check(ctx, "path.relative", value) for value in args)
    try:
        return Path(os.path.relpath(name, base)).as_posix()
    except (OSError, ValueError) as exc:
        raise OortOperationError.at(
            str(exc), ctx.position, code="io.other", operation="path.relative", path=str(name)
        ) from exc


def _is_within(ctx: NativeContext, *args):
    if len(args) != 2:
        raise NativeTypeError("path.is_within() expects 2 arguments")
    name, base = (_check(ctx, "path.is_within", value) for value in args)
    return _absolute(ctx, "path.is_within", name).is_relative_to(
        _absolute(ctx, "path.is_within", base)
    )


def build_path_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        for name, func in (
            ("parent", _parent),
            ("is_local", _is_local),
            ("resolve", _resolve),
            ("relative", _relative),
            ("is_within", _is_within),
        ):
            env.define(name, OortNativeFunction(func, name=name, mode=NativeMode.CONTEXT))
        return interpreter.new_module(module_name, env)
