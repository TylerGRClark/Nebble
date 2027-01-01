# 03 · Panorama renderer and Quest compatibility

**Nebble v0.3 · 13–23 h plus device runs · Entry condition: 01 HTTPS shell and 02 matched images**

Select a rendering path for each device with one shared codebase. Protect Quest 3 image quality even if Quest 2 needs smaller assets.

This phase serves a quiet, fixed-view nature experience for seated rest or stationary cycling. Quest 2 is the first test device. Quest 3 is a primary quality target. The pilot includes all its content. Keep paid offers, account collection and sensor input out of the base experience.

## 03.1 · First visible frame

On an explicit action request immersive VR for a seated viewer. Detect support and request layers as optional. Start with a monoscopic, inward-facing sphere centered on the viewer. Preserve head rotation, suppress translation of the infinitely distant panorama and avoid tying image rotation to the head. Disable lighting and unintended extra tone mapping. Check a known landmark ahead, left, right and behind for orientation and mirroring. Apply saved yaw once.

Probe the equirectangular layer path separately. Confirm layer creation, supported dimensions, drawing or copying to its actual texture and correct presentation alongside any control surface. A layer can fail after feature detection. Reject only the failing combination. Drop to the sphere, then reduce resolution if necessary. Log the cause once per run. See [Meta’s layer guide](https://developers.meta.com/vr/documentation/web/webxr-layers/).

### One application, two device records

Start with strict TypeScript, Vite, Three.js, WebXR and Web Audio in one repository. Use a fixed-view sphere as the baseline. Test an equirectangular compositor layer when available. Keep the browser implementation small enough to replace. Do not add IWSDK, a native client or a package workspace without an observed need.

| Target | Role | Required evidence |
|---|---|---|
| Quest 2 | Available development device and lower performance baseline | Full session, fallback and recovery results on its actual browser |
| Quest 3 | Co-primary target and visual-quality reference | Same build and masters, physical clarity comparison and captured timing before the renderer choice is final |
| Quest 3S | Additional coverage if available | Separate record. Its results cannot stand in for Quest 3 optics. |

Probe immersive session availability, WebGL limits, relevant extensions, layer creation, actual texture upload and storage capabilities. [Meta’s browser specification](https://developers.meta.com/vr/documentation/web/browser-specs/) recommends runtime detection. A reported limit is only a screening step. Test the actual path and fall back if it fails.

### Change one variable at a time

Use the same master, crop, orientation, color conversion, heading, brightness and audio state. Fix render scale and log actual eye-buffer dimensions and refresh. Use both scenes. Alternate presentation order, hide variant labels during clarity scoring and repeat the winning comparison in reverse order.

| Run | Compare | Hold constant | Decision |
|---|---|---|---|
| R1 | 4096 × 2048 vs 8192 × 4096 | WebP, sphere, encoder quality | Does extra source detail survive the baseline? |
| R2 | Same two sizes | WebP, equirectangular layer | Does extra detail survive the layer path? Record unsupported combinations. |
| R3 | Sphere vs layer at each size | Identical source file at each size | Compare distant detail, shimmer during turns, seams and frame pacing. |
| R4 | WebP vs KTX2 UASTC | Same 8K master and supported renderer | Measure transfer bytes, decode or transcode time, upload delay, artifacts and peak resource use. |
| R5 | Optional 6K or directly encoded ASTC | Change only size or encoding per comparison | Run 6K if 4K looks soft and 8K stalls. Test ASTC only if support is confirmed and transcoding is costly. |

Measure source compression separately from compositor storage. A compressed source may need a draw or copy into a layer’s own texture. Do not claim the layer receives compressed data directly or assume a native app memory budget applies to a browser tab. For scale, an 8K RGBA8 base image alone is 128 MiB before mipmaps, decoded copies and compositor buffers. Never infer peak memory from download size.

Use the simplest passing path when both look equally good. Permit different quality settings per device. Keep 4K fallback even if 8K wins. If neither path passes, isolate scene quality, render scale and upload stalls before comparing a native implementation. Defer 12K, tiling and cubemaps unless a visible defect warrants them.

### Acceptance protocol

Run the release candidate on both headsets. Record cold and cached results separately. Targets below are initial engineering budgets. Report unavailable measurements as unknown.

| Check | Method | Proposed pass |
|---|---|---|
| Steady viewing | After one warm-up minute, sample five minutes including slow turns. Repeat near end of soak. | At least 72 Hz selected. Fewer than 1% missed display intervals where measurable. At 72 Hz the interval is 13.89 ms. |
| Startup | Five cached launches from navigation to actionable setup. Measure user wait for permission separately. | Median under 5 seconds. Report worst run too. |
| Scene swap | Alternate scenes 100 times after warm-up. Measure request to stable image. Inspect counters every ten swaps. | Cached p95 under 2 seconds, no unhandled errors, no growing live texture or audio-node counts, no perceptible audio gap. |
| Long use | Run 60 minutes untimed with a stationary test setup, no prolonged exercise required. Compare first and last five-minute samples. | No crash, accumulating stutter, thermal warning or audio drift. Investigate worsening timing before acceptance. |
| Faults | Lose network, fail next fetch, reject a texture upload, corrupt a cached file and interrupt XR separately. | Keep the current scene when possible. Otherwise return to usable setup with recovery instructions. |

Use headset performance tools when available. Browser XR callback intervals are a proxy for pacing, not proof of compositor delivery or GPU time. Record the measurement method. Missing compositor data leaves that metric unverified. For each run export build ID, actual model, OS, browser, launch route, scene revision, render path, format, dimensions, refresh, sample duration, p50/p95 times, missed intervals, resource counts, errors and user comments. Omit device serials and head poses.

## 03.2 · Resource ownership

### A scene change must be reversible

1. Keep the current scene and sound active. Fetch or retrieve the next image and audio, verify bytes and checksum, and confirm format support. Cancel superseded requests.
2. Stage the next image using the measured memory budget. If two decoded images are unsafe, retain the prior encoded bytes for recovery and use a single display layer. Briefly dim only when the new data is local. Avoid an indefinite black screen.
3. After successful upload and first visible frame, change audio smoothly and release obsolete resources. On failure, retain or reconstruct the prior scene. If recovery fails, return to readable setup with Retry and Exit. Skip transitions entirely during ordinary fixed-scene use.

Test a slow next fetch, cancellation during decode, a late completion after exit, a failed upload, interrupted visibility and a lost graphics context. Invalidate obsolete requests with a monotonically increasing generation ID. Release an orphaned decoded bitmap or texture even if its result is ignored. A browser restore must reload a known scene or return to selection. Never auto-rotate the world to hide a stall.

## 03.3 · Decision rule

Choose a layer when visibly better and stable. Prefer the sphere on a tie. Permit 4K on Quest 2 while keeping a measured 8K path on Quest 3. Keep an explicit fallback reason in the results. Tyler should identify a Quest 3 tester by January 15 and aim for a January 31 run. These are planning checkpoints. Remote testers should return a diagnostic export as well as qualitative scores.

## Exit and handoff

Deliver the selected path per headset, raw results, fallback tests and disposal counts. Mark the renderer provisional while Quest 3 is missing. If the best path still fails, isolate source, scale and upload cost before a bounded native comparison. 05 can proceed on the available device.

Save results in `evidence/03/` with ticket ID, build or content revision, steps, observed result, pass/fail/unverified, limitations and the next decision. The implementer owns code and automated checks. Tyler owns product choices, physical acceptance and external releases. Use actual hardware for device claims. A missing device leaves its own result open.

## Research on demand

The instructions above govern this phase. The excerpts preserve alternatives, numbers and examples, including rejected suggestions. Open only the relevant excerpt if a ticket needs more background.

- [Gemini, lines 445–475](research/Gemini-445-475.md) · 969 words
- [Opus, lines 437–443](research/Opus-437-443.md) · 82 words
- [Opus, lines 1070–1152](research/Opus-1070-1152.md) · 936 words
- [GPT, lines 320–377](research/GPT-320-377.md) · 703 words
- [Gemini, lines 148–149](research/Gemini-148-149.md) · 79 words
