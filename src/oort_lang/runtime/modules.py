#! /usr/bin/env python

"""Module resolution, loading and caching for the runtime backends."""

from __future__ import annotations

import dataclasses
import re
from enum import Enum, auto
from pathlib import Path, PurePosixPath
from typing import TYPE_CHECKING

from ..ast import nodes
from ..diagnostics.runtime_errors import OortImportError, OortRuntimeError
from ..parser.dialect import DEFAULT_DIALECT_NAME
from ..source.module_name import SourceModule, import_binding_name
from .functions import OortCallableMixin
from .objects import OortModule, OortObject
from .stdlib import STANDARD_MODULES, MixedModule, StandardModule

if TYPE_CHECKING:
    from collections.abc import Callable, Iterable, Sequence

    from ..source.source_position import SourcePosition
    from .environment import Environment


ResolvedModule = Path | StandardModule | SourceModule | MixedModule


def _split_spec(spec: str) -> PurePosixPath:
    """Normalize module separators without touching the host filesystem."""
    return PurePosixPath(spec.replace("\\", "/"))


def _with_extension(spec: str, position: SourcePosition) -> str:
    """Return the module filename, appending `.ort` only when it is omitted."""
    suffix = _split_spec(spec).suffix
    if suffix and suffix.lower() != ".ort":
        raise OortImportError(
            f"Module path {spec!r} must use the .ort extension or none.", position
        )
    return spec if suffix else spec + ".ort"


def _is_relative_spec(spec: str) -> bool:
    normalized = spec.replace("\\", "/")
    return normalized.startswith(("./", "../"))


def resolve_module(
    spec: str,
    *,
    importer_dir: Path,
    entry_dir: Path,
    search_paths: Sequence[Path],
    position: SourcePosition,
    dialect_name: str,
) -> ResolvedModule:
    """Classify before path normalization: ./std/x is a file, std/x never is."""
    if spec.startswith(("std/", "std\\")):
        if not re.fullmatch(r"std(?:/[a-z][a-z0-9_]*)+", spec):
            raise OortImportError(
                f"Invalid standard library path {spec!r}. "
                "Use lowercase names separated by '/' without a file extension.",
                position,
            )
        module = STANDARD_MODULES.get(spec)
        if module is None:
            raise OortImportError(f"Unknown standard library module {spec!r}.", position)
        if module.name != spec:
            raise OortImportError(f"Invalid standard library registration for {spec!r}.", position)
        if isinstance(module, MixedModule):
            try:
                module.validate()
            except ValueError as exc:
                raise OortImportError(f"Invalid mixed module {spec!r}: {exc}.", position) from exc
        if dialect_name not in module.dialects:
            raise OortImportError(
                f"Standard library module {spec!r} is not available in {dialect_name}.", position
            )
        return module

    if not spec:
        raise OortImportError("Module path cannot be empty.", position)
    if Path(spec).is_absolute() or _split_spec(spec).is_absolute():
        raise OortImportError(
            f"Absolute module paths are not supported: {spec!r}. "
            "Use a relative path or add a search directory with --module-path.",
            position,
        )

    filename = _with_extension(spec, position)

    if _is_relative_spec(spec):
        candidates = [importer_dir / filename]
    else:
        candidates = [entry_dir / filename]
        candidates.extend(root / filename for root in search_paths)

    seen: set[Path] = set()
    for candidate in candidates:
        candidate = candidate.resolve()
        if candidate in seen:
            continue
        seen.add(candidate)
        if candidate.is_dir():
            raise OortImportError(f"Directory modules are not supported: {candidate}.", position)
        if candidate.is_file():
            return candidate

    searched = ", ".join(str(candidate.resolve()) for candidate in candidates)
    raise OortImportError(f"Cannot find module {spec!r}. Searched: {searched}.", position)


def derive_binding_name(spec: str, position: SourcePosition) -> str:
    """Derive the default local name for `import "<spec>"`."""
    name = import_binding_name(spec)
    if name is None:
        raise OortImportError(
            f"Cannot derive a binding name from module path {spec!r}; "
            "use 'as <name>' to choose one.",
            position,
        )
    return name


class ModuleState(Enum):
    LOADING = auto()
    LOADED = auto()
    FAILED = auto()


@dataclasses.dataclass(frozen=True)
class CompiledModule:
    """A compiled module AST together with the dialect it resolved."""

    ast: nodes.ModuleNode
    dialect_name: str


@dataclasses.dataclass
class ModuleRecord:
    path: Path
    env: Environment
    module: OortModule | None = None
    state: ModuleState = ModuleState.LOADING


@dataclasses.dataclass
class ImportFrame:
    path: Path | None
    directory: Path
    display: str
    dialect_name: str = DEFAULT_DIALECT_NAME


