"""Default import binding shared by semantic analysis, lowering and execution."""

from dataclasses import dataclass
from importlib import resources
from pathlib import PurePosixPath


@dataclass(frozen=True)
class SourceModule:
    """A packaged standard library, distinct from any project file or host factory."""

    name: str
    package: str
    resource: str
    dialects: tuple[str, ...]
    exports: tuple[tuple[str, str], ...]
    definition: str = "oort-core"

    @property
    def module_id(self) -> str:
        # A normalized relative file ID never contains an empty path component.
        return self.name.replace("/", "//", 1)

    def read_source(self) -> str:
        root = resources.files(self.package)
        return root.joinpath(*self.resource.split("/")).read_bytes().decode("utf-8-sig")


def import_binding_name(spec: str) -> str | None:
    """Use the final component unless the caller must supply an alias."""
    name = PurePosixPath(spec.replace("\\", "/")).name
    if name.lower().endswith(".ort"):
        name = name[:-4]
    return name if name.isidentifier() else None
