// A welcome card shown once per visit (Stéphane, 29 Nov: "Yes, once per visit"): on the first page of a visit where it
// appears, until it is closed. A reload, or another page of the same visit, does not show it again; a new visit (a new
// tab or window) does. Remembered for the tab's session only.
import { useSyncExternalStore } from 'react';

export function oncePerVisit(key: string) {
  let decided: { path: string; show: boolean } | null = null;
  let closed = false;
  const listeners = new Set<() => void>();
  const read = () => {
    try {
      return window.sessionStorage.getItem(key) === '1';
    } catch {
      return false;
    }
  };
  const write = () => {
    try {
      window.sessionStorage.setItem(key, '1');
    } catch {
      /* private browsing: the card may show again on a reload */
    }
  };
  // decided on the first page that asks: shown there, and remembered at once, so a reload does not show it again
  const snapshot = () => {
    if (closed) return false;
    const path = window.location.pathname;
    if (!decided) {
      decided = { path, show: !read() };
      if (decided.show) write();
    }
    return decided.show && decided.path === path;
  };
  const subscribe = (fn: () => void) => {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  };
  return {
    /** Whether the card shows on this page. Prerendered pages never hold it: it appears once the page runs. */
    useShown: () => useSyncExternalStore(subscribe, snapshot, () => false),
    close: () => {
      if (closed) return;
      closed = true;
      write();
      listeners.forEach((fn) => fn());
    },
  };
}
