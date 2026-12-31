#! /usr/bin/env python

"""Object -> core calls via the Rust extension or the Python reference VM.

Both backends share B1 guards. Python copies containers here, while the Rust
adapter copies them during conversion and returns fresh boxed Oort values.
"""

from __future__ import annotations

import os
import re
import threading
from collections import deque
from collections.abc import Callable
from functools import partial
from importlib import import_module
from typing import TYPE_CHECKING

from ..diagnostics.runtime_errors import OortHostError, OortRuntimeError, OortTypeError
from ..hir.typed import (
    AdtDecl,
    AdtType,
    ContainerType,
    IrType,
    IrTypeLike,
    adt_runtime_name,
)
from ..runtime.adt import copy_boundary_value
from ..runtime.functions import OortNativeFunction
from ..runtime.native import NativeMode, NativeTypeError, NativeValueError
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
from ..source.prelude import CORE_PRELUDE_ORIGIN
from ..source.source_position import SourcePosition
from .typed_artifact import build_typed_program_exports, encode_linked_bundle

if TYPE_CHECKING:
    from ..hir.typed_link import TypedUnit
    from ..runtime.environment import Environment
    from ..runtime.interpreter import ASTInterpreter
    from ..runtime.native import NativeContext
    from .typed_cache import TypedArtifactCache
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


def _declarations(ty: IrTypeLike, origins: dict[str, str]) -> tuple[tuple[str, str], ...]:
    if isinstance(ty, IrType):
        return ()
    nested = tuple(key for arg in ty.args for key in _declarations(arg, origins))
    if isinstance(ty, AdtType):
        return ((origins[ty.origin], ty.name), *nested)
    return nested


def _detail_problem(root: AdtDecl, declarations: dict[tuple[str, str], AdtDecl]) -> str | None:
    """Check every reachable branch, including those absent from the current value."""
    pending = [root]
    seen = set()
    while pending:
        decl = pending.pop()
        key = (decl.origin, decl.name)
        if key in seen:
            continue
        seen.add(key)
        for ctor in decl.constructors:
            label = f"{decl.name}.{ctor.name}"
            if len(ctor.payload) != ctor.arity:
                return f"{label} has incomplete field types"
            fields = list(ctor.payload)
            while fields:
                ty = fields.pop()
                if ty in (IrType.INT, IrType.FLOAT, IrType.BOOL, IrType.STRING, IrType.UNIT):
                    continue
                if isinstance(ty, ContainerType) and ty.kind == "Tuple":
                    fields.extend(ty.args)
                    continue
                if isinstance(ty, AdtType) and not ty.args:
                    child = declarations.get((ty.origin, ty.name))
                    if child is not None:
                        pending.append(child)
                        continue
                return f"{label} contains unsupported field type {ty}"
    return None


def _boundary_types(program: TypedProgram, origins: dict[str, str]) -> dict[AdtType, OortType]:
    # Only detached identities and eligibility cross into the VM.
    declarations = {
        (decl.origin, decl.name): decl
        for decl in program.adt_decls
        if decl.origin != CORE_PRELUDE_ORIGIN
    }
    types = {}
    for proto in (*program.functions, program.main):
        for ty in proto.types:
            if not isinstance(ty, AdtType) or ty in types:
                continue
            cls = OortType.create_type_object(adt_runtime_name(ty))
            cls.adt_declarations = _declarations(ty, origins)
            decl = declarations.get((ty.origin, ty.name))
            if decl is not None and not ty.args:
                cls.detail_problem = _detail_problem(decl, declarations)
            types[ty] = cls
    return types


