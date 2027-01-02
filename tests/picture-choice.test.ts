import { describe, expect, it } from 'vitest';
import type { Variant } from '../src/content/catalog';
import { pickPicture } from '../src/render/picture-choice';

const variant = (id: string, width: number) => ({ id, width }) as Variant;
const both = [variant('standard', 4096), variant('high', 8192)];

describe('picture choice', () => {
  it('uses the sharper picture only when asked and the device can draw it', () => {
    expect(pickPicture(both, true, 16384)?.id).toBe('high');
    expect(pickPicture(both, false, 16384)?.id).toBe('standard');
    expect(pickPicture(both, true, 4096)?.id).toBe('standard');
  });
});
