// The hover bubble of the cartography (DEC-056, DRAWING_SPEC 3b: every object and control shows one), in the look of
// the Observatory's. One delegated listener on the page root serves the React markup and the engines' drawings alike:
// an element says what its bubble holds with data-tip (title), data-tip-kicker, data-tip-note and data-tip-rows
// (JSON [[label, value], …]), data-tip-flag (a country code: its flag before the title, DEC-062), data-tip-badge (a round badge at the box's top right: "EU", the EU27 circle, for a member
// state), and data-tip-pic with data-tip-ring (an element's
// own picture, in its ring, before the title: the circle the reader points at, in its bubble); a control or mark without them shows its accessible name, split at its first colon into
// title and note. A figure with a range adds data-tip-scale (and data-tip-value): its bubble then draws the colour key,
// the five swatches with their bounds and names, its own range lit (DEC-097: a colour is drawn, never only named).
// Mouse only: on a touch screen a tap opens the object's panel instead.
import { SYMBOLS } from '../../sovereignty-observatory/cockpit/glossary';
import {
  LEVELS,
  levelOf,
  scaleLegend,
  SCALES,
  type ScaleId,
} from '../../sovereignty-observatory/utils/levels';
import type { Life } from '../lifecycle';
import { flagHtml } from './flags';
import { esc } from './html';

// A symbol of a typeset formula (data-sym) shows its name and meaning (DEC-058).
const TIPPED =
  '[data-sym], [data-tip], button, a[href], [role="button"], [role="tab"], label, input, [data-inspect]';

interface Tip {
  kicker?: string;
  title: string;
  /** A country code: its flag before the title. */
  flag?: string;
  /** An element's own picture (its markup) and its ring's colour, before the title. */
  pic?: string;
  ring?: string;
  /** A round badge at the top right of the box: "EU", the EU27 circle of a member state. */
  badge?: string;
  note?: string;
  rows?: [string, string][];
  scale?: ScaleId;
  value?: number;
}

const isScale = (id: string | undefined): id is ScaleId => !!id && id in SCALES;

/** A five-pointed star centred on (x, y), its outer radius r, its first point up. */
const star = (x: number, y: number, r: number) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      d = i % 2 ? r * 0.4 : r;
    return `${(x + d * Math.cos(a)).toFixed(2)} ${(y + d * Math.sin(a)).toFixed(2)}`;
  }).join('L')}Z`;
/** The EU27 circle: the blue disc, its twelve gold stars on one ring, centred by construction; the ring of a member
 *  state's circle (#6f9cf2) around it, as on the lineage. */
const EU_CIRCLE =
  '<svg class="carto-tip__eu" viewBox="-13 -13 26 26" aria-hidden="true">' +
  '<circle r="12" fill="#003399" stroke="#6f9cf2" stroke-width="2"/>' +
  `<path fill="#ffcc00" d="${Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    return star(6.3 * Math.sin(a), -6.3 * Math.cos(a), 1.3);
  }).join('')}"/></svg>`;

/** One fact per line (DEC-070): text joined by " · " shows one part per line. */
const lines = (text: string) =>
  text
    .split(' · ')
    .map((part) => `<span>${esc(part)}</span>`)
    .join('');

function tipOf(el: Element): Tip | null {
  const data = (el as HTMLElement).dataset ?? {};
  const symbol = data.sym ? SYMBOLS[data.sym] : undefined;
  if (symbol) return { kicker: 'Symbol', title: symbol.name, note: symbol.what };
  if (data.tip !== undefined) {
    if (!data.tip) return null;
    let rows: [string, string][] | undefined;
    try {
      rows = data.tipRows ? (JSON.parse(data.tipRows) as [string, string][]) : undefined;
    } catch {
      rows = undefined;
    }
    const value = data.tipValue === undefined ? undefined : Number(data.tipValue);
    return {
      title: data.tip,
      flag: data.tipFlag,
      pic: data.tipPic,
      badge: data.tipBadge,
      ring: data.tipRing,
      kicker: data.tipKicker,
      note: data.tipNote,
      rows,
      scale: isScale(data.tipScale) ? data.tipScale : undefined,
      value,
    };
  }
  // A checkbox inside its label reads its label's words.
  const text = el.closest('label')?.textContent ?? el.textContent ?? '';
  const label = el.getAttribute('aria-label') ?? text.replace(/\s+/g, ' ').trim();
  if (!label) return null;
  const colon = label.indexOf(': ');
  return colon > 0 && colon < 60
    ? { title: label.slice(0, colon), note: label.slice(colon + 2), kicker: data.tipKicker }
    : { title: label, note: data.tipNote, kicker: data.tipKicker };
}

