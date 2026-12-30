#! /usr/bin/env python


from antlr4 import ParserRuleContext

from ..ast_visitor import ASTVisitor
from .base import ASTNode, NodeContext


class ImportStmt(ASTNode):
    def __init__(
        self,
        context: ParserRuleContext,
        module_path: str,
        alias: str | None = None,
    ):
        super().__init__(context)
        self.module_path = module_path
        self.alias = alias

    def _accept(self, visitor: ASTVisitor):
        return visitor.visit_import_stmt(self)

    def str_attrs(self) -> str | None:
        if self.alias is None:
            return f"module_path={self.module_path!r}"
        return f"module_path={self.module_path!r}, alias={self.alias!r}"


class ImportFromStmt(ASTNode):
    def __init__(
        self,
        context: NodeContext,
        module_path: str,
        names: dict[str, str | None],
        entries: tuple[tuple[str, str], ...] = (),
    ):
        super().__init__(context)
        self.module_path = module_path
        self.names = {k: v for k, v in names.items()}
        self.entries = entries

    def _accept(self, visitor: ASTVisitor):
        return visitor.visit_import_from_stmt(self)

    def str_attrs(self) -> str | None:
        entries = ", ".join(
            src if dst is None else f"{src} as {dst}" for src, dst in self.names.items()
        )
        items = [entries] if entries else []
        items.extend(f"@{src} as @{dst}" for src, dst in self.entries)
        return f"module_path={self.module_path!r}, names=[{', '.join(items)}]"
