// The handle between the figure and the side panel: drag it left or right to widen or narrow the panel, or use the
// arrow keys; a double click (or Enter) folds the panel away, and brings it back (DEC-126, Stéphane: "could we imagine
// double clicking on the stick below used to move the width of the right sidebar ?"). Folded, the stick waits at the
// right edge, gold. The width is kept for the next visit (this browser only). It sets a CSS variable on the cockpit's
// main grid directly, so dragging redraws the layout without a React render.
import { useEffect, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

const KEY = 'obs-side-w';
const MIN = 320;

export function Splitter({
  main,
  folded,
  onFold,
}: {
  main: RefObject<HTMLDivElement | null>;
  /** The panel is folded away: the stick only brings it back. */
  folded: boolean;
  onFold: (fold: boolean) => void;
}) {
  /** Between the minimum and 60% of the cockpit's width (the width measured once, before a drag). */
  const clamp = (w: number, total = main.current?.clientWidth ?? 1200) =>
    Math.min(Math.max(w, MIN), total * 0.6);

  /** Draws a width; `keep` also stores it for the next visit (once, at the end of a drag). */
  const set = (w: number | null, keep = true) => {
    const el = main.current;
    if (!el) return;
    if (w === null) el.style.removeProperty('--side-w');
    else el.style.setProperty('--side-w', `${Math.round(w)}px`);
    if (!keep) return;
    try {
      if (w === null) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, String(Math.round(w)));
    } catch {
      // Storage blocked: the width simply is not kept.
    }
  };

  // The width chosen on a previous visit.
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(KEY));
      if (saved >= MIN) main.current?.style.setProperty('--side-w', `${saved}px`);
    } catch {
      // Storage blocked: the default width.
    }
  }, [main]);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    const el = main.current;
    if (!el || folded) return;
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    // Measured once: a move then writes the width without reading the layout back. One write per frame; the width is
    // stored when the drag ends.
    const right = el.getBoundingClientRect().right - parseFloat(getComputedStyle(el).paddingRight);
    const width = handle.getBoundingClientRect().width;
    const total = el.clientWidth;
    let w: number | null = null;
    let frame = 0;
    const move = (ev: globalThis.PointerEvent) => {
      w = clamp(right - ev.clientX - width / 2, total);
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        set(w, false);
      });
    };
    const up = () => {
      cancelAnimationFrame(frame);
      if (w !== null) set(w);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onFold(!folded);
      return;
    }
    if (folded || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    e.stopPropagation();
    const now = main.current?.querySelector('.obs-side')?.getBoundingClientRect().width ?? 400;
    set(clamp(now + (e.key === 'ArrowLeft' ? 32 : -32)));
  };

  return (
    <button
      type="button"
      className="obs-splitter"
      aria-expanded={!folded}
      aria-controls="obs-side"
      aria-label={
        folded
          ? 'Open the side panel: double-click, or Enter'
          : 'Resize the side panel: drag it, or use the left and right arrow keys; double-click, or Enter, folds it'
      }
      data-tip={folded ? 'Double-click to open the panel' : 'Drag to widen or narrow the panel'}
      data-tip-note={
        folded
          ? 'Priorities, the reading and the details of what you tap'
          : 'Or ← → once selected · double-click to fold it away'
      }
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      onDoubleClick={() => onFold(!folded)}
    >
      <span />
    </button>
  );
}
