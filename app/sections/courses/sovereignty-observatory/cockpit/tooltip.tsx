// The hover bubble: every object of the cockpit (a point, a bar, a tile, a row, a figure) shows its key facts when
// the mouse rests on it. One small store outside React, so a bubble that follows the pointer redraws only itself.
// Mouse only: on a touch screen a tap opens the object's evidence instead.
import { useSyncExternalStore, type PointerEvent as ReactPointerEvent } from 'react';
import { Icon, Lines } from '../components/Icon';
import { LEVELS, levelOf, scaleLegend, SCALES, type ScaleId } from '../utils/levels';
import { SYMBOLS } from './glossary';

export interface Tip {
  title: string;
  kicker?: string;
  rows?: [string, string][];
  note?: string;
  /** A figure with a range: its five ranges drawn in their colours, its own range lit (DEC-097). */
  scale?: { id: ScaleId; value?: number };
  /** What is better for Europe, as the question card draws it: the green compass, its words, its arrow (DEC-136). */
  way?: { label: string; arrow: string; what: string };
}

interface State {
  tip: Tip | null;
  x: number;
  y: number;
}

let state: State = { tip: null, x: 0, y: 0 };
const listeners = new Set<() => void>();
const set = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
};

type PointerLike = { clientX: number; clientY: number; pointerType?: string };
const isMouse = (e: PointerLike) => !e.pointerType || e.pointerType === 'mouse';

export const tips = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get: () => state,
  show(tip: Tip, e: PointerLike) {
    if (isMouse(e)) set({ tip, x: e.clientX, y: e.clientY });
  },
  move(e: PointerLike) {
    if (state.tip && isMouse(e)) set({ ...state, x: e.clientX, y: e.clientY });
  },
  hide() {
    if (state.tip) set({ ...state, tip: null });
  },
};

/** Props that give any element, SVG or HTML, a hover bubble. The content is built when the pointer arrives. */
export function tipProps(tip: Tip | (() => Tip)) {
  return {
    onPointerEnter: (e: ReactPointerEvent) => tips.show(typeof tip === 'function' ? tip() : tip, e),
    onPointerMove: (e: ReactPointerEvent) => tips.move(e),
    onPointerLeave: () => tips.hide(),
  };
}

/** Delegated bubbles for plain page elements: any element with data-tip (and optional data-tip-note) shows one, and
 *  any symbol of a typeset formula (data-sym) shows its name and meaning. */
const TIPPED = '[data-tip], [data-sym]';
export const delegatedTips = {
  onPointerOver: (e: ReactPointerEvent) => {
    const el = (e.target as Element).closest?.(TIPPED);
    if (!(el instanceof HTMLElement)) return;
    const symbol = el.dataset.sym ? SYMBOLS[el.dataset.sym] : undefined;
    if (symbol) tips.show({ kicker: 'Symbol', title: symbol.name, note: symbol.what }, e);
    else if (el.dataset.tip) {
      const id = el.dataset.tipScale;
      const scale =
        id && id in SCALES
          ? { id: id as ScaleId, value: el.dataset.tipValue ? Number(el.dataset.tipValue) : undefined }
          : undefined;
      const { tipWay, tipWayArrow, tipWayWhat } = el.dataset;
      const way =
        tipWay && tipWayWhat ? { label: tipWay, arrow: tipWayArrow ?? '', what: tipWayWhat } : undefined;
      tips.show(
        { title: el.dataset.tip, kicker: el.dataset.tipKicker, note: el.dataset.tipNote, scale, way },
        e,
      );
    }
  },
  onPointerMove: (e: ReactPointerEvent) => {
    if ((e.target as Element).closest?.(TIPPED)) tips.move(e);
  },
  onPointerOut: (e: ReactPointerEvent) => {
    const from = (e.target as Element).closest?.(TIPPED);
    const to = (e.relatedTarget as Element | null)?.closest?.(TIPPED);
    if (from && from !== to) tips.hide();
  },
};

const useTip = () => useSyncExternalStore(tips.subscribe, tips.get, tips.get);

/** The bubble itself, drawn above everything, kept inside the window. */
/** The colours of a range, drawn: one swatch per range with its bounds, the figure's own range lit. Never the colour
 *  in words alone (DEC-097). */
function ScaleKey({ id, value }: { id: ScaleId; value?: number }) {
  const here = value === undefined || Number.isNaN(value) ? null : levelOf(value, id);
  return (
    <div className="obs-tip__scale">
      <p className="obs-tip__kicker">Colour</p>
      <ul>
        {scaleLegend(id).map((r) => (
          <li key={r.label} className={r.level === here ? 'is-here' : undefined}>
            <i style={{ background: r.colour }} aria-hidden="true" />
            <span>{r.label}</span>
            <span>{LEVELS[r.level].name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TooltipLayer() {
  const { tip, x, y } = useTip();
  if (!tip) return null;
  const w = typeof window === 'undefined' ? 1440 : window.innerWidth;
  const h = typeof window === 'undefined' ? 900 : window.innerHeight;
  const left = x + 300 > w ? x - 300 - 14 : x + 16;
  const top = y + 180 > h ? y - 16 : y + 18;
  return (
    <div
      className="obs-tip"
      role="tooltip"
      style={{ left, top, transform: y + 180 > h ? 'translateY(-100%)' : undefined }}
    >
      {tip.kicker && (
        <p className="obs-tip__kicker">
          <Lines text={tip.kicker} />
        </p>
      )}
      <p className="obs-tip__title">
        <Lines text={tip.title} />
      </p>
      {tip.rows && tip.rows.length > 0 && (
        <dl className="obs-tip__rows">
          {tip.rows.map(([k, v]) => (
            <div key={k}>
              <dt>
                <Lines text={k} />
              </dt>
              <dd>
                <Lines text={v} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      {tip.way && (
        <p className="obs-tip__way">
          <Icon name="compass" />
          <span className="obs-tip__way-label">{tip.way.label}</span>
          <span className="obs-tip__way-arrow">{tip.way.arrow}</span>
          <span className="obs-tip__way-what">
            <Lines text={tip.way.what} />
          </span>
        </p>
      )}
      {tip.note && (
        <p className="obs-tip__note">
          <Lines text={tip.note} />
        </p>
      )}
      {tip.scale && <ScaleKey id={tip.scale.id} value={tip.scale.value} />}
    </div>
  );
}
