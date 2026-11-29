// The time player of the matrix: the year runs from the first to the last, and every item moves along its path. The
// time lives in a small store outside React, so only what draws the year (the matrix, the year bar) renders 60 times
// a second; the rest of the cockpit reads the year when it stops.
import { useSyncExternalStore } from 'react';
import { FIRST, LAST } from '../edition';

export interface PlayerState {
  /** The year shown, with decimals while the matrix moves between two years. */
  t: number;
  playing: boolean;
}

/** One year of data lasts this long while playing. */
const YEAR_MS = 850;
const REWIND_MS = 900;
const clamp = (t: number) => Math.min(LAST, Math.max(FIRST, t));
const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let state: PlayerState = { t: LAST, playing: false };
let frame = 0;
const listeners = new Set<() => void>();
const set = (next: PlayerState) => {
  state = next;
  listeners.forEach((listener) => listener());
};

/** Moves the year from where it is to a target, in a given time, then calls the next move. */
function run(to: number, duration: number, playing: boolean, then?: () => void) {
  cancelAnimationFrame(frame);
  const from = state.t;
  const t0 = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / Math.max(1, duration));
    set({ t: from + (to - from) * p, playing });
    if (p < 1) frame = requestAnimationFrame(step);
    else if (then) then();
    else set({ t: to, playing: false });
  };
  frame = requestAnimationFrame(step);
}

export const player = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get: () => state,
  /** Shows one year and stops. */
  seek(t: number) {
    cancelAnimationFrame(frame);
    set({ t: clamp(t), playing: false });
  },
  /** Plays to the last year, from the first if the last is already shown. */
  play() {
    if (reducedMotion()) return player.seek(LAST);
    if (state.t >= LAST - 0.01) state = { ...state, t: FIRST };
    run(LAST, (LAST - state.t) * YEAR_MS, true);
  },
  pause() {
    cancelAnimationFrame(frame);
    set({ t: state.t, playing: false });
  },
  /** The opening move: back to the first year, then the ten years played. */
  rewindThenPlay() {
    if (reducedMotion()) return player.seek(LAST);
    run(FIRST, REWIND_MS, true, () => run(LAST, (LAST - FIRST) * YEAR_MS, true));
  },
};

export const usePlayer = () => useSyncExternalStore(player.subscribe, player.get, player.get);
