#! /usr/bin/env python

"""Bytecode code objects shared by the compiler, disassembler and VM."""

import dataclasses
from functools import cached_property

from ..diagnostics.runtime_errors import CatchCategory
from ..runtime.call_protocol import ParamKind, SignatureSpec
from ..source.source_position import SourcePosition
from .opcodes import Decoded, Op, decode


@dataclasses.dataclass(frozen=True, slots=True)
class ClassSpec:
    """Constant-pool descriptor for one ``BUILD_CLASS`` instruction."""

    name: str
    base_count: int
    methods: tuple[tuple[str, int], ...]
    slots: tuple[tuple[str, bool, int | None], ...] = ()
    class_methods: tuple[tuple[str, int], ...] = ()
    operators: tuple[tuple[str, int, int], ...] = ()
    has_metaclass: bool = False


@dataclasses.dataclass(frozen=True, slots=True)
class PatternSpec:
    kind: str
    name: str = ""
    args: tuple["PatternSpec", ...] = ()
    value: object = None


@dataclasses.dataclass(frozen=True, slots=True)
class MatchArmSpec:
    pattern: PatternSpec
    function_index: int
    guard_index: int | None = None


@dataclasses.dataclass(frozen=True, slots=True)
class MatchSpec:
    arms: tuple[MatchArmSpec, ...]


@dataclasses.dataclass(frozen=True, slots=True)
class EnumSpec:
    name: str
    constructors: tuple[tuple[str, int], ...]


@dataclasses.dataclass(frozen=True, slots=True)
class CallSpec:
    """Extended call descriptor: positional count, keyword names and block."""

    positional_count: int
    keywords: tuple[str, ...] = ()
    has_block: bool = False


@dataclasses.dataclass(frozen=True, slots=True)
class ExtensionSpec:
    """Constant-pool descriptor for one ``REGISTER_EXT`` instruction."""

    name: str
    function_index: int
    symbol: str | None = None
    operand_count: int = 0
    receiver_name: str = ""


@dataclasses.dataclass(frozen=True, slots=True)
class ImportSpec:
    """Constant-pool descriptor for one ``IMPORT`` instruction."""

    module_path: str
    alias: str | None = None
    names: tuple[tuple[str, str | None], ...] = ()
    is_from: bool = False


@dataclasses.dataclass(frozen=True)
class Handler:
    start: int
    stop: int
    category: CatchCategory
    target: int
    limit: int  # exclusive end of this handler, including its guard
    dst: int


@dataclasses.dataclass(frozen=True)
class Proto:
    name: str
    params: tuple[str, ...]
    register_count: int
    code: tuple[int, ...]
    constants: tuple[object, ...]
    line_table: tuple[int, ...]
    positions: tuple[SourcePosition, ...]
    scratch_base: int = 0
    has_this: bool = False
    signature: SignatureSpec = dataclasses.field(default_factory=lambda: SignatureSpec(()))
    local_count: int = 0
    uses_cells: bool = False
    defines_extensions: bool = False

    # Keep derived data on the immutable proto. Imported module entries can
    # disappear before their VM, and a later proto may reuse the same id.
    @cached_property
    def decoded(self) -> tuple[Decoded, ...]:
        return tuple(decode(word) for word in self.code)

    @cached_property
    def handlers(self) -> tuple[Handler, ...]:
        """Recover the lexical ranges once, in innermost then source order."""
        code = self.decoded
        handlers = []
        for pc in reversed(range(len(code))):
            region = code[pc]
            if region.op is not Op.TRY:
                continue
            start = pc + 1
            stop = start + region.sbx
            if not (start < stop < len(code) and region.a < self.local_count):
                raise ValueError("Invalid TRY range or register")
            if code[stop - 1].op is not Op.JUMP or code[stop].op is not Op.CATCH:
                raise ValueError("Invalid catch table")
            end = stop + code[stop - 1].sbx
            index = stop
            while index < len(code) and code[index].op is Op.CATCH:
                index += 1
            for offset in range(stop, index):
                clause = code[offset]
                target = offset + 1 + clause.sbx
                limit = offset + 2 + code[offset + 1].sbx if offset + 1 < index else end
                if not index <= target < limit <= end <= len(code):
                    raise ValueError("Invalid catch target")
                handlers.append(
                    Handler(start, stop, CatchCategory(clause.a), target, limit, region.a)
                )
        return tuple(handlers)

    @cached_property
    def is_simple_positional(self) -> bool:
        return all(
            param.kind in (ParamKind.POS_ONLY, ParamKind.POS_OR_KW) and not param.has_default
            for param in self.signature.params
        )

    def line_for(self, pc: int) -> int:
        if 0 <= pc < len(self.line_table):
            return self.line_table[pc]
        return self.line_table[0] if self.line_table else 0


@dataclasses.dataclass(frozen=True, slots=True)
class BytecodeModule:
    main: Proto
    functions: tuple[Proto, ...]
    # kind=0 versions 1 and 2 predate OP 0043.
    string_defaults: bool = True
