const assert = require("node:assert/strict");
const { filterEntries, paginate, fold, defaultDateRange, createCollection } = require("../docs/javascripts/radar.js");
const { identifier } = require("../docs/javascripts/paper-search.js");
const all = { q: "", period: "all", topic: "", from: "", to: "" };
const rows = [
  { date: "2026-09-26", directions: ["spectral", "waves"], search: fold("Schrödinger inverse scattering Lin") },
  { date: "2026-08-28", directions: ["structures"], search: fold("Painlevé geometry") },
  { date: "2026-08-27", directions: ["spectral"], search: fold("Old scattering") },
  { date: "2026-09-27", directions: ["waves"], search: fold("Future event") },
];
assert.equal(filterEntries(rows, all).length, 4);
assert.equal(filterEntries(rows, { ...all, q: "schrodinger lin" }).length, 1);
assert.equal(filterEntries(rows, { ...all, topic: "spectral" }).length, 2);
assert.equal(filterEntries(rows, { ...all, topic: "waves" }).length, 2);
assert.equal(filterEntries(rows, { ...all, period: "30" }, "2026-09-26").length, 2);
assert.equal(filterEntries(rows, { ...all, period: "custom", from: "2026-08-28", to: "2026-08-28" }).length, 1);
assert.equal(filterEntries(rows, { ...all, period: "custom", from: "2026-09-26", to: "2026-08-28" }).length, 0);
assert.equal(filterEntries(rows, { ...all, topic: "structures", q: "scattering" }).length, 0);
assert.equal(filterEntries(rows, { ...all, topic: "spectral", period: "custom", from: "2026-09-01", to: "2026-09-26" }).length, 1);
assert.deepEqual(defaultDateRange("", "", "2026-06-15", "2026-09-27"), { from: "2026-06-15", to: "2026-09-27" });
assert.deepEqual(defaultDateRange("2026-01-01", "2026-02-01", "2026-06-15", "2026-09-27"), { from: "2026-01-01", to: "2026-02-01" });
assert.deepEqual(defaultDateRange("2026-08-01", "", "2026-06-15", "2026-09-28"), { from: "2026-08-01", to: "2026-09-28" });
const many = Array.from({ length: 41 }, (_, id) => ({ id }));
assert.equal(paginate(many, 1).entries.length, 20);
assert.equal(paginate(many, 2).entries[0].id, 20);
assert.equal(paginate(many, 999).entries[0].id, 40);
assert.equal(paginate(many, -1).page, 1);
assert.equal(paginate([], 2).pages, 0);

const journal = "10.1016/j.rinam.2026.100796";
const index = {
  size: 2, pages: ["second.json"], search: "search.json",
  rows: [
    ["a", "2026-12-10", ["spectral"], "new-preprint"],
    ["b", "2026-12-08", ["waves"], "major-revision"],
    ["c", "2026-12-08", ["structures"], null], // Date correction only.
    ["d", "2026-12-07", ["spectral"], "journal-publication"], // Earlier date, new intake.
  ],
};
const files = {
  "second.json": ["card c", "card d"],
  "search.json": [
    ["Riemann--Hilbert for derivative nonlinear Schrödinger equations", ["2612.14166"]],
    ["Riemann–Hilbert problem for a discrete nonlinear Schrodinger equation", ["nlin/0105053"]],
    ["Distributional statistics", []],
    ["Inverse scattering transform and Riemann-Hilbert problems", [journal]],
  ],
};
async function testDataLoading() {
  const requests = [];
  const store = createCollection(index, ["card a", "card b"], async (file) => {
    requests.push(file);
    return files[file];
  });
  const hits = (q, extra = {}) => filterEntries(store.entries, { ...all, q, ...extra }).map(row => row.anchor);
  assert.deepEqual(hits("", { batch: "all" }), ["a", "b", "d"]);
  assert.deepEqual(hits("", { batch: "major-revision" }), ["b"]);
  assert.deepEqual(hits("", { batch: "journal-publication", period: "custom", from: "2026-12-08" }), []);
  assert.equal(await store.markup(store.entries[0]), "card a");
  assert.deepEqual(requests, []);
  assert.deepEqual(await Promise.all(store.entries.slice(2).map(store.markup)), ["card c", "card d"]);
  assert.deepEqual(requests, ["second.json"]);
  await Promise.all([store.loadSearch(), store.loadSearch()]);
  assert.deepEqual(requests, ["second.json", "search.json"]);
  for (const q of ["Riemann-Hilbert", "riemann hilbert", "Riemann--Hilbert", "Riemann–Hilbert", "Riemann‑Hilbert", "RHP"]) {
    assert.deepEqual(hits(q), ["a", "b", "d"], q);
  }
  assert.deepEqual(hits("IST"), ["d"]); // No substring match on "statistics".
  assert.deepEqual(hits("NLS"), ["a", "b"]);
  assert.deepEqual(hits("DNLS", { topic: "waves" }), ["b"]);
  assert.deepEqual(hits('Schr\\"{o}dinger'), ["a", "b"]);
  assert.deepEqual(hits("RHP 2612.14166"), ["a"]);
  assert.deepEqual(hits("arXiv: 2612.14166v2"), ["a"]);
  assert.deepEqual(hits("https://arxiv.org/pdf/2612.14166v1.pdf?download=1"), ["a"]);
  assert.deepEqual(hits("https://doi.org/10.48550/arXiv.2612.14166"), ["a"]);
  assert.deepEqual(hits("https://arxiv.org/abs/nlin/0105053v1"), ["b"]);
  assert.deepEqual(hits("doi:" + journal.toUpperCase()), ["d"]);
  assert.deepEqual(hits("https://doi.org/" + encodeURIComponent(journal)), ["d"]);
  assert.deepEqual(hits("10.1016/j.rinam.2026.10079"), []);
  assert.equal(identifier("https://doi.org/10.1007/JHEP07(2026)120"), "10.1007/jhep07(2026)120");
  assert.equal(identifier("https://doi.org/%"), "");
  let failed = true;
  const recovering = createCollection(index, [], async (path) => {
    if (failed) throw new Error("offline");
    return files[path];
  });
  await assert.rejects(recovering.loadSearch(), /offline/);
  await assert.rejects(recovering.markup(recovering.entries[2]), /offline/);
  failed = false;
  await recovering.loadSearch();
  assert.equal(await recovering.markup(recovering.entries[2]), "card c");
}

testDataLoading().then(() => console.log("Radar query, update, lazy page and recovery checks passed."))
  .catch((error) => { console.error(error); process.exitCode = 1; });
