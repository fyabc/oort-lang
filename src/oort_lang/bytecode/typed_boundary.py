#! /usr/bin/env python

"""Object -> core calls via the Rust extension or the Python reference VM.

Both backends share B1 guards. Python copies containers here, while the Rust
adapter copies them during conversion and returns fresh boxed Oort values.
"""

from __future__ import annotations

import os
import re
from collections.abc import Callable
from importlib import import_module
from typing import TYPE_CHECKING

from ..diagnostics.runtime_errors import OortHostError, OortRuntimeError, OortTypeError
from ..hir.typed import (
    AdtType,
    ContainerType,
    IrType,
    IrTypeLike,
    adt_runtime_name,
)
from ..runtime.functions import OortNativeFunction
from ..runtime.native import NativeMode
from ..runtime.objects import (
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
from ..runtime.type_system import OortType
from ..source.source_position import SourcePosition
from .typed_artifact import encode_linked_bundle

if TYPE_CHECKING:
    from ..runtime.environment import Environment
    from ..runtime.interpreter import ASTInterpreter
    from ..runtime.native import NativeContext
    from .typed_compile import TypedProgram, TypedProto
    from .typed_vm import TypedCodeVM

_BOUNDARY_POSITION = SourcePosition.from_location(1, 0, "", filename="<boundary>")


def _position(position: SourcePosition | None) -> SourcePosition:
    return position or _BOUNDARY_POSITION


def _value_kind(value: OortObject) -> str:
    if isinstance(value, OortList):
        return "List"
    if isinstance(value, OortTuple):
        return "Tuple"
    if isinstance(value, OortSet):
        return "Set"
    if isinstance(value, OortDict):
        return "Dict"
    return value.type.name


def _guard(
    expected: IrTypeLike,
    value: OortObject,
    label: str,
    position: SourcePosition,
) -> None:
    """Recursively check one dynamic value against a typed core type."""

    def fail() -> OortTypeError:
        return OortTypeError(
            f"Boundary guard failed for {label}: expected {expected}, got {_value_kind(value)}.",
            position,
        )

    if isinstance(expected, AdtType):
        if type(value) is not OortADT or value.type.name != adt_runtime_name(expected):
            raise fail()
        return

    if isinstance(expected, ContainerType):
        if expected.kind == "List":
            if type(value) is not OortList:
                raise fail()
            for index, item in enumerate(value.value):
                _guard(expected.args[0], item, f"{label}[{index}]", position)
            return
        if expected.kind == "Tuple":
            if type(value) is not OortTuple:
                raise fail()
            if len(value.value) != len(expected.args):
                raise fail()
            for index, (item, item_type) in enumerate(zip(value.value, expected.args, strict=True)):
                _guard(item_type, item, f"{label}[{index}]", position)
            return
        if expected.kind == "Set":
            if type(value) is not OortSet:
                raise fail()
            for index, item in enumerate(value.value):
                _guard(expected.args[0], item, f"{label}{{{index}}}", position)
            return
        if expected.kind == "Dict":
            if type(value) is not OortDict:
                raise fail()
            for index, (key, item) in enumerate(value.value.items()):
                _guard(expected.args[0], key, f"{label}.key[{index}]", position)
                _guard(expected.args[1], item, f"{label}.value[{index}]", position)
            return
        raise fail()

    ok = (
        (expected is IrType.INT and type(value) is OortInt)
        or (expected is IrType.FLOAT and type(value) is OortFloat)
        or (expected is IrType.BOOL and type(value) is OortBool)
        or (expected is IrType.STRING and type(value) is OortString)
        or (expected is IrType.UNIT and type(value) is OortNull)
    )
    if not ok:
        raise fail()


def _copy_value(value: OortObject) -> OortObject:
    """Copy containers across the boundary; scalars are immutable and shared."""

    if type(value) is OortADT:
        return OortADT(
            value.type,
            value.variant,
            tuple(_copy_value(item) for item in value.values),
        )
    if type(value) is OortList:
        return OortList([_copy_value(item) for item in value.value])
    if type(value) is OortTuple:
        return OortTuple(tuple(_copy_value(item) for item in value.value))
    if type(value) is OortSet:
        return OortSet({_copy_value(item) for item in value.value})
    if type(value) is OortDict:
        return OortDict({_copy_value(key): _copy_value(item) for key, item in value.value.items()})
    if isinstance(
        value,
        (OortInt, OortFloat, OortBool, OortString, OortNull),
    ):
        return value
    raise OortTypeError(
        f"Boundary cannot copy value of type {_value_kind(value)}.",
        _BOUNDARY_POSITION,
    )


_RustFunction = Callable[[tuple[OortObject, ...]], OortObject]


def _core_error(program: TypedProgram, error: RuntimeError) -> OortRuntimeError:
    """Map the VM's logical module and 1-based location to the original source."""
    diagnostic = str(error)
    match = re.match(r"^(.+?):(\d+):(\d+): error: ", diagnostic)
    if match and program.interface is not None:
        module, line, column = match.groups()
        owners = (*program.interface.owners, program.interface.module_id)
        for owner, proto in zip(owners, (*program.functions, program.main), strict=True):
            if owner != module:
                continue
            for pos in proto.positions:
                if pos.start_line == int(line) and pos.start_column == int(column) - 1:
                    return OortRuntimeError(diagnostic[match.end() :], pos)
    return OortRuntimeError(diagnostic, _BOUNDARY_POSITION)


def _rust_exports(program: TypedProgram) -> dict[str, _RustFunction] | None:
    backend = os.environ.get("OORT_CORE_VM", "auto")
    if backend == "python":
        return None
    if backend not in {"auto", "rust"}:
        raise OortHostError("OORT_CORE_VM must be auto, python or rust.", _BOUNDARY_POSITION)
    try:
        extension = import_module("_oort_boundary")
    except ImportError as exc:
        if (
            backend == "auto"
            and isinstance(exc, ModuleNotFoundError)
            and exc.name == "_oort_boundary"
        ):
            return None
        raise OortHostError(
            f"Cannot load Rust core VM ({exc}). Build scripts/build_rust_boundary.py "
            "and add rust/target/python to PYTHONPATH.",
            _BOUNDARY_POSITION,
        ) from exc

    # Use the same nominal identity as B1, including module origin and type arguments.
    types: dict[AdtType, tuple[int, int, OortType]] = {}
    for i, proto in enumerate((*program.functions, program.main)):
        for slot, ty in enumerate(proto.types):
            if isinstance(ty, AdtType) and ty not in types:
                types[ty] = (i, slot, OortType.create_type_object(adt_runtime_name(ty)))
    try:
        return extension.load(encode_linked_bundle(program), list(types.values()))
    except RuntimeError as exc:
        raise _core_error(program, exc) from exc


class TypedBoundaryFunction(OortNativeFunction):
    """A core function exposed as a dynamic native callable."""

    def __init__(
        self,
        program: TypedProgram,
        proto: TypedProto,
        callee: TypedCodeVM | _RustFunction,
    ):
        self.program = program
        self.proto = proto
        self.callee = callee
        self.expected = tuple(proto.types[i] for i in proto.param_types)
        super().__init__(self._invoke, name=proto.name, mode=NativeMode.CONTEXT)

    def _invoke(self, context: NativeContext, *arguments: OortObject) -> OortObject:
        position = _position(context.position)
        if len(arguments) != len(self.expected):
            raise OortTypeError(
                f"Core function '{self.proto.name}' expects {len(self.expected)} "
                f"arguments, got {len(arguments)}.",
                position,
            )
        for index, (ty, arg) in enumerate(zip(self.expected, arguments, strict=True)):
            _guard(ty, arg, f"'{self.proto.name}' argument {index}", position)

        # Native exports are callables. Only the Python fallback has a VM to invoke.
        if not callable(self.callee):
            copied = [_copy_value(arg) for arg in arguments]
            result = self.callee.invoke(self.proto, copied, position)
        else:
            try:
                result = self.callee(arguments)
            except RuntimeError as exc:
                raise _core_error(self.program, exc) from exc
            except TypeError as exc:
                raise OortTypeError(f"Core function '{self.proto.name}': {exc}", position) from exc

        return_type = self.proto.types[self.proto.ret_type]
        _guard(return_type, result, f"'{self.proto.name}' return value", position)
        return result if callable(self.callee) else _copy_value(result)


def execute_core_module(
    env: Environment,
    interpreter: ASTInterpreter,
    program: TypedProgram,
    exports: tuple[str, ...],
) -> None:
    """Initialize once, then publish only root functions after successful binding."""
    with interpreter.runtime.activate():
        native = _rust_exports(program)
        vm = None
        if native is None:
            from .typed_vm import TypedCodeVM

            vm = TypedCodeVM(interpreter)
            vm.run(program)
        protos = {proto.name: proto for proto in program.functions}
        bindings = {}
        for name in exports:
            proto = protos.get(name)
            callee = vm if native is None else native.get(name)
            if proto is None or callee is None:
                raise OortTypeError(
                    f"Core function export '{name}' is missing from the linked program.",
                    _BOUNDARY_POSITION,
                )
            bindings[name] = TypedBoundaryFunction(program, proto, callee)
        for name, binding in bindings.items():
            env.define(name, binding)


__all__ = ["TypedBoundaryFunction", "execute_core_module"]