def _guard(
    expected: IrTypeLike,
    value: OortObject,
    label: str,
    position: SourcePosition,
    origins: dict[str, str],
) -> None:
    """Recursively check one dynamic value against a typed core type."""

    def fail() -> OortTypeError:
        return OortTypeError.fault(
            f"Boundary guard failed for {label}: expected {expected}, got {_value_kind(value)}.",
            position,
            code="fault.contract",
        )

    if isinstance(expected, AdtType):
        if (
            type(value) is not OortADT
            or value.type.name != adt_runtime_name(expected)
            or value.type.adt_declarations != _declarations(expected, origins)
        ):
            raise fail()
        return

    if isinstance(expected, ContainerType):
        if expected.kind == "List":
            if type(value) is not OortList:
                raise fail()
            for index, item in enumerate(value.value):
                _guard(expected.args[0], item, f"{label}[{index}]", position, origins)
            return
        if expected.kind == "Tuple":
            if type(value) is not OortTuple:
                raise fail()
            if len(value.value) != len(expected.args):
                raise fail()
            for index, (item, item_type) in enumerate(zip(value.value, expected.args, strict=True)):
                _guard(item_type, item, f"{label}[{index}]", position, origins)
            return
        if expected.kind == "Set":
            if type(value) is not OortSet:
                raise fail()
            for index, item in enumerate(value.value):
                _guard(expected.args[0], item, f"{label}{{{index}}}", position, origins)
            return
        if expected.kind == "Dict":
            if type(value) is not OortDict:
                raise fail()
            for index, (key, item) in enumerate(value.value.items()):
                _guard(expected.args[0], key, f"{label}.key[{index}]", position, origins)
                _guard(expected.args[1], item, f"{label}.value[{index}]", position, origins)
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


_RustFunction = Callable[[tuple[OortObject, ...]], OortObject]


class _NativeExports(threading.local):
    """Keep PyO3's unsendable functions on the thread that loaded their VM."""

    def __init__(self) -> None:
        self.functions: dict[object, _RustFunction] = {}
        self.pending: deque[object] = deque()

    def drain(self) -> None:
        while self.pending:
            self.functions.pop(self.pending.popleft(), None)


_native = _NativeExports()


class _NativeExport:
    """GC may collect the Oort environment on a parser I/O thread."""

    def __init__(self, function: _RustFunction) -> None:
        self.key = object()
        self.pending = _native.pending
        _native.functions[self.key] = function

    def __call__(self, arguments: tuple[OortObject, ...]) -> OortObject:
        if self.pending is not _native.pending:
            raise OortHostError("Core function called from another thread.", _BOUNDARY_POSITION)
        _native.drain()
        return _native.functions[self.key](arguments)

    def __del__(self) -> None:
        # Foreign threads can only enqueue an opaque token. Even if the owner
        # exits first, its local dictionary owns every actual native reference.
        if self.pending is _native.pending:
            _native.functions.pop(self.key, None)
        else:
            self.pending.append(self.key)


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


def _rust_loader() -> Callable | None:
    """Resolve the requested backend without running the module initializer."""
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

    load = getattr(extension, "load", None)
    if not callable(load):
        raise OortHostError("Rust core VM has no load function.", _BOUNDARY_POSITION)
    return load


def _rust_exports(
    program: TypedProgram, adt_types: dict[AdtType, OortType], load: Callable
) -> dict[str, _RustFunction]:
    # Use the same nominal identity as B1, including module origin and type arguments.
    types: dict[AdtType, tuple[int, int, OortType]] = {}
    for i, proto in enumerate((*program.functions, program.main)):
        for slot, ty in enumerate(proto.types):
            if isinstance(ty, AdtType) and ty not in types:
                types[ty] = (i, slot, adt_types[ty])
    try:
        _native.drain()
        functions = load(encode_linked_bundle(program), list(types.values()))
        return {name: _NativeExport(fn) for name, fn in functions.items()}
    except RuntimeError as exc:
        raise _core_error(program, exc) from exc


