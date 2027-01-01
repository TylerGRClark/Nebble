import { describe, expect, it, vi } from 'vitest';
import { createXrController, type XrApi, type XrState } from '../src/render/xr-controller';

class FakeSession extends EventTarget {
  end = vi.fn(async () => {
    this.dispatchEvent(new Event('end'));
  });
}

function setup(startView?: () => Promise<{ release(): void }>) {
  const session = new FakeSession();
  const release = vi.fn();
  const requestSession = vi.fn(async () => session as unknown as XRSession);
  const states: XrState[] = [];
  const xr: XrApi = { isSessionSupported: async () => true, requestSession };
  const controller = createXrController(xr, startView ?? (async () => ({ release })), (s) =>
    states.push(s),
  );
  return { controller, session, release, requestSession, states };
}

describe('xr controller', () => {
  it('reports no support without WebXR or when the check is blocked', async () => {
    const blocked: XrApi = {
      isSessionSupported: () => Promise.reject(new Error('blocked')),
      requestSession: () => Promise.reject(new Error('unused')),
    };
    for (const xr of [undefined, blocked]) {
      const states: XrState[] = [];
      await createXrController(xr, async () => ({ release() {} }), (s) => states.push(s)).check();
      expect(states).toEqual(['unsupported']);
    }
  });

  it('releases the view on exit and can enter again', async () => {
    const t = setup();
    await t.controller.check();
    await t.controller.enter();
    await t.controller.exit();
    await t.controller.enter();
    await t.controller.exit();
    expect(t.requestSession).toHaveBeenCalledTimes(2);
    expect(t.release).toHaveBeenCalledTimes(2);
    expect(t.states.at(-1)).toBe('ready');
  });

  it('ignores a second press while starting', async () => {
    const t = setup();
    await t.controller.check();
    await Promise.all([t.controller.enter(), t.controller.enter()]);
    expect(t.requestSession).toHaveBeenCalledTimes(1);
  });

  it('ends the session and reports failure when drawing cannot start', async () => {
    const t = setup(() => Promise.reject(new Error('no context')));
    await t.controller.check();
    await t.controller.enter();
    expect(t.session.end).toHaveBeenCalledOnce();
    expect(t.states.at(-1)).toBe('failed');
  });

  it('releases a view that finishes starting after the session ended', async () => {
    const release = vi.fn();
    let finish = () => {};
    const t = setup(() => new Promise((resolve) => (finish = () => resolve({ release }))));
    await t.controller.check();
    const entering = t.controller.enter();
    await vi.waitFor(() => expect(t.states.at(-1)).toBe('starting'));
    await Promise.resolve();
    await t.session.end();
    finish();
    await entering;
    expect(release).toHaveBeenCalledOnce();
    expect(t.states.at(-1)).toBe('ready');
  });
});
