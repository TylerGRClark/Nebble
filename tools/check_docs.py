"""Check tracked handbook links and keep raw evidence out of the public tree."""
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r"\]\(([^)]+)\)")


def main():
    output = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode()
    files = set(output.split("\0")) - {""}
    errors = []
    checked = 0
    for name in sorted(files):
        if name.startswith(("evidence/", "masters/", "docs/handbook/archive/")):
            errors.append(f"Private path tracked: {name}")
        if not name.endswith(".md"):
            continue
        source = ROOT / name
        for raw in LINK.findall(source.read_text(encoding="utf-8")):
            if raw.startswith(("http:", "https:", "mailto:", "#")):
                continue
            path, _, fragment = raw.partition("#")
            target = (source.parent / unquote(path)).resolve()
            checked += 1
            if not target.is_relative_to(ROOT) or target.relative_to(ROOT).as_posix() not in files:
                errors.append(f"{name}: missing {raw}")
            elif fragment and target.suffix == ".md":
                headings = re.findall(r"^#+ (.+)$", target.read_text(encoding="utf-8"), re.M)
                anchors = {re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-") for h in headings}
                if unquote(fragment) not in anchors:
                    errors.append(f"{name}: missing heading {raw}")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Checked {checked} local links and tracked paths")


if __name__ == "__main__":
    main()
