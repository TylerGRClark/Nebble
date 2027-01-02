/** Fetches a published file and accepts only the exact bytes the catalog names. */
import type { Variant } from './catalog';

export async function fetchVerified(variant: Variant, signal: AbortSignal): Promise<ArrayBuffer> {
  const response = await fetch(variant.path, { signal });
  if (!response.ok) throw new Error(`${variant.path}: HTTP ${response.status}`);
  const bytes = await response.arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const hex = [...digest].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  if (bytes.byteLength !== variant.bytes || hex !== variant.sha256) {
    throw new Error(`${variant.path}: does not match the catalog`);
  }
  return bytes;
}
