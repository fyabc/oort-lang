"""Map dynamic virtual registers to frame slots before encoding any words."""

from dataclasses import dataclass
from heapq import heappop, heappush

from ..diagnostics.base import ErrorContext
from ..diagnostics.syntax_errors import UnsupportedSyntax
from ..hir.nodes import (
    BuildClass,
    BuildDict,
    BuildList,
    BuildSet,
    BuildSlice,
    BuildTuple,
    Call,
    HirFunction,
    Instruction,
    IteratorNext,
    Jump,
    JumpIfFalse,
    JumpIfTrue,
    Label,
    LoadOuter,
    Match,
    SetAttr,
    StoreOuter,
    TryRegion,
    Unpack,
    register_reads,
    register_writes,
)
from ..source.source_position import SourceSpan

MAX_REGISTERS = 256
_COLLECTIONS = (BuildList, BuildTuple, BuildSet, BuildDict)
_WINDOWS = (Call, *_COLLECTIONS)


def _check_fields(op: Instruction) -> None:
    # Counts and depths are independent of register pressure.
    if isinstance(op, Call) and len(op.args) > 255:
        raise UnsupportedSyntax("Call has more than 255 positional arguments.", op.position)
    if isinstance(op, _COLLECTIONS):
        count = len(op.items) if isinstance(op, BuildDict) else len(op.elements)
        if count > 255:
            raise UnsupportedSyntax("Collection literal has more than 255 elements.", op.position)
    if isinstance(op, Unpack) and op.count > 255:
        raise UnsupportedSyntax("Unpack has more than 255 targets.", op.position)
    if isinstance(op, (LoadOuter, StoreOuter)) and op.depth > 255:
        raise UnsupportedSyntax("Closure depth exceeds 255.", op.position)


def _extra_space(op: Instruction) -> int:
    if isinstance(op, BuildClass):
        return len(op.bases) + int(op.metaclass is not None)
    if isinstance(op, BuildSlice):
        return 3
    if isinstance(op, SetAttr):
        return 2
    if isinstance(op, (IteratorNext, Match)):
        return 1
    return 0


def _reason(op: Instruction) -> str:
    if isinstance(op, Call):
        return (
            f"Call (callee + {len(op.args)} positional + {len(op.keywords)} keyword"
            f" + {int(op.block is not None)} block)"
        )
    if isinstance(op, BuildDict) and op.items:
        return f"BuildDict ({len(op.items)} pairs x 2)"
    return type(op).__name__


def _assign(function: HirFunction) -> tuple[list[int], int, Instruction | None, list[int]]:
    """Conservative intervals for structured HIR, including joins and loop back edges."""
    count = function.local_count
    last = [-1] * count
    labels: dict[str, int] = {}
    back_edges: dict[int, int] = {}
    for pc, op in enumerate(function.code):
        _check_fields(op)
        if isinstance(op, Label):
            labels[op.name] = pc
        elif isinstance(op, (Jump, JumpIfFalse, JumpIfTrue)) and op.target in labels:
            back_edges[labels[op.target]] = pc
        for reg in (*register_reads(op), *register_writes(op)):
            last[reg] = pc

    info = function.allocation
    if info is None:
        # Hand-built HIR has no binding/capture information. Keep its layout.
        return list(range(count)), count, None, last
    slots = [-1] * count
    for slot, reg in enumerate(info.bindings):
        slots[reg] = slot
    size = info.named
    peak = None
    free: list[int] = []
    active: set[int] = set()
    expires: dict[int, list[int]] = {}
    for pc, op in enumerate(function.code):
        if pc in back_edges:
            # A value arriving at the loop header can be read again after the
            # last textual use (e.g. ITER_NEXT). Keep it to the final back edge.
            for reg in active:
                if last[reg] < back_edges[pc]:
                    last[reg] = back_edges[pc]
                    expires.setdefault(last[reg], []).append(reg)
        # Operations read inputs before writing the result. In particular CALL
        # may replace its callee and NEW_DICT may replace the first key.
        for reg in expires.pop(pc, ()):
            if last[reg] == pc:
                active.remove(reg)
                heappush(free, slots[reg])
        for reg in register_writes(op):
            if slots[reg] >= 0:
                continue
            if free:
                slots[reg] = heappop(free)
            else:
                slots[reg] = size
                size += 1
                peak = op
            if isinstance(op, TryRegion):
                # The VM writes the exception on transfer to the catch table.
                last[reg] = max(last[reg], labels[op.target])
            if last[reg] == pc:
                heappush(free, slots[reg])
            else:
                active.add(reg)
                expires.setdefault(last[reg], []).append(reg)
    if -1 in slots:
        raise ValueError(f"{function.name}: unassigned virtual register R{slots.index(-1)}")
    return slots, size, peak, last


