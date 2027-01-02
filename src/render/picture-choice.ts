/** Which picture file to use, given what the device can draw. */
import type { Variant } from '../content/catalog';

export function drawableWidth(): number {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return 4096;
  const width = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return width;
}

/** The sharper picture when asked for and drawable, otherwise the standard one. */
export function pickPicture(
  variants: readonly Variant[],
  sharper: boolean,
  maxWidth: number,
): Variant | undefined {
  const find = (id: string) => variants.find((variant) => variant.id === id);
  const high = find('high');
  return sharper && high && (high.width ?? Infinity) <= maxWidth ? high : find('standard');
}
