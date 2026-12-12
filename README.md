# Integrable Systems Research Radar

A selective, AI-assisted radar for recent research in integrable systems and related mathematical physics.

**Public site:** https://mathscribe.github.io/integrable-systems-guide/

The radar is designed for researchers familiar with integrable PDEs, spectral methods, nonlinear waves, and adjacent areas of mathematical physics. It highlights recent papers in which integrability is central to a substantive new structure, method, or result. It is neither a comprehensive literature database nor a personalized reading list.

## What the site provides

- The homepage defaults to the complete collection, newest first, with 20 compact entries per page.
- Search the whole collection by title, author, method, note, arXiv ID or DOI. Paste an article URL or use an abbreviation such as RHP, IST, NLS or DNLS. Filter by time, research direction and the latest update.
- Collapsed entries show the title and bibliography. Expand an entry for the full authors, findings, method and scope, then copy its permanent link.
- Query parameters retain filters and pagination. Homepage bookmarks using `?q=` are upgraded to `?paper=` before the theme initializes its global search. Stable paper anchors reveal the correct result even after pagination changes. Session storage retains expanded entries and reading position when available.
- New preprints, qualifying major revisions, and first formal journal publications are treated as distinct research events.

The radar is checked daily, but publication is event-driven: there is no daily or weekly quota, and a completed screening pass may select no papers.

## Editorial approach

Discovery is intentionally broad; inclusion is selective. Thematic relevance is only the first gate. A paper is included when its integrable structure plays a substantive role and the source material supports a clear, nontrivial advance.

AI assists with candidate discovery, deduplication, metadata cleanup, initial screening, annotation drafting, page generation, and consistency checks. Primary sources are used for verification, every repository change remains reviewable, and the maintainer retains editorial and merge responsibility. Public annotations summarize the available evidence; they do not independently validate mathematical proofs or priority claims.

## Authoritative data

- `data/papers.yml` stores one current bibliographic record per paper.
- `data/editions.yml` stores the cumulative `frontier` events and reading notes.
- `data/tags.yml` contains the four research directions.
- `data/group-work.yml` configures the group widget. `data/group-papers.json` is a dated fallback built from the same public Crossref queries.
- Generated Markdown in `docs/index.md`, `docs/group-work.md`, and `docs/sources.md` must not be edited by hand.

The group widget queries Crossref directly from the browser (no API key or server required).
It merges ORCID matches with a bounded, relevance-ranked author-name search (200
records per query), rejects conflicting author IDs and unrelated namesakes, and
offers local keyword/year filtering and pagination. The first visit can use the
bundled snapshot immediately. The browser saves the last complete response locally,
reuses it for 15 minutes and keeps it available during outages. Partial results
never replace the saved version. To refresh the bundled data independently, run
`python scripts/refresh_group_papers.py` and review the changes. The group
list is separate from the editorial selection.
Operational coverage and evidence details remain in `maintenance/` and local audits.

`maintenance/radar-state.yml` records independent source watermarks. Public
event dates remain in `data/editions.yml`; a source watermark advances only
after that source's bounded discovery pass completes successfully.

One paper has one public frontier entry. Update the existing record for qualifying
revisions. Routine journal metadata keeps the original preprint event.

## Homepage build

The renderer emits the full list once. After Material indexes the page, the
`scripts/radar_assets.py` hook keeps 20 rows on the homepage and serves the
other pages as content-addressed JSON under `radar-data/`. A compact manifest
supports filtering and direct links. The text index loads on the first keyword
search. The static `radar-all.html` fallback works without JavaScript.

The latest update uses first-parent history of `data/editions.yml`. Newly selected
IDs and qualifying major revisions count, even when publication dates overlap
an earlier batch. Metadata-only corrections do not create a new batch. The
displayed date is the commit day in Shanghai. Build from a full checkout as in
CI. A source archive without history omits the update controls. An uncommitted
preview can show a batch without a commit date.

## Maintenance workflow

The canonical reusable prompt and maintenance instructions are in [maintenance/daily-radar-workflow.md](maintenance/daily-radar-workflow.md). The public-facing account of discovery, Crossref and publisher verification, selection, and annotation is in [docs/editorial-policy.md](docs/editorial-policy.md).

In short:

1. Discover recent candidates broadly; do not fill a quota.
2. Separate discovery from selection.
3. Verify selected candidates against primary sources.
4. Update structured YAML only.
5. Render pages deterministically.
6. Run the complete local check.
7. Inspect the diff and open one reviewable PR only when there is a real change.
8. Never merge or enable auto-merge without explicit owner approval.

Daily maintenance means checking every day, not publishing every day. Zero-paper days are valid. Old background papers, method primers, and missed backlog items do not enter the public radar merely to maintain output.

## Commands

```powershell
.venv\Scripts\python.exe scripts\render_radar.py
.venv\Scripts\python.exe scripts\check_project.py
.venv\Scripts\python.exe -m mkdocs serve
```

On macOS or Linux, use the active environment's `python` executable instead.

## Repository structure

```text
data/papers.yml                 Bibliographic registry and deduplication identities
data/editions.yml               Cumulative frontier entries and reading notes
data/tags.yml                   Controlled research directions

scripts/render_radar.py         Deterministic page renderer
scripts/radar_assets.py         Homepage pagination, search data and latest update
scripts/refresh_group_papers.py Optional Crossref snapshot refresh
scripts/validate_radar.py       Bibliographic identity validation
scripts/validate_frontier_data.py
                                 Frontier text and controlled-tag validation
scripts/test_radar.py           Radar component and dataset regression tests
scripts/check_project.py        Single local validation entry point

maintenance/daily-radar-workflow.md
                                 Canonical Codex discovery, selection, and PR procedure

docs/index.md                   Generated main radar page
docs/about.md                   Public explanation of scope and AI use
docs/editorial-policy.md        Public discovery, selection, event, and metadata policy
docs/resources.md               Curated external resources

.github/workflows/quality.yml   Pull-request validation
.github/workflows/deploy-mkdocs.yml
                                 GitHub Pages deployment after merge
```

## Scope

The radar covers integrable systems broadly. Integrable geometry, probability, random matrices, quantum many-body systems, statistical physics, gravity, and optics may be included when integrability is central to the main conclusion. Public annotations use neutral, evidence-grounded language and do not publish paper-by-paper assessments of work that was not selected.

## Publication policy

CI success is not merge approval. Local Codex prepares a reviewable branch and PR; the owner decides whether to merge.

## License

Original site content and annotations are licensed under CC BY-SA 4.0. Configuration, scripts, and workflows are licensed under the MIT License. External resources remain under their original authors' or publishers' terms.
