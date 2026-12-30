#!/usr/bin/env python3
"""Regression tests for the cumulative compact radar and confirmed sample."""

from __future__ import annotations

from copy import deepcopy
from pathlib import Path

import yaml

import render_radar
import validate_radar
from catalog import next_intake, radar
from pages import static_list

ROOT = Path(__file__).resolve().parents[1]


def sample_entry(paper_id: str = "arxiv:2607.13773") -> dict[str, object]:
    return {
        "paper_id": paper_id,
        "signal_date": "2026-07-15",
        "signal_type": "new-preprint",
        "directions": ["waves", "structures"],
        "reading_note": {
            "lead": "构造平面波背景上的任意多峰多谷孤子族。",
            "detail": "分类基本解形态并构造任意 K-hump 与 M-valley 混合结构。",
            "method_scope": "两分量 Fokas–Lenells 系统的 N-fold Darboux 变换。",
        },
    }


def test_component_contract():
    entry = sample_entry()
    paper = {"title":"<example>", "authors":["Ada & Bob"], "arxiv_id":"2607.13773","submitted":"2026-07-14"}
    registry = {entry["paper_id"]:paper}
    render_radar.validate_frontier_entry(entry, registry)
    for fields in ({"directions":["waves","waves"]}, {"directions":["invalid"]},
                   {"reading_note":{"lead":"missing"}}, {"event_source":"mailto:invalid"},
                   {"summary":"legacy"}, {"signal_type":"other"}):
        try:
            render_radar.validate_frontier_entry({**entry, **fields},registry)
        except ValueError:
            continue
        raise AssertionError("Invalid event accepted")
    for status in ("withdrawn", "retracted"):
        try:
            render_radar.validate_frontier_entry(entry,{entry["paper_id"]:{**paper,"status":status}})
        except ValueError:
            continue
        raise AssertionError("Withdrawn entry accepted")
    item, = radar([entry],registry,{entry["paper_id"]})
    item["cn"] = "test"
    html = "".join(static_list({"papers":[item]}))
    assert 'id="paper-arxiv-2607-13773"' in html and "&lt;example&gt;" in html
    assert "Ada &amp; Bob" in html and "https://arxiv.org/abs/2607.13773" in html
    assert all(v in html for v in entry["reading_note"].values())
    assert item["paperDate"]=="2026-07-14" and item["date"]=="2026-07-15"
    versioned = dict(paper,version="v3",updated="2026-08-07")
    revision = dict(entry,signal_type="major-revision",signal_version="v2",
                    version_date="2026-07-24",signal_date="2026-07-27")
    render_radar.validate_frontier_entry(revision, {entry["paper_id"]:versioned})
    row, = radar([revision],{entry["paper_id"]:versioned},set())
    assert row["version"]=="v2" and row["paperDate"]=="2026-07-24"
    assert row["versions"]=={"v1":"2026-07-14","v2":"2026-07-24","v3":"2026-08-07"}
    for delta in ({"signal_version":"v1"},{"signal_version":"v4"},{"version_date":"2026-07-28"},
                  {"event_source":"https://arxiv.org/catchup/nlin.SI/2026-07-28?abs=False&page=1"}):
        try:
            render_radar.validate_frontier_entry({**revision,**delta},{entry["paper_id"]:versioned})
        except ValueError:
            continue
        raise AssertionError("Revision with inconsistent date or version accepted")


def test_intake():
    a,b=sample_entry("a"),sample_entry("b")
    first=next_intake([a],dict(papers=[],latest=[],revisions={}))
    second=next_intake([a,b],first)
    assert second["latest"]==["b"] and next_intake([b,a],second)==second
    revised=dict(a,signal_type="major-revision",event_source="https://example.org/v2")
    third=next_intake([revised,b],second)
    assert third["latest"]==["a"]
    fourth=next_intake([revised,b,sample_entry("c")],third)
    assert fourth["latest"]==["c"]
    entries=[revised,b,sample_entry("c")]
    for fields in ({"event_source":"https://example.org/v3"},{"signal_date":"2026-07-20"},
                   {"reading_note":dict(a["reading_note"],detail="corrected")}):
        edits=deepcopy(entries)
        edits[0].update(fields)
        assert next_intake(edits,fourth)["latest"]==["c"]
    entries[0].update(signal_date="2026-07-20",event_source="https://example.org/v3")
    assert next_intake(entries,fourth)["latest"]==["a"]


