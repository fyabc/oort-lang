"""Construct immutable application errors without starting an unwind."""

from ...source.source_position import SourceSpan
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
from .result_module import OperationErrorValue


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
            ):
                raise NativeTypeError(
                    "errors.application() cause must be an operation or application error"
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
