"""Nominal declarations shared by the core prelude and object pattern imports."""

CORE_PRELUDE_ORIGIN = "<core-prelude>"
PRELUDE_PATTERNS = {
    "std/result": ("Result", {"Ok": 1, "Err": 1}),
    "std/option": ("Option", {"Some": 1, "None": 0}),
}