class ModuleLoader:
    """Load and cache Oort modules for one interpreter session."""

    def __init__(
        self,
        *,
        compile_module: Callable[[Path], CompiledModule | None],
        execute_module: Callable[[nodes.ModuleNode, Environment], OortObject],
        make_environment: Callable[[str], Environment],
        make_module: Callable[[str, Environment], OortModule],
        entry_dir: Path,
        search_paths: Sequence[Path] = (),
        load_standard: Callable[[StandardModule], OortModule] | None = None,
        compile_source: Callable[[SourceModule, SourcePosition], nodes.ModuleNode] | None = None,
        prepare_core_module: Callable[
            [nodes.ModuleNode, Path | SourceModule], Callable[[Environment], None]
        ]
        | None = None,
    ):
        self._compile_module = compile_module
        self._execute_module = execute_module
        self._prepare_core_module = prepare_core_module
        self._prepared: dict[Path | SourceModule, CompiledModule] = {}
        self._initializers: dict[Path | SourceModule, Callable[[Environment], None]] = {}
        self._resolved: dict[tuple[Path, str], ResolvedModule] = {}
        self._make_environment = make_environment
        self._make_module = make_module
        self.entry_dir = entry_dir.resolve()
        self.search_paths = tuple(path.resolve() for path in search_paths)
        self._load_standard = load_standard
        self._compile_source = compile_source
        self._standard_cache: dict[tuple[str, str], OortModule] = {}
        self._mixed_states: dict[tuple[str, str], ModuleState] = {}
        self._records: dict[Path, ModuleRecord] = {}
        self._frames: list[ImportFrame] = []

    def execute_entry(
        self,
        ast: nodes.ModuleNode,
        env: Environment,
        path: Path | None = None,
        dialect_name: str = DEFAULT_DIALECT_NAME,
    ) -> OortObject:
        """Execute the entry module, registering it for cycle diagnostics."""
        key = path.resolve() if path is not None else None
        if key is not None:
            self._records[key] = ModuleRecord(path=key, env=env)

        frame = ImportFrame(
            path=key,
            directory=key.parent if key is not None else self.entry_dir,
            display=self._display(key) if key is not None else "<entry>",
            dialect_name=dialect_name,
        )
        self._frames.append(frame)
        try:
            if dialect_name == "oort-object":
                self._preflight(ast, frame.directory)
            result = self._execute_module(ast, env)
        except BaseException:
            if key is not None:
                self._records.pop(key, None)
            raise
        else:
            if key is not None:
                self._records[key].state = ModuleState.LOADED
            return result
        finally:
            self._frames.pop()
            self._prepared.clear()
            self._resolved.clear()
            self._initializers.clear()

    def _resolve(
        self, spec: str, directory: Path, dialect: str, position: SourcePosition
    ) -> ResolvedModule:
        if dialect == "oort-object" and (directory, spec) in self._resolved:
            return self._resolved[directory, spec]
        return resolve_module(
            spec,
            importer_dir=directory,
            entry_dir=self.entry_dir,
            search_paths=self.search_paths,
            position=position,
            dialect_name=dialect,
        )

    def _compile_dependency(
        self, path: Path | SourceModule, spec: str, position: SourcePosition
    ) -> CompiledModule:
        if isinstance(path, SourceModule):
            if self._compile_source is None:
                raise OortImportError(f"No source library loader for {spec!r}.", position)
            return CompiledModule(self._compile_source(path, position), path.definition)
        compiled = self._compile_module(path)
        if compiled is None:
            raise OortImportError(
                f"Failed to import module {spec!r}: compilation failed.", position
            )
        return compiled

    def _preflight(self, ast: nodes.ModuleNode, directory: Path) -> None:
        """Check all reachable object imports without running any module body."""
        for stmt in ast.body.statements:
            if not isinstance(stmt, (nodes.ImportStmt, nodes.ImportFromStmt)):
                continue
            spec, position = stmt.module_path, stmt.position
            path = self._resolve(spec, directory, "oort-object", position)
            self._resolved[directory, spec] = path
            if isinstance(path, StandardModule):
                continue
            mixed = path if isinstance(path, MixedModule) else None
            if isinstance(path, MixedModule):
                if self._load_standard is None:
                    raise OortImportError(f"No host loader for {spec!r}.", position)
                path = path.source
            if isinstance(path, SourceModule):
                if isinstance(stmt, nodes.ImportFromStmt):
                    exports = {name for name, _ in path.exports}
                    if mixed:
                        exports.update(name for name, _ in mixed.host_exports)
                    missing = [name for name in stmt.names if name not in exports]
                    if missing:
                        names = ", ".join(repr(name) for name in missing)
                        raise OortImportError(f"Module {spec!r} does not export {names}.", position)
                if ("oort-object", path.name) in self._standard_cache:
                    continue
            elif path in self._records:
                continue
            # Mark before descending. The import stack diagnoses cycles on initialization.
            if path in self._prepared:
                continue
            compiled = self._compile_dependency(path, spec, position)
            self._prepared[path] = compiled
            if isinstance(path, Path) and compiled.dialect_name == "oort-object":
                self._preflight(compiled.ast, path.parent)
                continue
            # The typed linker checks all core dependencies transitively.
            if self._prepare_core_module is None:
                raise OortImportError(f"No core boundary for {spec!r}.", position)
            try:
                self._initializers[path] = self._prepare_core_module(compiled.ast, path)
            except OortRuntimeError as exc:
                if not mixed:
                    raise
                raise OortImportError(
                    f"Cannot prepare core functions for {spec!r}: {exc.msg}", position
                ) from exc

    def _run_core(self, ast: nodes.ModuleNode, path: Path | SourceModule, env: Environment) -> None:
        assert self._prepare_core_module is not None
        initialize = self._initializers.pop(path, None) or self._prepare_core_module(ast, path)
        initialize(env)

    def import_module(self, spec: str, position: SourcePosition) -> OortModule:
        """An error escaping initialization is never recoverable by the importer."""
        try:
            return self._load_module(spec, position)
        except OortRuntimeError as error:
            # Preserve the original diagnostic, including the failing module's location.
            error.catchable = None
            raise

    def _load_source(
        self, module: MixedModule | SourceModule, dialect: str, position: SourcePosition
    ) -> OortModule:
        """Build in a private environment, then publish the complete namespace."""
        key = dialect, module.name
        if key in self._standard_cache:
            return self._standard_cache[key]
        if key in self._mixed_states:
            loading = self._mixed_states[key] is ModuleState.LOADING
            reason = "is initializing" if loading else "failed to initialize"
            raise OortImportError(f"Mixed module {module.name!r} {reason}.", position)
        if isinstance(module, MixedModule):
            self._mixed_states[key] = ModuleState.LOADING
        try:
            result = self._initialize_source(module, dialect, position)
        except BaseException:
            if isinstance(module, MixedModule):
                self._mixed_states[key] = ModuleState.FAILED
            raise
        self._standard_cache[key] = result
        self._mixed_states.pop(key, None)
        return result

    def _initialize_source(
        self, module: MixedModule | SourceModule, dialect: str, position: SourcePosition
    ) -> OortModule:
        path = module.source if isinstance(module, MixedModule) else module
        compiled = self._prepared.pop(path, None) or self._compile_dependency(
            path, path.name, position
        )
        env = self._make_environment(path.name)
        if dialect == path.definition:
            self._execute_module(compiled.ast, env)
        elif dialect == "oort-object" and self._prepare_core_module is not None:
            try:
                self._run_core(compiled.ast, path, env)
            except OortRuntimeError as exc:
                if not isinstance(module, MixedModule):
                    raise
                raise OortImportError(
                    f"Cannot initialize core functions for {path.name!r}: {exc.msg}", position
                ) from exc
        else:
            raise OortImportError(f"No core boundary for {path.name!r}.", position)
        if isinstance(module, MixedModule):
            # Erased core functions close over prelude bindings. Keep them in the
            # original environment and publish only the checked interface.
            public = self._make_environment(path.name)
            for name, _ in path.exports:
                binding = env.values.get(name)
                if binding is None or not isinstance(binding.value, OortCallableMixin):
                    raise OortImportError(
                        f"Invalid core export {name!r} for {path.name!r}.", position
                    )
                public.define(name, binding.value)
            if dialect == "oort-object":
                if env.values.keys() != public.values.keys():
                    raise OortImportError(f"Core export mismatch for {path.name!r}.", position)
                self._add_host_exports(module, public, position)
            env = public
        return self._make_module(path.name, env)

    def _add_host_exports(
        self, module: MixedModule, env: Environment, position: SourcePosition
    ) -> None:
        if self._load_standard is None:
            raise OortImportError(f"No host loader for {module.name!r}.", position)
        try:
            host = self._load_standard(module.host)
        except Exception as exc:
            raise OortImportError(
                f"Host factory for {module.name!r} failed: {exc}", position
            ) from exc
        if not isinstance(host, OortModule) or host.module_name != module.name:
            raise OortImportError(f"Invalid host module for {module.name!r}.", position)
        actual = {
            name: "function" if isinstance(entry.value, OortCallableMixin) else "constant"
            for name, entry in host.env.values.items()
        }
        expected = dict(module.host_exports)
        if actual != expected:
            raise OortImportError(
                f"Host export mismatch for {module.name!r}: expected {expected}, got {actual}.",
                position,
            )
        for name, entry in host.env.values.items():
            if entry.mutable or not isinstance(entry.value, OortObject):
                raise OortImportError(
                    f"Invalid host binding {name!r} in {module.name!r}.", position
                )
            env.define(name, entry.value)

    def _load_module(self, spec: str, position: SourcePosition) -> OortModule:
        importer_frame = self._frames[-1] if self._frames else None
        importer_dir = importer_frame.directory if importer_frame else self.entry_dir
        importer_dialect = importer_frame.dialect_name if importer_frame else DEFAULT_DIALECT_NAME
        path = self._resolve(spec, importer_dir, importer_dialect, position)
        if isinstance(path, (MixedModule, SourceModule)):
            return self._load_source(path, importer_dialect, position)
        if isinstance(path, StandardModule):
            if self._load_standard is None:
                raise OortImportError(f"No standard library loader for {spec!r}.", position)
            key = importer_dialect, path.name
            if key not in self._standard_cache:
                self._standard_cache[key] = self._load_standard(path)
            return self._standard_cache[key]

        record = self._records.get(path)
        if record is not None:
            if record.state is ModuleState.LOADING:
                raise OortImportError(self._cycle_message(path), position)
            if record.state is ModuleState.FAILED:
                raise OortImportError(f"Module {spec!r} failed to initialize.", position)
            assert record.module is not None
            return record.module

        env = self._make_environment(self._module_name(path))
        record = ModuleRecord(path=path, env=env)
        self._records[path] = record

        frame = ImportFrame(
            path=path,
            directory=path.parent,
            display=self._display(path),
            dialect_name=importer_dialect,
        )
        self._frames.append(frame)
        try:
            self._initialize_module(record, spec, position, frame)
        except KeyboardInterrupt:
            # The user aborted initialization; drop the half-built record so a
            # retry (notably from the REPL) can load the module again.
            self._records.pop(path, None)
            raise
        except BaseException:
            record.state = ModuleState.FAILED
            raise
        else:
            record.module = self._make_module(self._module_name(path), env)
            record.state = ModuleState.LOADED
            return record.module
        finally:
            self._frames.pop()

    def _initialize_module(
        self,
        record: ModuleRecord,
        spec: str,
        position: SourcePosition,
        frame: ImportFrame,
    ) -> None:
        """Compile and execute a module body, or raise an import diagnostic."""
        compiled = self._prepared.pop(record.path, None) or self._compile_dependency(
            record.path, spec, position
        )
        if compiled.dialect_name != frame.dialect_name:
            if (
                frame.dialect_name == "oort-object"
                and compiled.dialect_name == "oort-core"
                and self._prepare_core_module is not None
            ):
                # B1: object -> core is the supported boundary direction.
                frame.dialect_name = compiled.dialect_name
                self._run_core(compiled.ast, record.path, record.env)
                return
            raise OortImportError(
                f"Cannot import a {compiled.dialect_name!r} module from an "
                f"{frame.dialect_name!r} module; cross-dialect imports require "
                f"an explicit FFI boundary.",
                position,
            )
        frame.dialect_name = compiled.dialect_name
        self._execute_module(compiled.ast, record.env)

    def import_names(
        self,
        spec: str,
        names: Iterable[str],
        position: SourcePosition,
    ) -> tuple[OortModule, dict[str, OortObject]]:
        """Load a module and return it with the requested exported values."""
        module = self.import_module(spec, position)
        requested = list(names)
        missing = [name for name in requested if not module.has(name)]
        if missing:
            joined = ", ".join(repr(name) for name in missing)
            raise OortImportError(f"Module {spec!r} does not export {joined}.", position)

        values: dict[str, OortObject] = {}
        for name in requested:
            value = module.get(name)
            assert value is not None
            values[name] = value
        return module, values

    def binding_name(self, spec: str, position: SourcePosition) -> str:
        return derive_binding_name(spec, position)

    def _module_name(self, path: Path) -> str:
        relative = self._relative(path)
        if relative.lower().endswith(".ort"):
            relative = relative[: -len(".ort")]
        return relative

    def _display(self, path: Path) -> str:
        return self._relative(path)

    def _relative(self, path: Path) -> str:
        try:
            return path.resolve().relative_to(self.entry_dir).as_posix()
        except ValueError:
            return path.name

    def _cycle_message(self, target: Path) -> str:
        start = next(
            (index for index, frame in enumerate(self._frames) if frame.path == target),
            0,
        )
        chain = [frame.display for frame in self._frames[start:]]
        chain.append(self._display(target))
        return "Circular import detected: " + " -> ".join(chain) + "."
