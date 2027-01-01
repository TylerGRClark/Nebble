import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from check_docs import check


class DocsTests(unittest.TestCase):
    def verify(self, text, extra=()):
        with TemporaryDirectory() as folder:
            root = Path(folder).resolve()
            (root / "docs/handbook").mkdir(parents=True)
            (root / "README.md").write_text(text)
            (root / "docs/handbook/start.md").write_text("# A **heading**")
            paths = {"README.md", "docs/handbook/start.md", *extra}
            return check(root, {Path(p) for p in paths})

    def test_valid_links_and_examples(self):
        self.assertEqual(self.verify("""# Quick Start
[x](README.md "Title") [folder](docs/handbook) [here](#quick-start)
[heading][r] `[code](missing.md)`

[r]: docs/handbook/start.md#a-heading

```md
[example](missing.md)
```
"""), (4, []))

    def test_broken_links(self):
        for text in ("[x](#nope)", "[x][r]\n\n[r]: missing.md",
                     "[folder](docs/missing)", "[x](../outside)"):
            with self.subTest(text=text):
                count, errors = self.verify(text)
                self.assertEqual((count, len(errors)), (1, 1))

    def test_tracked_private_paths(self):
        for path in ("release.keystore", "a/b/key.jks", "cert.PEM", ".env",
                     "src/.env.production", "masters/a", "evidence/log",
                     "docs/handbook/archive/study"):
            with self.subTest(path=path):
                self.assertEqual(self.verify("", [path])[1], [f"Private path tracked: {path}"])
        self.assertEqual(self.verify("", [".env.example", "src/.env.example"]), (0, []))
