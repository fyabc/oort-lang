#! /usr/bin/env python

"""Oort's minimal standard library: collection helpers and native modules."""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from .diff_module import build_diff_module
from .errors_module import build_errors_module
from .io_module import build_io_module
from .json_module import build_json_module
from .markdown_module import build_markdown_module
from .math_module import build_math_module
from .os_module import build_os_module
from .path_module import build_path_module
from .result_module import build_result_module
from .string_module import build_string_module

if TYPE_CHECKING:
    from collections.abc import Callable

    from ...source.module_name import SourceModule
    from ..interpreter import ASTInterpreter
    from ..objects import OortModule


@dataclass(frozen=True)
class StandardModule:
    """Public path and implementation. Resolving an import never runs the factory."""

    name: str
    build: Callable[[ASTInterpreter, str], OortModule]
    dialects: tuple[str, ...] = ("oort-object",)


def _build_option_module(interpreter: ASTInterpreter, name: str) -> OortModule:
    # Some and None are patterns only. There are no callable exports yet.
    return interpreter.new_module(name, interpreter.create_module_env(name))


STANDARD_MODULES: dict[str, StandardModule | SourceModule] = {
    module.name: module
    for module in (
        StandardModule("std/diff", build_diff_module),
        StandardModule("std/errors", build_errors_module),
        StandardModule("std/io", build_io_module),
        StandardModule("std/json", build_json_module),
        StandardModule("std/markdown", build_markdown_module),
        StandardModule("std/math", build_math_module),
        StandardModule("std/option", _build_option_module),
        StandardModule("std/os", build_os_module),
        StandardModule("std/path", build_path_module),
        StandardModule("std/result", build_result_module),
        StandardModule("std/string", build_string_module),
    )
}
