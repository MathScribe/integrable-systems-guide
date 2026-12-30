#!/usr/bin/env python3
"""Validate the event ledger and render the local guide from reviewed sources."""

from __future__ import annotations

import argparse
import re
from functools import lru_cache
from datetime import date
from pathlib import Path
from typing import Any

import yaml

ROOT = Path(__file__).resolve().parents[1]
PAPERS_PATH = ROOT / "data" / "papers.yml"

SIGNAL_LABELS = {
    "new-preprint": "新预印本",
    "major-revision": "重大修订",
    "journal-publication": "正式发表",
}



def load_yaml(path: Path) -> Any:
    return yaml.safe_load(path.read_text(encoding="utf-8"))


def paper_map() -> dict[str, dict[str, Any]]:
    papers = load_yaml(PAPERS_PATH)
    return {paper["id"]: paper for paper in papers}


@lru_cache(maxsize=1)
def research_directions() -> dict[str, str]:
    return load_yaml(ROOT / "data" / "tags.yml")["frontier_directions"]


def compact(text: str) -> str:
    value = " ".join(str(text).split())
    return re.sub(
        r"(?<=[\u3400-\u9fff，。；：！？、）】》]) (?=[\u3400-\u9fff（【《])",
        "",
        value,
    )


# ---------------------------------------------------------------------------
# Cumulative frontier schema
# ---------------------------------------------------------------------------


def parse_iso_date(value: str, field: str) -> date:
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"{field} must be an ISO date: {value!r}") from exc


def validate_frontier_entry(entry: dict[str, Any], papers: dict[str, dict[str, Any]]) -> None:
    required = (
        "paper_id",
        "signal_type",
    )
    missing = [field for field in required if not compact(entry.get(field, ""))]
    if missing:
        raise ValueError(f"frontier entry {entry.get('paper_id', '<unknown>')} missing: {', '.join(missing)}")

    paper_id = entry["paper_id"]
    if paper_id not in papers:
        raise ValueError(f"frontier entry references unknown paper_id: {paper_id}")
    if papers[paper_id].get("status") in {"withdrawn", "retracted"}:
        raise ValueError(f"{paper_id}: withdrawn/retracted records cannot remain in the public selection")

    signal_type = entry["signal_type"]
    if signal_type not in SIGNAL_LABELS:
        raise ValueError(f"{paper_id}.signal_type is invalid: {signal_type}")
    bibliography = papers[paper_id]
    verified_journal = all(bibliography.get(key) for key in ("doi", "journal", "year"))
    if "signal_date" not in entry:
        raise ValueError(f"{paper_id}.signal_date must be present, using null when unknown")
    if entry["signal_date"] is not None:
        parse_iso_date(entry["signal_date"], f"{paper_id}.signal_date")
    elif signal_type != "journal-publication" or not verified_journal or not entry.get("event_source") or not entry.get("added_on"):
        raise ValueError(f"{paper_id}: unknown signal_date requires journal bibliography, event_source and added_on")
    if "added_on" in entry:
        parse_iso_date(entry["added_on"], f"{paper_id}.added_on")

    if signal_type == "major-revision":
        version = entry.get("signal_version", "")
        if not isinstance(version, str) or not re.fullmatch(r"v(?:[2-9]|[1-9]\d+)", version):
            raise ValueError(f"{paper_id}: pin the selected revision in signal_version")
        day = entry.get("version_date")
        parse_iso_date(day, f"{paper_id}.version_date")
        if day > entry["signal_date"] or day < bibliography.get("submitted", ""):
            raise ValueError(f"{paper_id}: revision outside submission and announcement dates")
        if bibliography.get("version") == version and bibliography.get("updated") != day:
            raise ValueError(f"{paper_id}: version_date differs from the selected arXiv version")
        if bibliography.get("version") and int(version[1:]) > int(bibliography["version"][1:]):
            raise ValueError(f"{paper_id}: selected version is newer than the verified record")
    elif {"signal_version","version_date"} & entry.keys():
        raise ValueError(f"{paper_id}: only a major revision has a pinned replacement")
    if signal_type != "journal-publication" and (
            not bibliography.get("arxiv_id") or not bibliography.get("submitted")
            or bibliography["submitted"] > entry["signal_date"]):
        raise ValueError(f"{paper_id}: missing arXiv record or submission after listing")

    retired = {"week", "summary", "main_result", "integrable_structure", "innovation", "structure_tags", "arxiv_categories"}
    if retired & entry.keys():
        raise ValueError(f"{paper_id} contains retired fields: {sorted(retired & entry.keys())}")
    if entry.get("event_source") and not re.match(r"^https://", str(entry["event_source"])):
        raise ValueError(f"{paper_id}.event_source must be a primary HTTPS source")
    listing = re.match(r"https://arxiv\.org/catchup/[^/]+/(\d{4}-\d{2}-\d{2})",entry.get("event_source") or "")
    if listing and listing[1]!=entry["signal_date"]:
        raise ValueError(f"{paper_id}: signal_date does not match the dated arXiv listing")

    directions = entry.get("directions", [])
    if not isinstance(directions, list) or not 1 <= len(directions) <= 2:
        raise ValueError(f"{paper_id} requires one or two research directions")
    if any(not isinstance(direction, str) or direction not in research_directions() for direction in directions):
        raise ValueError(f"{paper_id} has invalid research directions")
    if len(set(directions)) != len(directions):
        raise ValueError(f"{paper_id} has duplicate research directions")

    note = entry.get("reading_note")
    if note is None and "reading_note" not in entry and verified_journal and entry.get("event_source"):
        return
    if not isinstance(note, dict) or set(note) != {"lead", "detail", "method_scope"} or any(
        not isinstance(note.get(field), str) or not compact(note[field])
        for field in ("lead", "detail", "method_scope")
    ):
        raise ValueError(f"{paper_id}.reading_note requires lead, detail and method_scope")


def validate_frontier(frontier: dict[str, Any], papers: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
    entries = frontier.get("entries")
    if not isinstance(entries, list) or not entries:
        raise ValueError("frontier.entries must be a non-empty list")

    seen: set[str] = set()
    for entry in entries:
        validate_frontier_entry(entry, papers)
        paper_id = entry["paper_id"]
        if paper_id in seen:
            raise ValueError(f"frontier contains duplicate paper_id: {paper_id}")
        seen.add(paper_id)

    if "checked_through" in frontier:
        raise ValueError(
            "frontier.checked_through is obsolete; source watermarks belong in "
            "maintenance/radar-state.yml"
        )
    return entries


def frontier_sort_date(entry):
    return entry["signal_date"] or entry["added_on"]


def all_frontier_entries(frontier, papers):
    return sorted(validate_frontier(frontier, papers),
                  key=lambda e: (frontier_sort_date(e), e["paper_id"]), reverse=True)


def main():
    from pages import build

    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="validate the site and intake without writing")
    mode.add_argument("--standalone", type=Path, help="build a portable offline HTML file")
    args = parser.parse_args()
    if args.check:
        build()
    elif args.standalone:
        build(standalone=args.standalone)
    else:
        build(output=ROOT / "guide", update=True)


if __name__ == "__main__":
    main()
