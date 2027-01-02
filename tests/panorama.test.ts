import { Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { createLatestLoader, type LoadState } from '../src/render/latest-loader';
import { createPanoramaSphere } from '../src/render/sphere';

/** Where on the horizon a column of the picture ends up, seen from inside. */
function direction(u: number, yawDeg: number): Vector3 {
  const sphere = createPanoramaSphere(null, yawDeg);
  sphere.updateMatrixWorld();
  const uv = sphere.geometry.getAttribute('uv');
  const position = sphere.geometry.getAttribute('position');
  let best = 0;
  const miss = (i: number) => Math.abs(uv.getX(i) - u) + Math.abs(uv.getY(i) - 0.5);
  for (let i = 1; i < uv.count; i++) if (miss(i) < miss(best)) best = i;
  return new Vector3().fromBufferAttribute(position, best).applyMatrix4(sphere.matrixWorld).normalize();
}

describe('panorama orientation', () => {
  const ahead = new Vector3(0, 0, -1);
  const right = new Vector3(1, 0, 0);

  it('puts the centre of the picture ahead and does not mirror it', () => {
    expect(direction(0.5, 0).distanceTo(ahead)).toBeLessThan(0.01);
    expect(direction(0.75, 0).distanceTo(right)).toBeLessThan(0.01);
  });

  it('brings the saved heading to the front', () => {
    expect(direction(0.75, 90).distanceTo(ahead)).toBeLessThan(0.01);
  });
});

describe('latest loader', () => {
  const picture = () => ({ close: vi.fn() });

  it('releases a picture that arrives after a newer choice', async () => {
    const states: LoadState[] = [];
    const loader = createLatestLoader<ReturnType<typeof picture>>((s) => states.push(s));
    const slow = picture();
    const fast = picture();
    let finish = () => {};
    const first = loader.load(() => new Promise((resolve) => (finish = () => resolve(slow))));
    await loader.load(async () => fast);
    finish();
    await first;
    expect(slow.close).toHaveBeenCalledOnce();
    expect(loader.current()).toBe(fast);
    expect(states.at(-1)).toBe('ready');
  });

  it('cancels the older request and releases the picture it replaces', async () => {
    const loader = createLatestLoader<ReturnType<typeof picture>>(() => {});
    const held = picture();
    await loader.load(async () => held);
    let signal: AbortSignal | undefined;
    void loader.load((s) => ((signal = s), new Promise(() => {})));
    expect(held.close).toHaveBeenCalledOnce();
    await loader.load(() => Promise.reject(new Error('offline')));
    expect(signal?.aborted).toBe(true);
    expect(loader.current()).toBeUndefined();
  });
});
