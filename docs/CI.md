# Nebble checks

## Automated checks

[ci.yml](../.github/workflows/ci.yml) runs on pull requests, pushes to main, a Monday schedule and manual dispatch. It reads repository contents and uses the built-in GitHub token. Only the CodeQL jobs request permission to upload security events. This workflow needs no repository secrets and calls no AI reviewer.

- The catalog checker validates examples and simulated grants. The documentation checker parses tracked Markdown links and images, including reference links, and checks local files, directories and Markdown headings. Code examples are skipped. Heading IDs approximate GitHub's rules. HTML anchors, undefined reference labels, external URLs and fragments on directories or non-Markdown files are outside the check.
- Tracked evidence and master directories, the full handbook archive, signing files and environment files fail the path check even if force-added. Keep only placeholders in .env.example.
- Gitleaks scans history reachable from HEAD. Inline gitleaks:allow comments cannot suppress findings. When updating the CLI, verify the Linux x64 archive and update the version and SHA-256 together in a reviewed change.
- pip-audit checks installed direct and transitive Python tool dependencies. Dependabot checks Actions and Python requirements weekly. CodeQL uploads Python analysis to GitHub code scanning. Inspect alerts separately from workflow status.

## AI reviewers

- **Codex** uses [account and repository review settings](https://chatgpt.com/settings/code-review) and the [project review rules](../AGENTS.md#code-review-rules).
- **Claude** runs separately through claude-review.yml introduced by [PR #3](https://github.com/TylerGRClark/Nebble/pull/3). It uses the repository secret `CLAUDE_CODE_OAUTH_TOKEN` and `pull-requests: write` to post reviews. The proposed workflow skips drafts, forks and Dependabot. It reviews the full PR initially and normally reviews only changes since its last successful review on subsequent pushes.

## Local verification

Stage new link targets first. Run these commands from the repository root in a Python virtual environment.

```sh
python -m pip install -r tools/requirements.txt
python docs/handbook/contracts/check.py
python -m unittest discover -s tools
python tools/check_docs.py
```

The app job installs from the lockfile, type checks, runs unit tests, builds for production and runs browser tests. A second CodeQL job covers TypeScript. Dependabot also checks the npm packages weekly. There is no linter yet. Claude review leaves `pnpm-lock.yaml` out of its diff.
