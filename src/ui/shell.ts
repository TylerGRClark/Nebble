import type { Catalog, Scene } from '../content/catalog';
import type { LoadState } from '../render/latest-loader';
import type { XrState } from '../render/xr-controller';

const MESSAGES: Record<XrState, string> = {
  checking: 'Checking for VR support…',
  unsupported: 'VR is not available here. Open this page in your headset browser.',
  ready: 'Ready when you are.',
  starting: 'Starting VR…',
  running: 'You are in VR. Use the headset menu button to leave.',
  failed: 'VR did not start. Try again.',
};

export function showState(
  status: HTMLElement,
  button: HTMLButtonElement,
  state: XrState,
  picture: LoadState,
): void {
  // The picture must be in hand before VR can be offered.
  const usable = state === 'ready' || state === 'failed';
  let message = MESSAGES[state];
  if (usable && picture === 'loading') message = 'Loading the picture…';
  if (usable && picture === 'failed') message = 'The picture did not load. Choose it again.';
  status.textContent = message;
  button.disabled = state !== 'running' && !(usable && picture === 'ready');
  button.textContent = state === 'running' ? 'Leave VR' : 'Enter VR';
}

export function showPlaces(
  list: HTMLElement,
  catalog: Catalog,
  choose: (scene: Scene) => void,
): void {
  for (const scene of catalog.scenes.values()) {
    const thumbnail = catalog.assets.get(scene.thumbnail)?.variants[0];
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'place';
    radio.value = scene.id;
    radio.checked = list.childElementCount === 0;
    radio.addEventListener('change', () => choose(scene));
    // A click on the chosen place again retries a picture that failed.
    radio.addEventListener('click', () => choose(scene));
    const image = document.createElement('img');
    image.src = thumbnail?.path ?? '';
    image.alt = '';
    label.append(radio, image, scene.title);
    list.append(label);
  }
}

export function showCredits(list: HTMLElement, catalog: Catalog): void {
  for (const credit of catalog.credits.values()) {
    const item = document.createElement('li');
    item.textContent = `${credit.title}, ${credit.creator} (${credit.license})`;
    list.append(item);
  }
}
