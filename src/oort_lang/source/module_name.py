"""Default import binding shared by semantic analysis, lowering and execution."""

from pathlib import PurePosixPath


def import_binding_name(spec: str) -> str | None:
    """Use the final component unless the caller must supply an alias."""
    name = PurePosixPath(spec.replace("\\", "/")).name
    if name.lower().endswith(".ort"):
        name = name[:-4]
    return name if name.isidentifier() else None
