#! /usr/bin/env python

"""Oort's minimal standard library: collection helpers and native modules."""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING, Literal

from ...source.module_name import SourceModule
from .diff_module import build_diff_module
from .errors_module import build_errors_module
from .io_module import build_io_module
from .json_module import build_json_module
from .markdown_module import build_markdown_module
from .math_module import MATH_EXPORTS, build_math_module
from .os_module import build_os_module
from .path_module import build_path_module
from .result_module import build_result_module
from .string_module import build_string_module

if TYPE_CHECKING:
    from collections.abc import Callable

    from ..interpreter import ASTInterpreter
    from ..objects import OortModule


@dataclass(frozen=True)
class StandardModule:
    """Public path and implementation. Resolving an import never runs the factory."""

    name: str
    build: Callable[[ASTInterpreter, str], OortModule]
    dialects: tuple[str, ...] = ("oort-object",)


@dataclass(frozen=True)
class MixedModule:
    """One public name, with object-only host bindings and shared core functions."""

    host: StandardModule
    host_exports: tuple[tuple[str, Literal["function", "constant"]], ...]
    source: SourceModule

    @property
    def name(self) -> str:
        return self.source.name

    @property
    def dialects(self) -> tuple[str, ...]:
        return self.source.dialects

    def validate(self) -> None:
        """Check both manifests even for callers that cannot access the host."""
        if self.host.name != self.name or not callable(self.host.build):
            raise ValueError("invalid host factory or module name")
        if self.host.dialects != ("oort-object",):
            raise ValueError("host exports must be object-only")
        if self.source.definition != "oort-core" or sorted(self.dialects) != [
            "oort-core",
            "oort-object",
        ]:
            raise ValueError("source functions must be core definitions shared by both dialects")
        if not self.host_exports or not self.source.exports:
            raise ValueError("both host and source exports are required")
        names: set[str] = set()
        for name, kind in self.host_exports:
            if kind not in ("function", "constant"):
                raise ValueError(f"invalid host export kind for {name!r}")
        for name, _ in (*self.host_exports, *self.source.exports):
            if not name.isidentifier():
                raise ValueError(f"invalid export name {name!r}")
            if name in names:
                raise ValueError(f"duplicate export {name!r}")
            names.add(name)


def _build_option_module(interpreter: ASTInterpreter, name: str) -> OortModule:
    # Some and None are patterns only. There are no callable exports yet.
    return interpreter.new_module(name, interpreter.create_module_env(name))


STANDARD_MODULES: dict[str, StandardModule | SourceModule | MixedModule] = {
    module.name: module
    for module in (
        StandardModule("std/diff", build_diff_module),
        StandardModule("std/errors", build_errors_module),
        StandardModule("std/io", build_io_module),
        StandardModule("std/json", build_json_module),
        StandardModule("std/markdown", build_markdown_module),
        MixedModule(
            host=StandardModule("std/math", build_math_module),
            host_exports=MATH_EXPORTS,
            source=SourceModule(
                "std/math",
                __name__,
                "math.ort",
                ("oort-core", "oort-object"),
                (
                    ("gcd", "(Int, Int) -> Int"),
                    ("lcm", "(Int, Int) -> Int"),
                    ("isqrt", "(Int) -> Option[Int]"),
                ),
            ),
        ),
        StandardModule("std/option", _build_option_module),
        StandardModule("std/os", build_os_module),
        StandardModule("std/path", build_path_module),
        StandardModule("std/result", build_result_module),
        StandardModule("std/string", build_string_module),
    )
}
