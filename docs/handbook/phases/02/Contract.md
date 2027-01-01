# 02 · Media sourcing, rights and production

**Nebble v0.3 · 6–12 h for two scenes · Entry condition: 00 candidates or equivalent, 01 schema for export**

Turn two real environments into repeatable, legally reviewable sets of media with a complete chain back to each original.

This phase serves a quiet, fixed-view nature experience for seated rest or stationary cycling. Quest 2 is the first test device. Quest 3 is a primary quality target. The pilot includes all its content. Keep paid offers, account collection and sensor input out of the base experience.

## 02.1 · Acquisition and selection

Start manually with the 8K tonemapped JPGs for [Forest Slope](https://polyhaven.com/a/forest_slope) and [Blouberg Sunrise 2](https://polyhaven.com/a/blouberg_sunrise_2). Preserve the [Poly Haven asset license](https://polyhaven.com/license). For a production master prefer the full-resolution HDR source. Consider ambientCG as a second source. For sound, search Freesound using the CC0 filter and confirm the individual recording page. Reject music, speech, obvious traffic and short recognizable repeating events.

A free download alone is insufficient. For each photo, field recording, sound layer and derivative record whether editing, commercial use, web delivery and local offline copies are covered. Keep author, title, URL, acquisition date, exact terms, retained proof, original hash, edits, derivative hashes and reviewer. Keep ambiguous rights on hold. Flag identifiable people, protected marks and location restrictions for separate review. Never infer ownership from a search result.

### Content records

Keep source masters and evidence outside the public bundle. For the pilot, prefer original work and verified CC0 media. [Poly Haven’s license](https://polyhaven.com/license) covers its assets. Save the individual asset page and license evidence at acquisition. Review recordings independently. Use an original thumbnail derived from the approved master.

| Record | Minimum fields | Validation |
|---|---|---|
| Catalog | Schema version, revision, ordered scene IDs | Unique IDs, known schema, no dangling scene references |
| Scene | ID, title, mono projection, initial heading, image, audio and thumbnail IDs | All references resolve. Include a sound asset even when the user selects mute. |
| Asset variant | Asset ID, revision, role, source ID, MIME type, dimensions or duration, bytes, checksum, relative URL | Match actual file, allowed origin and supported media type |
| Source and rights | Source ID, creator, acquisition date, source URL, license, evidence location, edits and approval status | Every variant traces to an approved source including derivatives. Missing evidence blocks public release. |
| Preferences | Schema version, favorite IDs, last scene, volume, duration | Discard stale references, clamp values and restore safe defaults after corruption |

**Pipeline:** Preserve the original, record rights, level and tone-map once, produce test variants, generate a thumbnail, trim and loop audio, validate files, then inspect the result in the headset. Listen across at least three loop boundaries. Record source revision and tool settings so the output can be regenerated. Publish immutable media first and switch the catalog last.

## 02.2 · Repeatable Linux processing

1. Ingest read-only originals into private storage. Compute SHA-256, retain a second backup and compare hashes for duplicates. Flag visually similar captures for human selection. A different lighting condition may merit a separate scene.
2. Inspect a complete turn and poles. Level pitch and roll, repair the tripod area if permitted and remove sensitive metadata from derivatives. Record yaw separately. Do not bake the preferred heading into unrelated assets.
3. For HDR masters use OpenImageIO or equivalent to tone-map once to a consistent sRGB master. Preserve detail in clouds and deep shade. Avoid applying a second tone map to a JPG. Check seam wrap after resizing.
4. Produce 512×256 preview, 4096×2048 and 8192×4096 WebP using one quality setting. Add 8K KTX2 UASTC for testing using the identical color master, with mipmaps for the sphere. Validate with KTX tools. Keep actual encoder versions, settings, sizes and durations.
5. For audio use lossless masters where available. Trim, loop and test as specified below. Keep credited source IDs for every layer of a mix. Hash outputs only after final encoding.
6. Export to versioned paths under media/. Check magic bytes, expected MIME, dimensions, durations, byte counts, SHA-256, allowed local paths and rights approvals. Derive public credits from the private evidence records. Strip private notes and filesystem paths.
7. Stage immutable variants first. Fetch back and compare digests, then publish the catalog last. An interrupted run must never replace a working catalog with unresolved references.

## 02.3 · Quality and throughput

Use a 1–5 rubric with presence 25%, visual clarity 25%, composition 15%, sustained comfort 15%, stitching 10% and matching sound 10%. Multiply each score by its weight and sum. Use 4/5 as the initial shortlist target. Any bad seam, visibly tilted horizon, uncomfortable scale or unresolved rights overrides the score. Save rejected reasons. A high score can never grant commercial rights.

For the first loop aim at 60–90 seconds of stereo ambience, 48 kHz, a 2–5 second equal-power splice and an initial target around −20 LUFS integrated. Retain a full-length master. Verify the actual encoded file in the browser. Avoid repeatedly layering birds, waves and wind at equal intensity.

## Exit and handoff

Hand off two approved scene records with 4K and 8K matched images, separate audio rights, previews, build recipes and an evidence index. Include one deliberately broken fixture in tests only. Send media to 03 and 04, and track acceptance rate for 07.

Save results in `evidence/02/` with ticket ID, build or content revision, steps, observed result, pass/fail/unverified, limitations and the next decision. The implementer owns code and automated checks. Tyler owns product choices, physical acceptance and external releases. Use actual hardware for device claims. A missing device leaves its own result open.

## Research on demand

The instructions above govern this phase. The excerpts preserve alternatives, numbers and examples, including rejected suggestions. Open only the relevant excerpt if a ticket needs more background.

- [Gemini, lines 408–427](research/Gemini-408-427.md) · 658 words
- [Gemini, lines 435–444](research/Gemini-435-444.md) · 345 words
- [Opus, lines 967–1018](research/Opus-967-1018.md) · 651 words
- [Opus, lines 1036–1069](research/Opus-1036-1069.md) · 495 words
- [GPT, lines 274–293](research/GPT-274-293.md) · 528 words
- [GPT, lines 304–319](research/GPT-304-319.md) · 154 words
- [Opus, lines 826–966](research/Opus-826-966.md) · 534 words
