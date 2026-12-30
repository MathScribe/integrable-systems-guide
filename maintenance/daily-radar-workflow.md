# Local Codex daily radar prompt and workflow

This file is the canonical operating procedure for maintaining the research radar from a local Codex workspace. Repository documentation, local execution, and future scheduled tasks must follow this file rather than reconstructing policy from chat history.

## Objective

Maintain a cumulative radar focused on integrable nonlinear waves, inverse scattering, spectral methods and concrete new directions connected to these research interests.

Run discovery every day, but publish only qualifying research events. Zero-paper days are acceptable. Do not create a reading chain, fill a quota, or add old background papers merely to produce an update.

## Accepted research events

- `new-preprint`: first public release of a new preprint;
- `major-revision`: a revision adding a main theorem, core method, experiment, substantial new analysis, or a material change to the main conclusion;
- `journal-publication`: first formal online journal publication.

Routine wording, bibliography, formatting, author-order, metadata, and minor-correction updates are not major revisions.

## Daily discovery

Discovery and selection are separate stages.

1. Read `data/papers.yml`, `data/editions.yml`,
   `maintenance/radar-state.yml`, `maintenance/radar-selection-policy.md`, and
   this file before searching.
2. Determine each discovery interval from that source's last successful
   watermark in `maintenance/radar-state.yml`. Never infer Crossref or
   publisher coverage from the latest public paper date.
3. Check arXiv `nlin.SI` and `nlin.PS` new and replacement listings separately.
   Use official dated Catchup pages for missing recent batches (up to90 days),
   saving raw evidence and checking page dates and complete entry counts with
   `scripts/fetch_arxiv_catchup.py`. Catchup excludes journal-reference-only
   updates and replacements beyond v5; inspect current version histories for
   selected/high-priority papers to cover known risks outside those listings.
4. Run bounded cross-category searches for concrete connections to the research focus in mathematical physics, probability, geometry, quantum theory, optics and related areas. Broad discovery is not a promise to cover each field comprehensively.
5. Use both structure terms and result terms. Useful result terms include classification, arbitrary-order families, asymptotics, transition regimes, inverse problems, control, tomography, exact distributions, transport, topology, experiments, and data-driven integrability.
6. Author, group, and specialist pages may be used for manual gap checking. Do not mirror or ingest their feeds.

Discovery should favor recall: uncertain candidates may remain in the working notes, but discovery alone never authorizes publication.

Record the run's actual queries, source status, candidates, evidence depth, and
decision in a local audit artifact. A source failure is not a zero-result run and
must not advance that source's watermark.

Read `maintenance/radar-candidates.yml` before new discovery. Resolve concrete
pending checks without redoing the completed broad search. Record titles, full
authors, primary links, last-check date and next action for unresolved candidates.
Remove resolved items from the queue; detailed exclusion judgments stay private.
Close current-run exclusions and owner-deferred historical items in the private
audit instead of keeping them in an active retry queue. Missing optional journal
metadata alone is not an unresolved candidate; reconcile it opportunistically.

For every journal-only candidate that reaches detailed review, also record the
venue authority tier (`A`, `B`, or `C`) and the evidence supporting that tier,
using `maintenance/radar-selection-policy.md`. Venue tier is internal editorial
evidence, never a public label, and never replaces the content threshold.

## Weekly publication check

At least once per ISO week:

1. run the configured Crossref ranked-title backstop over an overlapping
   first-online window, and the separate five-phrase registered-DOI pass using
   `--date-basis created`. Keep their statuses and watermarks independent. A DOI
   creation timestamp can reveal a paper but never establish its publication date.
   Preserve year/month date precision; never fill an unknown day with the first.
   Do not paginate broad terms as if mirroring Crossref;
2. query Crossref by exact title and author for recently selected or previously
   registered arXiv papers that do not yet have verified journal metadata;
3. inspect publisher pages only for strong candidates, known metadata conflicts,
   or a documented high-risk source gap; do not enumerate journal homepages as
   the primary discovery method;
4. verify journal bibliography using publisher records or publisher-deposited Crossref metadata; inspect the DOI target for material conflicts or claims beyond that evidence. An unavailable publisher page does not require repeated retries;
5. distinguish first online publication from later issue assignment, which is not a new research event;
6. review whether a source outage or narrow query caused an obvious coverage gap.

