"""Refresh the public Crossref fallback explicitly, never during an offline build."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import subprocess
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import yaml

ROOT = Path(__file__).resolve().parents[1]
SELECT = "DOI,title,author,container-title,published,published-print,published-online,volume,page,article-number"


def records(params, capture=None):
    if capture:
        data = json.loads(capture.read_text(encoding="utf-8"))
    else:
        url = "https://api.crossref.org/works?" + urlencode(dict(select=SELECT, rows=200, **params))
        request = Request(url, headers={"User-Agent": "IntegrableSystemsResearchRadar/1.0 (https://mathscribe.github.io/integrable-systems-guide/)"})
        with urlopen(request, timeout=35) as response:
            data = json.load(response)
    if data["status"] != "ok" or not data["message"]["items"]:
        raise ValueError("Crossref returned no data. Leaving the previous snapshot in place.")
    return data["message"]["items"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--captures", type=Path, help="Reuse a paired orcid.json and name.json Crossref capture")
    args = parser.parse_args()
    cfg = yaml.safe_load((ROOT / "data/group-work.yml").read_text(encoding="utf-8"))
    name, orcid = cfg["name"], cfg["orcid"]
    batches = [
        records({"filter": f"orcid:https://orcid.org/{orcid},type:journal-article"}, args.captures and args.captures / "orcid.json"),
        records({"query.author": name, "filter": "type:journal-article"}, args.captures and args.captures / "name.json"),
    ]
    timestamp = datetime.now(timezone.utc).timestamp()
    if args.captures:
        timestamp = min((args.captures / file).stat().st_mtime for file in ("orcid.json", "name.json"))
    # Use exactly the same identity checks and title normalization as the live widget.
    script = """
      const {mergeWorks,validSnapshot} = require('./docs/javascripts/group-papers.js');
      const {batches,name,orcid,time} = JSON.parse(require('node:fs').readFileSync(0,'utf8'));
      const snapshot = {orcid,time,papers:mergeWorks(batches,name,orcid)};
      if (!validSnapshot(snapshot,orcid)) throw new Error('Invalid Crossref snapshot');
      process.stdout.write(JSON.stringify(snapshot));
    """
    payload = dict(batches=batches, name=name, orcid=orcid, time=int(timestamp * 1000))
    snapshot = json.loads(subprocess.check_output(
        ["node", "-e", script], cwd=ROOT, input=json.dumps(payload).encode()))
    target = ROOT / "data/group-papers.json"
    target.write_text(json.dumps(snapshot, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Saved {len(snapshot['papers'])} group articles. Review the DOI and author changes before committing.")


if __name__ == "__main__":
    main()
