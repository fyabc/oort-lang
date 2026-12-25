"""Opt-in text explanations of decisions made by the core checker and typed lowering."""

from __future__ import annotations

from typing import TYPE_CHECKING

from .prelude import CORE_PRELUDE_ORIGIN
from .types import UnknownType, describe_type, substitute

if TYPE_CHECKING:
    from typing import TextIO

    from ...source.source_position import SourcePosition
    from .types import ComparisonStep, FunctionType, Type, UnifyFailure


class TypeExplanation:
    """Stream decisions immediately so failed checks also have an explanation."""

    def __init__(self, stream: TextIO):
        self.stream = stream

    def emit(self, position: SourcePosition, message: str) -> None:
        if position.filename != CORE_PRELUDE_ORIGIN:
            print(f"{position}: {message}", file=self.stream)

    def comparison(
        self,
        position: SourcePosition,
        expected: Type,
        actual: Type,
        accepted: bool,
        steps: list[ComparisonStep],
    ) -> None:
        if isinstance(expected, UnknownType) or isinstance(actual, UnknownType):
            return
        # Skip trivial scalar checks. For structural checks the final step
        # identifies the failing position because is_assignable short circuits.
        if accepted and not steps and expected == actual:
            return
        verdict = "accept" if accepted else "reject"
        message = f"{verdict}: expected {describe_type(expected)}, got {describe_type(actual)}"
        if accepted and not steps:
            message += " (subtype)"
        self.emit(position, message + self.format_steps(steps))

    @staticmethod
    def format_steps(steps: list[ComparisonStep]) -> str:
        message = ""
        for step in steps:
            rule = "invariant, requires equal types" if step.invariant else "subtype check"
            message += (
                f"\n  {step.role} [{rule}]: expected {describe_type(step.expected)}, "
                f"got {describe_type(step.actual)}"
            )
        return message

    def unification(
        self,
        position: SourcePosition,
        name: str,
        index: int,
        pattern: Type,
        actual: Type,
        bindings: dict[str, Type],
        failure: UnifyFailure | None,
    ) -> None:
        outcome = ", ".join(f"{k}={describe_type(v)}" for k, v in bindings.items())
        if failure:
            param = f" for {failure.parameter}" if failure.parameter else ""
            outcome = (
                f"{failure.kind}{param}: expected {describe_type(failure.expected)}, "
                f"got {describe_type(failure.actual)}"
            )
        self.emit(
            position,
            f"unify {name} argument {index + 1}: {describe_type(pattern)} "
            f"~ {describe_type(actual)} -> {outcome or 'no bindings'}",
        )

    def substitution(
        self,
        position: SourcePosition,
        name: str,
        signature: FunctionType,
        bindings: dict[str, Type],
    ) -> None:
        args = ", ".join(f"{k}={describe_type(v)}" for k, v in bindings.items())
        self.emit(
            position, f"substitute {name}[{args}]: {describe_type(substitute(signature, bindings))}"
        )
