"""Keep the full Material search index, but only send one page of cards at a time."""

from datetime import datetime, timedelta, timezone
from hashlib import sha256
import html
import json
from pathlib import Path
import re
import subprocess

import yaml
from mkdocs.plugins import event_priority

ROOT = Path(__file__).resolve().parents[1]
PAGE_SIZE = 20
EDITION = "data/editions.yml"
KINDS = {"new-preprint": "新预印本", "major-revision": "实质修订", "journal-publication": "期刊论文"}
SHANGHAI = timezone(timedelta(hours=8))

# The theme opens its search overlay on ?q= before the footer scripts run.
# Translate old bookmark URLs in the homepage body, before Material starts.
LEGACY_SEARCH = """<script>
(() => {
  const url = new URL(location.href);
  if (!url.searchParams.has("q")) return;
  if (!url.searchParams.has("paper")) url.searchParams.set("paper", url.searchParams.get("q"));
  url.searchParams.delete("q");
  history.replaceState(history.state, "", url);
})();
</script>"""


def selections(raw):
    entries = yaml.load(raw, Loader=getattr(yaml, "CSafeLoader", yaml.SafeLoader))["frontier"]["entries"]
    return {entry["paper_id"]: entry for entry in entries}


def batch_changes(current, previous):
    """Only first selections and new major revisions count. Citation edits never do."""
    changed = {}
    for key, entry in current.items():
        old = previous.get(key)
        if not old or (entry["signal_type"] == "major-revision" and (
            old["signal_type"] != "major-revision" or
            (old["signal_date"] != entry["signal_date"] and old.get("event_source") != entry.get("event_source"))
        )):
            changed[key] = entry["signal_type"]
    return changed


def latest_update(current):
    """Compare published snapshots on the first-parent line, skipping metadata-only edits."""
    def git(*args):
        return subprocess.check_output(["git", *args], cwd=ROOT, stderr=subprocess.DEVNULL)

    try:
        revisions = git("log", "--first-parent", "--format=%H %cI", "HEAD", "--", EDITION).decode().splitlines()
        stamp = None
        for line in revisions:
            rev, committed = line.split()
            previous = selections(git("show", f"{rev}:{EDITION}"))
            changes = batch_changes(current, previous)
            if changes:
                # A local edit can have no publication date yet.
                return stamp, changes
            stamp = datetime.fromisoformat(committed).astimezone(SHANGHAI).date()
    except (OSError, subprocess.CalledProcessError):
        # An exported source archive has no reliable boundary between intakes.
        pass
    return None, {}


def update_controls(stamp, changes):
    if not changes:
        return ""
    date = f'<time datetime="{stamp}">{stamp.month} 月 {stamp.day} 日</time>' if stamp else ""
    groups = [("all", "本次更新", len(changes))]
    for kind, label in KINDS.items():
        count = sum(value == kind for value in changes.values())
        if count:
            groups.append((kind, label, count))
    buttons = "".join(
        f'<button type="button" data-radar-batch="{key}" aria-pressed="false">'
        f'{label} <strong>{count}</strong></button>' for key, label, count in groups
    )
    return f'<div class="radar-update" role="group" aria-label="本次更新">{date}{buttons}</div>'


def json_text(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


def write_asset(site, kind, data):
    payload = json_text(data).encode()
    digest = sha256(payload).hexdigest()[:16]
    relative = f"radar-data/{kind}-{digest}.json"
    target = site / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(payload)
    return relative


def split_home(output, site):
    before, body = output.split("<!-- radar:controls -->")
    controls, body = body.split("<!-- radar:papers -->")
    listing, body = body.split("<!-- radar:pagination -->")
    pagination, after = body.split("<!-- radar:end -->")
    cards = re.findall(r'<article class="radar-paper-card\b.*?</article>', listing, re.S)
    entries = selections((ROOT / EDITION).read_bytes())
    stamp, changes = latest_update(entries)
    by_anchor = {"paper-" + re.sub("[^a-z0-9]+", "-", key.lower()).strip("-"): key for key in entries}
    if not len(cards) == len(by_anchor) == len(entries):
        raise ValueError("Radar card count or anchor collision")
    manifest, search = [], []
    for i, card in enumerate(cards):
        anchor = re.search(r'data-radar-anchor="([^"]+)"', card)[1]
        key = by_anchor.pop(anchor)
        entry = entries[key]
        manifest.append([anchor, entry["signal_date"] or entry["added_on"], entry["directions"], changes.get(key)])
        # Source URLs encode identifiers that the visible link labels intentionally omit.
        ids = re.findall(r'href="https://(?:arxiv\.org/abs/|doi\.org/)([^"]+)"', card)
        terms = re.search(r'data-radar-search="([^"]*)"', card)[1]
        plain = re.sub(r"<[^>]+>", " ", card)
        search.append([" ".join(html.unescape(plain + " " + terms).split()),
                       list(dict.fromkeys(html.unescape(value).lower() for value in ids))])
        # Replace the hidden Markdown heading with a real anchor on the reading row.
        cards[i] = card.replace("<article ", f'<article id="{anchor}" ', 1)

    # A single accessible version also works without scripts or the extra JSON requests.
    static = before + '<p><a href="./">← 返回分页浏览</a></p>\n' + "\n".join(cards) + after
    (site / "radar-all.html").write_text(static, encoding="utf-8")
    controls = controls.replace("<!-- radar:fallback -->", (
        '<p class="radar-load-error" role="alert" hidden>论文数据暂时无法加载。'
        '<button type="button" data-radar-action="retry">重试</button> · '
        '<a href="radar-all.html">浏览完整列表</a></p>'
        '<noscript><p><a href="radar-all.html">浏览全部已收录论文</a></p></noscript>'
    ))
    files = [write_asset(site, "page", cards[start:start + PAGE_SIZE])
             for start in range(PAGE_SIZE, len(cards), PAGE_SIZE)]
    index = dict(size=PAGE_SIZE, rows=manifest, pages=files, search=write_asset(site, "search", search))
    controls = controls.replace("<!-- radar:latest -->", update_controls(stamp, changes))
    return "".join([before, LEGACY_SEARCH, controls,
                    '<script id="radar-index" type="application/json">', json_text(index), '</script>',
                    '<div class="radar-results">', "\n".join(cards[:PAGE_SIZE]), '</div>',
                    pagination, after])


@event_priority(-50)
def on_page_context(context, *, page, **kwargs):
    # Material has already indexed all headings. Exclude them from the navigation drawer.
    if page.file.src_uri == "index.md":
        page.toc.items[:] = [item for item in page.toc.items if not item.id.startswith("paper-")]


def on_post_page(output, *, page, config, **kwargs):
    if page.file.src_uri == "index.md":
        return split_home(output, Path(config.site_dir))
    if page.file.src_uri == "group-work.md":
        snapshot = json.loads((ROOT / "data/group-papers.json").read_text(encoding="utf-8"))
        if f'data-orcid="{snapshot["orcid"]}"' not in output or not snapshot["papers"]:
            raise ValueError("Missing or mismatched group publication snapshot")
        return output.replace("<!-- group:snapshot -->",
                              f'<script type="application/json" id="group-snapshot">{json_text(snapshot)}</script>')
    return output
