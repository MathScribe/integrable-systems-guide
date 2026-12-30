"""Public source links for local validation and optional online audits."""
from __future__ import annotations

from dataclasses import dataclass
import json
from pathlib import Path
import re

import yaml
from validate_radar import validate_url


@dataclass(frozen=True)
class Link:
    source: str
    field: str
    url: str


def inventory(root: Path) -> list[Link]:
    for directory in ("content", "data"):
        if not (root / directory).is_dir():
            raise ValueError(f"{root / directory}: missing source directory")
    links = []

    def walk(value, source, field):
        if isinstance(value, dict):
            label = value.get("id") or value.get("paper_id")
            if label:
                field += f"[{label}]"
            for key, child in value.items():
                detail = f"{field}.{key}"
                if key in {"url", "homepage", "event_source"} and child is not None:
                    links.append(Link(source, detail, child))
                elif key in {"doi", "ax", "arxiv_id"} and child:
                    base = "https://doi.org/" if key == "doi" else "https://arxiv.org/abs/"
                    links.append(Link(source, detail, base + str(child)))
                else:
                    walk(child, source, detail)
        elif isinstance(value, list):
            for index, child in enumerate(value):
                walk(child, source, f"{field}[{index}]")

    for path in sorted((root / "data").glob("*.yml")):
        obj = yaml.load(path.read_text("utf-8"), Loader=getattr(yaml, "CSafeLoader", yaml.SafeLoader))
        walk(obj, path.relative_to(root).as_posix(), "$")
    for name in ["content/resources.json", "data/bibliography.json"]:
        walk(json.loads((root / name).read_text("utf-8")), name, "$")
    for path in sorted((root / "content").glob("*.js")):
        for number, line in enumerate(path.read_text("utf-8").splitlines(), 1):
            for url in re.findall(r"""['"](https?://[^'"]+)['"]""", line):
                links.append(Link(path.relative_to(root).as_posix(), str(number), url))
    return links


def validate_links(root: Path) -> list[str]:
    errors = []
    for link in inventory(root):
        if link.source == "content/resources.json" and link.url == "#group-work":
            continue
        try:
            validate_url(link.url, f"{link.source}:{link.field}")
        except ValueError as exc:
            errors.append(str(exc))
    return errors
