#! /usr/bin/env python

from antlr4 import ParserRuleContext

from ..ast_visitor import ASTVisitor
from .base import ASTNode


class CompilerAttribute(ASTNode):
    def __init__(
        self,
        context: ParserRuleContext,
        name: str = "",
        args: tuple[str, ...] = (),
    ):
        super().__init__(context)
        self.name = name
        self.args = args

    def str_attrs(self) -> str:
        return f"{self.name}{self.args!r}"

    def _accept(self, visitor: ASTVisitor):
        return visitor.visit_compiler_attribute(self)
