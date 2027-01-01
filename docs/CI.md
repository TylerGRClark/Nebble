# Nebble checks

Pull requests run the Python catalog examples, tracked Markdown link checks, a private-path check, Gitleaks, a Python dependency audit and CodeQL for Python. Pushes to main and the Monday schedule repeat all checks. CodeQL alerts appear in GitHub code scanning. A successful analysis does not mean that there are no alerts.

- Run `python -m pip install -r tools/requirements.txt`, `python docs/handbook/contracts/check.py` and `python tools/check_docs.py` locally. Stage new targets before checking links.
- pip-audit checks the full resolved Python tool dependency set for known vulnerabilities. It runs independently of the GitHub dependency graph. Dependabot checks pinned Actions and the Python requirements weekly once merged. Review the Gitleaks CLI version separately.
- Keep workflows on pull_request with read-only contents. Only CodeQL needs security event uploads. No project secrets or model API keys are required.
- For AI review, use [Codex review settings](https://chatgpt.com/settings/code-review) to enable automatic reviews for Nebble. The workflow does not trigger a second model or spend a separate API key.
- Once verified, the owner can require passing checks on main. Do not require a job that skips the relevant event. Add TypeScript build, lint, tests, browser smoke tests and JS/TS CodeQL with the application shell.