function render(tip: Tip) {
  return (
    (tip.badge === 'EU' ? `<span class="carto-tip__badge" title="EU27">${EU_CIRCLE}</span>` : '') +
    (tip.kicker ? `<p class="carto-tip__kicker">${lines(tip.kicker)}</p>` : '') +
    (tip.flag && flagHtml(tip.flag)
      ? `<p class="carto-tip__title has-flag">${flagHtml(tip.flag, 'carto-flag carto-tip__flag')}<span>${lines(tip.title)}</span></p>`
      : tip.pic
        ? `<p class="carto-tip__title has-flag"><span class="carto-tip__pic"${tip.ring ? ` style="--ring:${esc(tip.ring)}"` : ''}>${tip.pic}</span><span>${lines(tip.title)}</span></p>`
        : `<p class="carto-tip__title">${lines(tip.title)}</p>`) +
    (tip.rows?.length
      ? `<dl class="carto-tip__rows">${tip.rows.map(([k, v]) => `<div><dt>${lines(k)}</dt><dd>${lines(v)}</dd></div>`).join('')}</dl>`
      : '') +
    (tip.note ? `<p class="carto-tip__note">${lines(tip.note)}</p>` : '') +
    (tip.scale ? colourKey(tip.scale, tip.value) : '')
  );
}

/** The colour key of a range: each of the five colours drawn, its bounds and its name; the figure's own range lit. */
function colourKey(scale: ScaleId, value?: number) {
  const here = value === undefined || Number.isNaN(value) ? null : levelOf(value, scale);
  return (
    `<div class="carto-tip__scale"><p class="carto-tip__kicker">Colour</p><ul>` +
    scaleLegend(scale)
      .map(
        (r) =>
          `<li${r.level === here ? ' class="is-here"' : ''}><i style="background:${r.colour}"></i>` +
          `<span>${esc(r.label)}</span><span>${LEVELS[r.level].name}</span></li>`,
      )
      .join('') +
    `</ul></div>`
  );
}

/** Installs the bubble on a page root; `life` removes it when the reader leaves. */
export function installBubble(root: HTMLElement, life: Life) {
  const box = document.createElement('div');
  box.className = 'carto-tip';
  box.setAttribute('role', 'tooltip');
  box.hidden = true;
  root.append(box);
  life.add(() => box.remove());
  let current: Element | null = null;

  const place = (e: PointerEvent) => {
    const w = innerWidth,
      h = innerHeight,
      flipY = e.clientY + 180 > h;
    box.style.left = `${e.clientX + 316 > w ? e.clientX - 316 : e.clientX + 16}px`;
    box.style.top = `${flipY ? e.clientY - 16 : e.clientY + 18}px`;
    box.style.transform = flipY ? 'translateY(-100%)' : '';
  };
  const hide = () => {
    current = null;
    box.hidden = true;
  };
  life.on(root, 'pointerover', ((e: PointerEvent) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const el = (e.target as Element).closest?.(TIPPED);
    if (!el || el === current || !root.contains(el) || box.contains(el)) return;
    const tip = tipOf(el);
    if (!tip) return hide();
    current = el;
    box.innerHTML = render(tip);
    box.classList.toggle('has-badge', !!tip.badge);
    box.hidden = false;
    place(e);
  }) as EventListener);
  life.on(root, 'pointermove', ((e: PointerEvent) => {
    if (current) place(e);
  }) as EventListener);
  life.on(root, 'pointerout', ((e: PointerEvent) => {
    if (!current) return;
    const to = (e.relatedTarget as Element | null)?.closest?.(TIPPED);
    if (to !== current) hide();
  }) as EventListener);
  // A click opens a panel or changes the view: the bubble steps aside.
  life.on(root, 'pointerdown', hide);
}
