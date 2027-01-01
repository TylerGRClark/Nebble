# Working on Nebble

Open the relevant ticket in docs/handbook/phases/NN/Contract.md and its upstream artifacts. Use docs/handbook/README.md for shared rules. Current contracts take precedence over historical research. Read specific research excerpts only when needed.

## Checks from the repository root

```sh
python3 -m venv .venv
.venv/bin/python -m pip install 'jsonschema>=4.18,<5'
.venv/bin/python docs/handbook/contracts/check.py
git diff --check
```

There is no app build yet. Update these commands when the shell lands. Include a failure case for changed behavior. Report the checks you ran, missing checks and any unresolved decisions.

## Boundaries

- Keep session logic independent of browser APIs. Use an injected monotonic clock.
- Catalog validation owns record integrity. Access policy owns grants. Cached files and preferences never grant purchases.
- Rendering and audio own their resources. Release abandoned loads on cancellation and exit.
- Use stable scene IDs for favorites. Keep billing, accounts and sensors outside the pilot.
- Follow the handbook handoff procedure. Never infer headset results from desktop tests, or claim a run that did not happen. Record Quest 2 and Quest 3 separately.
- Keep raw logs, tester details, rights evidence, source masters and signing material outside version control. Check the staged diff before publishing.

## Review guidelines

Run `python tools/check_docs.py` from the repo root with the intended files tracked. Review functional regressions, access decisions, raw evidence exposure, workflow permissions and media resource cleanup. Flag claims about headset results without physical evidence. Treat research as historical context and prioritize actionable defects in the diff.
