"""Compile the public site. No network access, uploading or credential handling."""
import argparse
import base64
import json
import posixpath
from hashlib import sha256
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess

from catalog import ROOT, INTAKE, compile_data, public_js

SRC = ROOT / "src"
CONTENT = ROOT / "content"
KATEX = SRC / "vendor/katex"
# Shared by the builder and browser. No per-paper or per-topic directory trees.
ROUTES = {
    "": "#home", "papers/": "#radar", "brief/": "#brief", "topics/": "#problems",
    "resources/": "#resources", "group-work/": "#group-work", "about/": "#about",
    "sources/": "#about?part=sources", "editorial-policy/": "#about?part=policy",
}
TITLES = ("首页", "研究论文", "研究简报", "研究专题", "学术资源", "论文目录", "收录与来源", "数据来源", "筛选方法")
BLOCKED = re.compile(
    r"(?i)file:///|(?:[A-Z]:[/\\]+(?:users|git_project|documents)[/\\])|zotero://|codex://|"
    r"CNM\d{4}|ISP\d{4}|研究提示词|完整 AI 研究|工作笔记|在组时间|内部资料|待核线索|"
    r"会议密码|会议ID|未公开|"
    r"https?://[^\s/<>]+:[^\s/<>]+@|-----BEGIN [\w ]*PRIVATE KEY-----|"
    r"github_pat_\w{40,}|gh[pousr]_\w{32,}|sk-[a-zA-Z0-9_-]{32,}|"
    r"[?&](?:access_token|token|api_key|password|signature|secret|auth)=[a-z0-9%_-]{12,}|"
    r"(?<![\w+.-])[\w+.-]+@[\w.-]+\.[a-z]{2,}\b|(?<![\w.])1[3-9]\d{9}(?![\w.])|"
    r"https?://(?:127\.0\.0\.1|localhost|192\.168\.)"
)


class AssetAudit(HTMLParser):
    """Check parsed tags, ignoring HTML examples inside KaTeX and JS strings."""
    def __init__(self, name, files):
        super().__init__()
        self.name = name
        self.files = files

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        if tag in {"iframe", "object", "embed", "base"}:
            raise ValueError(f"Review embedded {tag}")
        for key in ("src", "srcset", "href") if tag == "link" else ("src", "srcset"):
            value = props.get(key)
            if value and not value.startswith("data:"):
                target = posixpath.normpath(posixpath.join(posixpath.dirname(self.name), value))
                if target not in self.files or not target.startswith("assets/"):
                    raise ValueError(f"Missing or external {tag} asset in {self.name}")


def static_list(db):
    yield """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>研究论文 · 可积系统指南</title><style>body{margin:2em auto;padding:0 4%;max-width:70em;
font:16px/1.7 system-ui;color:#182c4c;overflow-wrap:anywhere}a{color:#194eab}h2,p{margin:.35em 0}
article{border-top:1px solid #dae3f0;padding:.65em 0}h2{font-size:1.05em}:target{background:#eff6ff}</style>
</head><body><a href="./papers/">返回研究论文</a>　<a href="https://github.com/MathScribe/integrable-systems-guide" rel="noreferrer">GitHub</a><h1>研究论文</h1>"""
    for p in db["papers"]:
        if not p.get("event"):
            continue
        ident = p["id"]
        links = []
        if p["ax"]:
            code = escape(p["ax"] + p.get("version", ""))
            links.append(f'<a href="https://arxiv.org/abs/{code}">arXiv:{code}</a>')
        if p["doi"]:
            doi = escape(p["doi"])
            links.append(f'<a href="https://doi.org/{doi}">{doi}</a>')
        yield f'<article id="{ident}"><h2><a href="./#{ident}">{escape(p["cn"])}</a></h2>'
        yield f'<p>{escape(p["title"])}</p><p>{escape(" · ".join(p["authors"]))}</p>'
        label = {"new-preprint":"首版提交", "major-revision":"修订提交", "journal-publication":"期刊上线"}[p["event"]]
        when = (label if p["date"] else "本站收录") + " " + p["paperDate"]
        dates = [when]
        if p.get("announced"):
            dates.append("arXiv 公告 " + p["announced"])
        if p.get("online") and p["event"]!="journal-publication":
            dates.append("期刊上线 " + p["online"])
        citation = " · ".join(escape(str(v)) for v in [*dates,p["journal"],p["volume"],p["pages"],p["year"] if p["journal"] else ""] if v)
        yield f'<p>{citation}　{" · ".join(links)}</p>'
        if p.get("lead"):
            yield '<details><summary>论文提要</summary>'+''.join(
                f'<p>{escape(p[k])}</p>' for k in ("lead", "detail", "method") if p.get(k))+'</details>'
        yield '</article>'
    yield '</body></html>'


def text(path):
    return path.read_text(encoding="utf-8")


