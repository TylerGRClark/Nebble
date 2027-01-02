/** Holds the active catalog. A bad update never replaces a good one. */
import { readCatalog, type Catalog } from './catalog';

export interface CatalogStore {
  current(): Catalog | undefined;
  /** Returns false, keeping the current catalog, when the document is rejected. */
  offer(data: unknown): boolean;
}

export function createCatalogStore(options: { pilot: boolean }): CatalogStore {
  let active: Catalog | undefined;
  return {
    current: () => active,
    offer(data) {
      try {
        active = readCatalog(data, { mode: 'runtime', pilot: options.pilot });
        return true;
      } catch {
        return false;
      }
    },
  };
}
