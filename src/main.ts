import { createAmbience } from './audio/ambience';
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
const soundOn = element<HTMLInputElement>('#sound');
const soundNote = element<HTMLElement>('#sound-note');
const ambience = createAmbience();

const maxWidth = drawableWidth();
const sharpSupported = maxWidth >= 8192;
if (!sharpSupported) {
  sharp.checked = false;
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

/** What one place needs in memory. The sound is optional: silence still works. */
interface Loaded {
  picture: ImageBitmap;
  bed: AudioBuffer | undefined;
  close(): void;
}

const pictures = createLatestLoader<Loaded>((next) => {
  loading = next;
  refresh();
});

const controller = createXrController(
  navigator.xr,
  async (session) => {
    const loaded = pictures.current();
    if (!loaded || !chosen) throw new Error('No picture is ready');
    const bed = soundOn.checked ? loaded.bed : undefined;
    return startPanoramaView(session, loaded.picture, chosen.yawDeg, {
      start: () => bed && ambience.start(bed),
      pause: ambience.pause,
      resume: ambience.resume,
      stop: ambience.stop,
    });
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
  const recording = catalog?.assets.get(scene.audio)?.variants[0];
  soundNote.textContent = '';
  void pictures.load(async (signal) => {
    if (!variant) throw new Error(`${scene.id} has no picture`);
    const sound = (async () => {
      if (!recording) throw new Error(`${scene.id} has no sound`);
      return ambience.decode(await fetchVerified(recording, signal));
    })().catch((error: unknown) => {
      if (!signal.aborted) {
        console.warn('Sound did not load', error);
        soundNote.textContent = 'The sound did not load. This place will be silent.';
      }
      return undefined;
    });
    const bytes = await fetchVerified(variant, signal);
    const picture = await createImageBitmap(new Blob([bytes], { type: variant.mime }), {
      imageOrientation: 'flipY',
    });
    return { picture, bed: await sound, close: () => picture.close() };
  });
}

button.addEventListener('click', () => {
  if (state !== 'running') ambience.unlock();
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