class TypedBoundaryFunction(OortNativeFunction):
    """A core function exposed as a dynamic native callable."""

    def __init__(
        self,
        program: TypedProgram,
        proto: TypedProto,
        callee: TypedCodeVM | _RustFunction,
        origins: dict[str, str],
    ):
        self.program = program
        self.proto = proto
        self.callee = callee
        self.origins = origins
        self.expected = tuple(proto.types[i] for i in proto.param_types)
        super().__init__(self._invoke, name=proto.name, mode=NativeMode.CONTEXT)

    def _invoke(self, context: NativeContext, *arguments: OortObject) -> OortObject:
        position = _position(context.position)
        if len(arguments) != len(self.expected):
            raise OortTypeError.fault(
                f"Core function '{self.proto.name}' expects {len(self.expected)} "
                f"arguments, got {len(arguments)}.",
                position,
                code="fault.contract",
            )
        for index, (ty, arg) in enumerate(zip(self.expected, arguments, strict=True)):
            _guard(ty, arg, f"'{self.proto.name}' argument {index}", position, self.origins)

        # Until F5, only argument guards are classified on the caller's side.
        try:
            return self._invoke_core(arguments, position)
        except OortRuntimeError as error:
            error.catchable = None
            if error.position is not None and error.position.filename != position.filename:
                error.add_traceback(f"Called core function '{self.proto.name}' here.", position)
            raise
        except NativeTypeError as exc:
            raise OortTypeError(str(exc), position) from exc
        except NativeValueError as exc:
            raise OortRuntimeError(str(exc), position) from exc

    def _invoke_core(
        self, arguments: tuple[OortObject, ...], position: SourcePosition
    ) -> OortObject:
        # Native exports are callables. Only the Python fallback has a VM to invoke.
        if not callable(self.callee):
            copied = [copy_boundary_value(arg, _BOUNDARY_POSITION) for arg in arguments]
            result = self.callee.invoke(self.proto, copied, position)
        else:
            try:
                result = self.callee(arguments)
            except RuntimeError as exc:
                raise _core_error(self.program, exc) from exc
            except TypeError as exc:
                raise OortTypeError(f"Core function '{self.proto.name}': {exc}", position) from exc

        return_type = self.proto.types[self.proto.ret_type]
        _guard(return_type, result, f"'{self.proto.name}' return value", position, self.origins)
        return result if callable(self.callee) else copy_boundary_value(result, _BOUNDARY_POSITION)


def prepare_core_module(
    interpreter: ASTInterpreter,
    units: tuple[TypedUnit, ...],
    cache: TypedArtifactCache | None,
) -> Callable[[Environment], None]:
    """Link now, but leave top-level effects in the original import order."""
    program, exports = build_typed_program_exports(units, cache)
    origins = {
        unit.module_id: str(unit.path) if unit.path else unit.ast.position.filename
        for unit in units
    }
    origins[CORE_PRELUDE_ORIGIN] = CORE_PRELUDE_ORIGIN
    load = _rust_loader()
    if load is None:
        try:
            from .typed_vm import TypedCodeVM
        except ImportError as exc:
            raise OortHostError(f"Cannot load Python core VM ({exc}).", _BOUNDARY_POSITION) from exc
        backend: TypedCodeVM | Callable = TypedCodeVM(interpreter)
    else:
        backend = load
    return partial(_initialize_core, interpreter, program, exports, origins, backend)


def _initialize_core(
    interpreter: ASTInterpreter,
    program: TypedProgram,
    exports: tuple[str, ...],
    origins: dict[str, str],
    backend: TypedCodeVM | Callable,
    env: Environment,
) -> None:
    """Publish only root functions after successful initialization."""
    with interpreter.runtime.activate():
        adt_types = _boundary_types(program, origins)
        if callable(backend):
            native = _rust_exports(program, adt_types, backend)
        else:
            backend.run(program, adt_types=adt_types)
            native = None
        protos = {proto.name: proto for proto in program.functions}
        bindings = {}
        for name in exports:
            proto = protos.get(name)
            callee = backend if native is None else native.get(name)
            if proto is None or callee is None:
                raise OortTypeError(
                    f"Core function export '{name}' is missing from the linked program.",
                    _BOUNDARY_POSITION,
                )
            bindings[name] = TypedBoundaryFunction(program, proto, callee, origins)
        for name, binding in bindings.items():
            env.define(name, binding)


__all__ = ["TypedBoundaryFunction", "prepare_core_module"]
