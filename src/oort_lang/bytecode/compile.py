#! /usr/bin/env python

"""Lower HIR into fixed 32-bit bytecode words."""

import dataclasses
from collections.abc import Callable

from ..diagnostics.syntax_errors import UnsupportedSyntax
from ..hir.nodes import (
    BinOp,
    BuildClass,
    BuildDict,
    BuildEnum,
    BuildList,
    BuildSet,
    BuildSlice,
    BuildTuple,
    Call,
    CatchGuard,
    CatchTarget,
    DefineFunction,
    FreshLocals,
    GetAttr,
    GetItem,
    HirFunction,
    HirModule,
    ImportFrom,
    ImportModule,
    Instruction,
    IteratorNext,
    Jump,
    JumpIfFalse,
    JumpIfTrue,
    Label,
    LoadConst,
    LoadGlobal,
    LoadLocal,
    LoadOuter,
    MakeClosure,
    Match,
    Move,
    OpenIterator,
    Pattern,
    RegisterExtension,
    Rethrow,
    Return,
    SetAttr,
    SetItem,
    StoreGlobal,
    StoreLocal,
    StoreOuter,
    SuperProxy,
    Throw,
    TryRegion,
    UnOp,
    Unpack,
    register_reads,
)
from ..runtime.suggestions import operator_suggestion
from ..source.source_position import SourcePosition
from .code import (
    BytecodeModule,
    CallSpec,
    ClassSpec,
    EnumSpec,
    ExtensionSpec,
    ImportSpec,
    MatchArmSpec,
    MatchSpec,
    PatternSpec,
    Proto,
)
from .opcodes import (
    BINARY_OPCODES,
    UNARY_OPCODES,
    Op,
    encode_abc,
    encode_abx,
    encode_asbx,
)
from .registers import MAX_REGISTERS, RegisterUsage


def _pattern_spec(pattern: Pattern) -> PatternSpec:
    return PatternSpec(
        kind=pattern.kind,
        name=pattern.name,
        args=tuple(_pattern_spec(arg) for arg in pattern.args),
        value=pattern.value,
    )


class _Constants:
    def __init__(self):
        self.values: list[object] = []
        self.index: dict[tuple[str, str], int] = {}

    def add(self, value: object) -> int:
        key = (type(value).__name__, repr(value))
        existing = self.index.get(key)
        if existing is not None:
            return existing
        index = len(self.values)
        if index > 0xFFFF:
            raise ValueError("constant pool exceeds 65535 entries")
        self.values.append(value)
        self.index[key] = index
        return index


@dataclasses.dataclass(frozen=True, slots=True)
class _Fixup:
    word_index: int
    op: Op
    a: int
    label: str


