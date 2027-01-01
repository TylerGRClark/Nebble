# 06 · Offline access, deployment and reliability

**Nebble v0.3 · 9–16 h plus physical tests · Entry condition: 01 shell, 02 media revisions, 03–05 for integrated sign-off**

A connection loss must never end a loaded session. A saved place must be verifiably available or clearly marked for repair.

This phase serves a quiet, fixed-view nature experience for seated rest or stationary cycling. Quest 2 is the first test device. Quest 3 is a primary quality target. The pilot includes all its content. Keep paid offers, account collection and sensor input out of the base experience.

### Offline contract

**Prototype:** Fully load the chosen still and loop before beginning. Disconnecting the network must leave the active environment intact.
**Personal release:** Allow explicit Save Offline and Remove. Cache the shell, catalog, required decoder files, image and sound. Mark a scene available only after all required files verify. Show bytes and availability. A failed update leaves the previous complete revision usable.

Use a stable HTTPS origin under project control before saving valued data. A stable provider subdomain is sufficient for the pilot. A change of origin requires a migration or redownload plan. Store preferences and the download index in IndexedDB, media in Cache Storage and shell logic in a versioned service worker. Do not force an update during a session.

| Failure exercise | Required result |
|---|---|
| Restart offline after saving both scenes | Launch from the tested route, open both and hear sound. Record URL and installed app separately. |
| Deny persistence or simulate quota exhaustion | Report limited storage, avoid false success, preserve existing complete downloads and allow deletion. |
| Remove one cached audio file, then disconnect | Flag the incomplete scene, offer silent use or another complete scene, restore missing media when online. |
| Interrupt an update halfway | Old catalog still works. Remove orphaned staging files on next launch. |
| Clear all site data | Expect a fresh online setup. Explain what was lost. Do not promise offline recovery after complete eviction. |

Record storage estimates and the result of a [persistence request](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist) when supported. Test [storage pressure](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) using controlled quota failures or a disposable test profile. Avoid filling a personal headset. A simulated error tests recovery logic only. Actual eviction behavior stays unknown until observed.

## 06.1 · Write the storage transaction

Use a small manifest with catalog version, variant ID, asset list, digests and expected total bytes. Choose one usable image variant, required audio, thumbnail and any decoder dependencies. Check approximate free space and request persistence when supported. Allow removal of a saved scene independently of favorites.

Write under a staging revision. Confirm status, MIME, byte count and digest before setting ready in IndexedDB. Cache Storage and IndexedDB do not share a transaction. Commit the pointer last. On startup reconcile both directions, deleting abandoned staging entries and marking missing files incomplete. Keep the old revision until the new one works. Reference-count shared assets before removal. A pack contains scene references, so an interrupted collection can resume file by file.

Treat offline availability and commercial access as separate decisions. Never let a cache hit bypass the access policy. An unavailable Store must leave included scenes working. Limit this phase to included content and simulated grants.

## 06.2 · Deploy predictably

Use Cloudflare Pages for the shell and add R2 for large variants as needed. Preserve a controlled HTTPS origin. Keep development and production caches distinct. Use content-versioned paths and long immutable caching only for immutable public files. Revalidate catalog, HTML and worker scripts. Publish media, check checksums from the intended origin, then switch the catalog. Activate service worker updates between sessions.

Keep media origins explicit. Check CORS for cross-origin requests and verify fetches are readable for integrity checks. Restrict scripts, connections, workers and media to required origins. Test WebAssembly decoder behavior before tightening CSP. Keep provider secrets and signing material outside client bundles. Log diagnostics locally only with manual export.

## 06.3 · Full device run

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

Repeat on the same release candidate in physical Quest 2 and Quest 3 browsers. Repeat installed mode independently when offered. Revert the shell and catalog to the last compatible pair, then open an existing saved scene. If a database upgrade prevents rollback, ship a compatible recovery migration before advancing.

## Exit and handoff

Hand off cold, warm and disconnected results per model and route, verified repair behavior, measured peak storage and rollback notes. Missing physical Quest 3 data blocks a dual-device release claim. Document which sessions remain usable offline.

Save results in `evidence/06/` with ticket ID, build or content revision, steps, observed result, pass/fail/unverified, limitations and the next decision. The implementer owns code and automated checks. Tyler owns product choices, physical acceptance and external releases. Use actual hardware for device claims. A missing device leaves its own result open.

## Research on demand

The instructions above govern this phase. The excerpts preserve alternatives, numbers and examples, including rejected suggestions. Open only the relevant excerpt if a ticket needs more background.

- [Gemini, lines 476–501](research/Gemini-476-501.md) · 769 words
- [Gemini, lines 521–540](research/Gemini-521-540.md) · 580 words
- [Opus, lines 1289–1329](research/Opus-1289-1329.md) · 403 words
- [Opus, lines 1330–1368](research/Opus-1330-1368.md) · 402 words
- [GPT, lines 437–498](research/GPT-437-498.md) · 603 words
- [GPT, lines 501–526](research/GPT-501-526.md) · 261 words
