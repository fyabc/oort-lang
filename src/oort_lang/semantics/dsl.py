"""OP 0002: collect finite interfaces without executing a library.

The compiler caches one interface per resolved module. Layers and entries
are declaration identities, not strings looked up again at the use site.
"""

from collections import Counter
from collections.abc import Callable, Iterator
from dataclasses import dataclass, field
from typing import TypeGuard

from ..ast import nodes
from ..ast.binding import Binding
from ..diagnostics.syntax_errors import UnsupportedSyntax
from ..source.module_name import import_binding_name
from ..source.source_position import SourcePosition
from .scope import ScopeLayout


@dataclass(eq=False)
class Layer:
    name: str
    group: str
    vocabulary: dict[str, dict[str, SourcePosition]]
    members: dict[str, "Layer | None"] = field(default_factory=dict)


@dataclass(eq=False)
class Entry:
    factory: str
    layer: Layer
    position: SourcePosition


Resolver = Callable[[str, SourcePosition], dict[str, Entry] | None]
Report = Callable[[str, nodes.ASTNode], UnsupportedSyntax]


def _marked(
    body: nodes.BlockExpr, report: Report
) -> Iterator[tuple[nodes.CompilerAttribute, nodes.ASTNode]]:
    """Consume only adjacent attributes in the module or a marked class."""
    statements = body.statements
    body.statements = []
    pending = None
    for stmt in statements:
        if isinstance(stmt, nodes.CompilerAttribute):
            if pending is not None:
                report("Compiler attributes cannot be stacked.", stmt)
            pending = stmt
            continue
        body.statements.append(stmt)
        if pending is not None:
            yield pending, stmt
            pending = None
    if pending is not None:
        report("Compiler attributes must precede a declaration.", pending)


def _ordinary_function(stmt: nodes.ASTNode) -> TypeGuard[nodes.FunctionDef]:
    return isinstance(stmt, nodes.FunctionDef) and len(stmt.names) == 1 and not stmt.is_operator


def _check_callback(fn: nodes.FunctionDef, layer: Layer, core: bool, report: Report) -> None:
    kinds = {nodes.ParameterKind.DEFAULT, nodes.ParameterKind.POS_ONLY}
    if not core:
        kinds.add(nodes.ParameterKind.BLOCK)
    if not fn.params or fn.params[-1].kind not in kinds:
        report(f"'{fn.name}' needs a final callback for '{layer.name}'.", fn)
        return
    if core:
        annotation = fn.params[-1].type_expr
        if not (
            isinstance(annotation, nodes.BinaryExpr)
            and annotation.op.text == "->"
            and isinstance(annotation.lhs, nodes.Name)
            and annotation.lhs.id == layer.name
        ):
            report(f"Expected a ({layer.name}) -> R callback on '{fn.name}'.", fn.params[-1])


