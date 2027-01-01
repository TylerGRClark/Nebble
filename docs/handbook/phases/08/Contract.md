# 08 · Store distribution and commercial readiness

**Nebble v0.3 · 6–12 h packaging, sales work estimated separately · Entry condition: Review access design with 01. Package after an HTTPS build. Activate sales only by owner decision.**

Preserve the option to sell a curated experience while keeping personal development independent of a storefront.

This phase serves a quiet, fixed-view nature experience for seated rest or stationary cycling. Quest 2 is the first test device. Quest 3 is a primary quality target. The pilot includes all its content. Keep paid offers, account collection and sensor input out of the base experience.

## 08.1 · Decide now

Keep original scene IDs, packs and entitlements separate. Retain evidence for commercial use, processing, downloadable copies and actual redistribution terms from first acquisition. Choose a controlled origin, keep signing keys private and backed up, and settle a durable application ID before publishing. No paid domain, purchase flow, backend or public release is required for a local prototype.

| Candidate route | Advantage | Unresolved cost or constraint |
|---|---|---|
| Personal or free hosted app | Easy testing, public included content | Anyone with a public URL may reach those files. |
| Free starter with one-time themed packs | Tests the value of curation with a small initial commitment | Billing approval, restore, revocation, offline behavior and support |
| Upfront purchase | Straightforward buyer experience if available | Verify eligibility and entitlements in the actual Dashboard before promising it. |
| Paid service or subscription | Consider only if recurring value and recurring costs emerge | Meta’s current [PWA purchase documentation](https://developers.meta.com/vr/documentation/web/ps-iap/) excludes subscriptions. |

Preferred experiment if Tyler chooses sales: keep the original included set intact and offer an additional one-time collection. Avoid removing previous free access. No price or pack count is approved. A buyer would pay for selection, preparation, matched audio and convenience. Public CC0 masters are available to others.

## 08.2 · Private package rehearsal

- **January 15, 2027.** Meta’s [Android target notice](https://developers.meta.com/vr/blog/meta-quest-apps-android-14-march-1/) sets API 34 for newly created Dashboard apps from this date. The [current packaging guide](https://developers.meta.com/vr/documentation/web/pwa-packaging/) also specifies target SDK 34. Plan for 34 and check the generated build. No placeholder registration is needed to resolve the earlier documentation discrepancy.
- **Weeks 4–6 if Store interest remains.** Tyler checks developer eligibility and verification. For an authorized private test, use a stable origin and package name, protect the signing key, generate the Bubblewrap project and verify the certificate fingerprint in /.well-known/assetlinks.json. Sideload, then test a private Alpha upload. Check immersive launch, audio activation, offline restart, update and exit on both devices. Log rejection messages separately from browser errors.
- **June 30, 2027.** Proposed owner checkpoint for pursuing a Quest 2 Store listing. [Meta’s legacy support policy](https://developers.meta.com/vr/resources/quest-2-quest-pro-legacy-support/) identifies v2.13 as the final Quest 2 feature release and permits new apps targeting Quest 2 through December 2027. Check policy again before submission. The Store date does not determine hosted URL availability.

A successful private upload establishes packaging feasibility only. Before charging, verify current listing eligibility, base price, [PWA in-app purchase support](https://developers.meta.com/vr/documentation/web/ps-iap/), entitlements, public URL access and ongoing costs. Do not assume a mandatory free launch or that a public media URL can be paywalled by the wrapper.

The current [packaging guide](https://developers.meta.com/vr/documentation/web/pwa-packaging/) says to enable Horizon Billing only for a WebXR PWA that uses purchases. Leave it off for the ordinary pilot. If a billing test is authorized, request the in-app purchases or downloadable content feature under Data Use Checkup, including for test users, and configure the correct Meta application ID. Verify the live instructions again before packaging.

## 08.3 · Purchase contract for a future implementation

Use a platform adapter for product details, initiating a user-selected transaction and re-reading owned products. Resolve a platform product to a stable pack. Display provider-supplied localized prices only when available. Reconcile after checkout and on explicit restore. Never grant solely from a success screen, query string or editable local flag. Keep transactions and upsells out of an active session.

| Test case | Expected result |
|---|---|
| Browser lacks billing, or provider unavailable | Included catalog works. Explain unavailable add-ons with no dead checkout button. |
| Cancel, time out or receive duplicate completion | No phantom purchase or duplicate grant. Reconcile before offering a retry. |
| Already owned, changed headset or reinstalled | Restore without paying again after platform verification. Local favorites may require separate recovery. |
| One of two overlapping packs refunded | Keep access through the remaining grant. Respect verified revocation on the next selection. |
| Offline or unknown ownership | Included scenes remain usable. Before selling, define and disclose a tested offline policy for previously verified purchases. Never interrupt an active ride for a prompt. |
| Cached asset or direct public URL | Treat files as obtainable by their recipient. If restricted delivery is necessary, test denial without authorization outside the app. |

A client access check controls the interface only. Before hosting restricted media, choose either public reusable media with payment for app functionality, or a separate verified entitlement service and private delivery. Confirm that the platform supports the chosen verification flow. Do not promise extraction prevention or use assets whose terms conflict with offline delivery. Model support, processing fees, refunds and ongoing curation before pricing.

## 08.4 · Release sign-off

Record the build, distribution channel and device list. Verify an approved rights inventory, accurate listing including fixed viewpoint, privacy disclosure matching actual data, credits, recovery instructions, support contact, comfort handling, current platform quality requirements and rollback. Complete separate private test results for URL, package and billing if used. Tyler authorizes each external release. A working Alpha build is evidence of installation only.

## Exit and handoff

Return a device-by-channel matrix, commercial route decision, outstanding policy questions and dated supporting links. Mark billing untested until a real sandbox purchase and restore pass. Keep the hosted personal route independent.

Save results in `evidence/08/` with ticket ID, build or content revision, steps, observed result, pass/fail/unverified, limitations and the next decision. The implementer owns code and automated checks. Tyler owns product choices, physical acceptance and external releases. Use actual hardware for device claims. A missing device leaves its own result open.

## Research on demand

The instructions above govern this phase. The excerpts preserve alternatives, numbers and examples, including rejected suggestions. Open only the relevant excerpt if a ticket needs more background.

- [Gemini, lines 502–520](research/Gemini-502-520.md) · 697 words
- [Opus, lines 1222–1288](research/Opus-1222-1288.md) · 710 words
- [GPT, lines 411–436](research/GPT-411-436.md) · 526 words
- [Gemini, lines 392–407](research/Gemini-392-407.md) · 65 words
- [Opus, lines 1252–1269](research/Opus-1252-1269.md) · 185 words
