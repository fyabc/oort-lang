"""Strict JSON interchange for object programs."""

import json
import math

from ...diagnostics.runtime_errors import OortOperationError
from ..functions import OortNativeFunction
from ..native import NativeContext, NativeMode, NativeTypeError
from ..objects import (
    OortBool,
    OortDict,
    OortFloat,
    OortInt,
    OortList,
    OortModule,
    OortNull,
    OortObject,
    OortString,
    wrap_value,
)

_MAX_DEPTH = 128


def _object(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("duplicate JSON object key")
    return result


def _validate(value, depth=0):
    if isinstance(value, str):
        value.encode("utf-8")  # Reject lone surrogate escapes.
    elif isinstance(value, float) and not math.isfinite(value):
        raise ValueError("non-finite JSON number")
    elif isinstance(value, (dict, list)):
        if depth >= _MAX_DEPTH:
            raise ValueError("JSON nesting limit exceeded")
        if isinstance(value, dict):
            for key in value:
                key.encode("utf-8")
            value = value.values()
        for item in value:
            _validate(item, depth + 1)


def _decode(ctx: NativeContext, *args):
    if len(args) != 1 or not isinstance(args[0], OortString):
        raise NativeTypeError("json.decode() expects one String")
    try:
        value = json.loads(args[0].value, object_pairs_hook=_object)
        _validate(value)
        return wrap_value(value)
    except (ValueError, RecursionError) as exc:
        raise OortOperationError.at(
            str(exc), ctx.position, code="json.decode", operation="json.decode", path=""
        ) from exc


def _project(value: OortObject, active: set[int]):
    if isinstance(value, (OortNull, OortBool, OortInt, OortFloat, OortString)):
        return value.host_value
    if not isinstance(value, (OortList, OortDict)):
        raise ValueError("unsupported JSON value")
    if len(active) >= _MAX_DEPTH:
        raise ValueError("JSON nesting limit exceeded")
    if id(value) in active:
        raise ValueError("cyclic JSON value")
    active.add(id(value))
    try:
        if isinstance(value, OortList):
            return [_project(item, active) for item in value]
        result = {}
        for key, item in value.value.items():
            if not isinstance(key, OortString):
                raise ValueError("JSON object keys must be strings")
            result[key.value] = _project(item, active)
        return result
    finally:
        active.remove(id(value))


def _encode(ctx: NativeContext, *args):
    if len(args) != 1:
        raise NativeTypeError("json.encode() expects one value")
    try:
        text = json.dumps(
            _project(args[0], set()),
            ensure_ascii=False,
            sort_keys=True,
            separators=(",", ":"),
            allow_nan=False,
        )
        text.encode("utf-8")
    except (ValueError, RecursionError) as exc:
        raise OortOperationError.at(
            str(exc), ctx.position, code="json.encode", operation="json.encode", path=""
        ) from exc
    return text


def build_json_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        for name, func in (("decode", _decode), ("encode", _encode)):
            env.define(name, OortNativeFunction(func, name=name, mode=NativeMode.CONTEXT))
        return interpreter.new_module(module_name, env)
