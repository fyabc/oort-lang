"""Generate an isolated Rust parser and build the optional worker."""

import argparse
import hashlib
import re
import subprocess
from pathlib import Path

from build_grammar import GRAMMAR_FILE_DIR, PROJECT_ROOT, _build_env, _find_java

from oort_lang.parser.grammar.OortParser import OortParser, serializedATN
from oort_lang.parser.rust_backend import grammar_id

CRATE = PROJECT_ROOT / "rust" / "oort-parser"
OUTPUT = CRATE / "target" / "generated"
JAR_SHA256 = "391e77311794f7c8fed2bc6d291f54b04725e37456d79e1981edfd3fc919b677"


def generate_observer() -> None:
    """Emit enter callbacks for each concrete alternative, including grammar labels."""
    source = (OUTPUT / "oortparser.rs").read_text(encoding="utf-8")
    listener = (OUTPUT / "oortlistener.rs").read_text(encoding="utf-8")
    symbols = (OUTPUT / "Oort.tokens").read_text(encoding="utf-8").splitlines()
    expected = [f"{name}={i}" for i, name in enumerate(OortParser.symbolicNames) if i]
    # Compare actual prediction tables as well as the token vocabulary. No local
    # Oort.tokens from a previous Python generation is needed on a fresh checkout.
    table = source.split("static ref _serializedATN: Vec<i32> = vec![", 1)[1].split("];", 1)[0]
    if (
        symbols[: len(expected)] != expected
        or list(map(int, re.findall(r"-?\d+", table))) != serializedATN()
    ):
        raise SystemExit("Rust and Python grammars differ. Regenerate the Python grammar first.")

    structs = dict(re.findall(r"pub struct (\w+Context)Ext<'input>\{(.*?)\n\}", source, re.S))
    rules = re.findall(r"fn (enter_\w+)\(&mut self, _ctx: &(\w+Context)<'input>", listener)
    if not rules or len(rules) != listener.count("fn enter_"):
        raise SystemExit("Unexpected listener format")
    body = [
        f'const GRAMMAR: &str = "{grammar_id()}";',
        f"const MAX_TOKEN: i32 = {len(expected)};",
        "impl<'input> OortListener<'input> for Trace {",
    ]
    for callback, cls in rules:
        fields = []
        for name, kind in re.findall(r"pub (\w+): Option<(\w+)", structs[cls]):
            if kind not in ("Rc", "TokenType"):
                raise SystemExit(f"Unknown label type {kind} in {cls}")
            value = "v.start()" if kind == "Rc" else "v"
            fields.append(f'"{name}": c.{name}.as_ref().map(|v| {value}.get_token_index())')
        body.extend(
            [
                f"fn {callback}(&mut self, c: &{cls}<'input>) {{",
                f'self.nodes.push(json!(["{cls}", c.start().get_token_index(), '
                "c.stop().get_token_index(), c.get_child_count(), {" + ",".join(fields) + "}])); }",
            ]
        )
    body.append("}")
    (OUTPUT / "observer.rs").write_text("\n".join(body), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--jar", type=Path, required=True, help="antlr4rust v0.6.0 generator")
    args = parser.parse_args()
    jar = args.jar.resolve()
    if hashlib.sha256(jar.read_bytes()).hexdigest() != JAR_SHA256:
        parser.error("Unexpected generator SHA-256. Use the pinned antlr4rust v0.6.0 JAR.")
    env = _build_env()
    java = _find_java(env)
    if java is None:
        parser.error("Install JDK 17+ and set JAVA_HOME.")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            java,
            "-jar",
            str(jar),
            "-encoding",
            "UTF-8",
            "-Dlanguage=Rust",
            "-visitor",
            "-Xexact-output-dir",
            "-o",
            str(OUTPUT),
            "Oort.g4",
        ],
        check=True,
        cwd=GRAMMAR_FILE_DIR,
        env=env,
    )
    generate_observer()
    subprocess.run(
        ["cargo", "build", "--release", "--locked", "--target-dir", "target"], cwd=CRATE, check=True
    )


if __name__ == "__main__":
    main()
