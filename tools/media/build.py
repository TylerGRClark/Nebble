"""Rebuild public/media and public/catalog.json from the private originals.

Usage: python tools/media/build.py ~/nebble-private/originals

Originals stay outside the repository. Their hashes are pinned in recipe.json,
so a changed or substituted file stops the build.
"""
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image

from publish import publish

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
WEBP = {"quality": 85, "method": 6}
RATE = 48000
LOOP_SECONDS = 75
FADE_SECONDS = 3
TARGET_LUFS = -20.0
PEAK_LIMIT = 0.84  # about -1.5 dBFS
Image.MAX_IMAGE_PIXELS = 8192 * 4096


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def original(folder, entry):
    path = folder / entry["file"]
    if digest(path) != entry["sha256"]:
        raise SystemExit(f"{path} does not match the recorded original")
    return path


def resize_wrapped(image, width):
    """Resize a 360-degree panorama without leaving a seam at the back."""
    height = width // 2
    if image.size == (width, height):
        return image
    margin = 16
    scale = image.width // width
    pad = margin * scale
    wide = Image.new("RGB", (image.width + 2 * pad, image.height))
    wide.paste(image.crop((image.width - pad, 0, image.width, image.height)), (0, 0))
    wide.paste(image, (pad, 0))
    wide.paste(image.crop((0, 0, pad, image.height)), (pad + image.width, 0))
    resized = wide.resize((width + 2 * margin, height), Image.Resampling.LANCZOS)
    return resized.crop((margin, 0, margin + width, height))


def variant(path, name, mime, **extra):
    # path is <staging>/media/v<revision>/<scene>/<file>.
    return {
        "id": name,
        "path": path.relative_to(path.parents[3]).as_posix(),
        "bytes": path.stat().st_size,
        "sha256": digest(path),
        "mime": mime,
        **extra,
    }


def picture(image, folder, name, width, **extra):
    path = folder / f"{name}.webp"
    resize_wrapped(image, width).save(path, "WEBP", **WEBP)
    return variant(path, name, "image/webp", width=width, height=width // 2, **extra)


def decode(path):
    raw = subprocess.run(
        [FFMPEG, "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)


def steadiest(samples, length):
    """The stretch with the most even loudness, so that a loop draws no notice."""
    seconds = len(samples) // RATE
    levels = np.sqrt(np.mean(samples[: seconds * RATE].reshape(seconds, -1) ** 2, axis=1))
    levels = 20 * np.log10(levels + 1e-9)
    need = length // RATE
    # Skip the first and last two seconds, where recordings get handled.
    start = min(range(2, seconds - need - 2), key=lambda s: np.std(levels[s : s + need]))
    return samples[start * RATE : start * RATE + length]


def seamless(samples):
    """Fold the tail into the head with an equal-power crossfade."""
    fade = FADE_SECONDS * RATE
    curve = np.linspace(0, np.pi / 2, fade, dtype=np.float32)[:, None]
    joined = samples[-fade:] * np.cos(curve) + samples[:fade] * np.sin(curve)
    return np.concatenate([samples[fade:-fade], joined])


def loudness(samples):
    report = subprocess.run(
        [FFMPEG, "-hide_banner", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-",
         "-af", "ebur128", "-f", "null", "-"],
        input=samples.tobytes(), check=True, capture_output=True,
    ).stderr.decode()
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", report)[-1])


def sound(source, folder):
    length = (LOOP_SECONDS + FADE_SECONDS) * RATE
    loop = seamless(steadiest(decode(source), length))
    gain = 10 ** ((TARGET_LUFS - loudness(loop)) / 20)
    # A quieter result is better than clipped peaks.
    gain = min(gain, PEAK_LIMIT / float(np.abs(loop).max()))
    loop = (loop * gain).astype(np.float32)
    path = folder / "loop.ogg"
    subprocess.run(
        [FFMPEG, "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-",
         "-c:a", "libopus", "-b:a", "96k", "-map_metadata", "-1", "-fflags", "+bitexact", str(path)],
        input=loop.tobytes(), check=True,
    )
    print(f"  {path.parent.name}: {loudness(loop):.1f} LUFS")
    return variant(path, "loop", "audio/ogg", durationSeconds=LOOP_SECONDS)


def main(originals, staged):
    recipe = json.loads(Path(__file__).with_name("recipe.json").read_text())
    revision = recipe["revision"]
    scenes, assets, credits = [], [], []
    for entry in recipe["scenes"]:
        scene = entry["id"]
        folder = staged / "media" / f"v{revision}" / scene
        folder.mkdir(parents=True, exist_ok=True)

        # Pillow writes no metadata unless asked, so camera data is dropped.
        image = Image.open(original(originals, entry["image"])).convert("RGB")
        if image.width != 2 * image.height:
            raise SystemExit(f"{scene}: not a 2:1 panorama")
        sizes = [
            picture(image, folder, name, width, encoding="webp")
            for name, width in (("standard", 4096), ("high", 8192))
        ]
        preview = picture(image, folder, "preview", 512)
        loop = sound(original(originals, entry["audio"]), folder)

        ids = {"image": f"{scene}-image", "audio": f"{scene}-audio", "thumbnail": f"{scene}-thumb"}
        for role, variants, source in (
            ("image", sizes, entry["image"]),
            ("audio", [loop], entry["audio"]),
            ("thumbnail", [preview], entry["image"]),
        ):
            assets.append({"id": ids[role], "revision": revision, "role": role,
                           "sourceIds": [source["source"]], "variants": variants})
        scenes.append({
            "id": scene, "title": entry["title"], "projection": "mono-equirect",
            "yawDeg": entry["yawDeg"], **ids, "access": "included",
            "setting": entry["setting"], "tags": entry["tags"],
        })
        for source in (entry["image"], entry["audio"]):
            credits.append({"id": source["source"], **{k: source[k] for k in ("title", "creator", "license")}})

    catalog = {
        "schemaVersion": 1,
        "revision": revision,
        "scenes": scenes,
        "packs": [{"id": "starter", "sceneIds": [s["id"] for s in scenes]}],
        "assets": assets,
        "credits": credits,
    }
    # Media first, catalog last: a stopped run leaves the old catalog intact.
    publish(staged, PUBLIC)
    (PUBLIC / "catalog.json").write_text(json.dumps(catalog, indent=2) + "\n")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    with tempfile.TemporaryDirectory() as staging:
        main(Path(sys.argv[1]).expanduser(), Path(staging))
