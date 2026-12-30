"""Read-only error values and the shared object throw operation."""

from typing import Never

from ...diagnostics.base import ErrorContext
from ...diagnostics.runtime_errors import (
    CatchCategory,
    FaultRecord,
    OortApplicationError,
    OortOperationError,
    OortRuntimeError,
    OortTypeError,
    OperationFailure,
    RuntimeErrorKind,
)
from ...source.source_position import SourcePosition, SourceSpan
from ..context import get_runtime
from ..functions import OortNativeFunction
from ..native import NativeContext, NativeMode, NativeTypeError
from ..objects import (
    OortADT,
    OortBool,
    OortFloat,
    OortInt,
    OortModule,
    OortNativeMixin,
    OortNull,
    OortObject,
    OortString,
    OortTuple,
    wrap_value,
)
from ..type_system import OortType
from .result_module import OperationErrorValue, operation_value


class FaultValue(OortNativeMixin):
    """Only a runtime-produced, detached program fault can be boxed."""

    def __init__(self, failure: FaultRecord):
        super().__init__(get_runtime().fault_type)
        self.failure = failure
        origin = failure.origin
        self.fields = {
            "message": OortString(failure.message),
            "code": OortString(failure.code),
            "filename": wrap_value(origin.filename if origin else None),
            "line": wrap_value(origin.start_line if origin else None),
            "column": wrap_value(origin.start_column + 1 if origin else None),
            "cause": wrap_value(None),
            "contexts": OortTuple(()),
        }

    def __repr__(self) -> str:
        return f"Fault({self.failure.message!r})"


class ApplicationErrorValue(OortNativeMixin):
    """The cause is an already constructed value, never a host exception."""

    def __init__(
        self,
        error_type: OortType,
        message: OortString,
        detail: OortADT | None,
        cause: OortObject | None,
        origin: SourceSpan | None,
    ):
        super().__init__(error_type)
        self.origin = origin
        self.message = message.value
        self.cause = cause
        self.fields = {
            "message": message,
            "detail": wrap_value(detail),
            "cause": wrap_value(cause),
            "contexts": OortTuple(()),
            "filename": wrap_value(origin.filename if origin else None),
            "line": wrap_value(origin.start_line if origin else None),
            "column": wrap_value(origin.start_column + 1 if origin else None),
        }

    def __repr__(self) -> str:
        return f"ApplicationError({self.get('message')!r})"


def catch_category(error: OortRuntimeError) -> CatchCategory | None:
    """Only checked records can enter a handler. Never inspect the cause chain."""
    if isinstance(error.catchable, FaultRecord):
        return CatchCategory.Fault
    if isinstance(error, OortOperationError) and isinstance(error.catchable, OperationFailure):
        return CatchCategory.OperationError
    if isinstance(error, OortApplicationError) and type(error.catchable) is ApplicationErrorValue:
        return CatchCategory.ApplicationError
    return None


def check_catch_guard(value: OortObject, position: SourcePosition) -> bool:
    if type(value) is not OortBool:
        raise OortTypeError.fault(f"Catch guard must be a Bool, got {value.type.name!r}.", position)
    return value.value


def caught_value(error: OortRuntimeError) -> OortObject:
    """Bind only the detached value, never the active exception or traceback."""
    # Runtime diagnostics have detached Oort positions. Do not retain the
    # unwound Python stack while executing guards or handler code.
    error.__traceback__ = error.__context__ = error.__cause__ = None
    if isinstance(error, OortOperationError):
        return operation_value(error)
    if isinstance(error.catchable, FaultRecord):
        if type(error.thrown_value) is FaultValue:
            return error.thrown_value
        if type(error.bound_value) is not FaultValue:
            error.bound_value = FaultValue(error.catchable)
        return error.bound_value
    assert type(error.catchable) is ApplicationErrorValue
    return error.catchable


