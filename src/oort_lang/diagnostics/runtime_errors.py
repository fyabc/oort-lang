#! /usr/bin/env python

from dataclasses import dataclass, replace
from enum import IntEnum, StrEnum
from typing import Protocol, Self

from ..source.source_position import SourcePosition, SourceSpan
from .base import ErrorContext, OortException


class CatchCategory(IntEnum):
    """Language names and their bit sets in dynamic CATCH instructions."""

    OperationError = 1
    ApplicationError = 2
    Exception = OperationError | ApplicationError
    Fault = 4


class RuntimeErrorKind(StrEnum):
    """Origin of a runtime diagnostic, independent of parser recovery."""

    UNCLASSIFIED = "unclassified"
    FAULT = "fault"
    OPERATION = "operation"
    APPLICATION = "application"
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
    calls: tuple[ErrorContext, ...] = ()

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
    code: str
    calls: tuple[ErrorContext, ...] = ()


class ApplicationFailure(Protocol):
    """Read-only view of a boxed application error, without a runtime dependency."""

    @property
    def message(self) -> str: ...

    @property
    def origin(self) -> SourceSpan | None: ...

    @property
    def cause(self) -> object | None: ...


class OortRuntimeError(OortException):
    """A diagnostic alone never authorizes a language handler to catch it."""

    kind = RuntimeErrorKind.UNCLASSIFIED
    catchable: FaultRecord | OperationFailure | ApplicationFailure | None = None
    throw_site: SourceSpan | None = None
    # A thrown native value can be bound again without losing object identity.
    thrown_value: object | None = None
    # Shared by candidate guards and outer handlers during this propagation only.
    bound_value: object | None = None
    fault_code = "fault.runtime"

    def record_call(self, position: SourcePosition, callee: str | None) -> None:
        """Record only detached locations, and never extend an older failure in place."""
        if self.catchable is None:
            return
        span = SourceSpan.capture(position)
        if span is None or span in (self.catchable.origin, self.throw_site):
            return
        label = f"call site of {callee}" if callee and not callee.startswith("<") else "call site"
        entry = ErrorContext(label, span)
        if self.thrown_value is not None:
            self.notes += (entry,)
        elif isinstance(self.catchable, FaultRecord):
            self.catchable = replace(self.catchable, calls=(*self.catchable.calls, entry))
        elif isinstance(self, OortOperationError) and self.initial:
            self.failure = replace(self.failure, calls=(*self.failure.calls, entry))
            self.catchable = self.failure

    @classmethod
    def fault(cls, msg: str, position: SourcePosition | None, *, code: str | None = None) -> Self:
        """Opt in at a checked object-language failure site."""
        error = cls(msg, position)
        error.kind = RuntimeErrorKind.FAULT
        error.catchable = FaultRecord(
            cls.__name__, msg, SourceSpan.capture(position), code or cls.fault_code
        )
        return error


class OortApplicationError(OortRuntimeError):
    kind = RuntimeErrorKind.APPLICATION
    diagnostic_name = "ApplicationError"

    def __init__(self, value: ApplicationFailure, site: SourceSpan | None):
        super().__init__(value.message, site)
        self.catchable = value


class MatchFault(OortRuntimeError):
    """An object match exhausted its arms without selecting a result."""

    fault_code = "fault.match"


class OortOperationError(OortRuntimeError):
    """Only explicitly classified failures carry an operation record."""

    failure: OperationFailure
    kind = RuntimeErrorKind.OPERATION
    diagnostic_name = "OortRuntimeError"

    def __init__(self, failure: OperationFailure, *, initial: bool = False):
        self.initial = initial
        super().__init__(failure.message, failure.origin)
        self.failure = failure
        self.catchable = failure
        self.contexts = failure.contexts

    @classmethod
    def at(
        cls, msg: str, position: SourcePosition | None, *, code: str, operation: str, path: str
    ) -> "OortOperationError":
        return cls(
            OperationFailure(code, msg, operation, path, SourceSpan.capture(position)), initial=True
        )


class OortHostError(OortRuntimeError):
    """Unexpected host failure, never eligible for language-level recovery."""

    kind = RuntimeErrorKind.HOST
    diagnostic_name = "OortRuntimeError"


class OortNameError(OortRuntimeError):
    fault_code = "fault.name"


class OortTypeError(OortRuntimeError):
    fault_code = "fault.type"


class OortAttributeError(OortRuntimeError):
    fault_code = "fault.attribute"


class OortImportError(OortRuntimeError):
    """Module resolution, loading or import-binding failure."""

    kind = RuntimeErrorKind.IMPORT
