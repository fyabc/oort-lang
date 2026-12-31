#! /usr/bin/env python

from __future__ import annotations

import copy
import dataclasses
import hashlib
import logging
import sys
from functools import partial
from pathlib import Path
from typing import TYPE_CHECKING, Any

from antlr4 import CommonTokenStream, Token
from antlr4.ListTokenSource import ListTokenSource

from ..ast import nodes
from ..ast.printer import ASTPrinter
from ..diagnostics import OortException, OortSyntaxError, OortSyntaxWarning, TypeCheckError
from ..diagnostics.error_handler import CompilerErrorHandler
from ..diagnostics.error_listener import OortErrorListener
from ..diagnostics.runtime_errors import OortImportError
from ..diagnostics.syntax_errors import UnsupportedSyntax
from ..parser.ast_builder import ASTBuilder, ASTNode
from ..parser.dialect import (
    DEFAULT_DIALECT,
    DialectConfig,
    LangDirective,
    known_dialect_names,
    lookup_dialect,
    parse_lang_directive,
)
from ..parser.grammar.OortLexer import OortLexer
from ..parser.grammar.OortParser import OortParser
from ..parser.rust_backend import RustParser
from ..parser.token_processor import _CLOSER_TEXT, _OPEN_TO_CLOSE, TokenizedInput, tokenize
from ..runtime.interpreter import ASTInterpreter
from ..runtime.modules import CompiledModule, ModuleLoader, resolve_module
from ..runtime.stdlib import MixedModule, StandardModule, string_module
from ..semantics.analyzer import SemanticAnalyzer, create_semantic_analyzer
from ..semantics.core.explain import TypeExplanation
from ..semantics.core.prelude import inject_core_prelude
from ..semantics.core.types import AdtTemplate, CoreModuleInfo, Type, describe_type
from ..source.input_info import FileInputInfo, InputInfo, StringInputInfo
from ..source.module_name import SourceModule
from ..source.source_position import AbstractSourcePosition, SourcePosition
from .arguments import resolve_cache_dir

if TYPE_CHECKING:
    import argparse
    import os
    from collections.abc import Callable

    from antlr4 import InputStream

    from ..bytecode import TypedProgram
    from ..bytecode.registers import RegisterUsage
    from ..bytecode.typed_cache import TypedArtifactCache
    from ..hir.typed_link import TypedUnit
    from ..parser.ast_cache import AstCache
    from ..runtime.bytecode_vm import BytecodeVM
    from ..runtime.environment import Environment
    from ..runtime.objects import OortObject
    from ..semantics.dsl import Entry as DslEntry


class CompilerError(Exception):
    pass


# Tokens that start statements inside a code block; a `{` followed by one of
# them is control flow, not a mistyped collection literal.
_STATEMENT_START_TOKENS = frozenset(
    token_type
    for name in (
        "VAR",
        "VAL",
        "DEF",
        "CLASS",
        "ENUM",
        "MATCH",
        "IF",
        "FOR",
        "WHILE",
        "RETURN",
        "BREAK",
        "CONTINUE",
        "IMPORT",
        "FROM",
    )
    if (token_type := getattr(OortLexer, name, None)) is not None
)


@dataclasses.dataclass(frozen=True)
class CompiledUnit:
    """A compiled module plus the static interface of an `oort-core` module."""

    ast: nodes.ModuleNode
    dialect: DialectConfig
    exports: tuple[tuple[str, Type], ...] = ()
    type_exports: tuple[tuple[str, Type | AdtTemplate], ...] = ()
    dsl_entries: dict[str, DslEntry] = dataclasses.field(default_factory=dict)
    unavailable: tuple[str, ...] = ()
    source_digest: str = ""


