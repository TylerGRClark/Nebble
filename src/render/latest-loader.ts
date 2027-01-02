/**
 * Keeps at most one decoded picture. A newer request cancels the older one,
 * and anything that arrives late is released instead of shown.
 */
export interface Closable {
  close(): void;
}

export type LoadState = 'loading' | 'ready' | 'failed';

export interface LatestLoader<T extends Closable> {
  load(fetchPicture: (signal: AbortSignal) => Promise<T>): Promise<void>;
  current(): T | undefined;
}

export function createLatestLoader<T extends Closable>(
  onChange: (state: LoadState) => void,
): LatestLoader<T> {
  let generation = 0;
  let abort: AbortController | undefined;
  let held: T | undefined;

  return {
    current: () => held,
    async load(fetchPicture) {
      const mine = ++generation;
      abort?.abort();
      abort = new AbortController();
      held?.close();
      held = undefined;
      onChange('loading');
      try {
        const picture = await fetchPicture(abort.signal);
        if (mine !== generation) {
          picture.close();
          return;
        }
        held = picture;
        onChange('ready');
      } catch {
        if (mine === generation) onChange('failed');
      }
    },
  };
}