class _ProtoCompiler:
    def __init__(self, function: HirFunction, module: HirModule):
        self.function = function
        self.module = module
        self.code: list[int] = []
        self.lines: list[int] = []
        self.positions: list[SourcePosition] = []
        self.constants = _Constants()
        self.labels: dict[str, int] = {}
        self.fixups: list[_Fixup] = []
        self.uses_cells = any(isinstance(instruction, MakeClosure) for instruction in function.code)
        self.defines_extensions = any(
            isinstance(instruction, RegisterExtension) for instruction in function.code
        )
        self.usage = RegisterUsage.measure(function)
        self.usage.check_limit()
        self.scratch_base = self.usage.frame
        self.outer_slots = {
            (depth, reg): ordinal
            for depth, reg, ordinal in (function.allocation.captures if function.allocation else ())
        }
        self.scratch = self.usage.workspace
        self.register_count = self.usage.total

    def compile(self) -> Proto:
        for instruction, base in zip(self.function.code, self.usage.bases, strict=True):
            self._emit(instruction, base)
        self._patch()
        return Proto(
            name=self.function.name,
            params=self.function.params,
            register_count=self.register_count,
            code=tuple(self.code),
            constants=tuple(self.constants.values),
            line_table=tuple(self.lines),
            positions=tuple(self.positions),
            scratch_base=self.scratch_base,
            has_this=self.function.has_this,
            signature=self.function.signature,
            local_count=self.usage.frame,
            uses_cells=self.uses_cells,
            defines_extensions=self.defines_extensions,
        )

    def _emit(self, instruction: Instruction, input_base: int | None) -> None:
        r = self.usage.slots
        position = instruction.position
        if isinstance(instruction, Label):
            if instruction.name in self.labels:
                raise UnsupportedSyntax(f"Duplicate bytecode label {instruction.name!r}.", position)
            self.labels[instruction.name] = len(self.code)
            return
        if isinstance(instruction, LoadConst):
            bx = self._constant(instruction.value, position)
            self._word(encode_abx(Op.LOAD_K, r[instruction.dst], bx), position)
            return
        if isinstance(instruction, LoadLocal):
            self._word(
                encode_abc(Op.LOAD_L, r[instruction.dst], r[instruction.slot], 0),
                position,
            )
            return
        if isinstance(instruction, StoreLocal):
            self._word(
                encode_abc(Op.STORE_L, r[instruction.slot], r[instruction.src], 0),
                position,
            )
            return
        if isinstance(instruction, (LoadOuter, StoreOuter)):
            depth = instruction.depth
            slot = (
                instruction.slot
                if self.function.allocation is None
                else self.outer_slots[depth, instruction.slot]
            )
            if not 0 <= slot < MAX_REGISTERS:
                raise UnsupportedSyntax(
                    "Captured binding exceeds the bytecode register limit.", position
                )
            if isinstance(instruction, LoadOuter):
                self._word(encode_abc(Op.LOAD_OUTER, r[instruction.dst], depth, slot), position)
            else:
                self._word(encode_abc(Op.STORE_OUTER, depth, slot, r[instruction.src]), position)
            return
        if isinstance(instruction, MakeClosure):
            self._word(
                encode_abx(Op.MAKE_CLOSURE, r[instruction.dst], instruction.function_index),
                position,
            )
            return
        if isinstance(instruction, BuildClass):
            base = self.scratch_base
            for index, source in enumerate(instruction.bases):
                self._word(encode_abc(Op.MOVE, base + index, r[source], 0), position)
            if instruction.metaclass is not None:
                self._word(
                    encode_abc(
                        Op.MOVE,
                        base + len(instruction.bases),
                        r[instruction.metaclass],
                        0,
                    ),
                    position,
                )
            spec = ClassSpec(
                name=instruction.name,
                base_count=len(instruction.bases),
                methods=instruction.methods,
                slots=instruction.slots,
                class_methods=instruction.class_methods,
                operators=instruction.operators,
                has_metaclass=instruction.metaclass is not None,
            )
            bx = self._constant(spec, position)
            self._word(encode_abx(Op.BUILD_CLASS, r[instruction.dst], bx), position)
            return
        if isinstance(instruction, BuildEnum):
            enum_spec = EnumSpec(instruction.name, instruction.constructors)
            bx = self._constant(enum_spec, position)
            self._word(encode_abx(Op.BUILD_ENUM, r[instruction.dst], bx), position)
            return
        if isinstance(instruction, Match):
            base = self.scratch_base
            self._word(encode_abc(Op.MOVE, base, r[instruction.scrutinee], 0), position)
            match_spec = MatchSpec(
                tuple(
                    MatchArmSpec(
                        pattern=_pattern_spec(arm.pattern),
                        guard_index=arm.guard_index,
                        function_index=arm.function_index,
                    )
                    for arm in instruction.arms
                )
            )
            bx = self._constant(match_spec, position)
            self._word(encode_abx(Op.MATCH, r[instruction.dst], bx), position)
            return
        if isinstance(instruction, ImportModule):
            import_spec = ImportSpec(instruction.module_path, alias=instruction.alias)
            bx = self._constant(import_spec, position)
            self._word(encode_abx(Op.IMPORT, 0, bx), position)
            return
        if isinstance(instruction, ImportFrom):
            import_spec = ImportSpec(
                instruction.module_path,
                names=instruction.names,
                is_from=True,
            )
            bx = self._constant(import_spec, position)
            self._word(encode_abx(Op.IMPORT, 0, bx), position)
            return
        if isinstance(instruction, LoadGlobal):
            bx = self._constant(instruction.name, position)
            self._word(encode_abx(Op.LOAD_G, r[instruction.dst], bx), position)
            return
        if isinstance(instruction, StoreGlobal):
            bx = self._constant(instruction.name, position)
            self._word(encode_abx(Op.STORE_G, r[instruction.src], bx), position)
            return
        if isinstance(instruction, DefineFunction):
            self._word(encode_abx(Op.DEF_FUN, 0, instruction.function_index), position)
            return
        if isinstance(instruction, Move):
            self._word(
                encode_abc(Op.MOVE, r[instruction.dst], r[instruction.src], 0),
                position,
            )
            return
        if isinstance(instruction, BinOp):
            opcode = BINARY_OPCODES.get(instruction.op)
            if opcode is None:
                raise UnsupportedSyntax(
                    f"Bytecode backend does not support operator {instruction.op!r}."
                    f"{operator_suggestion(instruction.op)}",
                    position,
                )
            self._word(
                encode_abc(opcode, r[instruction.dst], r[instruction.lhs], r[instruction.rhs]),
                position,
            )
            return
        if isinstance(instruction, UnOp):
            opcode = UNARY_OPCODES.get(instruction.op)
            if opcode is None:
                raise UnsupportedSyntax(
                    f"Bytecode backend does not support unary operator {instruction.op!r}."
                    f"{operator_suggestion(instruction.op)}",
                    position,
                )
            self._word(
                encode_abc(opcode, r[instruction.dst], r[instruction.operand], 0),
                position,
            )
            return
        if isinstance(instruction, TryRegion):
            self._emit_jump(Op.TRY, r[instruction.dst], instruction.target, position)
            return
        if isinstance(instruction, CatchTarget):
            self._emit_jump(Op.CATCH, instruction.category, instruction.target, position)
            return
        if isinstance(instruction, Jump):
            self._emit_jump(Op.JUMP, 0, instruction.target, position)
            return
        if isinstance(instruction, JumpIfFalse):
            self._emit_jump(Op.JUMP_FALSE, r[instruction.src], instruction.target, position)
            return
        if isinstance(instruction, JumpIfTrue):
            self._emit_jump(Op.JUMP_TRUE, r[instruction.src], instruction.target, position)
            return
        if isinstance(instruction, (BuildList, BuildTuple, BuildSet, BuildDict)):
            opcode = {
                BuildList: Op.NEW_LIST,
                BuildTuple: Op.NEW_TUPLE,
                BuildSet: Op.NEW_SET,
                BuildDict: Op.NEW_DICT,
            }[type(instruction)]
            base = self._inputs(instruction, input_base)
            count = (
                len(instruction.items)
                if isinstance(instruction, BuildDict)
                else len(instruction.elements)
            )
            self._word(encode_abc(opcode, r[instruction.dst], base, count), position)
            return
        if isinstance(instruction, BuildSlice):
            base = self.scratch_base
            flags = 0
            for index, register in enumerate(
                (instruction.start, instruction.stop, instruction.step)
            ):
                if register is not None:
                    self._word(
                        encode_abc(Op.MOVE, base + index, r[register], 0),
                        position,
                    )
                    flags |= 1 << index
            self._word(
                encode_abc(Op.BUILD_SLICE, r[instruction.dst], base, flags),
                position,
            )
            return
        if isinstance(instruction, GetAttr):
            bx = self._constant(instruction.name, position)
            if r[instruction.dst] != r[instruction.value]:
                self._word(
                    encode_abc(Op.MOVE, r[instruction.dst], r[instruction.value], 0), position
                )
            self._word(encode_abx(Op.GET_ATTR, r[instruction.dst], bx), position)
            return
        if isinstance(instruction, SetAttr):
            bx = self._constant(instruction.name, position)
            base = self.scratch_base
            self._word(encode_abc(Op.MOVE, base, r[instruction.value], 0), position)
            self._word(encode_abc(Op.MOVE, base + 1, r[instruction.src], 0), position)
            self._word(encode_abx(Op.SET_ATTR, base, bx), position)
            return
        if isinstance(instruction, SuperProxy):
            self._word(
                encode_abc(Op.SUPER, r[instruction.dst], r[instruction.receiver], 0),
                position,
            )
            return
        if isinstance(instruction, RegisterExtension):
            extension_spec = ExtensionSpec(
                name=instruction.name,
                function_index=instruction.function_index,
                symbol=instruction.symbol,
                operand_count=instruction.operand_count,
                receiver_name=instruction.receiver_name,
            )
            bx = self._constant(extension_spec, position)
            self._word(
                encode_abx(Op.REGISTER_EXT, r[instruction.receiver], bx),
                position,
            )
            return
        if isinstance(instruction, GetItem):
            self._word(
                encode_abc(
                    Op.GET_ITEM,
                    r[instruction.dst],
                    r[instruction.container],
                    r[instruction.index],
                ),
                position,
            )
            return
        if isinstance(instruction, SetItem):
            self._word(
                encode_abc(
                    Op.SET_ITEM,
                    r[instruction.container],
                    r[instruction.index],
                    r[instruction.src],
                ),
                position,
            )
            return
        if isinstance(instruction, Call):
            self._emit_call(instruction, input_base)
            return
        if isinstance(instruction, Rethrow):
            self._word(encode_abc(Op.RETHROW, 0, 0, 0), position)
            return
        if isinstance(instruction, CatchGuard):
            self._word(encode_abc(Op.CATCH_GUARD, r[instruction.src], 0, 0), position)
            return
        if isinstance(instruction, Throw):
            self._word(encode_abc(Op.THROW, r[instruction.src], 0, 0), position)
            return
        if isinstance(instruction, Return):
            self._word(encode_abc(Op.RET, r[instruction.src], 0, 0), position)
            return
        if isinstance(instruction, OpenIterator):
            self._word(
                encode_abc(
                    Op.OPEN_ITER,
                    r[instruction.dst],
                    r[instruction.iterable],
                    0,
                ),
                position,
            )
            return
        if isinstance(instruction, Unpack):
            self._word(
                encode_abc(
                    Op.UNPACK,
                    r[instruction.source],
                    r[instruction.base],
                    instruction.count,
                ),
                position,
            )
            return
        if isinstance(instruction, FreshLocals):
            if self.uses_cells:
                bx = self._constant(tuple(r[v] for v in instruction.slots), position)
                self._word(encode_abx(Op.FRESH, 0, bx), position)
            return
        if isinstance(instruction, IteratorNext):
            if self.scratch < 1:
                raise UnsupportedSyntax(
                    "Bytecode iterator scratch register is unavailable.", position
                )
            valid = self.scratch_base
            self._word(
                encode_abc(
                    Op.ITER_NEXT,
                    r[instruction.value_dst],
                    r[instruction.iterator],
                    valid,
                ),
                position,
            )
            self._emit_jump(Op.JUMP_FALSE, valid, instruction.done, position)
            return
        raise UnsupportedSyntax(
            f"Bytecode backend does not support HIR {type(instruction).__name__}.",
            position,
        )

    def _inputs(self, instruction: Instruction, base: int | None) -> int:
        if base is not None:
            return base
        # A non-contiguous or reordered window is copied strictly outside
        # the frame. No MOVE can overwrite an input still waiting to be read.
        for i, reg in enumerate(register_reads(instruction)):
            self._word(
                encode_abc(Op.MOVE, self.scratch_base + i, self.usage.slots[reg], 0),
                instruction.position,
            )
        return self.scratch_base

    def _emit_call(self, instruction: Call, input_base: int | None) -> None:
        position = instruction.position
        base = self._inputs(instruction, input_base)
        nargs = len(instruction.args)
        if not instruction.keywords and instruction.block is None:
            self._word(encode_abc(Op.CALL, base, 0, nargs), position)
        else:
            spec = CallSpec(
                positional_count=nargs,
                keywords=tuple(name for name, _ in instruction.keywords),
                has_block=instruction.block is not None,
            )
            self._word(encode_abx(Op.CALL_KW, base, self._constant(spec, position)), position)
        dst = self.usage.slots[instruction.dst]
        if dst != base:
            self._word(encode_abc(Op.MOVE, dst, base, 0), position)

    def _emit_jump(
        self,
        op: Op,
        a: int,
        label: str,
        position: SourcePosition,
    ) -> None:
        index = len(self.code)
        self._word(encode_asbx(op, a, 0), position)
        self.fixups.append(_Fixup(word_index=index, op=op, a=a, label=label))

    def _patch(self) -> None:
        for fixup in self.fixups:
            target = self.labels.get(fixup.label)
            if target is None:
                raise UnsupportedSyntax(
                    f"Missing bytecode label {fixup.label!r}.",
                    self.positions[fixup.word_index],
                )
            offset = target - (fixup.word_index + 1)
            try:
                self.code[fixup.word_index] = encode_asbx(fixup.op, fixup.a, offset)
            except ValueError as exc:
                raise UnsupportedSyntax(
                    f"Bytecode jump is out of range: {exc}.",
                    self.positions[fixup.word_index],
                ) from exc

    def _constant(self, value: object, position: SourcePosition) -> int:
        try:
            return self.constants.add(value)
        except ValueError as exc:
            raise UnsupportedSyntax(f"Bytecode constant error: {exc}.", position) from exc

    def _word(self, word: int, position: SourcePosition) -> None:
        self.code.append(word)
        self.lines.append(position.start_line)
        self.positions.append(position)


def compile_module(
    module: HirModule, *, on_registers: Callable[[RegisterUsage], None] | None = None
) -> BytecodeModule:
    """Compile HIR into bytecode protos (main + top-level functions)."""

    def compile_function(function: HirFunction) -> Proto:
        compiler = _ProtoCompiler(function, module)
        proto = compiler.compile()
        if on_registers is not None:
            on_registers(compiler.usage)
        return proto

    functions = tuple(compile_function(function) for function in module.functions)
    return BytecodeModule(main=compile_function(module.main), functions=functions)