class Compiler:
    """Top-level instance of Oort compiler frontend."""

    def __init__(self, args: argparse.Namespace):
        # Compiler options. TODO: Replace raw args with better option class.
        self.args = args
        self.explanation = None
        if getattr(args, "explain_types", False):
            self.explanation = TypeExplanation(sys.stdout if args.target == "types" else sys.stderr)

        self.error_handler = CompilerErrorHandler(color=getattr(args, "color_enabled", False))
        self.module_paths = tuple(Path(path) for path in (getattr(args, "module_path", None) or []))
        self._entry_dir: Path | None = None
        self._entry_path: Path | None = None
        self._unit_cache: dict[Path, CompiledUnit] = {}
        self._libraries: dict[str, CompiledUnit] = {}
        self._compile_stack: list[Path] = []
        self._rust_parser: RustParser | None = None
        self.ast_cache: AstCache | None = None
        if directory := resolve_cache_dir(args):
            from ..parser.ast_cache import AstCache

            self.ast_cache = AstCache(directory, max_size=getattr(args, "cache_max_size", None))
        self._on_registers = (
            self._report_registers
            if args.target == "registers" or getattr(args, "explain_registers", False)
            else None
        )

    def _report_registers(self, usage: RegisterUsage) -> None:
        stream = sys.stdout if self.args.target == "registers" else sys.stderr
        print(usage.format(), file=stream)

    def _run_input(self, input_info: InputInfo) -> Any:
        """Share the optional worker with imports, never across program runs."""
        if getattr(self.args, "parser", "python") == "rust":
            self._rust_parser = RustParser()
        try:
            return self._run_program(input_info)
        finally:
            if self._rust_parser is not None:
                self._rust_parser.close()
                self._rust_parser = None
            if self.ast_cache is not None:
                self.ast_cache.prune()

    def _run_program(self, input_info: InputInfo) -> Any:
        # An entry's vocabulary depends on the declarations in all its layers.
        # Share resolved modules within a run, never across edits between runs.
        self._unit_cache.clear()
        self._libraries.clear()
        self.error_handler.register_input(input_info)
        self._entry_dir = input_info.module_dir
        self._entry_path = input_info.module_path
        parsed = self._parse_module(input_info, entry=True)
        if parsed is None:
            raise CompilerError()
        dialect, syntax = parsed

        if self.explanation and not dialect.features.type_checking:
            self.error_handler.add(
                TypeCheckError("Type explanations require #lang oort-core.", syntax.position),
                input_info,
            )
            self.error_handler.report(exit_on_error=True)

        # Print AST (no semantic analysis).
        if self.args.target == "ast":
            ast_printer = ASTPrinter(show_metadata=False)
            print(ast_printer.parse(syntax))
            return None

        if dialect.features.type_checking:
            inject_core_prelude(syntax)

        # Semantic analysis.
        analyzer = self.make_semantic_analyzer(input_info, dialect)
        ast = self.semantic_analyze(syntax, analyzer)
        if not ast:
            raise CompilerError()

        if self.args.target == "types":
            print(f"{input_info.input_filename}: type check complete")
            return None

        # Print AST with metadata.
        if self.args.target == "astm":
            ast_printer = ASTPrinter(show_metadata=True)
            print(ast_printer.parse(ast))
            return None

        if self.args.target == "hir":
            from ..hir import format_module, lower_module

            assert isinstance(ast, nodes.ModuleNode)
            try:
                hir_program = lower_module(ast)
            except OortException as e:
                matched = self.error_handler.input_info_for(e.position) or input_info
                self.error_handler.add(e, matched)
                self.error_handler.report(exit_on_error=False, clear=True)
                raise CompilerError() from None
            print(format_module(hir_program))
            return None

        if self.args.target == "thir":
            from ..hir.typed_link import format_typed_units

            assert isinstance(ast, nodes.ModuleNode)
            try:
                units = self._load_typed_entry(ast, input_info)
            except OortException as e:
                matched = self.error_handler.input_info_for(e.position) or input_info
                self.error_handler.add(e, matched)
                self.error_handler.report(exit_on_error=False, clear=True)
                raise CompilerError() from None
            print(format_typed_units(units))
            return None

        if self.args.target in ("bc", "registers"):
            from ..bytecode import compile_module, disassemble_module
            from ..hir import lower_module

            assert isinstance(ast, nodes.ModuleNode)
            try:
                program = compile_module(lower_module(ast), on_registers=self._on_registers)
            except OortException as e:
                matched = self.error_handler.input_info_for(e.position) or input_info
                self.error_handler.add(e, matched)
                self.error_handler.report(exit_on_error=False, clear=True)
                raise CompilerError() from None
            if self.args.target == "bc":
                print(disassemble_module(program))
            return None

        if self.args.target == "tbc":
            from ..bytecode import disassemble_typed_program

            assert isinstance(ast, nodes.ModuleNode)
            try:
                typed_bytecode = self._compile_typed_entry(ast, input_info)
            except OortException as e:
                matched = self.error_handler.input_info_for(e.position) or input_info
                self.error_handler.add(e, matched)
                self.error_handler.report(exit_on_error=False, clear=True)
                raise CompilerError() from None
            print(disassemble_typed_program(typed_bytecode))
            return None

        if self.args.target == "tvm":
            from ..bytecode import TypedCodeVM

            interpreter = ASTInterpreter(self.error_handler)
            interpreter.script_args = tuple(getattr(self.args, "script_args", ()) or ())
            interpreter.script_path = (
                str(input_info.module_path) if input_info.module_path is not None else None
            )
            assert isinstance(ast, nodes.ModuleNode)
            try:
                typed_bytecode = self._compile_typed_entry(ast, input_info)
                result = TypedCodeVM(interpreter).run(typed_bytecode)
            except OortException as e:
                matched = self.error_handler.input_info_for(e.position) or input_info
                self.error_handler.add(e, matched)
                self.error_handler.report(exit_on_error=False, clear=True)
                raise CompilerError() from None
            if self.error_handler.pending_count:
                self.error_handler.report(exit_on_error=False, clear=True)
            return result.host_value

        if self.args.target == "vm":
            from ..runtime.bytecode_vm import BytecodeVM

            interpreter = ASTInterpreter(self.error_handler)
            interpreter.script_args = tuple(getattr(self.args, "script_args", ()) or ())
            interpreter.script_path = (
                str(input_info.module_path) if input_info.module_path is not None else None
            )
            vm = BytecodeVM(interpreter)
            loader = self.make_vm_module_loader(interpreter, vm, input_info.module_dir)
            interpreter.module_loader = loader
            assert isinstance(ast, nodes.ModuleNode)
            try:
                with interpreter.runtime.activate():
                    result = loader.execute_entry(
                        ast,
                        vm.globals,
                        input_info.module_path,
                        dialect_name=dialect.name,
                    )
            except OortException as e:
                matched = self.error_handler.input_info_for(e.position) or input_info
                self.error_handler.add(e, matched)
                self.error_handler.report(exit_on_error=False, clear=True)
                raise CompilerError() from None
            if self.error_handler.pending_count:
                self.error_handler.report(exit_on_error=False, clear=True)
            return result.host_value

        assert self.args.target == "eval", f"Invalid target {self.args.target}"

        interpreter = ASTInterpreter(self.error_handler)
        interpreter.script_args = tuple(getattr(self.args, "script_args", ()) or ())
        interpreter.script_path = (
            str(input_info.module_path) if input_info.module_path is not None else None
        )
        loader = self.make_module_loader(interpreter, input_info.module_dir)
        interpreter.module_loader = loader
        assert isinstance(ast, nodes.ModuleNode)
        try:
            result = loader.execute_entry(
                ast,
                interpreter.entry_env,
                input_info.module_path,
                dialect_name=dialect.name,
            )
        except OortException as e:
            matched = self.error_handler.input_info_for(e.position) or input_info
            self.error_handler.add(e, matched)
            self.error_handler.report(exit_on_error=False, clear=True)
            raise CompilerError() from None
        if self.error_handler.pending_count:
            self.error_handler.report(exit_on_error=False, clear=True)
        return result.host_value

    def _load_typed_entry(
        self,
        ast: nodes.ModuleNode,
        input_info: InputInfo,
    ) -> tuple[TypedUnit, ...]:
        from ..hir.typed_link import load_typed_units

        entry_dir = self._entry_dir or input_info.module_dir
        resolve = self._make_typed_resolver(entry_dir)
        return load_typed_units(ast, input_info.module_path, resolve, explanation=self.explanation)

    def _make_typed_resolver(self, entry_dir: Path):
        def resolve(spec: str, importer_path: Path | None, position: SourcePosition):
            importer_dir = importer_path.parent if importer_path else entry_dir
            dep_path = resolve_module(
                spec,
                dialect_name="oort-core",
                importer_dir=importer_dir,
                entry_dir=entry_dir,
                search_paths=self.module_paths,
                position=position,
            )
            if isinstance(dep_path, MixedModule):
                dep_path = dep_path.source
            if isinstance(dep_path, SourceModule):
                return dep_path, self._source_ast(dep_path, position)
            if isinstance(dep_path, StandardModule):
                raise UnsupportedSyntax(
                    "Typed standard library linking is not supported.", position
                )
            unit = self.compile_unit_details(FileInputInfo(dep_path))
            if unit is None:
                return None
            if unit.dialect.name != "oort-core":
                raise OortImportError(
                    f"Cannot import a {unit.dialect.name!r} module from an "
                    f"'oort-core' module; cross-dialect imports require an "
                    f"explicit FFI boundary.",
                    position,
                )
            return dep_path, unit.ast

        return resolve

    def _compile_typed_entry(
        self,
        ast: nodes.ModuleNode,
        input_info: InputInfo,
    ) -> TypedProgram:
        """Lower, compile and link typed modules through v12 module artifacts."""

        from ..bytecode import build_typed_program

        units = self._load_typed_entry(ast, input_info)
        return build_typed_program(units, self._typed_cache())

    def _typed_cache(self) -> TypedArtifactCache | None:
        directory = resolve_cache_dir(self.args)
        if not directory:
            return None
        from ..bytecode.typed_cache import TypedArtifactCache

        return TypedArtifactCache(directory, max_size=getattr(self.args, "cache_max_size", None))

    def _source_ast(self, library: SourceModule, position: SourcePosition) -> nodes.ModuleNode:
        return self._source_unit(library, position).ast

    def _source_unit(self, library: SourceModule, position: SourcePosition) -> CompiledUnit:
        """Share one checked snapshot across resolution, linking and execution."""
        cached = self._libraries.get(library.name)
        if cached is not None:
            return cached
        try:
            source = library.read_source()
        except (OSError, ImportError, UnicodeError, TypeError) as exc:
            raise OortImportError(
                f"Cannot read standard library resource {library.name!r}.", position
            ) from exc
        info = StringInputInfo(source, name=library.name)
        unit = self.compile_unit_details(info, library=library)
        if unit is None:
            raise OortImportError(f"Failed to compile standard library {library.name!r}.", position)
        actual = {name: describe_type(t) for name, t in unit.exports}
        expected = dict(library.exports)
        if len(expected) != len(library.exports) or actual != expected or unit.type_exports:
            raise OortImportError(
                f"Standard library {library.name!r} export mismatch: expected {expected}, got {actual}.",
                position,
            )
        if library is string_module.CORE_METHODS:
            # Use exactly the snapshot checked above, even if the file changes during linking.
            unit = dataclasses.replace(
                unit, source_digest=hashlib.sha256(source.encode()).hexdigest()
            )
        self._libraries[library.name] = unit
        return unit

    def compile_unit_details(
        self, input_info: InputInfo, *, library: SourceModule | None = None
    ) -> CompiledUnit | None:
        """Compile one module and return its AST, dialect and static exports."""
        self.error_handler.register_input(input_info)
        if self._entry_dir is None:
            self._entry_dir = input_info.module_dir
        if self._entry_path is None:
            self._entry_path = input_info.module_path
        path = input_info.module_path
        if path is not None:
            cached = self._unit_cache.get(path)
            if cached is not None:
                return cached

        start = self.error_handler.error_count

        parsed = self._parse_module(input_info, entry=False)
        if parsed is None or self.error_handler.error_count > start:
            return None
        dialect, syntax = parsed

        if library is not None:
            if library.definition != "oort-core" or dialect.name != library.definition:
                raise OortImportError(
                    f"Standard library {library.name!r} must define an oort-core module.",
                    syntax.position,
                )
            # Validate before prelude injection and before resolving any imports.
            for stmt in syntax.body.statements:
                if not (
                    isinstance(stmt, nodes.FunctionDef)
                    and len(stmt.names) == 1
                    and not stmt.type_params
                    and stmt.ret_type is not None
                    and all(param.type_expr is not None for param in stmt.params)
                ):
                    raise OortImportError(
                        f"Standard library {library.name!r} requires only fully typed, "
                        "non-generic top-level functions.",
                        stmt.position,
                    )

        if dialect.features.type_checking:
            inject_core_prelude(syntax)

        analyzer = self.make_semantic_analyzer(
            input_info, dialect, method_library=library is string_module.CORE_METHODS
        )
        ast = self.semantic_analyze(
            syntax,
            analyzer,
            exit_on_error=False,
            summary=False,
            report_errors=False,
        )
        if ast is None or self.error_handler.error_count > start:
            return None
        assert isinstance(ast, nodes.ModuleNode)

        exports: tuple[tuple[str, Type], ...] = tuple(getattr(analyzer, "exports", ()))
        type_exports: tuple[tuple[str, Type | AdtTemplate], ...] = tuple(
            getattr(analyzer, "type_exports", ())
        )
        unit = CompiledUnit(ast, dialect, exports, type_exports, analyzer.dsl.exports)
        if path is not None:
            self._unit_cache[path] = unit
        return unit

    def compile_unit(self, input_info: InputInfo) -> nodes.ModuleNode | None:
        """Compile one module without printing or clearing diagnostics."""
        result = self.compile_unit_details(input_info)
        return None if result is None else result.ast

    def _prepare_core_module(
        self,
        interpreter: ASTInterpreter,
        ast: nodes.ModuleNode,
        path: Path | SourceModule,
    ) -> Callable[[Environment], None]:
        from ..bytecode.typed_boundary import prepare_core_module
        from ..hir.typed_link import load_typed_units

        units = load_typed_units(
            ast,
            path,
            self._make_typed_resolver(
                path.parent if isinstance(path, Path) else self._entry_dir or Path.cwd()
            ),
            allow_top_level=False,
            module_root=self._entry_dir,
        )
        return prepare_core_module(interpreter, units, self._typed_cache())

    def make_vm_module_loader(
        self,
        interpreter: ASTInterpreter,
        vm: BytecodeVM,
        entry_dir: Path,
    ) -> ModuleLoader:
        """Build a module loader whose modules execute on the bytecode VM."""
        from ..bytecode import compile_module as compile_bytecode
        from ..hir import lower_module

        self._entry_dir = entry_dir.resolve()

        def compile_module(path: Path) -> CompiledModule | None:
            result = self.compile_unit_details(FileInputInfo(path))
            if result is None:
                return None
            return CompiledModule(result.ast, result.dialect.name)

        def execute_module(ast: nodes.ModuleNode, env: Environment) -> OortObject:
            with interpreter.runtime.activate():
                program = compile_bytecode(lower_module(ast), on_registers=self._on_registers)
                return vm.run_module(program, env)

        return ModuleLoader(
            compile_module=compile_module,
            execute_module=execute_module,
            compile_source=self._source_ast,
            prepare_core_module=partial(self._prepare_core_module, interpreter),
            make_environment=interpreter.create_module_env,
            make_module=interpreter.new_module,
            entry_dir=entry_dir,
            search_paths=self.module_paths,
            load_standard=lambda module: module.build(interpreter, module.name),
        )

    def make_module_loader(self, interpreter: ASTInterpreter, entry_dir: Path) -> ModuleLoader:
        self._entry_dir = entry_dir.resolve()

        def compile_module(path: Path) -> CompiledModule | None:
            result = self.compile_unit_details(FileInputInfo(path))
            if result is None:
                return None
            return CompiledModule(result.ast, result.dialect.name)

        return ModuleLoader(
            compile_module=compile_module,
            execute_module=interpreter.run_module,
            compile_source=self._source_ast,
            prepare_core_module=partial(self._prepare_core_module, interpreter),
            make_environment=interpreter.create_module_env,
            make_module=interpreter.new_module,
            entry_dir=entry_dir,
            search_paths=self.module_paths,
            load_standard=lambda module: module.build(interpreter, module.name),
        )

    def run_file(self, input_file: os.PathLike) -> Any:
        return self._run_input(FileInputInfo(input_file))

    def run_string(self, input_string: str, name: str = "<string>") -> Any:
        return self._run_input(StringInputInfo(input_string, name=name))

    def _parse_module(
        self, info: InputInfo, *, entry: bool
    ) -> tuple[DialectConfig, nodes.ModuleNode] | None:
        # Dialect, cache key, lexer and restored tokens all see one snapshot,
        # including original line endings. The REPL uses prepare_parser directly.
        stream = info.get_input_stream()
        dialect = self._resolve_dialect(info, exit_on_error=entry, source=stream.strdata)
        if dialect is None:
            return None
        cache = self.ast_cache if isinstance(info, FileInputInfo) else None
        path = cache.path_for(stream, dialect.name) if cache is not None else None
        if cache is not None and path is not None:
            restored = cache.load(path, stream)
            if restored is not None:
                return dialect, restored

        before = self.error_handler.diagnostic_count
        parser, tokens = self.prepare_parser(info, stream)
        tree = self.build_ast(
            parser,
            info,
            dialect=dialect,
            exit_on_error=entry,
            summary=entry,
            report_errors=entry,
            tokenized=tokens,
        )
        if tree is None:
            return None
        assert isinstance(tree, nodes.ModuleNode)
        if cache is not None and path is not None and before == self.error_handler.diagnostic_count:
            cache.store(path, tree)
        return dialect, tree

    def _resolve_dialect(
        self, input_info: InputInfo, exit_on_error: bool = True, *, source: str | None = None
    ) -> DialectConfig | None:
        """Select the module dialect from its `#lang` directive."""
        directive = parse_lang_directive(input_info.get_source_text() if source is None else source)

        if directive.error is not None:
            self._report_dialect_error(
                directive.error, directive, input_info, exit_on_error=exit_on_error
            )
            return None

        if directive.dialect_name is None:
            return DEFAULT_DIALECT

        config = lookup_dialect(directive.dialect_name)
        if config is None:
            known = ", ".join(known_dialect_names())
            self._report_dialect_error(
                f"Unknown dialect {directive.dialect_name!r}. Known dialects: {known}.",
                directive,
                input_info,
                exit_on_error=exit_on_error,
            )
            return None

        if not config.implemented:
            self._report_dialect_error(
                f"The {config.name!r} dialect is not implemented yet.",
                directive,
                input_info,
                exit_on_error=exit_on_error,
            )
            return None

        logging.debug("Using dialect %s", config.name)
        return config

    def _report_dialect_error(
        self,
        message: str,
        directive: LangDirective,
        input_info: InputInfo,
        exit_on_error: bool = True,
    ) -> None:
        position = SourcePosition.from_location(
            directive.line,
            directive.column,
            directive.text,
            filename=input_info.input_filename,
        )
        self.error_handler.add(OortSyntaxError(message, position), input_info)
        if exit_on_error:
            self.error_handler.report(exit_on_error=True, clear=False)

    def prepare_parser(
        self, input_info: InputInfo, stream: InputStream | None = None
    ) -> tuple[OortParser, TokenizedInput]:
        """Lex and post-process one input, then build its parser.

        The tokenized result carries bracket depth and completeness, which the
        REPL uses to decide whether to keep reading.
        """
        lexer = OortLexer(input_info.get_input_stream() if stream is None else stream)
        lexer.removeErrorListeners()
        lexer.addErrorListener(OortErrorListener(self.error_handler, input_info))
        tokenized = tokenize(lexer)
        token_stream = CommonTokenStream(ListTokenSource(tokenized.tokens))

        parser = OortParser(token_stream)
        parser.removeErrorListeners()
        parser.addErrorListener(OortErrorListener(self.error_handler, input_info))
        return parser, tokenized

    def _build_parser(self, input_info: InputInfo) -> OortParser:
        """Build parser."""
        return self.prepare_parser(input_info)[0]

    def build_ast(
        self,
        parser: OortParser,
        input_info: InputInfo,
        dialect: DialectConfig = DEFAULT_DIALECT,
        exit_on_error: bool = True,
        summary: bool = True,
        report_errors: bool = True,
        tokenized: TokenizedInput | None = None,
    ) -> ASTNode | None:
        start_errors = self.error_handler.error_count
        start_entries = self.error_handler.pending_count
        tree = None
        if (
            self._rust_parser is not None
            and tokenized is not None
            and not tokenized.incomplete
            and not tokenized.unmatched_closers
            and not start_errors
        ):
            tree = self._rust_parser.parse(parser)
        if tree is None:
            tree = parser.startRule()
        self._report_delimiter_diagnostic(tokenized, input_info, start_entries)
        self._report_brace_literal_hint(tokenized, input_info, start_entries)
        hinted = self._report_habit_hints(tokenized, input_info, start_entries)

        if report_errors:
            num_errors = self.error_handler.report(exit_on_error=exit_on_error, summary=summary)
        else:
            num_errors = self.error_handler.error_count - start_errors
        if num_errors > 0:
            return None

        # Build AST.
        builder = ASTBuilder(self.error_handler, input_info, dialect=dialect)
        ast = builder.parse(tree)
        # Pratt-stage errors (e.g. a missing operand) only surface now, so
        # failure-gated habit hints get a second chance.
        if not hinted:
            self._report_habit_hints(tokenized, input_info, start_entries)
        logging.debug("AST built successfully")

        if report_errors:
            num_errors = self.error_handler.report(exit_on_error=exit_on_error, summary=summary)
        else:
            num_errors = self.error_handler.error_count - start_errors
        if num_errors > 0:
            return None

        return ast

    def _report_delimiter_diagnostic(
        self,
        tokenized: TokenizedInput | None,
        input_info: InputInfo,
        start_entries: int,
    ) -> None:
        """Replace cascading parse errors for broken bracket pairs.

        When a bracket is unclosed or unmatched, ANTLR fails wherever it runs
        out of input, far from the real mistake. Python-style messages point
        at the bracket instead: ``'(' was never closed`` / ``Unmatched ']'``.
        """
        if tokenized is None:
            return
        error: OortSyntaxError | None = None
        if tokenized.unmatched_closers:
            token = tokenized.unmatched_closers[0]
            message = f"Unmatched '{token.text}'"
            if tokenized.unclosed_openers:
                # A mismatched pair: name the closer the opener expects
                # (Python 3.12 pairs closing/opening objects the same way).
                opener = tokenized.unclosed_openers[0]
                expected = _CLOSER_TEXT[_OPEN_TO_CLOSE[opener.type]]
                if expected is not None:
                    message += f": expected {expected!r} to close '{opener.text}'"
            error = OortSyntaxError(message, SourcePosition.from_token(token))
        elif tokenized.unclosed_openers:
            token = tokenized.unclosed_openers[0]
            error = OortSyntaxError(
                f"'{token.text}' was never closed", SourcePosition.from_token(token)
            )
        if error is None:
            return
        if self.error_handler.pending_count <= start_entries:
            # The parse survived the delimiters; keep its own diagnostics.
            return
        self.error_handler.retract_since(start_entries)
        self.error_handler.add(error, input_info)

    def _report_brace_literal_hint(
        self,
        tokenized: TokenizedInput | None,
        input_info: InputInfo,
        start_entries: int,
    ) -> None:
        """Suggest collection delimiters when a one-line block looks like one.

        Python habits (`{1, 2}` / `{1: 2}`) parse as code blocks and fail with
        confusing parser messages. A Python-style "did you mean" warning
        points at Oort's `{. ... .}` / `{: ... :}` literals instead.
        """
        if tokenized is None or self.error_handler.pending_count <= start_entries:
            return
        tokens = tokenized.tokens
        for index, token in enumerate(tokens):
            if token.type != OortLexer.LBC:
                continue
            hint = self._brace_literal_hint(tokens[index + 1 :], token)
            if hint is not None:
                self.error_handler.add(
                    OortSyntaxWarning(hint, SourcePosition.from_token(token)),
                    input_info,
                )
                return  # one hint per input is enough

    @staticmethod
    def _brace_literal_hint(tokens: list[Token], opener: Token) -> str | None:
        """Classify a same-line block body by its first top-level separator."""
        first = tokens[0] if tokens else None
        if first is None or first.type in _STATEMENT_START_TOKENS:
            return None
        depth = 0
        for token in tokens:
            if token.type == Token.EOF or token.line != opener.line:
                return None
            token_type = token.type
            if token_type in (OortLexer.LPA, OortLexer.LBK, OortLexer.LBC):
                depth += 1
            elif token_type in (OortLexer.RPA, OortLexer.RBK):
                depth -= 1
            elif token_type == OortLexer.RBC:
                if depth == 0:
                    return None  # the block closed without a separator
                depth -= 1
            elif depth == 0 and token_type == OortLexer.COLON:
                return "Did you mean a Dict literal '{: key: value :}'? '{' opens a code block."
            elif depth == 0 and token_type == OortLexer.COMMA:
                return "Did you mean a Set literal '{. item, ... .}'? '{' opens a code block."
        return None

    def _report_habit_hints(
        self,
        tokenized: TokenizedInput | None,
        input_info: InputInfo,
        start_entries: int,
    ) -> bool:
        """Warn about common Python habits that mean something else in Oort.

        Empty braces and a line-leading `//` are legal but almost certainly
        not what a Python user meant, so they warn even without a parse
        error; the remaining hints only accompany parse failures. Returns
        whether a hint was emitted.
        """
        if tokenized is None:
            return False
        failed = self.error_handler.pending_count > start_entries
        tokens = tokenized.tokens
        prev_line = 0
        for index, token in enumerate(tokens):
            token_type = token.type
            text = token.text or ""
            if token_type == OortLexer.LBC and index + 1 < len(tokens):
                if (
                    tokens[index + 1].type == OortLexer.RBC
                    # Only expression positions are suspicious: `val d = {}`,
                    # `f({})`, `return {}`. Empty class/function/if bodies
                    # are ordinary code and stay silent.
                    and index > 0
                    and tokens[index - 1].type
                    in (OortLexer.ASSIGN, OortLexer.LPA, OortLexer.COMMA, OortLexer.RETURN)
                ):
                    self._add_habit_hint(
                        "Did you mean an empty Dict '{:}' or Set '{.}'? "
                        "'{}' is an empty code block.",
                        token,
                        input_info,
                    )
                    return True
            elif token_type == OortLexer.FLOOR_DIV and token.line != prev_line:
                self._add_habit_hint(
                    "Did you mean a comment? Comments start with '#'; '//' is integer division.",
                    token,
                    input_info,
                )
                return True
            elif failed and token_type == OortLexer.USER_OP and text in ("++", "--"):
                # Postfix framing: a binary `operator "++"` may be user
                # defined, but Oort has no postfix operators at all.
                self._add_habit_hint(
                    f"Oort has no postfix {text!r}; use {'+=' if text == '++' else '-='} 1.",
                    token,
                    input_info,
                )
                return True
            elif failed and token_type == OortLexer.IDENTIFIER and text == "lambda":
                self._add_habit_hint(
                    "'lambda' is not a keyword; Oort lambdas use 'do', e.g. do(x): x.",
                    token,
                    input_info,
                )
                return True
            elif (
                failed
                and token_type == OortLexer.DOT
                and index + 1 < len(tokens)
                and tokens[index + 1].type == OortLexer.DEC_INT
                # Adjacent (no space) rules out member-access typos like `a . 5`.
                and tokens[index + 1].column == token.column + 1
            ):
                self._add_habit_hint(
                    f"Leading-dot floats are not supported; "
                    f"did you mean '0.{tokens[index + 1].text}'?",
                    token,
                    input_info,
                )
                return True
            elif failed and token_type in (OortLexer.IF, OortLexer.WHILE):
                hint = self._condition_assignment_hint(tokens[index + 1 :], token)
                if hint is not None:
                    self._add_habit_hint(hint, token, input_info)
                    return True
            if token_type != Token.EOF:
                prev_line = token.line
        return False

    def _condition_assignment_hint(self, tokens: list[Token], opener: Token) -> str | None:
        """Detect `if x = 1` — assignment inside a condition (meant '==')."""
        depth = 0
        for token in tokens:
            token_type = token.type
            if token_type == Token.EOF or (
                depth == 0 and token_type in (OortLexer.LBC, OortLexer.COLON)
            ):
                return None  # condition ended without an assignment
            if token_type in (OortLexer.LPA, OortLexer.LBK):
                depth += 1
            elif token_type in (OortLexer.RPA, OortLexer.RBK):
                depth -= 1
            elif depth == 0 and token_type == OortLexer.ASSIGN:
                return "Assignment is a statement; did you mean '==' in the condition?"
        return None

    def _add_habit_hint(self, message: str, token: Token, input_info: InputInfo) -> None:
        self.error_handler.add(
            OortSyntaxWarning(message, SourcePosition.from_token(token)),
            input_info,
        )

    def make_semantic_analyzer(
        self,
        input_info: InputInfo,
        dialect: DialectConfig = DEFAULT_DIALECT,
        *,
        method_library: bool = False,
    ) -> SemanticAnalyzer:
        resolver = self._resolve_core_module if dialect.features.type_checking else None
        return create_semantic_analyzer(
            self.error_handler,
            input_info,
            dialect,
            module_resolver=resolver,
            dsl_resolver=lambda spec, pos: self._resolve_dsl_module(spec, input_info, pos),
            explanation=None if method_library else self.explanation,
            string_method=(
                self._resolve_string_method
                if string_module.DEFAULT_METHODS and not method_library
                else None
            ),
        )

    def _resolve_string_method(
        self, name: str, position: SourcePosition
    ) -> tuple[nodes.FunctionDef, str] | None:
        """Bind a checked factory without capturing globals from the caller."""
        if name not in string_module.DEFAULT_METHODS:
            return None
        try:
            unit = self._source_unit(string_module.CORE_METHODS, position)
        except OortImportError as error:
            self._add_import_diagnostic(error.msg, position)
            return None
        for stmt in unit.ast.body.statements:
            if not isinstance(stmt, nodes.FunctionDef) or stmt.name != name:
                continue
            # The factory becomes a lambda in a different lexical scope.
            # Even a global builtin could refer to a user declaration there.
            pending: list[ASTNode] = [stmt]
            while pending:
                child = pending.pop()
                if child.binding is not None and child.binding.is_global:
                    self._add_import_diagnostic(
                        f"String.{name} requires a closed factory.", position
                    )
                    return None
                pending.extend(child.children())
            factory = copy.copy(stmt)
            factory.names = []
            return factory, unit.source_digest
        self._add_import_diagnostic(f"Missing implementation of String.{name}.", position)
        return None

    def _resolve_core_module(
        self,
        spec: str,
        importer_dir: Path,
        position: SourcePosition,
    ) -> CoreModuleInfo | None:
        """Resolve and compile one `oort-core` import for static checking."""
        unit = self._compile_dependency(spec, importer_dir, position, "oort-core")
        if isinstance(unit, StandardModule):
            self._add_import_diagnostic(
                "Typed standard library interfaces are not supported.", position
            )
            return None
        if unit is None:
            return None
        return CoreModuleInfo(
            name=spec,
            dialect_name=unit.dialect.name,
            exports=unit.exports,
            type_exports=unit.type_exports,
            unavailable=unit.unavailable,
        )

    def _resolve_dsl_module(
        self, spec: str, importer: InputInfo, position: SourcePosition
    ) -> dict[str, DslEntry] | None:
        unit = self._compile_dependency(spec, importer.module_dir, position, "oort-object")
        if isinstance(unit, StandardModule):
            return {}
        if unit is None:
            return None
        if unit.dialect.features.type_checking:
            self.error_handler.add(
                UnsupportedSyntax("Cross-dialect DSL entries are not supported.", position),
                importer,
            )
            return None
        return unit.dsl_entries

    def _compile_dependency(
        self, spec: str, importer_dir: Path, position: SourcePosition, dialect_name: str
    ) -> CompiledUnit | StandardModule | None:
        entry_dir = self._entry_dir or importer_dir
        try:
            path = resolve_module(
                spec,
                dialect_name=dialect_name,
                importer_dir=importer_dir,
                entry_dir=entry_dir,
                search_paths=self.module_paths,
                position=position,
            )
            if isinstance(path, MixedModule):
                # Object callers here resolve DSL entries only. The shared core
                # resource adds ordinary functions, never new DSL declarations.
                if dialect_name == "oort-object":
                    return path.host
                source_unit = self._source_unit(path.source, position)
                return dataclasses.replace(
                    source_unit, unavailable=tuple(name for name, _ in path.host_exports)
                )
            if isinstance(path, SourceModule):
                return self._source_unit(path, position)
        except OortImportError as error:
            self._add_import_diagnostic(error.msg, error.position or position)
            return None

        if isinstance(path, StandardModule):
            return path
        if path in self._compile_stack:
            chain_paths = [
                item for item in [self._entry_path, *self._compile_stack, path] if item is not None
            ]
            chain = " -> ".join(item.name for item in chain_paths)
            self._add_import_diagnostic(f"Circular import detected: {chain}.", position)
            return None

        self._compile_stack.append(path)
        try:
            unit = self.compile_unit_details(FileInputInfo(path))
        finally:
            self._compile_stack.pop()
        return unit

    def _add_import_diagnostic(self, message: str, position: AbstractSourcePosition) -> None:
        input_info = self.error_handler.input_info_for(position)
        if input_info is not None:
            self.error_handler.add(
                TypeCheckError(message, position),
                input_info,
            )

    def semantic_analyze(
        self,
        ast: ASTNode,
        analyzer: SemanticAnalyzer,
        exit_on_error: bool = True,
        summary: bool = True,
        report_errors: bool = True,
    ) -> ASTNode | None:
        if not ast:
            return None

        start_errors = self.error_handler.error_count
        analyzer.parse(ast)
        logging.debug("Semantic analysis done")

        if report_errors:
            num_errors = self.error_handler.report(exit_on_error=exit_on_error, summary=summary)
        else:
            num_errors = self.error_handler.error_count - start_errors
        if num_errors > 0:
            return None

        return ast
