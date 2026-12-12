const assert = require("node:assert/strict");
const { belongsToAuthor, mergeWorks, filterWorks, normalizeWork, freshest, resolveWorks, validSnapshot } = require("../docs/javascripts/group-papers.js");
const name = "Liming Ling";
const orcid = "0000-0002-3051-4366";
const paper = {
  DOI: "10.0000/EXAMPLE",
  title: ["Inverse scattering for a nonlinear Schrödinger equation"],
  author: [{ given: "Liming", family: "Ling" }],
  "container-title": ["Example Journal"],
  published: { "date-parts": [[2026, 9, 22]] },
  "published-print": { "date-parts": [[2027, 1]] },
};
assert(belongsToAuthor(paper, name, orcid));
assert(!belongsToAuthor({ ...paper, title: ["Serotonin and NMDA receptors in respiratory long-term facilitation"] }, name, orcid));
assert(!belongsToAuthor({ ...paper, author: [{ given: "Liming", family: "Lin" }] }, name, orcid));
assert(!belongsToAuthor({ ...paper, author: [{ given: "Liming", family: "Ling", ORCID: "https://orcid.org/0000-0000-0000-0000" }] }, name, orcid));
assert(belongsToAuthor({ ...paper, title: ["A new research direction"], author: [{ given: "L.", family: "Ling", ORCID: `https://orcid.org/${orcid}` }] }, name, orcid));
const merged = mergeWorks([[paper], [{ ...paper, DOI: paper.DOI.toLowerCase() }]], name, orcid);
assert.equal(merged.length, 1);
assert.equal(merged[0].year, "2027"); // Citation year, not an invented first-online date.
assert.equal(filterWorks(merged, "scattering", "2027").length, 1);
assert.equal(filterWorks(merged, "scattering", "2026").length, 0);
assert.equal(filterWorks(merged, "example journal", "").length, 1);
assert.equal(filterWorks(merged, "ist", "").length, 1);
assert.equal(filterWorks(merged, "https://doi.org/10.0000/EXAMPLE", "").length, 1);
const snapshot = require("../data/group-papers.json");
assert(validSnapshot(snapshot, orcid));
assert.equal(snapshot.papers.length, new Set(snapshot.papers.map(p => p.doi)).size);
const cached = { ...snapshot, time: snapshot.time + 1000 };
assert.equal(freshest([snapshot, cached], orcid), cached);
assert.equal(freshest([snapshot, { ...cached, orcid: "mismatch" }], orcid), snapshot);
assert.equal(freshest([{ ...cached, papers: [] }, null], orcid), undefined);
const failed = { status: "rejected" };
const good = { status: "fulfilled", value: [paper] };
const none = { status: "fulfilled", value: [] };
assert.deepEqual(resolveWorks([failed, failed], name, orcid, snapshot), { papers: snapshot.papers, state: "offline" });
assert.equal(resolveWorks([none, none], name, orcid, snapshot).state, "offline");
assert.equal(resolveWorks([failed, failed], name, orcid).papers.length, 0);
const partial = resolveWorks([failed, good], name, orcid, snapshot);
assert.equal(partial.state, "partial");
assert.equal(partial.papers.length, snapshot.papers.length + 1);
assert.deepEqual(resolveWorks([good, good], name, orcid, snapshot), { papers: merged, state: "live" });
assert.equal(normalizeWork({ title: ["<i>N</i>-solitons"], author: [] }).title, "N-solitons");
assert.equal(normalizeWork({}).year, "");
assert.equal(normalizeWork({ "container-title": ["Chaos, Solitons &amp; Fractals"] }).journal, "Chaos, Solitons & Fractals");
console.log("group publication identity, deduplication, and filtering checks passed");
