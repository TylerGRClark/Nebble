# Nebble

A quiet place to think in VR. Nebble is a planned WebXR app for Meta Quest 2 and Quest 3 that pairs panoramic nature photography with ambient sound. Choose a view, look around and stay there for a stationary ride or a seated break.

**Status** · Early app shell. It is built to show three trial places in VR, which has not yet been checked in a headset. Each has a looping sound, and the trigger brings up a way out. See [building the app](docs/BUILD.md).

## Getting started

The [project handbook](docs/handbook/README.md) organizes development into ten phases. Start with either of these tasks.

- [Try the first two places](docs/handbook/phases/00/Contract.md) using an existing panorama viewer.
- [Set up the application](docs/handbook/phases/01/Contract.md) using TypeScript, Vite, Three.js and WebXR.

Each phase includes its acceptance criteria and links to relevant research. The phase contract takes precedence over earlier research proposals.

## Check the sample catalog

From the repository root on Linux, run the following commands with Python 3 installed.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r tools/requirements.txt
.venv/bin/python docs/handbook/contracts/check.py
```

The [sample data](docs/handbook/contracts/catalog.example.json) is synthetic. The checks cover schema validation, cross-references and simulated access decisions. They do not verify real purchases, media rights or headset performance.

Keep signing keys, raw media, private research archives and completed tester logs out of this repository.

## Project records and licensing

See the [phase results](docs/results/README.md) for sanitized handoffs. Historical excerpts are included with the phase contracts. Full research archives and raw tester records remain separate.

No open-source license has been selected for Nebble. Third-party materials retain their own terms.

See [CI and review coverage](docs/CI.md) for automated checks and their limits.
