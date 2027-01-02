/** One looping sound bed. At most one source exists at any time. */

export interface Ambience {
  /**
   * Call from a click, before anything asynchronous, or the browser stays muted.
   * Resolves false when sound is still blocked.
   */
  unlock(): Promise<boolean>;
  decode(bytes: ArrayBuffer): Promise<AudioBuffer>;
  start(bed: AudioBuffer): void;
  /** Keeps the place in the loop. */
  pause(): void;
  resume(): void;
  stop(): void;
}

const FADE_IN_SECONDS = 1.5;

export function createAmbience(context: AudioContext = new AudioContext()): Ambience {
  let source: AudioBufferSourceNode | undefined;
  let gain: GainNode | undefined;
  const warn = (error: unknown) => console.warn('Sound is blocked', error);

  function stop(): void {
    source?.stop();
    source?.disconnect();
    gain?.disconnect();
    source = undefined;
    gain = undefined;
  }

  return {
    unlock() {
      // A blocked resume may never settle, so give up after a moment.
      const waited = new Promise<void>((resolve) => setTimeout(resolve, 1000));
      return Promise.race([context.resume().catch(warn), waited]).then(
        () => context.state === 'running',
      );
    },
    decode: (bytes) => context.decodeAudioData(bytes),
    start(bed) {
      stop();
      gain = context.createGain();
      gain.gain.setValueAtTime(0, context.currentTime);
      gain.gain.linearRampToValueAtTime(1, context.currentTime + FADE_IN_SECONDS);
      gain.connect(context.destination);
      source = context.createBufferSource();
      source.buffer = bed;
      source.loop = true;
      source.connect(gain);
      source.start();
    },
    pause: () => void context.suspend().catch(warn),
    resume: () => void context.resume().catch(warn),
    stop,
  };
}
