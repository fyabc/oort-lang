#! /usr/bin/env python

from dataclasses import dataclass
from enum import StrEnum

from ..source.source_position import SourcePosition
from .base import OortException


class RuntimeErrorKind(StrEnum):
    """Origin of a runtime diagnostic, independent of parser recovery."""

    FAULT = "fault"
    OPERATION = "operation"
    HOST = "host"
    IMPORT = "import"


@dataclass(frozen=True, slots=True)
class OperationFailure:
    """Data safe to retain after unwinding. Coordinates are one-based."""

    code: str
    message: str
    operation: str
    path: str
    filename: str | None
    line: int | None
    column: int | None


class OortRuntimeError(OortException):
    """Oort runtime error."""

    kind = RuntimeErrorKind.FAULT


class MatchFault(OortRuntimeError):
    """An object match exhausted its arms without selecting a result."""


class OortOperationError(OortRuntimeError):
    """Only explicitly classified failures carry an operation record."""

    kind = RuntimeErrorKind.OPERATION
    diagnostic_name = "OortRuntimeError"

    def __init__(self, msg: str, position: SourcePosition, *, code: str, operation: str, path: str):
        super().__init__(msg, position)
        located = position.start is not None and position.filename != "<builtin>"
        self.failure = OperationFailure(
            code=code,
            message=msg,
            operation=operation,
            path=path,
            filename=position.filename if located else None,
            line=position.start_line if located else None,
            column=position.start_column + 1 if located else None,
        )

    @classmethod
    def from_failure(cls, failure: OperationFailure) -> "OortOperationError":
        """Re-raise at the original call site without keeping the old token stream."""
        position = SourcePosition.from_location(
            failure.line or 1,
            (failure.column or 1) - 1,
            failure.operation,
            filename=failure.filename or "<builtin>",
        )
        return cls(
            failure.message,
            position,
            code=failure.code,
            operation=failure.operation,
            path=failure.path,
        )


class OortHostError(OortRuntimeError):
    """Unexpected host failure, never eligible for language-level recovery."""

    kind = RuntimeErrorKind.HOST
    diagnostic_name = "OortRuntimeError"


class OortNameError(OortRuntimeError):
    pass


class OortTypeError(OortRuntimeError):
    pass


class OortAttributeError(OortRuntimeError):
    pass


class OortImportError(OortRuntimeError):
    """Module resolution, loading or import-binding failure."""

    kind = RuntimeErrorKind.IMPORT
