#! /usr/bin/env python

"""Select the semantic analyzer for a dialect.

The shared compiler knows only this factory; dialect policy lives in the
semantics layer (OP 0001 §5).
"""

from typing import TYPE_CHECKING, Protocol

from ..ast import nodes
from ..diagnostics.error_handler import CompilerErrorHandler
from ..parser.dialect import DialectConfig
from ..source.input_info import InputInfo
from .core.checker import CoreTypeChecker, ModuleResolver, StringMethodResolver
from .core.explain import TypeExplanation
from .dsl import DslFrontend, Resolver
from .pass1 import Pass1Analyzer

if TYPE_CHECKING:
    from .core.types import AdtTemplate, Type


class SemanticAnalyzer(Protocol):
    dsl: DslFrontend

    def parse(self, node: nodes.ASTNode) -> object: ...


class CoreAnalyzer:
    """Pass 1 plus the independent static checker for `oort-core`."""

    def __init__(
        self,
        error_handler: CompilerErrorHandler,
        input_info: InputInfo,
        dialect: DialectConfig,
        module_resolver: ModuleResolver | None = None,
        explanation: TypeExplanation | None = None,
        string_method: StringMethodResolver | None = None,
    ):
        self.pass1: Pass1Analyzer = Pass1Analyzer(error_handler, input_info, dialect=dialect)
        self.dsl = self.pass1.dsl
        self.checker = CoreTypeChecker(
            error_handler,
            input_info,
            dialect,
            module_resolver=module_resolver,
            explanation=explanation,
            string_method=string_method,
        )
        self.exports: tuple[tuple[str, Type], ...] = ()
        self.type_exports: tuple[tuple[str, Type | AdtTemplate], ...] = ()

    def parse(self, node: nodes.ASTNode) -> object:
        start = self.pass1.error_handler.error_count
        self.pass1.parse(node)
        if self.pass1.error_handler.error_count > start:
            # Avoid cascades after name-resolution or unsupported-syntax errors.
            return None
        result = self.checker.parse(node)
        self.exports = self.checker.module_exports
        self.type_exports = self.checker.module_type_exports
        return result


def create_semantic_analyzer(
    error_handler: CompilerErrorHandler,
    input_info: InputInfo,
    dialect: DialectConfig,
    module_resolver: ModuleResolver | None = None,
    explanation: TypeExplanation | None = None,
    dsl_resolver: Resolver | None = None,
    string_method: StringMethodResolver | None = None,
) -> SemanticAnalyzer:
    if dialect.features.type_checking:
        return CoreAnalyzer(
            error_handler,
            input_info,
            dialect,
            module_resolver=module_resolver,
            explanation=explanation,
            string_method=string_method,
        )
    return Pass1Analyzer(error_handler, input_info, dialect=dialect, dsl_resolver=dsl_resolver)
