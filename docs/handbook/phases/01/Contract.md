# 01 · Application foundation and future purchases

**Nebble v0.3 · 6–10 h · Entry condition: Can start alongside 00**

Keep one small client while separating the identity of a place, the files it uses and how someone obtains access.

This phase serves a quiet, fixed-view nature experience for seated rest or stationary cycling. Quest 2 is the first test device. Quest 3 is a primary quality target. The pilot includes all its content. Keep paid offers, account collection and sensor input out of the base experience.

## 01.1 · Establish the build

Create a single pnpm package with strict TypeScript, Vite, Three.js, WebXR types, Vitest, Playwright and Ajv for the included JSON Schema. Pin the Node and package manager versions, commit the lockfile and document a clean Linux build. Use an HTTPS preview origin accessible by the headset. No production account is required for local tests.

## Repository and release discipline

Use a single package with pnpm and a committed lockfile. Keep implementation responsibilities explicit.

| Location | Responsibility | Tests |
|---|---|---|
| src/session, src/ui | Setup, timer, preferences, interruptions, exit | Vitest with a fake clock, repeated pause and resume, stale favorite |
| src/render, src/audio | XR lifecycle, texture selection, ownership and disposal, loop playback | Inject upload failures and session loss. Verify cleanup on hardware. |
| src/content, src/storage | JSON validation, catalog revisions, integrity checks and cached downloads | Invalid references, partial downloads, eviction and rollback |
| src/diagnostics | Manual local export and benchmark controls | Confirm release build hides test controls and contains no pose history |
| content, tools, tests, docs | Schemas, media preparation, fixtures, test results and decision records | Rebuild an approved fixture from a clean checkout and validate output |

Each change should identify its ticket, include a failure case and report exactly which tests ran. On pull requests, run frozen dependency install, type checking, unit tests, catalog validation, production build and Playwright tests for setup and offline recovery. A desktop pass cannot close physical XR tests. Keep signing keys and host credentials out of the repository and browser. Use read-only public media access and project-controlled source URLs. Collect no remote session telemetry.

Deploy the shell to Cloudflare Pages if a hosted build is needed. Add R2 only when media size or update frequency warrants it. Keep a prior compatible shell and catalog revision. For a regression, restore both, verify cache migration and smoke-test a saved scene before resuming rollout.

## 01.2 · Define ownership before code spreads

| Owner | Inputs and result | Boundary |
|---|---|---|
| Catalog | Parsed catalog and revision to indexed scenes, packs and assets | Reject unknown schema, duplicates, bad references or disallowed origin before switching the active revision. |
| Access policy | Scene ID and verified grants to included, unlocked, locked or unknown | Only this component considers purchase state. In the pilot resolve included scenes and leave any hypothetical restricted content unavailable. |
| Content store | Asset ID, variant ID and cancellation signal to verified bytes | A file in the cache cannot grant access. |
| Session | Intent and monotonic time to state and effects | No statements about platform APIs. Test using a fake clock. |
| Renderer and audio | Prepared input to a releasable resource | Own all GPU and decoded sound resources. Never consult pricing or product IDs. |

## 01.3 · Make commercial decisions inexpensive later

Start from the bundled **contracts/catalog.schema.json** and **catalog.example.json**. The example is synthetic. Ship no placeholder media. Keep stable scene IDs across renaming, re-encoding and price changes. Store favorites by scene ID. A pack groups existing scenes. A separate platform mapping associates an offer with a pack. Two offers can grant access to the same place without copying the file.

Implement one pure access decision with injected test grants. Included content always wins. For restricted scenes a valid grant from any containing pack permits access. A known absence returns locked. An unavailable provider with no acceptable grant returns unknown and preserves favorites. Never store a permanent purchased boolean in preferences. Exclude paid asset locations from public pilots. Billing, receipt storage, account login and purchase UI wait for 08.

## 01.4 · Contract tests

- Reject a repeated scene ID, unknown asset, wrong role, missing grant mapping for a restricted scene or unknown major version. Retain the last good catalog.
- An included place survives a store outage. Two overlapping packs unlock one favorite. Removing one grant keeps access through the other.
- Renaming a title or revising a file preserves favorites. A purchased-only fixture without a grant stays inaccessible even when downloaded.
- Reject any public pilot build containing restricted entries or unapproved files. Keep sandbox fixtures outside the distribution directory.

Run the bundled Python check as a reference test. Port the same cases to CI in TypeScript. It verifies example relationships, not the existence of real files or commercial authorization.

## Exit and handoff

Hand off a clean-checkout build, validator fixtures, access policy tests, module owners and a stable test origin. Report source revision and test command output. Open 02, 03 and 04 as inputs become available. Record the intended stable origin before testers save valued data.

Save results in `evidence/01/` with ticket ID, build or content revision, steps, observed result, pass/fail/unverified, limitations and the next decision. The implementer owns code and automated checks. Tyler owns product choices, physical acceptance and external releases. Use actual hardware for device claims. A missing device leaves its own result open.

## Research on demand

The instructions above govern this phase. The excerpts preserve alternatives, numbers and examples, including rejected suggestions. Open only the relevant excerpt if a ticket needs more background.

- [Gemini, lines 104–173](research/Gemini-104-173.md) · 1,874 words
- [Opus, lines 304–335](research/Opus-304-335.md) · 366 words
- [GPT, lines 106–164](research/GPT-106-164.md) · 280 words
- [Opus, lines 444–487](research/Opus-444-487.md) · 343 words
- [Gemini, lines 174–407](research/Gemini-174-407.md) · 639 words
- [Opus, lines 488–640](research/Opus-488-640.md) · 913 words
- [GPT, lines 209–273](research/GPT-209-273.md) · 191 words
