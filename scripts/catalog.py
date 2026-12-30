"""Construct the public catalogue from checked bibliography and editorial data."""
from __future__ import annotations

import json
import re
from datetime import date as calendar_day
from pathlib import Path

import yaml
from render_radar import all_frontier_entries

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
INTAKE = ROOT / "maintenance/radar-intake.json"
PAPER_FIELDS = {"id", "title", "authors", "cn", "doi", "ax", "journal", "year", "volume",
                "issue", "pages", "date", "added", "event", "dirs", "lead", "detail", "method",
                "words", "batch", "kind", "online", "tags", "units", "submitted",
                "version", "versions", "announced", "paperDate"}


def source(name):
    return yaml.load((DATA / (name + ".yml")).read_text("utf-8"),
                     Loader=getattr(yaml, "CSafeLoader", yaml.SafeLoader))


def key(value):
    return re.sub("[^a-z0-9]+", "-", value.lower()).strip("-")


def next_intake(entries, previous):
    """The index retains only identifiers and the last major-revision markers.

    Neither metadata corrections nor rebuilding from a source archive advances
    the latest selection. Date-only or source-only corrections are not revisions.
    """
    known = set(previous["papers"])
    revisions = {}
    changed = set()
    current = set()
    for e in entries:
        pid = e["paper_id"]
        current.add(pid)
        if pid not in known:
            changed.add(pid)
        if e["signal_type"] == "major-revision":
            date, url = e["signal_date"], e.get("event_source")
            revisions[pid] = [date, url]
            old = previous["revisions"].get(pid)
            if old is None or (old[0] != date and old[1] != url):
                changed.add(pid)
    latest = changed or set(previous["latest"]) & current
    return {"papers": sorted(current), "revisions": dict(sorted(revisions.items())), "latest": sorted(latest)}


def radar(entries, books, latest):
    out = []
    for e in entries:
        pid = e["paper_id"]
        p = books[pid]
        n = e.get("reading_note", {})
        batch = pid in latest
        date = e["signal_date"] or ""
        ax = p.get("arxiv_id") or ""
        # The issue date and version of a selected event must survive a later
        # replacement, journal assignment or a routine metadata correction.
        version = {"new-preprint": "v1", "major-revision": e.get("signal_version")}.get(e["signal_type"], "")
        submitted = p.get("submitted") or ""
        versions = dict(p.get("version_dates", {}))
        if submitted and ax:
            versions["v1"] = submitted
        if ax and p.get("version") and p["version"] != "v1" and p.get("updated"):
            versions[p["version"]] = p["updated"]
        if e["signal_type"] == "major-revision":
            versions[version] = e["version_date"]
        online = p.get("published") or ""
        if len(online) != 10:
            online = ""
        # Do not present older, unsourced dates as official arXiv announcements.
        announced = date if version and (e.get("event_source") or "").startswith(
            ("https://arxiv.org/catchup/", "https://arxiv.org/list/")) else ""
        paper_date = versions[version] if version else date or e.get("added_on", "")
        volume_year = p.get("year")
        year = str(volume_year or (p.get("submitted") or date or e.get("added_on", ""))[:4])
        out.append(dict(id="paper-" + key(pid), title=p["title"], authors=p["authors"],
                        doi=p.get("doi") or "", ax=ax, year=year,
                        journal=p.get("journal", ""), volume=p.get("volume", ""), issue=p.get("issue", ""),
                        pages=p.get("article_number") or p.get("pages", ""), kind="journal" if volume_year else "preprint",
                        date=date, added=e.get("added_on", ""), event=e["signal_type"],
                        submitted=submitted, version=version, versions=versions, announced=announced,
                        online=online, paperDate=paper_date,
                        dirs=e["directions"], lead=n.get("lead", ""), detail=n.get("detail", ""),
                        method=n.get("method_scope", ""), batch=batch,
                        words=" ".join(p.get("keywords", []) + p.get("arxiv_categories", []))))
    return sorted(out, key=lambda p: (p["paperDate"], p["id"]), reverse=True)