General web search may be used with exact-title, site-restricted, structure-term, and `published online` queries to find missing candidates. It is a gap-checking tool, not final evidence. Google Scholar is not required and must not be treated as a complete or stable automated source.

For every strong daily candidate, DOI and publication metadata should still be checked immediately; the weekly pass is the systematic backstop.

Crossref and publisher checks have independent state. The Crossref title pass is
a selective backstop, not a claim that every Crossref record was inspected.
Its failure must not block publication of already verified arXiv events, and a
successful arXiv run must not be described as successful Crossref coverage.
Prefer the latest successful artifact from the repository's weekly Crossref
backstop workflow. Do not make the interactive daily run wait repeatedly on an
unresponsive Crossref endpoint.

## Biweekly mathematics-index check

Every two weeks, use the configured zbMATH backstop to catch journal papers that
may lack a strong title phrase:

1. query only journal articles from the current and next issue years in the
   configured integrable-systems MSC classes, catching next-year issue assignments
   that are already online; this does not make the issue year an event date;
2. exhaust the bounded result set up to the configured hard cap, then retain
   only records newly indexed inside the overlapping datestamp window;
3. apply the same cheap relevance filter and strict value threshold used for
   other sources;
4. verify each surviving DOI from the publisher or its Crossref deposit. Use a
   verified first-online day for publication. Hold the batch if a selected journal record is incomplete.

This pass is deliberately based on mathematical classification rather than a
journal whitelist. Its successful status means the bounded MSC query completed;
it does not mean all of zbMATH or every mathematics journal was inspected.

## Selection

Apply the focused research and useful-new-direction tests in policy version 2 consistently. Judge both relevance and the concrete advance; do not substitute a field label, author name or journal prestige for either.

Use `maintenance/radar-selection-policy.md` as the detailed, versioned editorial
contract. Freshness, identity, and non-duplication are hard eligibility gates.
There is no fixed daily or weekly count, minimum, or maximum.

Internally ask:

1. Does the paper make a substantive advance on a problem, model or method directly relevant to the research focus?
2. If not, does it establish a concrete new methodological or problem connection worth following from that focus?

A paper may pass when either answer is clearly yes. Relevant well-posedness, stability and asymptotic results are eligible alongside new integrable structures, inverse methods and statistical or experimental connections. The new contribution must be explainable from primary evidence.

Do not select a paper when integrability is incidental, method transfer is routine, the result is limited to a few low-order examples or parameter plots, or the innovation cannot be explained reliably from primary sources.

These are internal selection rules. Public pages and PR descriptions must not publish negative paper-by-paper judgments.

## Verification and identity

For each selected journal record, run `python scripts/check_journal_release.py --lookup DOI`
(repeat `--lookup` for multiple DOIs). Match the title, full authors, venue, citation
year and all assigned volume/issue/pages or article number to the publisher record.
An explicit, day-precision Crossref `published-online` deposit is admissible.
If the date is missing, imprecise, ambiguous or conflicting, open the DOI yourself
in the Codex built-in browser using the available campus access. If DOI navigation
fails, try the publisher's direct article link. Inspect the article history
("Available online", "First published online" or equivalent), then the publisher's
version-of-record PDF, usually page one. Check the DOI/title on the evidence.
Use an existing Zotero snapshot/PDF when helpful. The owner need not import an
article for this workflow. Preserve current network settings. If access requires
human verification, identify the page and exact action, or proceed with another
available primary source. Report unresolved conflicts and keep publication on hold.

Before editing data:

- deduplicate by arXiv ID, DOI, and normalized title;
- verify the title and full author list;
- verify the event type and exact first-online day for journal bibliography entering the release;
- verify the current arXiv version, submission date, revision date, and official categories when applicable;
- check withdrawal/retraction banners and version comments explicitly. Retain a
  withdrawn/retracted bibliographic record with its status, but remove it from
  the public selection and report the exact title, authors and primary evidence;
- verify the abstract and specific statements supporting any annotation; omit the
  reading note when only reliable bibliography is available;
- verify DOI, journal name, volume, issue, pages or article number, year, and first online publication date when applicable;
- use arXiv, the paper PDF, DOI records, and publisher pages as final evidence.

