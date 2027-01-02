# Published media

`build.py` turns private originals into `public/media/` and `public/catalog.json`. Sources, creators and original checksums are pinned in `recipe.json`.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r tools/media/requirements.txt
.venv/bin/python tools/media/build.py ~/nebble-private/originals
```

Originals, license page snapshots and rights records are kept outside this repository. Each original can be downloaded again from the URL in the recipe and checked against its hash.

- Photos are CC0 from Poly Haven, encoded as WebP at 4096 and 8192 wide.
- Sounds are CC0 from Freesound. They come from Freesound's MP3 previews, not the lossless uploads, so replace them before judging audio quality finally.
- `yawDeg` is the heading shown straight ahead, measured to the right of the image centre.
- A published file is never changed in place. The build stops if one would differ; raise `revision` so that it gets a new path.
