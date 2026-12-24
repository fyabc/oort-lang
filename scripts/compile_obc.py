#! /usr/bin/env python

"""Compile an Oort source file to a bytecode ``.obc`` file.

Usage:
    uv run --frozen python scripts/compile_obc.py input.ort [--bundle] [-o output.obc]

The frontend (parse / semantic analysis) and lowering are shared with the
Python VM. The default writes spec 13. --bundle links a typed oort-core
entry and its imports into a kind=2 bundle for the Rust library. The Rust CLI can run
either format. Python readers are read_obc and read_linked_bundle respectively.
"""

import argparse
import sys
from pathlib import Path

from oort_lang.ast import nodes
from oort_lang.bytecode import compile_module, write_linked_bundle
from oort_lang.bytecode.serialize import write_obc
from oort_lang.diagnostics import OortException
from oort_lang.driver.arguments import get_main_parser, parse_main_args
from oort_lang.driver.compiler import Compiler, CompilerError
from oort_lang.hir import lower_module
from oort_lang.semantics.core.prelude import inject_core_prelude
from oort_lang.source.input_info import FileInputInfo


def compile_file(source_path: Path, output_path: Path, *, bundle: bool) -> None:
    compiler = Compiler(
        parse_main_args(get_main_parser(), ["NOT_EXIST", "-t", "tvm" if bundle else "vm"])
    )
    input_info = FileInputInfo(source_path)
    compiler._entry_dir = input_info.module_dir
    compiler._entry_path = input_info.module_path
    compiler.error_handler.register_input(input_info)
    dialect = compiler._resolve_dialect(input_info)
    assert dialect is not None
    if bundle and not dialect.features.type_checking:
        raise ValueError("--bundle requires an oort-core entry")
    parser, tokenized = compiler.prepare_parser(input_info)
    ast = compiler.build_ast(parser, input_info, dialect=dialect, tokenized=tokenized)
    if ast is None:
        raise CompilerError()
    if dialect.features.type_checking:
        inject_core_prelude(ast)
    analyzer = compiler.make_semantic_analyzer(input_info, dialect)
    ast = compiler.semantic_analyze(ast, analyzer)
    if ast is None:
        raise CompilerError()

    assert isinstance(ast, nodes.ModuleNode)
    if bundle:
        write_linked_bundle(compiler._compile_typed_entry(ast, input_info), output_path)
    else:
        write_obc(compile_module(lower_module(ast)), output_path)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("input", help="Oort source file (.ort)")
    parser.add_argument(
        "--bundle", action="store_true", help="link a typed oort-core bundle for embedding"
    )
    parser.add_argument("-o", "--output", help="output .obc path (default: input with .obc)")
    options = parser.parse_args()

    source_path = Path(options.input)
    output_path = Path(options.output) if options.output else source_path.with_suffix(".obc")

    try:
        compile_file(source_path, output_path, bundle=options.bundle)
    except (CompilerError, OortException, ValueError) as exc:
        print(f"compilation failed: {exc}", file=sys.stderr)
        return 1
    print(f"wrote {output_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