def embedded(path, mime):
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def runtime(db, production):
    code = ["'use strict'", "window.GUIDE_PATHS=" + json.dumps(ROUTES), public_js(db)]
    code.extend(text(CONTENT / name) for name in
                ("questions.js", "waves.js", "benjamin-ono.js", "briefs.js", "reading.js"))
    code.extend(text(SRC / name) for name in
                ("profiles.js", "literature.js", "bookmarks.js", "research.js", "navigation.js"))
    if production:
        code.append(text(SRC / "metrics.js"))
    code.append(text(SRC / "app.js"))
    return "\n;\n".join(code)


def assets(db, production):
    css = re.sub(r"src:url\((fonts/[\w-]+\.woff2)\)[^}]*",
                 lambda m: "src:url(" + embedded(KATEX / m[1], "font/woff2") + ") format('woff2')",
                 text(KATEX / "katex.min.css"))
    if "url(fonts/" in css or "url(http" in css:
        raise ValueError("Incomplete font bundle")
    return {"style.css": css + "\n" + text(SRC / "style.css"),
            "katex.js": "/*\n" + text(KATEX / "LICENSE") + "\n*/\n" + text(KATEX / "katex.min.js"),
            "guide.js": runtime(db, production)}


def template():
    html = text(SRC / "index.html").replace('"mark.svg"', '"' + embedded(SRC / "mark.svg", "image/svg+xml") + '"')
    return html.replace('  <link rel="stylesheet" href="vendor/katex/katex.min.css">\n', "")


def standalone_html(parts):
    html = template().replace('data-root="./"', 'data-root=""')
    html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + parts["style.css"] + '</style>')
    scripts = "".join("<script>\n" + re.sub("</script", lambda _: "<\\/script", parts[k], flags=re.I) +
                      "\n</script>" for k in ("katex.js", "guide.js"))
    return html.replace("<!-- runtime -->", scripts).replace("<!-- static-list -->", "")


def entry_page(directory, title, names):
    base = "../" if directory else "./"
    html = template().replace('data-root="./"', f'data-root="{base}"')
    if directory:
        html = html.replace("<title>可积系统指南", f"<title>{title} · 可积系统指南")
        # On disk, keep all bookmarks under the same file origin.
        html = html.replace('data-root="../"', f'data-root="../" data-entry="{ROUTES[directory]}"')
    html = html.replace('href="style.css"', f'href="{base}{names["style.css"]}"')
    html = html.replace("<!-- static-list -->", f'<a href="{base}radar-all.html">浏览静态论文列表</a>')
    scripts = "\n".join(f'<script src="{base}{names[k]}"></script>' for k in ("katex.js", "guide.js"))
    return html.replace("<!-- runtime -->", scripts)


def render(db, production=False, portable=False):
    parts = assets(db, production)
    if portable:
        files = {"index.html": standalone_html(parts)}
    else:
        files, names = {}, {}
        for filename, body in parts.items():
            stem, suffix = filename.split(".")
            revision = "-" + sha256(body.encode()).hexdigest()[:16] if production else ""
            name = f"assets/{stem}{revision}.{suffix}"
            names[filename] = name
            files[name] = body
        for directory, title in zip(ROUTES, TITLES, strict=True):
            files[directory + "index.html"] = entry_page(directory, title, names)
        files["radar-all.html"] = "\n".join(static_list(db))
        expected = [p["id"] for p in db["papers"] if p.get("event")]
        if re.findall(r'<article id="([^"]+)"', files["radar-all.html"]) != expected:
            raise ValueError("Missing or reordered static bibliography entry")
    for path, body in files.items():
        if BLOCKED.search(body):
            raise ValueError(f"Review non-public fields in {path}")
        if path.endswith(".html"):
            audit = AssetAudit(path, files)
            audit.feed(body)
            audit.close()
    if ("window.guideMetrics=" in parts["guide.js"]) != production:
        raise ValueError("Incorrect analytics boundary")
    subprocess.run(["node", "scripts/check_release.cjs"], input=parts["guide.js"].encode("utf-8"),
                   cwd=ROOT, check=True)
    return files


def build(output=None, *, update=False, standalone=None, production=False):
    db, intake = compile_data(update=update)
    files = render(db, production, portable=standalone is not None)
    if standalone:
        if standalone.suffix.lower() != ".html" or standalone.resolve() == (SRC / "index.html").resolve():
            raise ValueError("Select a separate HTML destination")
        standalone.write_bytes(files["index.html"].encode())
    elif output:
        # Production must use a fresh directory. Local previews can be refreshed in place.
        output.mkdir(parents=True, exist_ok=not production)
        for name, body in files.items():
            dest = output / name
            if not dest.resolve().is_relative_to(output.resolve()) or dest.is_symlink():
                raise ValueError("Unexpected output link")
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(body.encode())
    if update and intake != json.loads(text(INTAKE)):
        INTAKE.write_text(json.dumps(intake, ensure_ascii=False, indent=2) + "\n", "utf-8", newline="\n")
    print("Verified", len(files), "files. Index SHA-256:", sha256(files["index.html"].encode()).hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="write a fresh local Pages directory, omit for a dry run")
    args = parser.parse_args()
    build(output=args.output, production=True)
