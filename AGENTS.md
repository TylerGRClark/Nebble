# Working on Nebble

Open the relevant ticket in docs/handbook/phases/NN/Contract.md and its upstream artifacts. Use docs/handbook/README.md for shared rules. Current contracts take precedence over historical research. Read specific research excerpts only when needed.

## Checks from the repository root

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm test:e2e
python3 -m venv .venv
.venv/bin/python -m pip install -r tools/requirements.txt
.venv/bin/python docs/handbook/contracts/check.py
git diff --check
```

App setup is described in docs/BUILD.md. Include a failure case for changed behavior. Report the checks you ran, missing checks and any unresolved decisions.

## Boundaries

- Keep session logic independent of browser APIs. Use an injected monotonic clock.
- Catalog validation owns record integrity. Access policy owns grants. Cached files and preferences never grant purchases.
- Rendering and audio own their resources. Release abandoned loads on cancellation and exit.
- Use stable scene IDs for favorites. Keep billing, accounts and sensors outside the pilot.
- Follow the handbook handoff procedure. Never infer headset results from desktop tests, or claim a run that did not happen. Record Quest 2 and Quest 3 separately.
- Keep raw logs, tester details, rights evidence, source masters and signing material outside version control. Check the staged diff before publishing.

## Code Review Rules

- Prioritize actionable defects in changed lines. Cite a trigger and the expected outcome. Phase contracts override historical research excerpts.
- Flag changes that let cached files or unknown access types unlock restricted content. Check that catalog updates preserve the last usable revision on failure.
- Check cancellation and repeated entry for leaked textures, stale callbacks and overlapping audio. Require physical evidence for claims about headset behavior.
- Flag raw evidence, signing material or private source media in tracked paths. Review workflow changes for excessive token permissions or untrusted code running with secrets.
- For checker changes, run `python tools/check_docs.py` with new targets tracked and confirm a failing fixture exercises the changed rule.
