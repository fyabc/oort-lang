"""Optional CommonMark parser. Rendering and publication policy belong to callers."""

from importlib import import_module

from ...diagnostics.runtime_errors import OortOperationError
from ..functions import OortNativeFunction
from ..native import NativeContext, NativeMode, NativeTypeError
from ..objects import OortModule, OortString, wrap_value


def _token(token):
    return {
        "type": token.type,
        "tag": token.tag,
        "nesting": token.nesting,
        "block": token.block,
        "hidden": token.hidden,
        "attrs": {key: str(value) for key, value in token.attrItems()},
        "content": token.content,
        "info": token.info,
        "children": [_token(child) for child in token.children or ()],
    }


def _parse(ctx: NativeContext, *args):
    if len(args) != 1 or not isinstance(args[0], OortString):
        raise NativeTypeError("markdown.parse() expects one String")
    try:
        parser = import_module("markdown_it").MarkdownIt("commonmark", {"html": False})
        tokens = parser.enable("table").parse(args[0].value)
        return wrap_value([_token(token) for token in tokens])
    except ImportError as exc:
        raise OortOperationError.at(
            "markdown.parse requires markdown-it-py",
            ctx.position,
            code="markdown.unavailable",
            operation="markdown.parse",
            path="",
        ) from exc
    except (ValueError, RecursionError) as exc:
        raise OortOperationError.at(
            str(exc), ctx.position, code="markdown.parse", operation="markdown.parse", path=""
        ) from exc


def build_markdown_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        env.define("parse", OortNativeFunction(_parse, name="parse", mode=NativeMode.CONTEXT))
        return interpreter.new_module(module_name, env)