Keep the displayed version date separate from the date of discovery. For an arXiv `new-preprint`, preserve the UTC submission date and timestamp in `papers.yml`. The website uses the v1 submission date. Record the official listing date as `signal_date` and its dated URL as `event_source`. For a `major-revision`, use the replacement-list day for `signal_date`, and record the exact selected `signal_version` and its UTC `version_date` from arXiv's version history. For a `journal-publication`, use the publisher's formal online publication date for both `signal_date` and `published`. Review accepted or early-posted dates against the publication history and publisher deposit. A scan or OAI modification timestamp alone is not announcement evidence.

Publication rule (2026-11-20): every new or updated journal citation or updated
public journal card requires complete verified bibliography and an exact first-online
day. This includes adding journal metadata to an existing preprint; preserve its
original arXiv event. Use the same exact day for a journal event and its bibliography.
Record the source, its date wording and assigned citation details as described in
`maintenance/radar-data-model.md`. An inaccessible abstract may still justify
omitting a reading note. Earlier records remain readable with their original precision.

If any selected item in the batch has an unresolved required field, keep all
prepared work in a draft and stop before merge/deploy, including on an explicit
"直接更新网站" request. Report title, DOI, fields, sources tried and conflicting
values. Keep it in the batch until resolved; silently omitting the blocked paper
or reclassifying it as a preprint invalidates the check. Resume the same batch after
verification. An unrelated failed discovery source remains a separate coverage gap.

arXiv's Eastern-time announcement schedule and the UTC date printed on a listing differ. A Friday submission may appear in Monday's category list. Preserve both dates, check the listing header and avoid inferring an exact announcement day from a submission timestamp.

`data/papers.yml` contains one current bibliographic record per paper. Do not create separate arXiv and DOI records for the same work.

`data/editions.yml` contains one public `frontier` entry per paper. If a selected paper later has a qualifying major revision, update the existing paper and frontier entries:

- retain the original arXiv ID and submission date;
- change `signal_type` and `signal_date` to the new qualifying event;
- pin `signal_version` and `version_date` even if a later correction is already available;
- preserve earlier versions still cited by briefs in `papers.yml` under `version_dates`, keyed by version such as `v2`, when the latest version changes;
- update the annotation only where the new event changes the result;
- do not append a duplicate public card.

Git history preserves the earlier event state.

If a selected preprint later receives routine first journal publication, add or
refresh its DOI and journal metadata without changing `signal_type`,
`signal_date`, or its position as a new recommendation. A journal publication is
a public radar event only for a newly discovered work that has not already been
recommended, or when the formal version itself adds a separately qualifying
major result.

## Data entry

`papers.yml` stores identity, current bibliography, verified submission/version
dates, optional withdrawal/retraction status, official `arxiv_categories` and
searchable `keywords`. Store a journal DOI when known; the arXiv-issued DOI is
derivable from arXiv ID and is not duplicated.

Schema2 `editions.yml` stores `paper_id`, nullable journal `signal_date`, `signal_type`,
optional `added_on` (required for an unknown event date), one or two approved
`directions`, an optional three-part `reading_note`, and the primary
`event_source` URL for newly verified events. The four direction labels live in
`tags.yml`; individual model/method keywords have no artificial two-tag limit.

Retired fields must not be restored: `frontier_weeks`, per-paper `week`, the four
old prose fields, entry-level `structure_tags`, and registry `tags`. Old prose and
weekly records remain recoverable in Git history; they are not hidden search text.
Keep dates distinct and preserve source precision. Historical entries without a
captured event URL may remain, but do not invent evidence for them.

When only an abstract has been checked, keep the reading note within its scope;
inspect the paper before adding technical mechanisms, priority claims or detailed
comparisons absent from the abstract. See `maintenance/radar-data-model.md`.

After a successful source run, advance only that source's watermark in
`maintenance/radar-state.yml`, even when no paper is selected. A check-only
change does not need its own daily PR; carry the state forward with the next
content change or weekly maintenance PR. Never create or restore a unified
`frontier.checked_through` field.

Do not use public contribution classes such as core/adjacent or structure advance. Do not add per-paper `自动整理` badges, BibTeX buttons, recommendation dates, title-fragment tags, or invented terminology.

Record actual source coverage and unresolved gaps in `radar-state.yml`, not weekly
publication aggregates. New announcements and replacements, Crossref online dates
and DOI registrations each retain independent progress. Counts are derived from
the selected records when needed.