def test_enabled_frontier() -> None:
    data = yaml.safe_load((ROOT / "data" / "editions.yml").read_text(encoding="utf-8"))
    frontier = data.get("frontier")
    assert frontier is not None, "the frontier dataset must be enabled"
    assert "frontier_staging" not in data

    registry = render_radar.paper_map()
    entries = render_radar.validate_frontier(frontier, registry)
    cumulative = render_radar.all_frontier_entries(frontier, registry)
    assert entries
    assert cumulative
    assert len({entry["paper_id"] for entry in entries}) == len(entries)

    assert "checked_through" not in frontier
    assert data["schema_version"] == 2
    assert "frontier_weeks" not in data
    assert len(cumulative) == len(entries)
    assert all(entry.get("reading_note") or registry[entry["paper_id"]].get("doi") for entry in entries)
    assert {entry["signal_type"] for entry in entries} <= {
        "new-preprint",
        "major-revision",
        "journal-publication",
    }


def test_bibliography_without_event_date() -> None:
    paper = {"id": "doi:10.1000/test", "title": "Journal example", "authors": ["Ada Example"],
             "url": "https://doi.org/10.1000/test", "doi": "10.1000/test", "journal": "Journal", "year": 2027}
    entry = {"paper_id": paper["id"], "signal_date": None, "signal_type": "journal-publication",
             "added_on": "2026-09-27", "event_source": paper["url"], "directions": ["waves"]}
    papers = {paper["id"]: paper}
    render_radar.validate_frontier_entry(entry, papers)
    row, = radar([entry],papers,set())
    assert not row["lead"] and not row["date"] and row["added"]=="2026-09-27"
    assert row["year"]=="2027" and row["kind"]=="journal"
    dated = {**entry, "paper_id": "dated", "signal_date": "2026-09-26", "added_on": "2026-09-28"}
    ordered = render_radar.all_frontier_entries({"entries": [dated, entry]}, {**papers, "dated": {**paper, "id": "dated"}})
    assert ordered[0] == entry  # A known event keeps its date, regardless of intake.
    assert render_radar.frontier_sort_date(dated)=="2026-09-26"
    for invalid in ({**entry, "added_on": None}, {**entry, "signal_type": "new-preprint"},
                    {**entry, "signal_date": ""}, {**entry, "reading_note": {}},
                    {k: v for k, v in entry.items() if k != "event_source"}):
        try:
            render_radar.validate_frontier_entry(invalid, papers)
        except ValueError:
            pass
        else:
            raise AssertionError(f"accepted incomplete bibliography fallback: {invalid}")
    try:
        render_radar.validate_frontier_entry(entry, {paper["id"]: {**paper, "doi": None}})
    except ValueError:
        pass
    else:
        raise AssertionError("bibliography-only selection requires a journal DOI")


def test_confirmed_journal_publication_date() -> None:
    paper_id = 'doi:10.1016/j.wavemoti.2026.103858'
    paper = render_radar.paper_map()[paper_id]
    data = render_radar.load_yaml(ROOT / 'data' / 'editions.yml')
    entry = next(e for e in data['frontier']['entries'] if e['paper_id'] == paper_id)
    assert paper['published'] == entry['signal_date'] == '2026-10-12'
    assert radar([entry],{paper_id:paper},set())[0]["date"]=="2026-10-12"
    assert render_radar.frontier_sort_date(entry) == '2026-10-12'


def test_bibliographic_date_and_version_validation() -> None:
    paper = {
        "id": "arxiv:2608.12345",
        "title": "A validation fixture",
        "authors": ["Ada Example"],
        "url": "https://arxiv.org/abs/2608.12345",
        "arxiv_id": "2608.12345",
        "submitted": "2026-08-20",
        "updated": "2026-08-22",
        "version": "v2",
        "metadata_checked_at": "2026-08-23",
    }
    assert validate_radar.validate_papers([paper]) == 1

    invalid_cases = (
        ({**paper, "updated": "2026-08-19"}, "precedes"),
        ({**paper, "version": "2"}, "invalid arXiv version"),
        ({**paper, "submitted": "2026/08/20"}, "ISO date"),
    )
    for invalid, expected_message in invalid_cases:
        try:
            validate_radar.validate_papers([invalid])
        except ValueError as exc:
            assert expected_message in str(exc)
        else:
            raise AssertionError(f"invalid bibliographic metadata accepted: {invalid}")


def main() -> None:
    test_component_contract()
    test_intake()
    test_enabled_frontier()
    test_bibliographic_date_and_version_validation()
    test_bibliography_without_event_date()
    test_confirmed_journal_publication_date()
    print("compact radar schema and enabled frontier tests passed")


if __name__ == "__main__":
    main()