@dataclass(frozen=True, slots=True)
class RegisterUsage:
    function: HirFunction
    slots: tuple[int, ...]
    frame: int
    peak: Instruction | None
    workspace: int
    trigger: Instruction | None
    # Indexed by HIR instruction. None means use disjoint scratch storage.
    bases: tuple[int | None, ...]
    widest: Instruction | None
    width: int

    @classmethod
    def measure(cls, function: HirFunction) -> "RegisterUsage":
        slots, frame, peak, last = _assign(function)
        workspace = width = 0
        trigger = widest = None
        bases: list[int | None] = []
        for pc, op in enumerate(function.code):
            base = None
            extra = _extra_space(op)
            if isinstance(op, _WINDOWS):
                inputs = register_reads(op)
                if len(inputs) > width:
                    width, widest = len(inputs), op
                start = slots[inputs[0]] if inputs else slots[op.dst]
                # CALL overwrites the callee. Collections only read the window.
                replaceable = not isinstance(op, Call) or (
                    function.allocation is not None
                    and last[op.callee] == pc
                    and start >= function.allocation.named
                )
                if replaceable and all(slots[v] == start + i for i, v in enumerate(inputs)):
                    base = start
                else:
                    extra = len(inputs)
            bases.append(base)
            if extra > workspace:
                workspace, trigger = extra, op
        return cls(
            function, tuple(slots), frame, peak, workspace, trigger, tuple(bases), widest, width
        )

    @property
    def total(self) -> int:
        return self.frame + self.workspace

    def _hir_detail(self) -> str:
        stats = self.function.allocation
        if stats is None:
            return f"HIR virtual={self.function.local_count} (allocation history unavailable)"
        params = len(self.function.params)
        return (
            f"HIR virtual={self.function.local_count}, requests={stats.requests} "
            f"(parameters={params}, locals={stats.named - params}, "
            f"temporaries={stats.requests - stats.named}), reused={stats.requests - self.frame}"
        )

    def format(self) -> str:
        fn = self.function
        lines = [
            f"{fn.name} @ {fn.position}: {self.total}/{MAX_REGISTERS} slots "
            f"= frame {self.frame} + workspace {self.workspace}",
            f"  {self._hir_detail()}",
        ]
        if self.peak is not None:
            lines[-1] += f"; frame peak at {_reason(self.peak)} @ {self.peak.position}"
        if self.widest is not None:
            lines.append(
                f"  widest input {self.width} at {_reason(self.widest)} @ {self.widest.position}"
            )
        if self.trigger is not None:
            lines.append(f"  workspace peak at {_reason(self.trigger)} @ {self.trigger.position}")
        return "\n".join(lines)

    def check_limit(self) -> None:
        if self.total <= MAX_REGISTERS:
            return
        fn = self.function
        op = self.trigger if self.frame <= MAX_REGISTERS else self.peak
        if self.width > MAX_REGISTERS:
            op = self.widest
        cause = f" for {_reason(op)}" if op is not None else ""
        error = UnsupportedSyntax(
            f"Bytecode register limit ({MAX_REGISTERS}) exceeded in '{fn.name}': "
            f"{self.total} slots required (frame {self.frame} + workspace {self.workspace}){cause}.",
            op.position if op is not None else fn.position,
        )
        error.notes = (ErrorContext(self._hir_detail(), SourceSpan.capture(fn.position)),)
        raise error