def collect(
    module: nodes.ModuleNode, core: bool, report: Report, declarations: Counter[str]
) -> dict[str, Entry]:
    layers: dict[str, Layer] = {}
    groups: dict[str, dict[str, dict[str, SourcePosition]]] = {}
    classes = []
    builders = []
    for attr, stmt in _marked(module.body, report):
        if attr.name == "Dsl" and len(attr.args) == 1:
            if not isinstance(stmt, nodes.ClassDef) or len(stmt.names) != 1:
                report("@[Dsl(group)] requires a named top-level class.", attr)
                continue
            if declarations[stmt.name] > 1:
                report(f"Duplicate DSL layer '{stmt.name}'.", attr)
                continue
            group = attr.args[0]
            layer = Layer(stmt.name, group, groups.setdefault(group, {}))
            layers[stmt.name] = layer
            classes.append((layer, stmt))
        elif attr.name == "Builder" and len(attr.args) == 2 and _ordinary_function(stmt):
            builders.append((attr, stmt))
        else:
            report(
                "Compiler attributes here must be @[Dsl(group)] on a class or "
                "@[Builder(entry, layer)] on a function.",
                attr,
            )

    for layer, cls in classes:
        for attr, method in _marked(cls.body, report):
            if (
                attr.name != "Member"
                or len(attr.args) > 1
                or not _ordinary_function(method)
                or method.name == "__init__"
            ):
                report("Expected @[Member] or @[Member(layer)] on an instance method.", attr)
                continue
            name = method.name
            if name in layer.members:
                report(f"Duplicate DSL operation '{layer.name}.{name}'.", attr)
                continue
            child = None
            if attr.args:
                child = layers.get(attr.args[0])
                if child is None:
                    report(f"Unknown child layer '{attr.args[0]}'.", attr)
                    continue
                if child.group != layer.group:
                    report(
                        f"Cannot enter '{child.name}' ({child.group}) from "
                        f"'{layer.name}' ({layer.group}) across DSL groups.",
                        attr,
                    )
                    continue
                _check_callback(method, child, core, report)
            layer.members[name] = child
            layer.vocabulary.setdefault(name, {})[layer.name] = method.name_position

    exports: dict[str, Entry] = {}
    for attr, factory in builders:
        entry, initial = attr.args
        if entry in exports:
            report(f"Duplicate DSL entry '@{entry}'.", attr)
        elif declarations[factory.name] > 1:
            report(f"DSL factory '{factory.name}' needs a unique module binding.", attr)
        elif initial not in layers:
            report(f"Unknown initial layer '{initial}'.", attr)
        else:
            _check_callback(factory, layers[initial], core, report)
            exports[entry] = Entry(factory.name, layers[initial], attr.position)
    return exports


# Object names are installed by runtime.builtins; core also has prelude
# constructors, collected below from the injected declarations.
_CORE_NAMES = {"print", "len", "sorted"}
_OBJECT_NAMES = _CORE_NAMES | {
    "Type",
    "Object",
    "Function",
    "Method",
    "Null",
    "Int",
    "Float",
    "Bool",
    "String",
    "List",
    "Tuple",
    "Dict",
    "Set",
    "Iterator",
    "clock",
    "type",
    "range",
    "str",
    "repr",
    "int",
    "float",
    "bool",
    "map",
    "filter",
    "zip",
    "enumerate",
}


def _global_names(module: nodes.ModuleNode) -> Iterator[str]:
    for stmt in module.body.statements:
        if isinstance(stmt, nodes.ImportStmt):
            name = stmt.alias or import_binding_name(stmt.module_path)
            if name:
                yield name
        elif isinstance(stmt, nodes.ImportFromStmt):
            yield from (alias or name for name, alias in stmt.names.items())
        elif isinstance(stmt, nodes.VarDecl):
            yield from (target.name for target in stmt.decl_targets)
        elif isinstance(stmt, nodes.EnumDef):
            yield from (ctor.name for ctor in stmt.constructors)
        elif isinstance(stmt, (nodes.FunctionDef, nodes.ClassDef)) and len(stmt.names) == 1:
            yield stmt.name


@dataclass
class Receiver:
    layer: Layer
    parameter: str


