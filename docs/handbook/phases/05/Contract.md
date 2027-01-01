# 05 · Quick Start and session behavior

**Nebble v0.3 · 8–14 h · Entry condition: 03 working viewer, 04 audio or explicit silent mode**

Make the second visit easier than opening a generic viewer, locating a file and playing separate audio.

This phase serves a quiet, fixed-view nature experience for seated rest or stationary cycling. Quest 2 is the first test device. Quest 3 is a primary quality target. The pilot includes all its content. Keep paid offers, account collection and sensor input out of the base experience.

## 05.1 · Visible behavior

| Situation | Expected behavior | Failure test |
|---|---|---|
| First launch | Show two named scenes, sound toggle and 20-minute or untimed choice. A deliberate Start requests immersive mode and audio. | Deny VR or audio. Explain the failure, allow retry and offer silent use. |
| Return visit | Quick Start restores the last usable scene, duration and volume with one intentional selection after launch. | Delete that scene. Offer an available alternative without a blank viewport. |
| Riding | Fixed horizon, no automatic scene changes, no persistent HUD. Setup uses controllers while stopped. Use system volume and recenter where supported. | Put controllers aside. Verify a complete session requires no further input. |
| Pause or interruption | Pause timer and sound on explicit pause, hidden session, tracking loss where observable or XR end. Preserve elapsed active time. | Remove headset, open system UI, sleep and resume separately. Record events actually delivered. Require explicit resume after interruption. |
| Timer expires | Optional gentle cue once. Keep scene visible until exit. Untimed mode has no cue. | Pause near expiry, resume twice and check that the cue does not repeat. |
| Exit | Keep system exit available. Offer a clearly labeled in-app exit while stopped. Stop audio, release resources and return to setup. | Exit during loading and restart five times. No late audio, duplicate listeners or stale image. |

Never assume headset removal reliably emits a specific browser event. If reliable pause cannot be demonstrated, document the limitation, keep manual pause accessible and withhold that behavior claim. No accidental gaze selection, forced camera motion or surprise resumption.

## 05.2 · Implement one deterministic state machine

| Current state and event | Result and required action |
|---|---|
| Setup, select or Quick Start | Resolve access, last valid variant and local availability. Begin preparing with a fresh request ID. |
| Preparing, ready | Commit only if still current. Start the active clock after presentation. Handle blocked audio explicitly. |
| Preparing, cancel or error | Abort work, release partial resources and return to selection with a useful retry. |
| Running, explicit change while stopped | Keep current place visible until replacement is verified. Ignore late completion after cancellation. |
| Running, interrupted | Snapshot elapsed active time and silence audio. Suppress resume until user action. |
| Paused, resume | Reacquire XR if necessary. Restore heading, timer and audio once. |
| Running, time reached | Mark complete once. Keep surroundings visible and offer an optional cue. |
| Any state, exit | Invalidate pending requests, dispose resources and return to setup. Repeated exit must be harmless. |

Calculate elapsed time from monotonic intervals. Include only time spent running. Inject a test clock and simulate a five-minute pause one second before completion. A resume should take one active second to finish. A system clock change must have no effect.

## 05.3 · Design the quiet-path controls

Offer a recent scene, favorites and browse with thumbnails. Open directly to the last valid settings. Default to a single place with no automatic change. Provide 20 minutes or untimed and remember the choice. Test controller selection while stopped. Keep the panel world-fixed, centered within easy seated reach. Start evaluation around 1.6 m away and 12 degrees below neutral, then adjust from feedback. Clear controls from the view after start. Retain system escape. Avoid gaze dwell and accidental activation.

Favorites are local stable scene IDs. Store version, last scene, mute, volume, timer and quality preference. Never store a payment result as a preference. Recover from corrupt values. If a saved scene is temporarily unavailable retain its favorite, explain why and offer an alternative.

## 05.4 · Personal acceptance

Compare the number of actions and time from launch to quiet immersion against the original viewer. After a comfortable chair trial, test a normal session with no controller interaction after Start. Use stationary seated equipment only where permitted. Keep safety boundaries active, stop for discomfort and never require prolonged exercise for a technical soak. Check [Meta safety guidance](https://www.meta.com/ca/quest/safety-center/).

## Exit and handoff

Deliver one intentional Quick Start action from returning setup, timer test results, interruption traces and a list of any unwanted prompts. 06 can start download work independently once the scene bundle is settled. Send usage feedback to 07.

Save results in `evidence/05/` with ticket ID, build or content revision, steps, observed result, pass/fail/unverified, limitations and the next decision. The implementer owns code and automated checks. Tyler owns product choices, physical acceptance and external releases. Use actual hardware for device claims. A missing device leaves its own result open.

## Research on demand

The instructions above govern this phase. The excerpts preserve alternatives, numbers and examples, including rejected suggestions. Open only the relevant excerpt if a ticket needs more background.

- [Gemini, lines 51–67](research/Gemini-51-67.md) · 744 words
- [Gemini, lines 143–145](research/Gemini-143-145.md) · 116 words
- [Gemini, lines 152–152](research/Gemini-152-152.md) · 54 words
- [Opus, lines 133–162](research/Opus-133-162.md) · 386 words
- [Opus, lines 332–420](research/Opus-332-420.md) · 537 words
- [GPT, lines 389–410](research/GPT-389-410.md) · 216 words
