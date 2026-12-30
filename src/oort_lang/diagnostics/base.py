#! /usr/bin/env python

from dataclasses import dataclass

from ..source.source_position import AbstractSourcePosition, SourcePosition, SourceSpan


@dataclass(frozen=True, slots=True)
class ErrorContext:
    """One explicit annotation, independent of the active call stack."""

    message: str
    position: SourceSpan | None


class OortException(Exception):
    # Internal error categories may share an existing user-facing diagnostic.
    diagnostic_name: str | None = None
    contexts: tuple[ErrorContext, ...] = ()
    # Per-propagation notes never enter the saved value's explicit contexts.
    notes: tuple[ErrorContext, ...] = ()

    def __init__(self, msg: str, position: AbstractSourcePosition | None, recoverable: bool = True):
        self.msg = msg
        self.position = position
        self.recoverable: bool = recoverable
        self.traceback: list[tuple[str, SourcePosition]] = []

    def add_traceback(self, note: str, position: SourcePosition):
        self.traceback.append((note, position))


class OortSyntaxError(OortException):
    pass


class OortSyntaxWarning(OortException):
    pass
