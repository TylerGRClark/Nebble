import { Object3D, Texture } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { createAmbience } from '../src/audio/ambience';
import { createSceneSound } from '../src/audio/scene-sound';
import { createPanel } from '../src/render/panel';
import { createMenu } from '../src/session/menu';

const effects = () => ({
  pauseSound: vi.fn(),
  resumeSound: vi.fn(),
  recentre: vi.fn(),
  leave: vi.fn(),
});

describe('menu', () => {
  it('opens on a press, closes again, and leaves only from its button', () => {
    const e = effects();
    const menu = createMenu(e);
    menu.select('leave');
    expect(e.leave).not.toHaveBeenCalled();
    expect(menu.state()).toBe('open');
    menu.select(undefined);
    expect(menu.state()).toBe('closed');
    menu.select(undefined);
    menu.select('leave');
    expect(e.leave).toHaveBeenCalledOnce();
  });

  it('stays silent after an interruption until asked to resume', () => {
    const e = effects();
    const menu = createMenu(e);
    menu.interrupt();
    menu.select(undefined);
    expect(menu.state()).toBe('interrupted');
    expect(e.resumeSound).not.toHaveBeenCalled();
    // A press that misses brings the panel to wherever the viewer now looks.
    expect(e.recentre).toHaveBeenCalledOnce();
    menu.select('stay');
    expect(e.resumeSound).toHaveBeenCalledOnce();
    expect(menu.state()).toBe('closed');
  });
});

describe('panel', () => {
  /** A pointer at eye height aimed left or right of and below the panel's centre. */
  function aim(x: number, y = -0.34): Object3D {
    const pointer = new Object3D();
    pointer.position.set(0, 1.6, 0);
    pointer.lookAt(-x, 1.6 - y, 1.6);
    pointer.updateMatrixWorld();
    return pointer;
  }
  const head = new Object3D();
  head.position.y = 1.6;
  head.updateMatrixWorld();

  it('appears ahead and can be pointed at', () => {
    const panel = createPanel(() => new Texture());
    expect(panel.target(aim(-0.25))).toBeUndefined();
    panel.show('open', head);
    expect(panel.target(aim(-0.25))).toBe('stay');
    expect(panel.target(aim(0.25))).toBe('leave');
    expect(panel.target(aim(0, 0.5))).toBeUndefined();
    // Moved only when asked: then it follows the viewer's new heading.
    const behind = new Object3D();
    behind.position.y = 1.6;
    behind.rotation.y = Math.PI;
    behind.updateMatrixWorld();
    panel.show('interrupted', behind);
    expect(panel.object.position.z).toBeLessThan(0);
    panel.recentre();
    panel.show('interrupted', behind);
    expect(panel.object.position.z).toBeGreaterThan(0);
    panel.show('closed', head);
    expect(panel.target(aim(0.25))).toBeUndefined();
  });
});

describe('ambience', () => {
  it('never runs two sources and releases them on stop', () => {
    const sources: { stop: ReturnType<typeof vi.fn> }[] = [];
    const node = () => ({ connect: vi.fn(), disconnect: vi.fn() });
    const context = {
      currentTime: 0,
      destination: {},
      createGain: () => ({
        ...node(),
        gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() },
      }),
      createBufferSource: () => {
        const source = { ...node(), start: vi.fn(), stop: vi.fn() };
        sources.push(source);
        return source;
      },
    };
    const ambience = createAmbience(context as unknown as AudioContext);
    ambience.start({} as AudioBuffer);
    ambience.start({} as AudioBuffer);
    expect(sources[0]!.stop).toHaveBeenCalledOnce();
    ambience.stop();
    ambience.stop();
    expect(sources[1]!.stop).toHaveBeenCalledOnce();
  });
});

describe('scene sound', () => {
  const fake = () => ({
    unlock: vi.fn(),
    decode: vi.fn(),
    start: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    stop: vi.fn(),
  });

  it('starts a recording that arrives late, but not one that arrives after leaving', async () => {
    for (const leaveFirst of [false, true]) {
      const ambience = fake();
      let arrive = (_bed: AudioBuffer) => {};
      const sound = createSceneSound(ambience, new Promise((resolve) => (arrive = resolve)));
      sound.start();
      if (leaveFirst) sound.stop();
      arrive({} as AudioBuffer);
      await Promise.resolve();
      expect(ambience.start).toHaveBeenCalledTimes(leaveFirst ? 0 : 1);
    }
  });
});
