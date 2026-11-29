// The stage: one scene that the reader zooms (wheel, buttons, pinch) and pans (drag). When the reader selects
// something, the camera flies to it; ⤢ brings the whole scene back. A new view enters with a short animation.
import { useEffect, useRef, type CSSProperties, useEffectEvent, useMemo, useSyncExternalStore } from 'react';
import type { Unit } from '../edition';
import { useZoom, type Box } from '../hooks/useZoom';
import type { Evidence, Scene } from '../story/types';
import { Icon, Lines } from './Icon';

/** Whether the charts' legends are folded (DEC-129): folded by default (DEC-132, Stéphane: "The legend must be collapsed
 *  by default everywhere"); the reader's choice holds for every view during the visit. */
const legendFold = (() => {
  let folded = true;
  const listeners = new Set<() => void>();
  return {
    get: () => folded,
    set(on: boolean) {
      folded = on;
      listeners.forEach((l) => l());
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
  };
})();

interface Props {
  scene: Scene;
  /** The view shown: a new view refits the stage and plays its entrance. */
  viewId: string;
  unit: Unit;
  /** The id of the element whose evidence is open, if any. */
  inspected: string | null;
  inspect: (evidence: Evidence | null) => void;
  /** Where the camera flies: the evidence or the item selected; null = the whole scene. */
  target: Box | null;
  /** Screen space covered by other panels (a bottom sheet on a phone), so the scene fits the rest. */
  padding: { top: number; right: number; bottom: number };
  /** Changes when a view must open on another choice: the scene is drawn again from its start. */
  remount?: string;
  /** Called by Whole view, before the whole scene comes back. */
  onReset?: () => void;
  /** The framing a view opens on (the scene's world, or its phone part on a phone). */
  home?: Box;
  /** Told the height the figure needs at the stage's width, so the stage ends where the figure ends. */
  onFitHeight?: (height: number) => void;
  /** The cockpit fills the screen (DEC-080). */
  full?: boolean;
  /** Enters or leaves full screen. */
  onFull?: () => void;
}

/** The width the year bar needs beside the zoom buttons: below it, the bar takes its own row. */
const YEAR_BAR_ROOM = 520;

export function Stage({
  scene,
  viewId,
  unit,
  inspected,
  inspect,
  target,
  padding,
  remount,
  onReset,
  home,
  onFitHeight,
  full = false,
  onFull,
}: Props) {
  const ref = useRef<SVGSVGElement>(null);
  /** The zoom buttons: the legend and the year bar start where they end. */
  const zoomBar = useRef<HTMLDivElement>(null);
  const drawn = useRef<SVGGElement>(null);
  /** What the view opens on: its phone part on a phone, otherwise what the scene actually draws (its declared world
   *  can hold empty margins), with a small border. */
  const frame = (): Box => {
    if (home) return home;
    const b = drawn.current?.getBBox();
    if (!b || !b.width || !b.height) return scene.world;
    return { x: b.x - 16, y: b.y - 16, w: b.width + 32, h: b.height + 32 };
  };
  // A figure taller than the screen opens at a readable scale and the wheel scrolls it; no hint says so (DEC-085).
  const { view, size, fit, fitReadable, zoomBy } = useZoom(ref, scene.world, padding);
  const legendFolded = useSyncExternalStore(legendFold.subscribe, legendFold.get, () => true);
  const { Component } = scene;

  // A new view, a new size or no target: the whole scene fits the free part of the screen, at once the first time.
  // A target: the camera flies to it.
  const shown = useRef(false);
  useEffect(() => {
    if (!size.w) return;
    if (target) fit(target, 1.8);
    else {
      const box = frame();
      fitReadable(box, 1.6, !shown.current);
      // The height the figure needs once it fills the width (12 px above it, 28 below, as in the fit; DEC-094).
      const k = Math.min(1.6, (size.w - padding.right - 56) / box.w);
      onFitHeight?.(Math.ceil(box.h * k + 40 + padding.top + padding.bottom));
    }
    shown.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refit only when the view, the size or the target changes
  }, [
    viewId,
    size.w,
    size.h,
    padding.top,
    padding.right,
    padding.bottom,
    target?.x,
    target?.y,
    home?.x,
    home?.w,
  ]);

  /** Back to the whole figure, entire even when it is tall (the wheel then zooms again): the camera lets go of any
   *  target. A view still opens readable, at its top (fitReadable). */
  const reset = () => {
    onReset?.();
    fit(frame(), 1.6, false, true);
  };

  // Escape also brings the whole figure back (the cockpit closes what is open at the same time). One listener for the
  // stage's life; it reads the latest frame when the key comes.
  const onEscape = useEffectEvent(() => fit(frame(), 1.6, false, true));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEscape();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // The scene redraws when what it shows changes, not on every frame of a camera move (the camera only moves its <g>).
  const drawing = useMemo(
    () => <Component unit={unit} inspected={inspected} inspect={inspect} />,
    [Component, unit, inspected, inspect],
  );

  // A narrow stage keeps only the icons of Whole view and Full screen (their bubble names them), so the legend and
  // the year bar keep room.
  const compact = size.w > 0 && size.w < 900;

  // The legend and the year bar start after the zoom buttons, whatever their width (labels, full screen, font). When
  // less than YEAR_BAR_ROOM is left beside them, the year bar takes its own row above them (DEC-085).
  useEffect(() => {
    const measure = () => {
      const z = zoomBar.current;
      const box = z?.parentElement?.parentElement;
      if (!z || !box) return;
      const end = z.offsetLeft + z.offsetWidth + 16;
      box.style.setProperty('--obs-zoom-end', `${end}px`);
      box.toggleAttribute('data-narrow', box.clientWidth - end < YEAR_BAR_ROOM);
    };
    measure();
    void document.fonts?.ready.then(measure);
  }, [full, compact, size.w]);

  // Labels grow a little when the reader zooms out (at most 1.25×), so they stay readable without colliding.
  const style = { '--obs-inv': 1 / Math.min(1, Math.max(view.k, 0.8)) } as CSSProperties;

  return (
    <div className="obs-stage">
      <svg
        ref={ref}
        className="obs-stage__svg"
        style={style}
        onClick={(e) => {
          if (e.target === e.currentTarget) inspect(null);
        }}
        onDoubleClick={(e) => {
          if (e.target === e.currentTarget) reset();
        }}
      >
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          <g key={`${viewId}-${remount ?? ''}`} ref={drawn} className="obs-scene-enter">
            {drawing}
          </g>
        </g>
      </svg>

      <div ref={zoomBar} className={`obs-zoom${compact ? ' is-compact' : ''}`} role="group" aria-label="Zoom">
        <button
          type="button"
          onClick={() => zoomBy(1.4)}
          aria-label="Zoom in"
          data-tip="Zoom in"
          data-tip-note="Or pinch, or scroll (⌘ / Ctrl + scroll on a long figure)"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => zoomBy(1 / 1.4)}
          aria-label="Zoom out"
          data-tip="Zoom out"
          data-tip-note="Or pinch, or scroll (⌘ / Ctrl + scroll on a long figure)"
        >
          −
        </button>
        <button
          type="button"
          className="obs-zoom__whole"
          onClick={reset}
          data-tip="Whole view"
          data-tip-note="Or press Escape, or double-tap the background"
        >
          <Icon name="expand" /> <span>Whole view</span>
        </button>
        {onFull && (
          <button
            type="button"
            className="obs-zoom__whole obs-zoom__full"
            onClick={onFull}
            aria-pressed={full}
            data-tip={full ? 'Leave full screen' : 'Full screen'}
            data-tip-note={
              full ? 'Or press Escape' : 'The chart fills the screen; the panel on the right opens and closes'
            }
          >
            <Icon name={full ? 'shrink' : 'fullscreen'} />{' '}
            <span>{full ? 'Exit full screen' : 'Full screen'}</span>
          </button>
        )}
      </div>

      {/* The legend folds to one word, "Legend"; the pointer on it (or the keyboard) shows it whole, a click keeps it
          open (DEC-129, Stéphane: "Everywhere there is such legend, make it colapsable/expandable", "with Legend
          appearing while hovering over it"). Folded by default (DEC-132). */}
      {scene.legend && (
        <ul className={`obs-legend${legendFolded ? ' is-folded' : ''}`} aria-label="Legend">
          <li className="obs-legend__fold">
            <button
              type="button"
              aria-expanded={!legendFolded}
              aria-label={legendFolded ? 'Open the legend' : 'Fold the legend'}
              onClick={() => legendFold.set(!legendFolded)}
              data-tip={legendFolded ? undefined : 'Fold the legend'}
              data-tip-note={legendFolded ? undefined : 'It folds to one word; point at it to read it'}
            >
              <Icon name="key" /> Legend
            </button>
          </li>
          {scene.legend.map((item) => (
            <li key={item.label} className={item.shape === 'none' ? 'obs-legend__title' : undefined}>
              {item.shape !== 'none' && (
                <i className={`obs-legend__${item.shape ?? 'dot'}`} style={{ color: item.colour }} />
              )}
              <Lines text={item.label} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
