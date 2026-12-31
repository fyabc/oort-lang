"""Line-oriented text differences for object programs."""

from difflib import unified_diff

from ..functions import OortNativeFunction
from ..native import NativeTypeError
from ..objects import OortModule


def _unified(*args):
    if len(args) != 4 or not all(isinstance(arg, str) for arg in args):
        raise NativeTypeError("diff.unified() expects four Strings")
    old, new, source, target = args
    return "".join(unified_diff(old.splitlines(True), new.splitlines(True), source, target))


def build_diff_module(interpreter, module_name: str) -> OortModule:
    with interpreter.runtime.activate():
        env = interpreter.create_module_env(module_name)
        env.define("unified", OortNativeFunction(_unified, name="unified"))
        return interpreter.new_module(module_name, env)
