"""Test-only source registration shared by integration suites."""

from oort_lang.source.module_name import SourceModule

RATIO = SourceModule(
    "std/integer",
    "tests",
    "assets/ratio.ort",
    ("oort-core", "oort-object"),
    (("round_div_even", "(Int, Int) -> Option[Int]"),),
)
