# Nebble | Project handbook v0.3

**January 1, 2027 · Proposed implementation baseline · Product owner: Tyler**

Choose a beautiful place, hear the surroundings and leave the controls alone. The first experience is a fixed, photorealistic viewpoint that works on a stationary bike or in a chair. The product’s value comes from having enough genuinely different places worth returning to, with sound that belongs in each one.

## Where to start

Open **phases/00/Contract.md** for the first forest and beach trial. Begin **01** alongside it to establish the app and data contracts. Give an implementation agent the relevant Contract.md and the actual upstream artifacts for that ticket. The phase’s research folder is optional reading. The full source archive is retained separately.

Each phase specifies what to build, how to tell whether it works, what to preserve and who owns its acceptance. The scope here and the phase contracts supersede conflicting recommendations in historical excerpts. No headset benchmark, content clearance, purchase, external upload or application deployment has been performed. Hours are initial estimates, excluding calendar waits and personal rides.

## Work map

| Phase | Start when | Working estimate |
|---|---|---|
| [00 · The first two places](phases/00/Contract.md) | No code or developer account required | 3–5 h plus sessions |
| [01 · Application foundation and future purchases](phases/01/Contract.md) | Can start alongside 00 | 6–10 h |
| [02 · Media sourcing, rights and production](phases/02/Contract.md) | 00 candidates or equivalent, 01 schema for export | 6–12 h for two scenes |
| [03 · Panorama renderer and Quest compatibility](phases/03/Contract.md) | 01 HTTPS shell and 02 matched images | 13–23 h plus device runs |
| [04 · Environmental sound and mixing](phases/04/Contract.md) | 01 shell and one source-approved sound bed from 02 | 5–9 h |
| [05 · Quick Start and session behavior](phases/05/Contract.md) | 03 working viewer, 04 audio or explicit silent mode | 8–14 h |
| [06 · Offline access, deployment and reliability](phases/06/Contract.md) | 01 shell, 02 media revisions, 03–05 for integrated sign-off | 9–16 h plus physical tests |
| [07 · Build a catalog people want to revisit](phases/07/Contract.md) | 02 pipeline and a working preview. Begin screening during development. | 8–16 h screening budget. Re-estimate production after two scenes. |
| [08 · Store distribution and commercial readiness](phases/08/Contract.md) | Review access design with 01. Package after an HTTPS build. Activate sales only by owner decision. | 6–12 h packaging, sales work estimated separately |
| [09 · Optional motion, sensors and native alternatives](phases/09/Contract.md) | A specific request for motion, telemetry or a failed required platform feature | One-day diagnostic timebox per question, no current commitment |

## Delivery decisions

1. **Two-place prototype.** Run 00 and 01 together. Approve media in 02. Rendering and audio can proceed independently in 03 and 04. Use Quest 2 now and get a real Quest 3 run before finalizing quality. Quest 3S is an additional test.
2. **Personal collection.** Integrate 05 and 06. Start 07 screening while the app is being built. Aim for 12 places in four settings as a planning target. Ship useful batches as they pass. Favor distinct, calm experiences over hitting a count.
3. **Commercial option.** Review 08.1 with 01. Keep rights, source records, stable IDs and the access policy from day one. Package privately when worthwhile. Paid content, provider accounts and public distribution need separate decisions. No sensor or second engine is on the critical path.

## Why these choices survived review

| Question | Working decision | Reopen when |
|---|---|---|
| Direct Three.js or Meta IWSDK | One TypeScript and Vite application with direct Three.js, WebXR and Web Audio. | A measured interaction or test problem justifies another dependency. |
| WebXR or native | Start with the browser. Retain assets, contracts and tests across platforms. | A required capability demonstrably fails. Use phase 09 for the smallest comparison. |
| WebP or KTX2, sphere or layer | Keep matched inputs and decide independently for each headset. | New browser version, photo quality issue or measured regression. |
| Personal utility or Store viability | Protect both through early content rights and stable product boundaries. | Before a listing or sale, validate the actual channel, restore path and costs. |
| Trial or full catalog | Try two places quickly and invest progressively in curated variety. | Actual repeat choices or quality problems change the next batch. |

## Files and authority

- **contracts/** carries a proposed machine-readable catalog, synthetic fixture and executable reference checks. These are planning aids. No sample entry represents an actual approved asset.
- **templates/** has CSV logs for scenes, assets, headset runs, rides and channels plus a decision record. Store completed records privately.
- The separate private archive retains all three original studies, v0.2 and line-number transcripts. Gemini supplied the detailed pipeline and component boundaries, Opus the device checks and failure cases, GPT the portability and distribution considerations. The archive also preserves rejected alternatives.
- Each phase links only the excerpts useful to its work. Recheck changing platform rules before release. Resolve conflicts with reproducible device results and current primary sources. Record any changes to shared contracts before changing dependent code.

## Handoff for the first implementation task

Open phase 01, ticket 01.1. Create the minimal reproducible shell with the agreed module boundaries. Use the synthetic catalog for fixtures. Keep billing off. Report changed files, checks run, unresolved device tests and the next ticket. Do not load all research files or start future phases automatically.

## Phase handoff

Keep raw logs in ignored `evidence/NN/` and back them up privately. Commit a short entry in [docs/results/NN.md](../results/README.md) for each decision, including failed or incomplete tests. Identify the ticket, revision, steps, measured outcome, limitations and next action. Remove personal details, serial numbers, access tokens, private URLs and raw tracking data. Verify the staged diff.

The implementer owns code and automated checks. Tyler owns product decisions, physical acceptance and external releases. Report physical Quest 2 and Quest 3 results separately with OS, browser, launch route and measurement method. Missing evidence stays unverified.

## Scene rubric

Use a 1–5 rubric with presence 25%, visual clarity 25%, composition 15%, sustained comfort 15%, stitching 10% and matching sound 10%. Multiply each score by its weight and sum. Use 4/5 as the initial shortlist target. Any bad seam, visibly tilted horizon, uncomfortable scale or unresolved rights overrides the score. Save rejected reasons. A high score can never grant commercial rights.
