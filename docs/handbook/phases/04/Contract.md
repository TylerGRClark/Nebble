# 04 · Environmental sound and mixing

**Nebble v0.3 · 5–9 h · Entry condition: 01 shell and one source-approved sound bed from 02**

Make the sound feel like part of the location. The listener should be able to stop paying attention to it.

This phase serves a quiet, fixed-view nature experience for seated rest or stationary cycling. Quest 2 is the first test device. Quest 3 is a primary quality target. The pilot includes all its content. Keep paid offers, account collection and sensor input out of the base experience.

## 04.1 · Produce the first pair

Use a quiet diffuse wind bed for the forest and distant surf for the beach. Match the time of day and apparent distance. Preserve silence where a picture suggests stillness. Document the source of every layered sound. Reject speech, abrupt peaks, repetitive bird phrases or a wave rhythm that draws attention to frozen water.

Use FFmpeg to inspect channels and rate, remove clicks and trim. Keep the lossless edit. Start with 48 kHz stereo, 60–90 seconds and a 2–5 second equal-power overlap at a naturally quiet point. Aim near −20 LUFS integrated with true peak at or below −1 dBTP as starting mix targets. Compare both tracks at a fixed comfortable volume. Check the encoded and decoded loop, including encoder padding. Trial Opus and use a verified alternative if the browser cannot decode the chosen container.

## 04.2 · Runtime

1. Resume one AudioContext from user input. Route the looping bed through a per-scene gain and a master gain. Keep cues separate so muting them never changes the bed. Keep the graph stable across scene switches.
2. Decode before playback. Handle blocked audio with a visible retry or Start Silent. Never repeatedly request permission. Stereo beds are diffuse. Add directional emitters only for a distinct visible source and test head turns.
3. At 48 kHz, stereo float32 PCM uses 384,000 bytes per second. A 90-second bed uses roughly 33 MiB. Two use 66 MiB before compressed bytes and decoder overhead. Measure actual sample rate and length. Prefer one bed and a short prepared transition over permanent multitrack decoding.
4. Fade a prepared replacement over about one second with equal-power gain curves. Cancel scheduled changes on interruption. When paused, remember the loop offset modulo its length. On resume create a new source if the previous one was stopped. Disconnect and release obsolete nodes.
5. On focus loss or hidden XR state, promptly silence audio and pause active time. Resume only on explicit intent. On exit, dispose listeners and source nodes even if loading has not completed.

## 04.3 · Listen before accepting

| Test | Acceptance |
|---|---|
| Ten minutes per final file | No audible splice, clipping, obvious gap or repeated distracting event. Note the time of any problem. |
| Five consecutive start, pause and exit cycles | Exactly one bed while running and none audible after exit. Target silence within one second of an observed interruption. |
| Muted start, permission denial, disconnected network | The scene remains usable. Retry does not double playback. |
| Switch both directions at the same volume | No abrupt loudness jump. The destination bed begins only when the image can commit. |
| Sound versus silence on the same image | Ask which better permits quiet thought. If silence wins, revise the mix before adding effects. |

## Exit and handoff

Give 05 a tested start, suspend, resume, transition and dispose interface. Give 02 validated encodes, measured loudness, duration, splice settings and codec notes. Record actual memory estimates and loop observations for each device.

Save results in `evidence/04/` with ticket ID, build or content revision, steps, observed result, pass/fail/unverified, limitations and the next decision. The implementer owns code and automated checks. Tyler owns product choices, physical acceptance and external releases. Use actual hardware for device claims. A missing device leaves its own result open.

## Research on demand

The instructions above govern this phase. The excerpts preserve alternatives, numbers and examples, including rejected suggestions. Open only the relevant excerpt if a ticket needs more background.

- [Gemini, lines 150–150](research/Gemini-150-150.md) · 54 words
- [Gemini, lines 442–442](research/Gemini-442-442.md) · 51 words
- [Opus, lines 1043–1067](research/Opus-1043-1067.md) · 376 words
- [Opus, lines 1447–1455](research/Opus-1447-1455.md) · 88 words
- [GPT, lines 288–293](research/GPT-288-293.md) · 160 words
- [GPT, lines 359–377](research/GPT-359-377.md) · 93 words
