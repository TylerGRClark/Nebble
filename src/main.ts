import { startPlaceholderView } from './render/placeholder-view';
import { createXrController, type XrState } from './render/xr-controller';
import './style.css';
import { showState } from './ui/shell';

const status = document.querySelector<HTMLElement>('#status');
const button = document.querySelector<HTMLButtonElement>('#enter');
if (!status || !button) throw new Error('The page is missing its controls');

let state: XrState = 'checking';
const controller = createXrController(navigator.xr, startPlaceholderView, (next) => {
  state = next;
  showState(status, button, next);
});

button.addEventListener('click', () => {
  void (state === 'running' ? controller.exit() : controller.enter());
});

void controller.check();
