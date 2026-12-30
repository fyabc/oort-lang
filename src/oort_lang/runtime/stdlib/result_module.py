"""Protected object calls. Only a marked operation failure becomes an Err."""

from ...diagnostics.runtime_errors import OortOperationError, OperationFailure
from ..functions import OortNativeFunction
from ..native import NativeContext, NativeMode
from ..objects import OortADT, OortModule, OortNativeMixin, OortObject, wrap_value
from ..type_system import OortType

# Use the prelude declaration with two private, fully qualified arguments.
# Neither argument is a wildcard when a value is passed back to core.
_ERROR_NAME = "<result>::OperationError"
_RESULT_NAME = f"<core-prelude>::Result[<object>::Dynamic, {_ERROR_NAME}]"


class _OperationErrorValue(OortNativeMixin):
    """Read-only Oort payload, detached from the exception and its frames."""

    def __init__(self, error_type: OortType, failure: OperationFailure):
        super().__init__(error_type)
        self.failure = failure
        self.fields = {
            name: wrap_value(getattr(failure, name))
            for name in ("code", "message", "operation", "path", "filename", "line", "column")
        }

    def __repr__(self) -> str:
        error = self.failure
        return f"OperationError({error.code!r}, {error.operation!r}, {error.path!r})"


def build_result_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        error_type = OortType.create_type_object(_ERROR_NAME)
        result_type = OortType.create_type_object(_RESULT_NAME)
        result_type.adt_variants = {"Ok": 1, "Err": 1}

        def attempt(ctx: NativeContext, *args: OortObject) -> OortADT:
            if len(args) != 1:
                raise TypeError(f"result.attempt() expects 1 callback, got {len(args)}")
            try:
                value = ctx.call(args[0], ())
            except OortOperationError as exc:
                failure = exc.failure
            else:
                return OortADT(result_type, "Ok", (value,))
            return OortADT(result_type, "Err", (_OperationErrorValue(error_type, failure),))

        def propagate(*args: OortObject) -> None:
            if len(args) != 1:
                raise TypeError(f"result.propagate() expects 1 operation error, got {len(args)}")
            error = args[0]
            if not isinstance(error, _OperationErrorValue) or error.type is not error_type:
                raise TypeError(
                    "result.propagate() expects an operation error from result.attempt()"
                )
            raise OortOperationError.from_failure(error.failure)

        env.define("attempt", OortNativeFunction(attempt, name="attempt", mode=NativeMode.CONTEXT))
        env.define(
            "propagate", OortNativeFunction(propagate, name="propagate", mode=NativeMode.VALUE)
        )
        return interpreter.new_module(module_name, env)
