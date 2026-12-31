"""Path-independent encoding of parser output, before binding or type checking.

Only concrete syntax node constructors are available to the decoder. Their
annotated parameters define the wire fields. Do not persist instance dictionaries,
parser contexts, module identities, semantic metadata or filenames.
"""

from __future__ import annotations

import json
from bisect import bisect_right
from collections.abc import Iterable
from enum import Enum
from functools import cache
from typing import Any, get_args, get_origin, get_type_hints

from antlr4 import InputStream, Token
from antlr4.Token import CommonToken

from ..ast import nodes
from ..source.source_position import SourcePosition
from .grammar.OortLexer import OortLexer

_BASES = {
    nodes.ASTNode,
    nodes.Expression,
    nodes.StmtExpr,
    nodes.Pattern,
    nodes.Declaration,
    nodes.LValue,
    nodes.Constant,
    nodes.Literal,
    nodes.BooleanExpr,
}
_CLASSES = {
    name: cls
    for name, cls in vars(nodes).items()
    if isinstance(cls, type) and issubclass(cls, nodes.ASTNode) and cls not in _BASES
}
_MAX_DEPTH = 128


@cache
def _fields(name: str) -> tuple[tuple[str, Any], ...]:
    hints = get_type_hints(_CLASSES[name].__init__)
    # The context parameter accepts a SourcePosition through ASTNode.__init__.
    del hints["context"]
    hints.pop("return", None)
    return tuple((key.removesuffix("_"), hint) for key, hint in hints.items())


def _require(condition: bool) -> None:
    if not condition:
        raise ValueError("invalid syntax cache data")


def encode(root: nodes.ModuleNode) -> bytes:
    tokens: list[list[int]] = []
    indexes: dict[int, int] = {}
    seen: set[int] = set()

    def token_ref(token: Token | None) -> int | None:
        if token is None:
            return None
        if token.tokenIndex not in indexes:
            _require(token.channel == Token.DEFAULT_CHANNEL and token._text is None)
            indexes[token.tokenIndex] = len(tokens)
            tokens.append([token.type, token.start, token.stop, token.tokenIndex])
        return indexes[token.tokenIndex]

    def pack(value: Any, depth: int) -> Any:
        _require(depth <= _MAX_DEPTH)
        if isinstance(value, nodes.ASTNode):
            cls = type(value)
            _require(_CLASSES.get(cls.__name__) is cls and id(value) not in seen)
            seen.add(id(value))
            _require(not value.synthetic and value.binding is None and not value.metadata)
            fields = [pack(getattr(value, k), depth + 1) for k, _ in _fields(cls.__name__)]
            return [cls.__name__, pack(value.position, depth), *fields]
        if isinstance(value, SourcePosition):
            return [token_ref(value.start), token_ref(value.stop)]
        if isinstance(value, Token):
            return token_ref(value)
        if isinstance(value, Enum):
            return value.name
        if isinstance(value, (tuple, list)):
            return [pack(x, depth + 1) for x in value]
        # Remaining payloads are literals or the string alias map of 'from'.
        return value

    tree = pack(root, 0)
    return json.dumps(
        [tokens, tree], ensure_ascii=False, separators=(",", ":"), allow_nan=False
    ).encode()


def _tokens(source: InputStream, rows: list[Any]) -> list[Token]:
    text = source.strdata
    _require(type(rows) is list and len(rows) <= len(text) + 1)
    lines = [0, *(i + 1 for i, c in enumerate(text) if c == "\n")]
    result: list[Token] = []
    for row in rows:
        _require(type(row) is list and all(type(n) is int for n in row))
        kind, start, stop, index = row
        _require(0 <= index <= start <= len(text))
        if kind == Token.EOF:
            _require(start == len(text) and stop == start - 1)
        else:
            _require(0 < kind < len(OortLexer.symbolicNames) and start <= stop < len(text))
        token = CommonToken((None, source), kind, Token.DEFAULT_CHANNEL, start, stop)
        token.tokenIndex = index
        token.line = bisect_right(lines, start)
        token.column = start - lines[token.line - 1]
        result.append(token)
    return result


def decode(source: InputStream, data: bytes) -> nodes.ModuleNode:
    """Build a fresh tree with token ranges relative to the current source file."""
    rows, tree = json.loads(data)
    tokens = _tokens(source, rows)

    def ref(index: int) -> Token:
        _require(type(index) is int and 0 <= index < len(tokens))
        return tokens[index]

    def position(pair: list[Any]) -> SourcePosition:
        _require(type(pair) is list)
        start, stop = pair
        return SourcePosition(ref(start), None if stop is None else ref(stop))

    def unpack(value: Any, hint: Any, depth: int) -> Any:
        _require(depth <= _MAX_DEPTH)
        if hint is Token:
            return ref(value)
        if hint is SourcePosition:
            return position(value)
        if isinstance(hint, type):
            if issubclass(hint, nodes.ASTNode):
                _require(type(value) is list)
                name, span, *fields = value
                cls = _CLASSES[name]
                _require(issubclass(cls, hint))
                values = [
                    unpack(raw, expected, depth + 1)
                    for raw, (_, expected) in zip(fields, _fields(cls.__name__), strict=True)
                ]
                return cls(position(span), *values)
            if issubclass(hint, Enum):
                return hint[value]
            _require(type(value) is hint)
            return value

        origin, args = get_origin(hint), get_args(hint)
        if origin in (list, Iterable):
            _require(type(value) is list)
            return [unpack(v, args[0], depth + 1) for v in value]
        if origin is tuple:
            _require(type(value) is list)
            if args[-1] is Ellipsis:
                return tuple(unpack(v, args[0], depth + 1) for v in value)
            return tuple(unpack(v, t, depth + 1) for v, t in zip(value, args, strict=True))
        if origin is dict:
            _require(type(value) is dict)
            return {k: unpack(v, args[1], depth + 1) for k, v in value.items()}
        # Only nullable fields and the scalar alternatives of literal patterns.
        if len(args) == 2 and args[1] is type(None):
            return None if value is None else unpack(value, args[0], depth)
        _require(type(value) in args and type(value) in (int, float, bool, str))
        return value

    return unpack(tree, nodes.ModuleNode, 0)