def supplement(papers):
    # A DOI allowlist, independent of the faculty archive. Unverified name matches
    # cannot automatically add a paper to this author's bibliography.
    refs = json.loads((DATA / "bibliography.json").read_text("utf-8"))
    valid = {"title", "cn", "authors", "journal", "year", "volume", "issue", "pages", "doi", "ax", "online", "kind", "submitted"}
    if any(set(b) - valid or b.get("kind", "reply") != "reply" for b in refs):
        raise ValueError("Unexpected bibliography field")
    for b in refs:
        b.setdefault("kind", "journal" if b["doi"] else "preprint")
    index = {}
    ids = []
    for p in papers:
        for code in (p["doi"].lower(), p["ax"]):
            if code:
                index[code] = p
    for b in refs:
        doi, ax = b["doi"].lower(), b["ax"]
        matches = [index[c] for c in (doi, ax) if c in index]
        if len(matches) > 1 and matches[0] is not matches[1]:
            raise ValueError(f"Version conflict for {doi}")
        if matches:
            p = matches[0]
            if doi and p["doi"] and doi != p["doi"].lower():
                raise ValueError(f"Different DOIs for {ax}")
            if ax and p["ax"] and ax != p["ax"]:
                raise ValueError(f"Different arXiv IDs for {doi}")
        else:
            p = dict(id="paper-" + key("doi:" + doi if doi else "arxiv:" + ax))
            papers.append(p)
        # A verified journal match upgrades the citation, never the event date.
        if p.get("kind") == "preprint" and b["kind"] == "journal":
            p.update(kind=b["kind"],year=b["year"])
        for field in ("submitted","online"):
            if b.get(field) and p.get(field) and b[field] != p[field]:
                raise ValueError(f"Conflicting {field} for {p['id']}")
        p.update({k: v for k, v in b.items() if (v and not p.get(k)) or k not in p})
        if not p.get("event"):
            p["versions"] = {"v1":p["submitted"]} if p.get("submitted") else {}
            p["paperDate"] = p.get("online") or p.get("submitted") or p["year"]
        for code in (doi, ax):
            if code:
                index[code] = p
        ids.append(p["id"])
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate publication")
    return ids


def catalog(papers):
    """One reviewed translation and topic assignment per stable bibliography ID."""
    def checked(pairs):
        row = dict(pairs)
        if len(row) != len(pairs):
            raise ValueError("Repeated key in the paper catalogue")
        return row
    entries = json.loads((DATA / "paper-catalog.json").read_text("utf-8"), object_pairs_hook=checked)
    for p in papers:
        entry = entries.get(p["id"])
        if not entry or not {"cn", "tags"} <= set(entry) or set(entry) - {"cn", "tags", "units", "review"}:
            raise ValueError(f"Check translation and classification for {p['id']}")
        p.update({k: v for k, v in entry.items() if k != "review"})
        if "review" in entry:
            # Chapter-specific abstracts belong to the cited snapshot of the local guide.
            review = entry["review"]
            if set(review) != {"date", "lead", "detail", "method"} or review["date"] != p["date"]:
                raise ValueError(f"Recheck chapter abstract for {p['id']}")
            for key in ("lead", "detail", "method"):
                p[key] = review[key]
    return json.loads((DATA / "taxonomy.json").read_text("utf-8"))


def compile_data(*, update=False):
    books = {p["id"]: p for p in source("papers")}
    entries = all_frontier_entries(source("editions")["frontier"], books)
    previous = json.loads(INTAKE.read_text("utf-8"))
    intake = next_intake(entries, previous)
    if intake != previous and not update:
        raise ValueError("Intake changed. Review new papers and run python scripts/render_radar.py")
    papers = radar(entries, books, set(intake["latest"]))
    n = len(papers)
    ling = supplement(papers)
    facets = catalog(papers)
    # Question pages and their references are independently written public text.
    author = source("group-work")
    author_names = json.loads((DATA / "author-names.json").read_text("utf-8"))
    # Never silently carry a name across to a different paper or signature.
    for person in author_names:
        if person["en"] == author["name"]:
            ling = list(dict.fromkeys(ling + [r[0] for r in person["refs"]]))
    resources = json.loads((ROOT / "content/resources.json").read_text("utf-8"))
    # Editing a template must not move a paper's publication date or the radar cut-off.
    stamp = max(max(p.get("date") or "", p.get("added") or "") for p in papers if p.get("event"))
    db = dict(date=stamp, papers=papers, names=author_names,
              tags=source("tags")["frontier_directions"], resources=resources, facets=facets,
              author=dict(name=author["name"], homepage=author["homepage"], orcid=author["orcid"], ids=ling))
    audit(db)
    print(f"{n} radar, {len(papers)} unique references, {len(ling)} Ling, {len(resources)} resources")
    print(f"{sum(bool(p.get('cn')) for p in papers)} translated titles, "
          f"{len(author_names)} bilingual names, {sum(len(t) for _,t in facets)} topics")
    return db, intake