class DslFrontend:
    """Module bindings and lexical receivers for one pass-1 traversal."""

    def __init__(self, core: bool, report: Report, resolver: Resolver | None):
        self.core = core
        self.report = report
        self.resolver = resolver
        self.exports: dict[str, Entry] = {}
        self.entries: dict[str, tuple[Entry, str, SourcePosition]] = {}
        self.receivers: dict[nodes.FunctionDef, Receiver] = {}
        self.globals: set[str] = set()

    def prepare(self, module: nodes.ModuleNode) -> None:
        if not any(
            isinstance(s, nodes.CompilerAttribute)
            or (isinstance(s, nodes.ImportFromStmt) and s.entries)
            for s in module.body.statements
        ):
            return
        # Object allows ordinary globals to be redefined. A DSL declaration
        # needs one unambiguous definition for the lifetime of its interface.
        declarations = Counter(_global_names(module))
        self.globals = set(declarations) | (_CORE_NAMES if self.core else _OBJECT_NAMES)
        self.exports = collect(module, self.core, self.report, declarations)
        for name, local in self.exports.items():
            self.entries[name] = (local, local.factory, local.position)
        statements = []
        for stmt in module.body.statements:
            if not isinstance(stmt, nodes.ImportFromStmt) or not stmt.entries:
                statements.append(stmt)
                continue
            if self.core or self.resolver is None:
                self.report("Cross-module DSL entries are not supported on this path yet.", stmt)
                continue
            exports = self.resolver(stmt.module_path, stmt.position)
            if exports is None:
                continue
            if stmt.names:
                statements.append(stmt)
            for src, alias in stmt.entries:
                entry = exports.get(src)
                if entry is None:
                    self.report(f"Module '{stmt.module_path}' does not declare '@{src}'.", stmt)
                    continue
                previous = self.entries.get(alias)
                if previous:
                    if previous[0] is not entry:
                        self.report(f"Conflicting entry '@{alias}'.", stmt).add_traceback(
                            "Other entry bound here.", previous[2]
                        )
                    continue
                # Not spellable by source identifiers. A normal import retains
                # initialization order, extension activation and runtime caching.
                hidden = f"<dsl:factory:{alias}>"
                self.entries[alias] = (entry, hidden, stmt.position)
                statements.append(
                    nodes.ImportFromStmt(stmt.position, stmt.module_path, {entry.factory: hidden})
                )
            stmt.entries = ()
        module.body.statements = statements

    def receiver(self, scopes: list[ScopeLayout], *, explicit: bool) -> Receiver | None:
        if not self.receivers:
            return None
        for scope in reversed(scopes):
            if scope.function is None:
                continue
            receiver = self.receivers.get(scope.function)
            if receiver or not explicit or "this" in scope:
                return receiver
        return None

    def _enter(self, block: nodes.FunctionDef, layer: Layer) -> None:
        if block.has_explicit_param_list or block.anonymous_count or block.type_params:
            self.report("A DSL receiver needs 'do { ... }' without parameters or '$n'.", block)
            return
        hidden = f"<dsl:this:{len(self.receivers)}>"
        self.receivers[block] = Receiver(layer, hidden)
        annotation = nodes.Name(block.name_position, layer.name) if self.core else None
        block.params.append(nodes.Parameter(block.name_position, hidden, annotation))
        block.has_explicit_param_list = True

    def expand(self, call: nodes.Call, scopes: list[ScopeLayout]) -> None:
        func = call.func
        last = call.args[-1] if call.args else None
        block = last.value if last and last.kind == nodes.ArgumentKind.BLOCK else None
        if isinstance(func, nodes.Name) and func.id.startswith("@"):
            entry = self.entries.get(func.id[1:])
            if not entry:
                self.report(
                    f"Unknown DSL entry '{func.id}'. Declare it or use 'from ... import {func.id}'.",
                    func,
                )
                return
            assert isinstance(block, nodes.FunctionDef)
            definition, target, _ = entry
            call.entry_name = func.id
            func.id = target
            func.binding = Binding.global_binding(target)
            self._enter(block, definition.layer)
            return

        receiver = self.receiver(scopes, explicit=False)
        if receiver is None:
            return
        layer = receiver.layer
        if isinstance(func, nodes.Name) and func.id in layer.vocabulary:
            name = func.id
            if name not in layer.members:
                owners = ", ".join(layer.vocabulary[name])
                error = self.report(
                    f"'{name}' belongs to {owners}, not the current layer '{layer.name}'.", func
                )
                for owner, position in layer.vocabulary[name].items():
                    error.add_traceback(f"Declared on '{owner}' here.", position)
                return
            if name in self.globals or any(name in scope for scope in scopes):
                self.report(
                    f"Ambiguous '{name}' on '{layer.name}'. Use 'this.{name}' "
                    "or qualify the ordinary binding.",
                    func,
                ).add_traceback("DSL method declared here.", layer.vocabulary[name][layer.name])
                return
            call.func = nodes.Attribute(
                func.position, nodes.Name(func.position, receiver.parameter), name
            )
        elif (
            isinstance(func, nodes.Attribute)
            and isinstance(func.value, nodes.Name)
            and func.value.id == "this"
        ):
            name = func.attribute
        else:
            return
        child = layer.members.get(name)
        if child and isinstance(block, nodes.FunctionDef) and not block.has_explicit_param_list:
            self._enter(block, child)
