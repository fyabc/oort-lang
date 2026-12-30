"""Protected object calls. Only a marked operation failure becomes an Err."""

from ...diagnostics.base import ErrorContext
from ...diagnostics.runtime_errors import OortOperationError, OperationFailure
from ..adt import ATTEMPT_RESULT_NAME, OPERATION_ERROR_NAME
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

    def __init__(self, error_type: OortType, context_type: OortType, failure: OperationFailure):
        super().__init__(error_type)
        self._runtime = get_runtime()
        self.context_type = context_type
        self.failure = failure
        self.fields = {
            name: wrap_value(getattr(failure, name))
            for name in ("code", "message", "operation", "path", "filename", "line", "column")
        }
        # An operation is a leaf even when wrapped by several application errors.
        self.fields["cause"] = wrap_value(None)

    def get(self, name: str) -> OortObject | None:
        # Repeated capture and propagation need not box every earlier entry.
        if name == "contexts" and name not in self.fields:
            # The host may inspect a returned Err after evaluation has ended.
            with self._runtime.activate():
                self.fields[name] = OortTuple(
                    tuple(
                        _ErrorContextValue(self.context_type, entry)
                        for entry in self.failure.contexts
                    )
                )
        return super().get(name)

    def __repr__(self) -> str:
        error = self.failure
        return f"OperationError({error.code!r}, {error.operation!r}, {error.path!r})"


def build_result_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        error_type = OortType.create_type_object(OPERATION_ERROR_NAME)
        context_type = OortType.create_type_object("<result>::ErrorContext")
        result_type = OortType.create_type_object(ATTEMPT_RESULT_NAME)

        def attempt(ctx: NativeContext, *args: OortObject) -> OortADT:
            if len(args) != 1:
                raise NativeTypeError(f"result.attempt() expects 1 callback, got {len(args)}")
            try:
                value = ctx.call(args[0], ())
            except OortOperationError as exc:
                if not isinstance(exc.catchable, OperationFailure):
                    raise
                if (
                    type(exc.thrown_value) is OperationErrorValue
                    and exc.thrown_value.type is error_type
                ):
                    return OortADT(result_type, "Err", (exc.thrown_value,))
                failure = exc.catchable
            else:
                return OortADT(result_type, "Ok", (value,))
            error = OperationErrorValue(error_type, context_type, failure)
            return OortADT(result_type, "Err", (error,))

        def propagate(ctx: NativeContext, *args: OortObject) -> None:
            if len(args) not in (1, 2):
                raise NativeTypeError(
                    f"result.propagate() expects 1 or 2 arguments, got {len(args)}"
                )
            error = args[0]
            if not isinstance(error, OperationErrorValue) or error.type is not error_type:
                raise NativeTypeError(
                    "result.propagate() expects an operation error from result.attempt()"
                )
            failure = error.failure
            if len(args) == 2:
                message = args[1]
                if not isinstance(message, OortString):
                    raise NativeTypeError("result.propagate() expects a String context message")
                failure = failure.with_context(message.value, ctx.position)
            raise OortOperationError(failure)

        env.define("attempt", OortNativeFunction(attempt, name="attempt", mode=NativeMode.CONTEXT))
        env.define(
            "propagate", OortNativeFunction(propagate, name="propagate", mode=NativeMode.CONTEXT)
        )
        return interpreter.new_module(module_name, env)
