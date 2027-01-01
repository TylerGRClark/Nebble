import type { XrState } from '../render/xr-controller';

const MESSAGES: Record<XrState, string> = {
  checking: 'Checking for VR support…',
  unsupported: 'VR is not available here. Open this page in your headset browser.',
  ready: 'Ready when you are.',
  starting: 'Starting VR…',
  running: 'You are in VR. Use the headset menu button to leave.',
  failed: 'VR did not start. Try again.',
};

export function showState(status: HTMLElement, button: HTMLButtonElement, state: XrState): void {
  status.textContent = MESSAGES[state];
  button.disabled = state !== 'ready' && state !== 'failed' && state !== 'running';
  button.textContent = state === 'running' ? 'Leave VR' : 'Enter VR';
}
