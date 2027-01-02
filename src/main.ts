import type { Catalog, Scene } from './content/catalog';
import { createCatalogStore } from './content/catalog-store';
import { fetchVerified } from './content/media';
import { createLatestLoader, type LoadState } from './render/latest-loader';
import { startPanoramaView } from './render/panorama-view';
import { drawableWidth, pickPicture } from './render/picture-choice';
import { createXrController, type XrState } from './render/xr-controller';
import './style.css';
import { showCredits, showPlaces, showState } from './ui/shell';

function element<T extends Element>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`The page is missing ${selector}`);
  return found;
}

const status = element<HTMLElement>('#status');
const button = element<HTMLButtonElement>('#enter');
const places = element<HTMLFieldSetElement>('#places');
const sharp = element<HTMLInputElement>('#sharp');

const maxWidth = drawableWidth();
const sharpSupported = maxWidth >= 8192;
if (!sharpSupported) {
  sharp.parentElement?.append(' (not available on this device)');
  console.warn(`Sharper picture off: this device draws at most ${maxWidth} pixels wide`);
}

let state: XrState = 'checking';
let loading: LoadState = 'loading';
let chosen: Scene | undefined;
let catalog: Catalog | undefined;

function refresh(): void {
  showState(status, button, state, loading);
  // The picture in use must not be swapped out during a session.
  const busy = state === 'starting' || state === 'running';
  places.disabled = busy;
  sharp.disabled = busy || !sharpSupported;
}

const pictures = createLatestLoader<ImageBitmap>((next) => {
  loading = next;
  refresh();
});

const controller = createXrController(
  navigator.xr,
  async (session) => {
    const picture = pictures.current();
    if (!picture || !chosen) throw new Error('No picture is ready');
    return startPanoramaView(session, picture, chosen.yawDeg);
  },
  (next) => {
    state = next;
    refresh();
  },
);

function choose(scene: Scene): void {
  // `change` and `click` both report a new choice; load it once.
  const wanted = `${scene.id} ${sharp.checked}`;
  if (wanted === places.dataset['wanted'] && loading !== 'failed') return;
  places.dataset['wanted'] = wanted;
  chosen = scene;

  const variants = catalog?.assets.get(scene.image)?.variants ?? [];
  const variant = pickPicture(variants, sharp.checked, maxWidth);
  void pictures.load(async (signal) => {
    if (!variant) throw new Error(`${scene.id} has no picture`);
    const bytes = await fetchVerified(variant, signal);
    return createImageBitmap(new Blob([bytes], { type: variant.mime }), {
      imageOrientation: 'flipY',
    });
  });
}

button.addEventListener('click', () => {
  void (state === 'running' ? controller.exit() : controller.enter());
});
sharp.addEventListener('change', () => {
  if (chosen) choose(chosen);
});

async function start(): Promise<void> {
  const store = createCatalogStore({ pilot: true });
  const response = await fetch('catalog.json', { cache: 'no-cache' });
  if (!response.ok || !store.offer(await response.json())) throw new Error('bad catalog');
  catalog = store.current()!;
  showPlaces(places, catalog, choose);
  showCredits(element('#credits'), catalog);
  const first = catalog.scenes.values().next().value;
  if (first) choose(first);
  await controller.check();
}

start().catch(() => {
  status.textContent = 'Nebble could not load its places. Reload the page to try again.';
});
