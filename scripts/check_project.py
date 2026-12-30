#!/usr/bin/env python3
"""Offline release check. Optionally write the exact directory for Pages."""
import argparse
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pages-output", type=Path, help="new directory for the validated site")
    args = parser.parse_args()
    if not shutil.which("node"):
        raise SystemExit("Node.js is required for the guide's offline checks")
    for name in ("validate_radar", "validate_content", "check_journal_release",
                 "test_journal_release", "test_content_quality", "validate_frontier_data",
                 "validate_radar_state", "test_radar", "test_radar_discovery", "pages"):
        cmd = [sys.executable, "-B", "-X", "utf8", f"scripts/{name}.py"]
        if name == "pages" and args.pages_output:
            cmd.extend(["--output", str(args.pages_output.resolve())])
        print(f"\n== {name} ==", flush=True)
        subprocess.run(cmd, cwd=ROOT, check=True)
    print("\nAll project checks passed.")


if __name__ == "__main__":
    main()
