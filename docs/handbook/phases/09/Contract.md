# 09 · Optional motion, sensors and native alternatives

**Nebble v0.3 · One-day diagnostic timebox per question, no current commitment · Entry condition: A specific request for motion, telemetry or a failed required platform feature**

Keep future investigations available without introducing equipment dependencies into a static nature viewer.

This phase serves a quiet, fixed-view nature experience for seated rest or stationary cycling. Quest 2 is the first test device. Quest 3 is a primary quality target. The pilot includes all its content. Keep paid offers, account collection and sensor input out of the base experience.

## 09.1 · Identify the missing experience

| Request | Minimum input | First experiment |
|---|---|---|
| Look around a still environment | Headset orientation | Already covered by the panorama renderer. No bike data. |
| Hear a place change or see real moving leaves | Audio or a fixed-camera loop | A single quiet clip with the camera locked. No bike data. |
| Watch a recorded forward ride at a constant speed | Video playback clock | Try one level, stabilized route. No bike data. |
| Make scenery track the rider’s effort | A reliable cadence, speed or power signal | Simulate stop, start, fast changes and disconnect before buying hardware. |
| Log a workout or react to heart rate | Corresponding sensor and deliberate user consent | Separate product and privacy decision. Outside the current purpose. |

Headset audio output selection remains an operating system concern. A Bluetooth audio accessory gives the app no reason to request a sensor connection.

## 09.2 · Media test

Use an original or expressly licensed clip. Confirm standalone app distribution and offline terms for both video and audio. Preserve projection, stereo layout, duration, frame rate, codec, resolution, bitrate, loop markers and fallback still. Test a fixed 360° loop first. Compare browser playback and supported media layers on both physical devices. Record decode drops, seek delay, heat, file size, sound sync, interruptions and comfort. Downshift resolution before changing engines. Preserve the still experience on failure.

Moving routes are a separate mode. Avoid forced yaw, rapid speed shifts and abrupt cuts. Start seated and stop for discomfort. Do not assume a filmed route is distance-calibrated. Cadence measures crank rotation. A speed mapping also requires a chosen gearing model or calibration. Smooth noisy samples, cap rate changes, handle zero cadence and ask before restarting after disconnect. Keep sound independent of video rate where necessary.

## 09.3 · Investigate a real blocker

### When to spend time on native code

| Trigger | First action | Decision evidence |
|---|---|---|
| Web quality fails the phase 03 renderer tests | Retest a known-good capture at appropriate render scale and check the layer path. Then compare one identical scene in Unity/OpenXR or Godot/OpenXR. | Same device, same source, measured quality or stability improvement that resolves the failure |
| Direct bike cadence becomes essential | Verify the actual sensor and browser pairing route. If blocked, try Meta Spatial SDK with Android Bluetooth first and check device coverage. | Pair, reconnect and sustain readings from the real sensor. If unavailable on a target device, compare Godot or Unity integration. |
| Durable offline access becomes essential | Separate a cache bug from actual eviction. Test native local files only if web recovery falls short. | Successful repeated offline cold starts and safe file replacement |
| Store packaging or pricing fails | Keep browser distribution available. Confirm whether the blocked commercial model is essential. | Verified policy or rejection plus a viable native distribution route |

Timebox the first alternative to one working day for a feasibility signal. An incomplete experiment is inconclusive. No native engine is preselected. Preserve assets, schemas and behavioral tests. Budget for rewriting the client if migration becomes necessary.

For Bluetooth, test discovery, permission, real data, reconnect after sleep and loss of signal with the actual sensor and OS. Presence of a browser API is insufficient. If a required feature is unavailable, compare a minimal native adapter on the same hardware. For a packaging issue verify policy first. For performance reuse the exact source and viewing conditions. Do not start an engine migration based on historical weighted scores alone.

## Exit and handoff

Report the user problem, minimal experiment, representative inputs, measured result and estimated cost of maintaining it. Recommend defer, extend WebXR or trial a named native option. Retain the still viewer until the replacement is accepted.

Save results in `evidence/09/` with ticket ID, build or content revision, steps, observed result, pass/fail/unverified, limitations and the next decision. The implementer owns code and automated checks. Tyler owns product choices, physical acceptance and external releases. Use actual hardware for device claims. A missing device leaves its own result open.

## Research on demand

The instructions above govern this phase. The excerpts preserve alternatives, numbers and examples, including rejected suggestions. Open only the relevant excerpt if a ticket needs more background.

- [Opus, lines 62–65](research/Opus-62-65.md) · 90 words
- [Opus, lines 251–282](research/Opus-251-282.md) · 548 words
- [Gemini, lines 94–103](research/Gemini-94-103.md) · 615 words
- [GPT, lines 93–105](research/GPT-93-105.md) · 194 words
- [Opus, lines 1019–1035](research/Opus-1019-1035.md) · 203 words
- [GPT, lines 294–303](research/GPT-294-303.md) · 218 words
- [GPT, lines 379–384](research/GPT-379-384.md) · 135 words
- [Opus, lines 712–825](research/Opus-712-825.md) · 278 words
