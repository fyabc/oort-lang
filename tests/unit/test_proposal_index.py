"""Keep proposal numbers, current status and site navigation in sync."""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROPOSALS = ROOT / "docs" / "proposals"


def test_proposal_index_matches_files_and_navigation():
    index = (PROPOSALS / "README.md").read_text(encoding="utf-8")
    navigation = (ROOT / "mkdocs.yml").read_text(encoding="utf-8")
    # Historical decisions retain the status at the time of the decision.
    table = index.split("## 提案列表", 1)[1].split("\n## ", 1)[0]
    rows = re.findall(r"^\| *\[(\d{4})\]\(([^)]+)\) *\|.*\| *([a-zA-Z]+)", table, re.M)
    statuses = set(re.findall(r"^\| *([A-Z][a-z]+) *\|", index.split("## 提案列表")[0], re.M))
    links = re.findall(r"^ *- OP (\d{4}) .*?: *proposals/(\S+\.md) *$", navigation, re.M)
    files = {p.name for p in PROPOSALS.glob("[0-9]*.md")} - {"0000-template.md"}
    assert {name for _, name, _ in rows} == files
    assert len({number for number, _, _ in rows}) == len(rows), "Duplicate OP number"

    for number, name, status in rows:
        assert name.startswith(f"{number}-"), name
        assert status in statuses, f"Unknown status {status} for OP {number}"
        body = (PROPOSALS / name).read_text(encoding="utf-8")
        header = re.search(r"^- \*\*状态\*\*[\uff1a:]\s*([a-zA-Z]+)", body, re.M)
        assert header and header[1] == status, f"Check the status of OP {number} in {name}"
        assert (number, name) in links, f"Add OP {number} to mkdocs.yml"