def _cause_notes(cause: OortObject | None) -> list[ErrorContext]:
    # Walk iteratively. An application may wrap a single failure thousands of times.
    notes = []
    while isinstance(cause, ApplicationErrorValue):
        notes.append(ErrorContext(f"caused by ApplicationError: {cause.message}", cause.origin))
        cause = cause.cause
    if isinstance(cause, OperationErrorValue):
        op = cause.failure
        notes.append(ErrorContext(f"caused by {op.code}: {op.message}", op.origin))
        notes.extend(op.contexts)
        notes.extend(op.calls)
    elif isinstance(cause, FaultValue):
        fault = cause.failure
        notes.append(ErrorContext(f"caused by Fault [{fault.code}]: {fault.message}", fault.origin))
        notes.extend(fault.calls)
    return notes


def throw_value(value: OortObject, position: SourcePosition) -> Never:
    """Start a fresh propagation. Never re-use a Python exception or its traceback."""
    site = SourceSpan.capture(position)
    error: OortRuntimeError
    if type(value) is ApplicationErrorValue:
        error = OortApplicationError(value, site)
        notes = _cause_notes(value.cause)
        if value.origin is not None and value.origin != site:
            notes.insert(0, ErrorContext("application error created here", value.origin))
    elif type(value) is OperationErrorValue:
        error = OortOperationError(value.failure)
        notes = list(value.failure.calls)
    elif type(value) is FaultValue:
        fault = value.failure
        error = OortRuntimeError(fault.message, fault.origin)
        error.kind = RuntimeErrorKind.FAULT
        error.diagnostic_name = fault.diagnostic
        error.catchable = fault
        notes = list(fault.calls)
    else:
        raise OortTypeError.fault(
            "throw expects an operation error, application error or Fault", position
        )
    if site is not None and type(value) is not ApplicationErrorValue:
        notes.append(ErrorContext("thrown here", site))
    error.thrown_value = value
    error.throw_site = site
    error.notes = tuple(notes)
    raise error


def _check_detail(detail: OortADT) -> None:
    # The type check includes unselected branches. Also check the actual graph
    # before sharing it with the caller, without invoking user methods.
    pending: list[OortObject] = [detail]
    while pending:
        value = pending.pop()
        if type(value) is OortADT:
            if value.type.detail_problem is not None:
                raise NativeTypeError(
                    f"errors.application() invalid detail: {value.type.detail_problem}"
                )
            pending.extend(value.values)
        elif type(value) is OortTuple:
            pending.extend(value.value)
        elif type(value) not in (OortInt, OortFloat, OortBool, OortString, OortNull):
            raise NativeTypeError("errors.application() expects recursively immutable enum fields")


def build_errors_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        plain_type = OortType.create_type_object("<errors>::ApplicationError")
        families: dict[tuple[str, str], OortType] = {}

        def application(ctx: NativeContext, *args: OortObject) -> ApplicationErrorValue:
            detail = args[0] if args and type(args[0]) is OortADT else None
            rest = args[1:] if detail is not None else args
            if len(rest) not in (1, 2) or not isinstance(rest[0], OortString):
                raise NativeTypeError(
                    "errors.application() expects an optional enum detail, "
                    "a String message and an optional error cause"
                )
            cause = rest[1] if len(rest) == 2 else None
            if cause is not None and type(cause) not in (
                OperationErrorValue,
                ApplicationErrorValue,
                FaultValue,
            ):
                raise NativeTypeError(
                    "errors.application() cause must be an operation error, application error or Fault"
                )
            error_type = plain_type
            if detail is not None:
                _check_detail(detail)
                key = detail.type.adt_declarations[0]
                if key not in families:
                    families[key] = OortType.create_type_object(
                        f"<errors>::ApplicationError[{detail.type.name}]"
                    )
                error_type = families[key]
            return ApplicationErrorValue(
                error_type, rest[0], detail, cause, SourceSpan.capture(ctx.position)
            )

        env.define(
            "application",
            OortNativeFunction(application, name="application", mode=NativeMode.CONTEXT),
        )
        return interpreter.new_module(module_name, env)