def audit(db):
    if set(db) != {"date", "papers", "tags", "resources", "author", "names", "facets"}:
        raise ValueError("Unexpected top-level data")
    keys, urls = set(), set()
    sections = {'search', 'latest', 'sites', 'learn', 'review', 'talks', 'tools',
                'notes', 'research'}
    for resource in db["resources"]:
        if set(resource) != {"id", "section", "name", "url", "desc"}:
            raise ValueError("Unexpected resource field")
        k, link = resource["id"], resource["url"]
        if resource["section"] not in sections or not resource["name"] or not resource["desc"]:
            raise ValueError(f"Invalid bookmark group or title for {k}")
        if not re.fullmatch(r"[a-z0-9-]+", k) or k in keys or link in urls:
            raise ValueError(f"Repeated or invalid bookmark {k}")
        if link != "#group-work" and not re.fullmatch(r"https://[^\s]+", link):
            raise ValueError(f"Invalid bookmark link {k}")
        keys.add(k)
        urls.add(link)
    if set(db["author"]) != {"name", "homepage", "orcid", "ids"}:
        raise ValueError("Unexpected author field")
    # An English spelling is not a person identifier. Never carry a mapping over
    # to a new paper or changed byline merely because the spelling matches.
    bylines = {p["id"]: p["authors"] for p in db["papers"]}
    ling_ids = set(db["author"]["ids"])
    if not ling_ids <= set(bylines) or any(not p.get("event") and p["id"] not in ling_ids for p in db["papers"]):
        raise ValueError("Unclassified supplementary record")
    names, occupied = set(), set()
    for entry in db["names"]:
        if set(entry) != {"zh", "en", "other", "refs"} or not entry["refs"]:
            raise ValueError("Name entries must be limited to published signatures")
        if not re.fullmatch(r"[\u3400-\u9fff·]{2,15}", entry["zh"]):
            raise ValueError("Invalid Chinese display name")
        if entry["en"] in names or not all(re.fullmatch(r"[A-Za-z .'-]+", name)
                                          for name in [entry["en"], *entry["other"]]):
            raise ValueError("Duplicate or invalid display name")
        names.add(entry["en"])
        for pid, position, raw in entry["refs"]:
            byline = bylines.get(pid, [])
            if (not 1 <= position <= len(byline) or byline[position-1] != raw
                    or (pid, position) in occupied):
                raise ValueError(f"Check signature {pid} at position {position}")
            occupied.add((pid, position))
    if len(db["facets"]) != 5:
        raise ValueError("Expected five independent topic groups")
    facets = [k for _, rows in db["facets"] for k, _, _ in rows]
    if len(facets) != len(set(facets)) or set(facets) & db["tags"].keys():
        raise ValueError("Repeated facet or direction ID")
    known = set(facets)
    for p in db["papers"]:
        for day in [p.get("submitted"), p.get("online"), p.get("announced"), *p["versions"].values()]:
            if day and (len(day)!=10 or calendar_day.fromisoformat(day).isoformat()!=day):
                raise ValueError("Invalid edition date: " + p["id"])
        if p.get("version"):
            if not p["ax"] or p["paperDate"] != p["versions"].get(p["version"]) or (
                    p["announced"] and p["paperDate"] > p["announced"]):
                raise ValueError("Check paper version and announcement: " + p["id"])
        elif p.get("event") == "journal-publication" and p["date"] and p["date"] != p.get("online"):
            raise ValueError("Journal event and publication date differ: " + p["id"])
        cn = p.get("cn", "")
        if not re.search(r"[\u3400-\u9fff]", cn) or cn.strip()!=cn or cn.count("$")%2 or "�" in cn:
            raise ValueError("Invalid Chinese title: " + p["id"])
        tags = p.get("tags", [])
        if not isinstance(tags, list) or not tags or len(set(tags)) != len(tags) or not set(tags)<=known:
            raise ValueError("Invalid paper topics: " + p["id"])
        if p.get("event") and (not p.get("dirs") or not set(p["dirs"])<=db["tags"].keys()):
            raise ValueError("Invalid radar directions: " + p["id"])
        if set(p) - PAPER_FIELDS or not p["title"] or not p["authors"]:
            raise ValueError(p["id"])
        if not p["doi"] and not p["ax"]:
            raise ValueError("No public identifier: " + p["id"])
        if p["kind"] == "preprint" and p.get("journal"):
            raise ValueError("Journal entry labelled preprint: " + p["id"])
    for k in ("id", "doi", "ax"):
        ids = [p[k].lower() for p in db["papers"] if p[k]]
        if len(set(ids)) != len(ids):
            raise ValueError("Duplicate " + k)
    data = json.dumps(db, ensure_ascii=False)
    if re.search(r'file:///|\b[CD]:[\\/]|CNM\d{4}|ISP\d{4}|待核线索|内部资料|研究提示词', data):
        raise ValueError("Private or non-bibliographic material found")


def public_js(db):
    return "// Generated by build.py\nwindow.GUIDE=" + json.dumps(db, ensure_ascii=False, separators=(",", ":")) + ";\n"