The homepage shows a responsive selection of recent papers, briefs, topics and
resources. The cumulative list at `/papers/` has 25 papers per page. Filters
include the latest intake, dates, type, direction, journal, model, mathematical
question, wave, method and background. Search accepts original and translated
titles, verified bilingual signatures, arXiv IDs and DOIs. Keep the scope and
date of the collection clear. A bibliography-only record can show citation and
source information even when it has no note.

When supported by an abstract or full text, maintain a `reading_note`
mapping with `lead`, `detail` and `method_scope`. The lead
states the concrete result; detail supplies the distinguishing advance; methods/scope
retains material assumptions and distinguishes numerical evidence from theorems.
Keep these paragraphs complementary. Omit version bookkeeping, generic praise,
unsupported priority claims and generic warnings about unrelated cases. Length may
vary with the result; never discard a critical condition to meet a character target.
Display and search use the same note. Keep any reviewed topic-specific override
in `data/paper-catalog.json` tied to the cited event date, and recheck it if the
event changes.

## Rendering and validation

Never hand-edit generated radar pages.

Before rendering, add a Chinese title and reviewed topic IDs for each new paper
to `data/paper-catalog.json` using `data/taxonomy.json`. Reconcile revised titles, bibliography, bylines
and any date-bound summaries. Confirm Chinese names by paper ID, author
position and exact spelling in `data/author-names.json`. Preserve the original
byline where an identity is uncertain. Briefs and topics are separate editorial
selections. The next intake does not require a new brief or topic.

Run the following commands once the batch is ready.

```powershell
.venv\Scripts\python.exe scripts\render_radar.py
.venv\Scripts\python.exe scripts\check_project.py
```

The renderer updates `maintenance/radar-intake.json` from the reviewed events.
Include that file with the matching data changes. First selections and new
major revisions replace the latest batch. A metadata-only update leaves the
latest batch in place. Review the previous batch before rendering if a partial
batch was already processed. Local `guide/` and CI `guide-site/` are ignored.

Project checks validate the registry, terminology, citations, source watermarks,
topic references, verified bylines and the public bundle. The journal gate
compares current records to fixed fingerprints in `maintenance/journal-baseline.json`.
Never refresh those fingerprints to pass a check. Do not commit generated HTML.
Checks and deployment can run from a source snapshot without Git history.

The PR and daily branch jobs validate the build without pushing changes.
Only the main deployment job uploads `guide-site/`. It verifies the homepage,
navigation paths, static list and shared assets against their SHA-256 digests.
Report publication as verified only after that step succeeds.

Inspect the full diff after rendering. Remove annotation residue, repeated prose, temporary helpers, logs, generated preview directories, and diagnostics before review.

## Pull-request policy

- Create or update one reviewable PR only when there are qualifying events or necessary metadata/site corrections.
- Do not create an empty PR.
- Separate new research events, metadata-only corrections, sources checked, and unresolved uncertainty in the PR description.
- An explicit interactive owner request to "直接更新网站", "更新并发布", or equivalent grants publication approval for the current radar content update. Complete the data update, project check, diff review, push, and required CI; then merge the PR and verify deployment without asking for a second confirmation.
- This approval is limited to the requested paper events, necessary bibliography corrections, generated pages, and source-state updates. Selection-policy changes, site architecture, permissions, and network configuration require their own authorization and are not included in a radar publication request.
- Do not enable auto-merge, bypass required checks, or use administrative overrides. Merge only after the required checks pass for the reviewed commit.
- For check-only requests and scheduled, heartbeat, or other unattended runs, this rule grants no publication approval: prepare the finished PR and present it for owner approval. Without an explicit publication request or separate owner merge approval, do not merge.
- A temporary infrastructure failure must not disable, delete, or reschedule the maintenance procedure.

## Suggested local invocation

Use this file as the canonical prompt. For a check-only or unattended daily run:

> 按 `maintenance/daily-radar-workflow.md` 完成今天的研究雷达检查。先广覆盖发现，再筛选和核验；有实际变更才准备 PR，不要合并。

For an interactive owner request that includes publication:

> 帮我把论文雷达更新到今天，直接更新网站。汇报下有哪些新论文。

The second invocation authorizes the current content update through merge and deployment after validation. Do not request another merge confirmation solely because a PR number was assigned later. Report the deployed result, source coverage, and any unresolved evidence gaps.
