/** The sound of one visit. The recording may arrive after VR has started. */
import type { Ambience } from './ambience';

export interface ViewSound {
  start(): void;
  pause(): void;
  resume(): void;
  stop(): void;
}

export function createSceneSound(
  ambience: Ambience,
  bed: Promise<AudioBuffer | undefined> | undefined,
): ViewSound {
  let over = false;
  return {
    start: () =>
      void bed?.then((buffer) => {
        if (buffer && !over) ambience.start(buffer);
      }),
    pause: () => ambience.pause(),
    resume: () => ambience.resume(),
    stop() {
      over = true;
      ambience.stop();
    },
  };
}
