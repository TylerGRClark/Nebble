"""Reference checks for the Nebble catalog. No network or media files required."""
import json
from copy import deepcopy
from pathlib import Path

from jsonschema import Draft202012Validator, ValidationError


def read(label):
    return json.loads(Path(__file__).with_name(f"catalog.{label}.json").read_text())


def reader_schema(node):
    """Permit additive metadata without relaxing constraints on known fields."""
    if isinstance(node, list):
        return [reader_schema(child) for child in node]
    if isinstance(node, dict):
        return {k: reader_schema(v) for k, v in node.items() if k != "additionalProperties"}
    return node


schema = read("schema")
Draft202012Validator.check_schema(schema)
strict = Draft202012Validator(schema)
reader = Draft202012Validator(reader_schema(schema))
extensions = {
    "image/webp": (".webp",),
    "image/ktx2": (".ktx2",),
    "audio/ogg": (".ogg", ".opus"),
    "audio/mp4": (".m4a", ".mp4"),
}


def index(rows):
    found = {row["id"]: row for row in rows}
    if len(rows) != len(found):
        raise ValueError("duplicate ID")
    return found


def validate(data, pilot=True, *, runtime=False):
    (reader if runtime else strict).validate(data)
    assets, scenes, packs, credits = [
        index(data[key]) for key in ("assets", "scenes", "packs", "credits")
    ]
    paths = {}
    sources = set()
    for asset in assets.values():
        sources.update(asset["sourceIds"])
        for variant in index(asset["variants"]).values():
            path = variant["path"]
            if not path.endswith(extensions[variant["mime"]]):
                raise ValueError("extension does not match MIME type")
            fields = ("sha256", "bytes", "mime", "width", "height", "encoding", "durationSeconds")
            metadata = tuple(variant.get(k) for k in fields)
            if paths.setdefault(path, metadata) != metadata:
                raise ValueError("conflicting media path")
            if asset["role"] == "image" and variant["width"] != 2 * variant["height"]:
                raise ValueError("projection")
    if sources != credits.keys():
        raise ValueError("credits must cover exactly the referenced sources")
    for pack in packs.values():
        if set(pack["sceneIds"]) - scenes.keys():
            raise ValueError("unknown scene")
    for scene in scenes.values():
        for role in ("image", "audio", "thumbnail"):
            if assets.get(scene[role], {}).get("role") != role:
                raise ValueError("missing asset or wrong role")
        if scene["access"] == "restricted":
            if pilot or not any(scene["id"] in p["sceneIds"] for p in packs.values()):
                raise ValueError("restricted entry in pilot or missing pack")


def access(scene, packs, verified_pack_ids):
    if scene["access"] == "included":
        return "included"
    if verified_pack_ids is None:
        return "unknown"
    if any(p["id"] in verified_pack_ids and scene["id"] in p["sceneIds"] for p in packs):
        return "unlocked"
    return "locked"


def reject(change, *, runtime=False, pilot=True):
    data = read("example")
    change(data)
    try:
        validate(data, pilot=pilot, runtime=runtime)
    except (ValueError, ValidationError):
        return
    raise AssertionError("invalid fixture accepted")


def images(data):
    return data["assets"][0]["variants"]


def check():
    sample = read("example")
    validate(sample)
    for change in (
        lambda d: d.update(schemaVersion=2),
        lambda d: d["scenes"].append(dict(d["scenes"][0], title="duplicate")),
        lambda d: d["scenes"][0].update(audio="trees"),
        lambda d: d["scenes"][0].update(image="missing"),
        lambda d: d["scenes"][0].update(access="unknown"),
        lambda d: d["scenes"][0].update(tags="invalid"),
        lambda d: d["credits"].pop(),
        lambda d: images(d)[1].update(width=500),
        lambda d: images(d).pop(0),
        lambda d: images(d)[0].update(width=2048, height=1024),
        lambda d: images(d)[0].update(path="media/test.exe"),
        lambda d: images(d)[1].update(encoding="webp"),
        lambda d: images(d).append(dict(images(d)[0], id="other", sha256="f"*64)),
        lambda d: d["packs"][0].update(sceneIds=["invalid"]),
        lambda d: d["scenes"][0].update(access="restricted"),
    ):
        for runtime in (False, True):
            reject(change, runtime=runtime)

    for change in (
        lambda d: d.update(future=True),
        lambda d: d["scenes"][0].update(weather="calm"),
        lambda d: images(d)[0].update(profile="future"),
    ):
        reject(change)
        future = deepcopy(sample)
        change(future)
        validate(future, runtime=True)

    images(sample)[1]["encoding"] = "astc"
    validate(sample)
    scene = sample["scenes"][0]
    packs = sample["packs"]
    assert access(scene, packs, None) == "included"
    scene["access"] = "restricted"
    packs.append(dict(id="other", sceneIds=["trial"]))
    validate(sample, pilot=False)
    assert access(scene, packs, None) == "unknown"
    assert access(scene, packs, set()) == "locked"
    assert access(scene, packs, {"starter", "other"}) == "unlocked"
    assert access(scene, packs, {"other"}) == "unlocked"
    print("Catalog, compatibility, negative cases and simulated grants passed")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O to enable grant checks")
    check()
