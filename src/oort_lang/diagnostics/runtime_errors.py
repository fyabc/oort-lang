#! /usr/bin/env python

from dataclasses import dataclass, replace
from enum import StrEnum
from typing import Self

from ..source.source_position import SourcePosition, SourceSpan
from .base import ErrorContext, OortException


class RuntimeErrorKind(StrEnum):
    """Origin of a runtime diagnostic, independent of parser recovery."""

    UNCLASSIFIED = "unclassified"
    FAULT = "fault"
    OPERATION = "operation"
    HOST = "host"
    IMPORT = "import"


@dataclass(frozen=True, slots=True)
class OperationFailure:
    """Immutable data safe to retain after unwinding. Script coordinates are one-based."""

    code: str
    message: str
    operation: str
    path: str
    origin: SourceSpan | None
    contexts: tuple[ErrorContext, ...] = ()

    def with_context(self, message: str, position: SourcePosition | None) -> "OperationFailure":
        entry = ErrorContext(message, SourceSpan.capture(position))
        return replace(self, contexts=(*self.contexts, entry))

    @property
    def filename(self) -> str | None:
        return self.origin.filename if self.origin else None

    @property
    def line(self) -> int | None:
        return self.origin.start_line if self.origin else None

    @property
    def column(self) -> int | None:
        return self.origin.start_column + 1 if self.origin else None


@dataclass(frozen=True, slots=True)
class FaultRecord:
    """Detached facts about a checked program failure, independent of its propagation."""

    diagnostic: str
    message: str
    origin: SourceSpan | None


class OortRuntimeError(OortException):
    """A diagnostic alone never authorizes a language handler to catch it."""

    kind = RuntimeErrorKind.UNCLASSIFIED
    catchable: FaultRecord | OperationFailure | None = None

    @classmethod
    def fault(cls, msg: str, position: SourcePosition | None) -> Self:
        """Opt in at a checked object-language failure site."""
        error = cls(msg, position)
        error.kind = RuntimeErrorKind.FAULT
        error.catchable = FaultRecord(cls.__name__, msg, SourceSpan.capture(position))
        return error


class MatchFault(OortRuntimeError):
    """An object match exhausted its arms without selecting a result."""


class OortOperationError(OortRuntimeError):
    """Only explicitly classified failures carry an operation record."""

    kind = RuntimeErrorKind.OPERATION
    diagnostic_name = "OortRuntimeError"

    def __init__(self, failure: OperationFailure):
        super().__init__(failure.message, failure.origin)
        self.failure = failure
        self.catchable = failure
        self.contexts = failure.contexts

    @classmethod
    def at(
        cls, msg: str, position: SourcePosition | None, *, code: str, operation: str, path: str
    ) -> "OortOperationError":
        return cls(OperationFailure(code, msg, operation, path, SourceSpan.capture(position)))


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
