/** The only place that considers what someone has bought. */
import type { Pack, Scene } from './catalog';

export type Access = 'included' | 'unlocked' | 'locked' | 'unknown';

/**
 * @param verifiedPackIds packs the provider has confirmed, or `null` when the
 * provider cannot be reached. Cached files and preferences are not grants.
 */
export function decideAccess(
  scene: Scene,
  packs: Iterable<Pack>,
  verifiedPackIds: ReadonlySet<string> | null,
): Access {
  if (scene.access === 'included') return 'included';
  if (verifiedPackIds === null) return 'unknown';
  for (const pack of packs) {
    if (verifiedPackIds.has(pack.id) && pack.sceneIds.includes(scene.id)) return 'unlocked';
  }
  return 'locked';
}
