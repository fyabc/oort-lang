#! /usr/bin/env python

import sys

from ..diagnostics.render import resolve_color
from .arguments import get_main_parser, parse_main_args, resolve_cache_dir
from .compiler import Compiler, CompilerError
from .logging_utils import setup_logging
from .repl import run_repl


def main():
    parser = get_main_parser()
    args = parse_main_args(parser)

    setup_logging(level=args.logging_level)
    args.color_enabled = False if args.plain else resolve_color(args.color, sys.stderr)

    if args.cache_clean or args.cache_stats:
        if args.no_cache:
            parser.error("--cache-clean/--cache-stats cannot be used with --no-cache")
        cache_dir = resolve_cache_dir(args)
        if not cache_dir:
            parser.error("--cache-clean/--cache-stats require --cache-dir or OORT_CACHE_DIR")
        from ..bytecode.typed_cache import TypedArtifactCache
        from ..parser.ast_cache import AstCache

        syntax = AstCache(cache_dir)
        cache = TypedArtifactCache(cache_dir, max_size=args.cache_max_size)
        if args.cache_clean:
            print(
                f"AST cache: removed {syntax.clean()} file(s) from {syntax.directory}",
                file=sys.stderr,
            )
            removed = cache.clean()
            print(f"typed cache: removed {removed} file(s) from {cache.directory}", file=sys.stderr)
        if args.cache_stats:
            entries, size = syntax.stats()
            print(
                f"AST cache: {entries} entries, {size} bytes in {syntax.directory}", file=sys.stderr
            )
            stats = cache.stats()
            print(
                f"typed cache: {stats.entries} entries, {stats.size_bytes} bytes in {stats.directory}",
                file=sys.stderr,
            )
        if args.input_file is None and args.cmd is None:
            sys.exit(0)

    compiler = Compiler(args)

    try:
        if args.input_file is not None:
            compiler.run_file(args.input_file)
        elif args.cmd is not None:
            compiler.run_string(args.cmd)
        else:
            run_repl(compiler)
    except CompilerError:
        sys.exit(1)
    else:
        sys.exit(0)
    finally:
        if args.cache_stats and compiler.ast_cache is not None:
            ast = compiler.ast_cache
            print(
                f"AST cache: {ast.hits} hits, {ast.misses} misses, {ast.writes} writes",
                file=sys.stderr,
            )


if __name__ == "__main__":
    main()
