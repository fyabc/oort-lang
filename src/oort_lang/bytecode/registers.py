"""Dynamic bytecode frame layout. Count reserved slots, not live values."""

from dataclasses import dataclass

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
    GetAttr,
    HirFunction,
    Instruction,
    IteratorNext,
    Match,
    SetAttr,
)
from ..source.source_position import SourceSpan

MAX_REGISTERS = 256


def workspace_size(op: Instruction) -> int:
    """Contiguous scratch area used by one operation, shared across the function."""
    if isinstance(op, Call):
        return 1 + len(op.args) + len(op.keywords) + int(op.block is not None)
    # Empty literals still encode a valid base register.
    if isinstance(op, (BuildList, BuildTuple, BuildSet)):
        return max(1, len(op.elements))
    if isinstance(op, BuildDict):
        return max(1, 2 * len(op.items))
    if isinstance(op, BuildClass):
        return len(op.bases) + int(op.metaclass is not None)
    if isinstance(op, BuildSlice):
        return 3
    if isinstance(op, SetAttr):
        return 2
    if isinstance(op, (GetAttr, IteratorNext, Match)):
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


@dataclass(frozen=True, slots=True)
class RegisterUsage:
    function: HirFunction
    workspace: int
    trigger: Instruction | None

    @classmethod
    def measure(cls, function: HirFunction) -> "RegisterUsage":
        # Keep the first instruction in program order in case of ties.
        peak = 0
        trigger = None
        for op in function.code:
            slots = workspace_size(op)
            if slots > peak:
                peak, trigger = slots, op
        return cls(function, peak, trigger)

    @property
    def total(self) -> int:
        return self.function.local_count + self.workspace

    def _hir_detail(self) -> str:
        stats = self.function.allocation
        if stats is None:
            return f"HIR peak {self.function.local_count} (allocation history unavailable)"
        params = len(self.function.params)
        return (
            f"HIR peak {self.function.local_count}, requests={stats.requests} "
            f"(parameters={params}, locals={stats.named - params}, "
            f"temporaries={stats.requests - stats.named}), "
            f"reused={stats.requests - self.function.local_count}"
        )

    def format(self) -> str:
        fn = self.function
        lines = [
            f"{fn.name} @ {fn.position}: {self.total}/{MAX_REGISTERS} slots "
            f"= HIR {fn.local_count} + workspace {self.workspace}",
            f"  {self._hir_detail()}",
        ]
        if fn.allocation is not None:
            lines[-1] += f"; peak at {fn.allocation.peak_reason} @ {fn.allocation.peak_position}"
        if self.trigger is not None:
            lines.append(f"  workspace peak at {_reason(self.trigger)} @ {self.trigger.position}")
        return "\n".join(lines)

    def check_limit(self) -> None:
        if self.total <= MAX_REGISTERS:
            return
        fn = self.function
        op = self.trigger
        cause = f" for {_reason(op)}" if op is not None else ""
        error = UnsupportedSyntax(
            f"Bytecode register limit ({MAX_REGISTERS}) exceeded in '{fn.name}': "
            f"{self.total} slots required (HIR {fn.local_count} + workspace {self.workspace}{cause}).",
            op.position if op is not None else fn.position,
        )
        error.notes = (ErrorContext(self._hir_detail(), SourceSpan.capture(fn.position)),)
        raise error
