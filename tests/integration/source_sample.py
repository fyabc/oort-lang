"""Test-only source registration shared by integration suites."""

from oort_lang.runtime.functions import OortNativeFunction
from oort_lang.runtime.objects import OortInt
from oort_lang.runtime.stdlib import MixedModule, StandardModule
from oort_lang.source.module_name import SourceModule

RATIO = SourceModule(
    "std/integer",
    "tests",
    "assets/ratio.ort",
    ("oort-core", "oort-object"),
    (("round_div_even", "(Int, Int) -> Option[Int]"),),
)


def mixed_sample(source, calls):
    def factory(interpreter, name):
        calls.append(name)
        with interpreter.runtime.activate():
            env = interpreter.create_module_env(name)
            env.define("offset", OortInt(7))
            env.define("double", OortNativeFunction(lambda x: x * 2, name="double"))
            return interpreter.new_module(name, env)

    return MixedModule(
        StandardModule(source.name, factory),
        (("offset", "constant"), ("double", "function")),
        source,
    )
