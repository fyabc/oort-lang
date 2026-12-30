"""Nominal pattern checks and isolated reads of core payloads."""

from ..diagnostics.runtime_errors import MatchFault, OortTypeError
from ..source.prelude import CORE_PRELUDE_ORIGIN
from ..source.source_position import SourcePosition
from .objects import (
    OortADT,
    OortBool,
    OortDict,
    OortFloat,
    OortInt,
    OortList,
    OortNull,
    OortObject,
    OortSet,
    OortString,
    OortTuple,
)

OPERATION_ERROR_NAME = "<result>::OperationError"
ATTEMPT_RESULT_NAME = f"{CORE_PRELUDE_ORIGIN}::Result[<object>::Dynamic, {OPERATION_ERROR_NAME}]"


def check_match_guard(value: OortObject, position: SourcePosition) -> bool:
    """Match guards require Bool even where ordinary conditions allow truthiness."""
    if not isinstance(value, OortBool):
        raise OortTypeError.fault(f"Match guard must be a Bool, got {value.type.name!r}.", position)
    return value.value


def match_fault(value: OortObject, position: SourcePosition) -> MatchFault:
    # Formatting arbitrary values could run user code or traverse a cyclic graph.
    actual = value.type.name
    if type(value) is OortADT:
        actual += f" (variant {value.variant})"
    return MatchFault.fault(f"No match arm matched {actual}.", position)


def constructor_fields(
    name: str, arity: int, value: OortObject, position: SourcePosition
) -> tuple[OortObject, ...] | None:
    if type(value) is not OortADT:
        return None
    owner, _, variant = name.rpartition("::")
    if value.variant != variant:
        return None
    # Core's checked patterns already have a statically known owner. Object
    # patterns carry the declaration identity, independent of type arguments.
    if owner and not value.type.name.startswith(owner + "["):
        return None
    if arity != len(value.values):
        raise OortTypeError.fault(
            f"Constructor {variant!r} expects {len(value.values)} argument(s), got {arity}.",
            position,
        )
    if not owner or value.type.name == ATTEMPT_RESULT_NAME:
        return value.values
    # Never let object mutate a core payload through a pattern binding.
    return tuple(copy_boundary_value(item, position) for item in value.values)


def copy_boundary_value(value: OortObject, position: SourcePosition) -> OortObject:
    """Copy containers across the boundary; scalars are immutable and shared."""

    if type(value) is OortADT:
        return OortADT(
            value.type,
            value.variant,
            tuple(copy_boundary_value(item, position) for item in value.values),
        )
    if type(value) is OortList:
        return OortList([copy_boundary_value(item, position) for item in value.value])
    if type(value) is OortTuple:
        return OortTuple(tuple(copy_boundary_value(item, position) for item in value.value))
    if type(value) is OortSet:
        return OortSet({copy_boundary_value(item, position) for item in value.value})
    if type(value) is OortDict:
        return OortDict(
            {
                copy_boundary_value(key, position): copy_boundary_value(item, position)
                for key, item in value.value.items()
            }
        )
    if isinstance(
        value,
        (OortInt, OortFloat, OortBool, OortString, OortNull),
    ):
        return value
    raise OortTypeError(
        f"Boundary cannot copy value of type {value.type.name}.",
        position,
    )
