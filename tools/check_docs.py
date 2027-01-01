"""Check tracked Markdown destinations and reject private paths."""
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote, urlsplit

from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parents[1]
MARKDOWN = MarkdownIt("commonmark").enable(["table", "strikethrough"])


def private(path):
    name = path.name.lower()
    return (
        path.parts[:3] == ("docs", "handbook", "archive")
        or bool({"masters", "evidence"}.intersection(path.parts))
        or name.endswith((".keystore", ".jks", ".pem"))
        or name == ".env"
        or (name.startswith(".env.") and path.name != ".env.example")
    )


def parse(text):
    """Collect rendered links and approximate GitHub's heading IDs."""
    links, anchors = [], set()
    tokens = MARKDOWN.parse(text)
    for i, token in enumerate(tokens):
        if token.type != "inline":
            continue
        children = token.children or []
        for child in children:
            if child.type == "link_open":
                links.append(child.attrGet("href"))
            elif child.type == "image":
                links.append(child.attrGet("src"))
        if i and tokens[i - 1].type == "heading_open":
            label = "".join(c.content for c in children if c.type in ("text", "code_inline"))
            base = re.sub(r"[^\w -]", "", label.lower()).replace(" ", "-")
            anchor = base
            suffix = 0
            while anchor in anchors:
                suffix += 1
                anchor = f"{base}-{suffix}"
            anchors.add(anchor)
    return links, anchors


def check(root, files):
    errors = []
    checked = 0
    folders = {parent for path in files for parent in path.parents}
    pages = {}
    for path in sorted(files):
        if private(path):
            errors.append(f"Private path tracked: {path}")
        elif path.suffix.lower() == ".md" and not (root / path).is_symlink():
            pages[path] = parse((root / path).read_text(encoding="utf-8"))

    for source, (links, _) in pages.items():
        for raw in links:
            url = urlsplit(raw)
            if url.scheme or url.netloc:
                continue
            checked += 1
            local = unquote(url.path)
            target = source
            if local:
                absolute = (root / source.parent / local).resolve()
                if not absolute.is_relative_to(root):
                    errors.append(f"{source}: outside repository {raw}")
                    continue
                target = absolute.relative_to(root)
            if target not in files and target not in folders:
                errors.append(f"{source}: missing {raw}")
            elif url.fragment and target in pages and unquote(url.fragment) not in pages[target][1]:
                errors.append(f"{source}: missing heading {raw}")
    return checked, errors


def main():
    output = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode()
    checked, errors = check(ROOT, {Path(name) for name in output.split("\0") if name})
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Checked {checked} local links and tracked paths")


if __name__ == "__main__":
    main()
