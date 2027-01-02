/** When the in-headset panel shows and what its buttons do. */

export type MenuState = 'closed' | 'open' | 'interrupted';
export type MenuTarget = 'stay' | 'leave' | undefined;

export interface MenuEffects {
  pauseSound(): void;
  resumeSound(): void;
  leave(): void;
}

export interface Menu {
  state(): MenuState;
  /** A trigger press or pinch, with the button it points at, if any. */
  select(target: MenuTarget): void;
  /** The headset was removed or a system menu opened. */
  interrupt(): void;
}

export function createMenu(effects: MenuEffects): Menu {
  let state: MenuState = 'closed';
  return {
    state: () => state,
    select(target) {
      if (state === 'closed') {
        state = 'open';
        return;
      }
      if (target === 'leave') {
        effects.leave();
        return;
      }
      // After an interruption only the button resumes; a stray press must not.
      if (state === 'interrupted' && target !== 'stay') return;
      if (state === 'interrupted') effects.resumeSound();
      state = 'closed';
    },
    interrupt() {
      effects.pauseSound();
      state = 'interrupted';
    },
  };
}
