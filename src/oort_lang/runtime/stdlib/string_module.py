#! /usr/bin/env python

"""The native `string` standard-library module."""

from collections.abc import Callable, Mapping
from types import MappingProxyType

from ...source.module_name import SourceModule
from ..functions import OortNativeFunction
from ..native import NativeTypeError, NativeValueError
from ..objects import OortModule


def _text(value):
    if not isinstance(value, str):
        raise NativeTypeError("string functions expect String values")
    return value


def _optional_text(value):
    return None if value is None else _text(value)


def _join(parts, sep=""):
    if not isinstance(parts, (list, tuple)):
        raise NativeTypeError("string.join() expects a List or Tuple of strings")
    if any(not isinstance(part, str) for part in parts):
        raise NativeTypeError("string.join() expects a List or Tuple of strings")
    return _text(sep).join(parts)


def _split(text, sep=None):
    value = _text(text)
    if sep == "":
        raise NativeValueError("empty separator")
    return value.split(_optional_text(sep))


def _is_alnum(text):
    return _text(text).isalnum()


def _upper(text):
    return _text(text).upper()


def _lower(text):
    return _text(text).lower()


def _strip(text, chars=None):
    return _text(text).strip(_optional_text(chars))


def _lstrip(text, chars=None):
    return _text(text).lstrip(_optional_text(chars))


def _rstrip(text, chars=None):
    return _text(text).rstrip(_optional_text(chars))


def _startswith(text, prefix):
    return _text(text).startswith(_text(prefix))


def _endswith(text, suffix):
    return _text(text).endswith(_text(suffix))


def _find(text, needle):
    return _text(text).find(_text(needle))


def _replace(text, old, new):
    return _text(text).replace(_text(old), _text(new))


def _ord(text):
    value = _text(text)
    if len(value) != 1:
        raise NativeValueError("string.ord() expects exactly one character")
    return ord(value)


def _chr(code):
    if isinstance(code, bool) or not isinstance(code, int):
        raise NativeTypeError("string.chr() expects an Int code point")
    if not 0 <= code <= 0x10FFFF or 0xD800 <= code <= 0xDFFF:
        raise NativeValueError("string.chr() expects a Unicode scalar value")
    return chr(code)


_FUNCTIONS: dict[str, Callable] = {
    "split": _split,
    "join": _join,
    "is_alnum": _is_alnum,
    "upper": _upper,
    "lower": _lower,
    "strip": _strip,
    "lstrip": _lstrip,
    "rstrip": _rstrip,
    "startswith": _startswith,
    "endswith": _endswith,
    "find": _find,
    "replace": _replace,
    "ord": _ord,
    "chr": _chr,
}


def _default_methods(*names: str) -> Mapping[str, Callable]:
    """Only explicitly reviewed String operations may be bound without an import."""
    methods: dict[str, Callable] = {}
    for name in names:
        if name in methods:
            raise ValueError(f"Duplicate default String method {name!r}")
        if name not in dict(CORE_METHODS.exports):
            raise ValueError(f"Unknown default String method {name!r}")
        methods[name] = _FUNCTIONS[name]
    return MappingProxyType(methods)


# Private implementation, never added to the import registry.
CORE_METHODS = SourceModule(
    "<String methods>",
    __package__,
    "string_methods.ort",
    ("oort-core",),
    (
        ("startswith", "(String) -> (String) -> Bool"),
        ("endswith", "(String) -> (String) -> Bool"),
        ("find", "(String) -> (String) -> Int"),
    ),
)

# OP 0043 is enabled only by isolated tests.
DEFAULT_METHODS = _default_methods()


def build_string_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        for name, func in _FUNCTIONS.items():
            env.define(name, OortNativeFunction(func, name=name))
        return interpreter.new_module(module_name, env)
