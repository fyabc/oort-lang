"""Protected object calls. Only a marked operation failure becomes an Err."""

from ...diagnostics.base import ErrorContext
from ...diagnostics.runtime_errors import OortOperationError, OperationFailure
from ..adt import ATTEMPT_RESULT_NAME
from ..context import get_runtime
from ..functions import OortNativeFunction
from ..native import NativeContext, NativeMode, NativeTypeError
from ..objects import (
    OortADT,
    OortModule,
    OortNativeMixin,
    OortObject,
    OortString,
    OortTuple,
    wrap_value,
)
from ..type_system import OortType


class _ErrorContextValue(OortNativeMixin):
    def __init__(self, context_type: OortType, entry: ErrorContext):
        super().__init__(context_type)
        pos = entry.position
        self.fields = {
            "message": wrap_value(entry.message),
            "filename": wrap_value(pos.filename if pos else None),
            "line": wrap_value(pos.start_line if pos else None),
            "column": wrap_value(pos.start_column + 1 if pos else None),
        }

    def __repr__(self) -> str:
        return f"ErrorContext({self.get('message')!r})"


class OperationErrorValue(OortNativeMixin):
    """Read-only Oort payload, detached from the exception and its frames."""

    fields: dict[str, OortObject]

    def __init__(self, failure: OperationFailure, *, prefix: tuple[OortObject, ...] = ()):
        runtime = get_runtime()
        super().__init__(runtime.operation_error_type)
        # Host code can read contexts after the originating runtime is gone.
        # Appending a note only boxes the new entry.
        self.contexts = OortTuple(
            prefix
            + tuple(
                _ErrorContextValue(runtime.error_context_type, entry)
                for entry in failure.contexts[len(prefix) :]
            )
        )
        self.failure = failure
        self.fields = {
            name: wrap_value(getattr(failure, name))
            for name in ("code", "message", "operation", "path", "filename", "line", "column")
        }
        # An operation is a leaf even when wrapped by several application errors.
        self.fields["cause"] = wrap_value(None)
        self.fields["contexts"] = self.contexts

    def __repr__(self) -> str:
        error = self.failure
        return f"OperationError({error.code!r}, {error.operation!r}, {error.path!r})"


def operation_value(error: OortOperationError) -> OperationErrorValue:
    if type(error.thrown_value) is OperationErrorValue:
        return error.thrown_value
    if type(error.bound_value) is not OperationErrorValue:
        error.bound_value = OperationErrorValue(error.failure)
    return error.bound_value


def build_result_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        error_type = interpreter.runtime.operation_error_type
        result_type = OortType.create_type_object(ATTEMPT_RESULT_NAME)

        def attempt(ctx: NativeContext, *args: OortObject) -> OortADT:
            if len(args) != 1:
                raise NativeTypeError(f"result.attempt() expects 1 callback, got {len(args)}")
            try:
                value = ctx.call(args[0], ())
            except OortOperationError as exc:
                if not isinstance(exc.catchable, OperationFailure):
                    raise
                return OortADT(result_type, "Err", (operation_value(exc),))
            return OortADT(result_type, "Ok", (value,))

        def propagate(ctx: NativeContext, *args: OortObject) -> None:
            if len(args) not in (1, 2):
                raise NativeTypeError(
                    f"result.propagate() expects 1 or 2 arguments, got {len(args)}"
                )
            error = args[0]
            if not isinstance(error, OperationErrorValue) or error.type is not error_type:
                raise NativeTypeError(
                    "result.propagate() expects an operation error from result.attempt() or catch"
                )
            failure = error.failure
            if len(args) == 2:
                message = args[1]
                if not isinstance(message, OortString):
                    raise NativeTypeError("result.propagate() expects a String context message")
                failure = failure.with_context(message.value, ctx.position)
            signal = OortOperationError(failure)
            signal.bound_value = OperationErrorValue(failure, prefix=error.contexts.value)
            raise signal

        env.define("attempt", OortNativeFunction(attempt, name="attempt", mode=NativeMode.CONTEXT))
        env.define(
            "propagate", OortNativeFunction(propagate, name="propagate", mode=NativeMode.CONTEXT)
        )
        return interpreter.new_module(module_name, env)
