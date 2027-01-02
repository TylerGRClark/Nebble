# Building the app

Needs Linux, Git and the Node version in [.nvmrc](../.nvmrc). That Node does not ship with pnpm, so install it once. It then uses the version pinned in `package.json`.

```sh
npm install --global pnpm
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm exec playwright install --with-deps chromium
pnpm test:e2e
pnpm build
```

`pnpm dev` serves the app while you work. `pnpm preview` serves the production build from `dist/`.

## Headset access

WebXR needs HTTPS (or `localhost`), so a headset cannot use a plain network address. No stable test origin has been chosen yet.

## Where code goes

Module responsibilities are listed in the [phase 01 contract](handbook/phases/01/Contract.md#repository-and-release-discipline). A folder is added when its first code lands. Today there are `src/render` (headset session and drawing) and `src/ui` (the page).
