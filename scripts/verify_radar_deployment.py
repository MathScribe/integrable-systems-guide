"""Verify the public guide against the exact HTML uploaded to Pages."""
import argparse
import hashlib
import time
from pathlib import Path
from urllib.error import URLError
from urllib.request import Request, urlopen


def verify(index, site_url, attempts=6, delay=10, relative=""):
    expected = hashlib.sha256(index.read_bytes()).hexdigest()
    url = f"{site_url.rstrip('/')}/{relative}?verify={expected[:20]}"
    for attempt in range(1, attempts + 1):
        try:
            request = Request(url, headers={"Cache-Control": "no-cache", "Accept-Encoding": "identity"})
            with urlopen(request, timeout=20) as response:
                actual = hashlib.sha256(response.read()).hexdigest()
                if response.status == 200 and actual == expected:
                    print(f"Verified {relative or '/'} against the deployed artifact ({expected}).")
                    return
                error = f"HTTP {response.status}, received SHA-256 {actual}"
        except (OSError, URLError) as exc:
            error = str(exc)
        print(f"Public verification {attempt}/{attempts}: {error}", flush=True)
        if attempt < attempts:
            time.sleep(delay)
    raise SystemExit(f"Deployment verification failed for {url}; expected SHA-256 {expected}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("index", type=Path, help="index.html from the uploaded build")
    parser.add_argument("site_url", help="public Pages site URL")
    parser.add_argument("--all-pages", action="store_true", help="also verify the static list, directories and assets")
    args = parser.parse_args()
    verify(args.index, args.site_url)
    if args.all_pages:
        for page in sorted(args.index.parent.rglob("*")):
            if page.is_file() and page != args.index:
                relative = page.relative_to(args.index.parent).as_posix()
                if page.name == "index.html":
                    relative = relative.removesuffix("index.html")
                verify(page, args.site_url, relative=relative)
