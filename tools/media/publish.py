"""Move staged media into public/ without ever altering a published file."""
import shutil


def publish(staged, public):
    """Copy every staged file, or nothing if one would change an existing file."""
    files = sorted(path for path in staged.rglob("*") if path.is_file())
    changed = [
        path.relative_to(staged).as_posix()
        for path in files
        if (public / path.relative_to(staged)).exists()
        and (public / path.relative_to(staged)).read_bytes() != path.read_bytes()
    ]
    if changed:
        raise SystemExit(
            "These published files would change. Raise `revision` in recipe.json:\n"
            + "\n".join(changed)
        )
    for path in files:
        target = public / path.relative_to(staged)
        target.parent.mkdir(parents=True, exist_ok=True)
        if target.exists():
            continue
        # Rename into place, so a final path is either absent or complete.
        partial = target.with_name(target.name + ".partial")
        try:
            shutil.copyfile(path, partial)
            partial.replace(target)
        finally:
            partial.unlink(missing_ok=True)
