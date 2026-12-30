"""Optional, per-run Rust parser process. Python owns tokens and diagnostics."""

from __future__ import annotations

import hashlib
import json
import logging
import os
import subprocess  # nosec B404
from concurrent.futures import ThreadPoolExecutor
from contextlib import suppress
from functools import lru_cache
from pathlib import Path
from typing import Any

from antlr4 import ParserRuleContext
from antlr4.tree.Tree import TerminalNodeImpl

from .grammar.OortParser import OortParser

_LOG = logging.getLogger(__name__)
_MAX_TOKENS = 50_000
_MAX_RESPONSE = 16 * 1024 * 1024
_TIMEOUT = 10.0


@lru_cache(maxsize=1)
def grammar_id() -> str:
    """Version both the wire format and the generated Python context classes."""
    path = Path(__file__).with_name("grammar") / "OortParser.py"
    digest = hashlib.sha256(path.read_text(encoding="utf-8").encode()).hexdigest()
    return "oort-cst-1:" + digest


def _executable() -> Path:
    configured = os.environ.get("OORT_PARSER_BIN")
    if configured:
        path = Path(configured)
        if not path.is_absolute():
            raise ValueError("OORT_PARSER_BIN must be an absolute path")
        return path
    # Only auto-discover a local build relative to this source checkout.
    # Never search the Oort program's working directory or PATH.
    package = Path(__file__).resolve().parents[1]
    if package.parent.name != "src" or not (package.parent.parent / "grammars/Oort.g4").is_file():
        raise ValueError("set OORT_PARSER_BIN to the parser executable")
    name = "oort-parser.exe" if os.name == "nt" else "oort-parser"
    return package.parent.parent / "rust/oort-parser/target/release" / name


def _restore(parser: OortParser, nodes: list[Any]) -> OortParser.StartRuleContext:
    """Decode preorder events. Reference the original Python tokens by index."""
    tokens = parser.getTokenStream().tokens
    events = iter(nodes)
    cursor = 0

    def read(parent: ParserRuleContext | None) -> Any:
        nonlocal cursor
        event = next(events)
        if type(event) is int:
            if event != cursor or parent is None:
                raise ValueError("out of order terminal")
            leaf = TerminalNodeImpl(tokens[cursor])
            leaf.parentCtx = parent
            cursor += 1
            return leaf

        name, first, last, count, labels = event
        cls = vars(OortParser).get(name)
        if not isinstance(cls, type) or not issubclass(cls, ParserRuleContext):
            raise ValueError("unknown parser context")
        if (parent is None) != (cls is OortParser.StartRuleContext):
            raise ValueError("invalid root")
        if (
            type(first) is not int
            or type(last) is not int
            or first != cursor
            or type(count) is not int
            or count < 0
            or not isinstance(labels, dict)
        ):
            raise ValueError("invalid context extent")

        # Labelled alternatives copy the base rule on construction.
        base: Any = cls.__base__
        ctx = cls(parser, parent if base is ParserRuleContext else base(parser, parent))
        if labels.keys() != vars(ctx).keys():
            raise ValueError("context labels differ")
        ctx.start = tokens[first]
        ctx.children = [read(ctx) for _ in range(count)] or None
        if last != cursor - 1:
            raise ValueError("inconsistent token span")
        # Rust includes EOF in the root span; Python stops at the preceding token.
        if parent is None:
            last -= 1
        ctx.stop = tokens[last] if last >= 0 else None
        for key, index in labels.items():
            if index is not None:
                for child in ctx.getChildren():
                    terminal = isinstance(child, TerminalNodeImpl)
                    token = child.symbol if terminal else child.start
                    if token.tokenIndex == index:
                        setattr(ctx, key, token if terminal else child)
                        break
                else:
                    raise ValueError("label outside direct children")
        return ctx

    root = read(None)
    if cursor != len(tokens) or any(True for _ in events):
        raise ValueError("incomplete or trailing tree data")
    # A valid non-empty startRule always contains a statement list. Accepting
    # bare terminals here would make the AST builder see an empty program.
    if root.EOF() is None or (len(tokens) > 1 and root.statementList() is None):
        raise ValueError("invalid start rule")
    return root


def _exchange(worker: subprocess.Popen[bytes], request: bytes) -> Any:
    """Perform both pipe operations under the same deadline."""
    if worker.stdin is None or worker.stdout is None:
        raise OSError("missing parser pipes")
    worker.stdin.write(request)
    worker.stdin.flush()
    line = worker.stdout.readline(_MAX_RESPONSE + 1)
    if len(line) > _MAX_RESPONSE or not line.endswith(b"\n"):
        raise ValueError("truncated or oversized parser response")
    return json.loads(line)


class RustParser:
    """One process per program, shared by all imports, disabled on transport failures."""

    def __init__(self) -> None:
        self._worker: subprocess.Popen[bytes] | None = None
        self._io = ThreadPoolExecutor(max_workers=1, thread_name_prefix="oort-parser")
        self._sequence = 0
        self._disabled = False

    def close(self) -> None:
        self._disabled = True
        worker, self._worker = self._worker, None
        if worker is not None:
            # Kill before closing the pipes: a blocked writer may hold their lock.
            if worker.poll() is None:
                with suppress(ProcessLookupError):
                    worker.kill()
            worker.wait()
            if worker.stdin is not None:
                with suppress(BrokenPipeError):
                    worker.stdin.close()
            if worker.stdout is not None:
                worker.stdout.close()
        self._io.shutdown()

    def _request(self, ids: list[int]) -> list[Any] | None:
        if self._worker is None:
            # Only the local build or an explicitly trusted absolute path. No
            # program text, program arguments or filenames enter the command.
            self._worker = subprocess.Popen(  # nosec B603
                [str(_executable())],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.DEVNULL,
            )
        self._sequence += 1
        key = grammar_id()
        request = json.dumps([key, self._sequence, ids], separators=(",", ":")).encode() + b"\n"
        reply = self._io.submit(_exchange, self._worker, request).result(timeout=_TIMEOUT)
        version, sequence, nodes = reply
        if version != key or sequence != self._sequence:
            raise ValueError("parser version or request mismatch")
        if nodes is not None and not isinstance(nodes, list):
            raise ValueError("invalid parser response")
        return nodes

    def parse(self, parser: OortParser) -> OortParser.StartRuleContext | None:
        stream = parser.getTokenStream()
        if self._disabled:
            return None
        stream.fill()
        if len(stream.tokens) > _MAX_TOKENS:
            _LOG.debug("Rust parser: module too large, using Python")
            return None
        try:
            nodes = self._request([t.type for t in stream.tokens])
            if nodes is None:
                _LOG.debug("Rust parser: syntax error, retrying with Python")
                return None
            tree = _restore(parser, nodes)
        except (OSError, ValueError, TypeError, LookupError, StopIteration, RecursionError) as exc:
            self.close()
            _LOG.warning(
                "Rust parser unavailable (%s), using Python", str(exc) or type(exc).__name__
            )
            return None
        stream.seek(len(stream.tokens) - 1)
        _LOG.debug(
            "Rust parser: accepted module %d (%d tokens)", self._sequence, len(stream.tokens)
        )
        return tree
