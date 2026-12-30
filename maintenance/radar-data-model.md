# Radar data and source responsibilities

Schema2 removes unused weekly aggregates and duplicated prose. Public presentation
is generated; raw source pages and editorial judgments are not copied into the site.

| Location | Responsibility |
| --- | --- |
| `data/papers.yml` | One current bibliography per work: ID, title, complete authors, primary URL, arXiv ID, journal DOI and citation, original/updated dates, version, verification date, optional status, categories and keywords |
| `data/editions.yml` | Public selection: paper ID, event date/type, optional intake date, one or two directions, optional single reading note, and primary evidence source |
| `data/tags.yml` | Only the four approved direction IDs and labels |
| `data/paper-catalog.json` and `data/taxonomy.json` | Chinese titles, reviewed topic assignments and the five filter groups |
| `data/author-names.json` | Verified Chinese names tied to paper ID, byline index and original spelling |
| `data/bibliography.json` and `data/group-work.yml` | Separate curated bibliography and its public author identity |
| `maintenance/radar-intake.json` | Recent event membership and revision markers, maintained by the renderer |
| `maintenance/journal-baseline.json` | Fixed signature of each pre-policy journal citation and associated event for release checks |
| `maintenance/radar-sources.yml` | Bounded discovery categories, query phrases, caps and date-basis configuration |
| `maintenance/radar-state.yml` | Independent successful new/replacement, online/registration and index progress; explicit gaps and source limitations |
| `maintenance/radar-candidates.yml` | Active unresolved candidates with identity, sources and next action; closed/deferred decisions remain in private audits |
| `.radar-audit/` | Ignored raw responses, detailed screening and comparison evidence, failed requests, private review reports |

## Retired and retained fields

- Retired: `frontier_weeks` and `week`; counts/date groups can be derived if needed.
- Retired: `summary`, `main_result`, `integrable_structure`, `innovation`; all selected
  annotations use `reading_note.lead/detail/method_scope`. Reviewed overrides in the catalogue expire on an event date change.
- Merged: paper `tags` and entry `structure_tags` become paper `keywords`; categories
  also move to the bibliography. Keywords remain searchable, not extra UI filters.
- `signal_date` and `signal_type` identify the selected event. For a major revision,
  `signal_version` and `version_date` pin the selected arXiv version independently
  of later metadata changes. Additional historical `version_dates` on the paper
  keep older citations verifiable. Display, sorting and date filters use the
  cited version's UTC date or the journal's formal online date.
- Retained: `metadata_checked_at`, `metadata_note` and optional exact `submitted_at`
  preserve verification context. They are not shown as recommendation badges.
- Journal DOI is retained. An arXiv-issued DOI is derivable and no longer duplicated.
- `status: withdrawn` or `retracted` retains identity while preventing public selection.

## Evidence boundaries

Catchup pages provide day-level official events for roughly90 days. A cross-list
is not automatically a first announcement. Its server omits journal-reference-only
changes and replacements beyond v5, so current primary histories are checked for
selected/high-priority papers where that limitation matters. An OAI record's last
modification is not a substitute for a first announcement date.

Crossref's online and registered-DOI passes use separate watermarks. Registration
finds records missing published-online metadata, but never supplies a publication
date. Preserve year/month precision; no synthetic January1 or first-of-month dates.
The zbMATH issue-year window includes the following year and uses index timestamps
only for discovery. Publisher first-online evidence determines journal events.

Verified journal bibliography may be selected without a reading note. It renders
as a compact row with primary links. Historical missing online dates
are explicit `signal_date: null`, allowed only with journal DOI, citation year,
primary `event_source` and valid `added_on`. A publisher's Crossref deposit is an
acceptable primary metadata source. `added_on` is the actual site intake date,
not a claim about first discovery or publication. Only a journal entry without
a verified day may fall back to `added_on`, marked explicitly as an intake.
Known event dates are never replaced by newer intake dates.
Keep issue years (including next-year assignments) in the citation. Reconcile
missing optional fields on a later successful source pass, without repeated
publisher retries or an active pending item solely for those fields.

For journal bibliography entering or changing after the release gate is enabled,
store the exact first-online day in `papers.yml` as `published`. Record a
`first_online_evidence` mapping on the same paper, with `url` (primary source;
use its public DOI/URL for a saved publisher PDF), `statement` (the date label
and value as printed, or the explicit Crossref published-online date-parts),
and `date` (that value normalized to YYYY-MM-DD). For example:

```yaml
published: '2026-11-04'
first_online_evidence:
  url: https://doi.org/10.1016/j.jde.2026.114897
  statement: 'Available online 4 November 2026'
  date: '2026-11-04'
  unassigned: [issue]
```

Include in `unassigned` only fields confirmed unassigned or inapplicable on
the primary citation: `volume`, `issue`, or `locator` (pages/article number).
An unknown or conflicting required detail holds the entire batch before release.

The migration preserves all identities, event dates, selection and reading notes.
Old fields remain recoverable from the pre-migration Git commit. Only verified
content updates in a separate commit change the public selection.
