/** Owns the lifetime of one immersive session and what is drawn in it. */

export type XrState = 'checking' | 'unsupported' | 'ready' | 'starting' | 'running' | 'failed';

export interface Releasable {
  release(): void;
}

export type XrApi = Pick<XRSystem, 'isSessionSupported' | 'requestSession'>;

export type StartView = (session: XRSession) => Promise<Releasable>;

export interface XrController {
  check(): Promise<void>;
  enter(): Promise<void>;
  exit(): Promise<void>;
}

export function createXrController(
  xr: XrApi | undefined,
  startView: StartView,
  onChange: (state: XrState) => void,
): XrController {
  let state: XrState = 'checking';
  let session: XRSession | undefined;

  function set(next: XrState): void {
    state = next;
    onChange(next);
  }

  async function check(): Promise<void> {
    let supported = false;
    try {
      supported = (await xr?.isSessionSupported('immersive-vr')) ?? false;
    } catch {
      // A blocked permission counts as no support.
    }
    set(supported ? 'ready' : 'unsupported');
  }

  async function enter(): Promise<void> {
    if (!xr || (state !== 'ready' && state !== 'failed')) return;
    set('starting');

    let opened: XRSession;
    try {
      opened = await xr.requestSession('immersive-vr');
    } catch (error) {
      console.warn('VR session refused', error);
      set('failed');
      return;
    }

    let view: Releasable | undefined;
    let ended = false;
    let broken = false;
    // Listen before drawing starts: the headset can end the session at any time.
    opened.addEventListener('end', () => {
      ended = true;
      session = undefined;
      view?.release();
      view = undefined;
      set(broken ? 'failed' : 'ready');
    });
    session = opened;

    try {
      const started = await startView(opened);
      if (ended) {
        started.release();
        return;
      }
      view = started;
      set('running');
    } catch (error) {
      console.warn('VR drawing did not start', error);
      if (ended) return;
      broken = true;
      await opened.end();
    }
  }

  async function exit(): Promise<void> {
    await session?.end();
  }

  return { check, enter, exit };
}
