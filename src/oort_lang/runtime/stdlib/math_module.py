#! /usr/bin/env python

"""Host exports of the mixed `std/math` module."""

import math as _math
from collections.abc import Callable
from typing import Literal

from ..functions import OortNativeFunction
from ..native import NativeTypeError, checked_scalar
from ..objects import OortFloat, OortModule

MATH_EXPORTS: tuple[tuple[str, Literal["constant", "function"]], ...] = (
    ("pi", "constant"),
    ("e", "constant"),
    ("tau", "constant"),
    ("sqrt", "function"),
    ("pow", "function"),
    ("fabs", "function"),
    ("floor", "function"),
    ("ceil", "function"),
    ("trunc", "function"),
    ("exp", "function"),
    ("log", "function"),
    ("log10", "function"),
    ("sin", "function"),
    ("cos", "function"),
    ("tan", "function"),
    ("atan2", "function"),
)


def _number(value):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise NativeTypeError("math functions expect Int or Float values")
    return value


def _sqrt(x):
    return _math.sqrt(_number(x))


def _pow(x, y):
    return _math.pow(_number(x), _number(y))


def _fabs(x):
    return _math.fabs(_number(x))


def _floor(x):
    return _math.floor(_number(x))


def _ceil(x):
    return _math.ceil(_number(x))


def _trunc(x):
    return _math.trunc(_number(x))


def _exp(x):
    return _math.exp(_number(x))


def _log(x, base=None):
    x = _number(x)
    return _math.log(x) if base is None else _math.log(x, _number(base))


def _log10(x):
    return _math.log10(_number(x))


def _sin(x):
    return _math.sin(_number(x))


def _cos(x):
    return _math.cos(_number(x))


def _tan(x):
    return _math.tan(_number(x))


def _atan2(y, x):
    return _math.atan2(_number(y), _number(x))


_FUNCTIONS: dict[str, Callable] = {
    "sqrt": checked_scalar(_sqrt),
    "pow": checked_scalar(_pow),
    "fabs": checked_scalar(_fabs),
    "floor": checked_scalar(_floor),
    "ceil": checked_scalar(_ceil),
    "trunc": checked_scalar(_trunc),
    "exp": checked_scalar(_exp),
    "log": checked_scalar(_log),
    "log10": checked_scalar(_log10),
    "sin": checked_scalar(_sin),
    "cos": checked_scalar(_cos),
    "tan": checked_scalar(_tan),
    "atan2": checked_scalar(_atan2),
}


def build_math_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        env.define("pi", OortFloat(_math.pi))
        env.define("e", OortFloat(_math.e))
        env.define("tau", OortFloat(_math.tau))
        for name, func in _FUNCTIONS.items():
            env.define(name, OortNativeFunction(func, name=name))
        return interpreter.new_module(module_name, env)
