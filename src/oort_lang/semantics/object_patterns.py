"""Resolve object patterns using explicit imports, never ordinary value lookup."""

from collections.abc import Callable

from ..ast import nodes
from ..source.module_name import import_binding_name
from ..source.prelude import CORE_PRELUDE_ORIGIN, PRELUDE_PATTERNS


class ObjectPatterns:
    def __init__(self, report: Callable[[str, nodes.ASTNode], object]):
        self.report = report
        self.modules: dict[str, str] = {}
        self.names: dict[str, tuple[str, str]] = {}

    def prepare(self, module: nodes.ModuleNode) -> None:
        for stmt in module.body.statements:
            if not isinstance(stmt, (nodes.ImportStmt, nodes.ImportFromStmt)):
                continue
            path = stmt.module_path
            if path not in PRELUDE_PATTERNS:
                continue
            if isinstance(stmt, nodes.ImportStmt):
                alias = stmt.alias or import_binding_name(path)
                assert alias is not None
                if self.modules.setdefault(alias, path) != path:
                    self.report(f"Conflicting pattern module alias '{alias}'.", stmt)
                continue

            # Pattern names are compile-time bindings, not callable exports.
            # Keep the import (possibly empty) for normal module initialization.
            _, variants = PRELUDE_PATTERNS[path]
            for name, alias in list(stmt.names.items()):
                if name in variants:
                    local = alias or name
                    if self.names.setdefault(local, (path, name)) != (path, name):
                        self.report(f"Conflicting pattern imports for '{local}'.", stmt)
                    del stmt.names[name]

    def lookup(self, name: str) -> tuple[str, str] | None:
        if "." not in name:
            return self.names.get(name)
        alias, variant = name.split(".", 1)
        path = self.modules.get(alias)
        if path and variant in PRELUDE_PATTERNS[path][1]:
            return path, variant
        return None

    def resolve(self, pattern: nodes.Pattern, *, field: bool = False) -> nodes.Pattern:
        if isinstance(pattern, nodes.WildcardPattern):
            return pattern
        if not isinstance(pattern, (nodes.ConstructorPattern, nodes.NamePattern)):
            self.report(
                "Only Result, Option, field names and '_' are supported in object patterns.",
                pattern,
            )
            return pattern
        ref = self.lookup(pattern.name)
        if ref is None:
            if field and isinstance(pattern, nodes.NamePattern):
                return pattern
            self.report(
                f"Unknown object pattern '{pattern.name}'. Import the pattern from "
                "'std/result' or 'std/option', or use '_'.",
                pattern,
            )
            return pattern
        path, variant = ref
        owner, variants = PRELUDE_PATTERNS[path]
        args = pattern.args if isinstance(pattern, nodes.ConstructorPattern) else []
        arity = variants[variant]
        if len(args) != arity:
            self.report(
                f"Pattern '{pattern.name}' expects {arity} field(s), got {len(args)}.", pattern
            )
        # Existing match descriptors carry a string. Qualify it here so an
        # unrelated enum with the same tag cannot match, even after serialization.
        return nodes.ConstructorPattern(
            pattern.position,
            f"{CORE_PRELUDE_ORIGIN}::{owner}::{variant}",
            [self.resolve(arg, field=True) for arg in args],
        )
