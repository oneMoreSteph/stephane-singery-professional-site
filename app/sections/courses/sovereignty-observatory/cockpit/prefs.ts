// The reader's small preferences, kept in this browser only: whether the card above the chart is folded (DEC-079) and
// whether the priority list shows its filters (DEC-085). Stores read with useSyncExternalStore, so the prerendered page
// (the default) and the browser agree, then the saved choice applies.
import { useSyncExternalStore } from 'react';

/** `server`: the value of the prerendered page, before the browser's saved choice is read. */
function pref(key: string, fallback: boolean, server = fallback) {
  const listeners = new Set<() => void>();
  /** The choice made during this visit; null until the reader changes it. */
  let memory: boolean | null = null;
  const read = () => {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v === '1';
    } catch {
      return fallback;
    }
  };
  const store = {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    set(on: boolean) {
      memory = on;
      try {
        localStorage.setItem(key, on ? '1' : '0');
      } catch {
        // Storage blocked: the choice holds for this visit only.
      }
      listeners.forEach((l) => l());
    },
  };
  const use = () =>
    useSyncExternalStore(
      store.subscribe,
      () => memory ?? read(),
      () => server,
    );
  return { store, use };
}

const fold = pref('obs-card-folded', false);
const filters = pref('obs-plist-filters', false);

export const cardFold = fold.store;
/** Whether the card above the chart is folded: the reader's last choice, unfolded by default. */
export const useCardFolded = fold.use;

export const listFilters = filters.store;
/** Whether the priority list shows its filters: the reader's last choice, folded by default. */
export const useListFilters = filters.use;
