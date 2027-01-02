import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from media.publish import publish


class PublishTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.staged = Path(folder.name, "staged")
        self.public = Path(folder.name, "public")

    def write(self, root, name, text):
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)

    def test_adds_new_files_and_accepts_identical_ones(self):
        self.write(self.staged, "media/v1/a", "same")
        publish(self.staged, self.public)
        publish(self.staged, self.public)
        self.assertEqual((self.public / "media/v1/a").read_text(), "same")

    def test_changes_nothing_when_a_published_file_would_differ(self):
        self.write(self.public, "media/v1/b", "old")
        self.write(self.staged, "media/v1/a", "new file")
        self.write(self.staged, "media/v1/b", "altered")
        with self.assertRaises(SystemExit):
            publish(self.staged, self.public)
        self.assertEqual((self.public / "media/v1/b").read_text(), "old")
        self.assertFalse((self.public / "media/v1/a").exists())

    def test_an_interrupted_copy_leaves_no_partial_file_and_can_be_rerun(self):
        self.write(self.staged, "media/v1/a", "whole file")

        def interrupted(_source, target):
            Path(target).write_text("who")
            raise KeyboardInterrupt

        with patch("media.publish.shutil.copyfile", interrupted):
            with self.assertRaises(KeyboardInterrupt):
                publish(self.staged, self.public)
        self.assertEqual(list(self.public.rglob("a*")), [])
        publish(self.staged, self.public)
        self.assertEqual((self.public / "media/v1/a").read_text(), "whole file")


if __name__ == "__main__":
    unittest.main()
