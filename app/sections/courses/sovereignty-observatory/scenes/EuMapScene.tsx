// Scene · 7.2 on the map: each member state's defence investment share in 2025 (DEC-042), against the EDA collective
// benchmark of 20%, on a map of Europe (DEC-075). Each member state is filled with the colour of its share (five
// levels, DEC-064); its label sits on it, or, for a state too small to hold it, in a side column with a thin leader
// line. Neighbouring countries stay faint, for orientation only. Tapping a member state opens its drill-down.
import type { KeyboardEvent } from 'react';
import { edition } from '../edition';
import { share } from '../utils/format';
import type { Scene } from '../story/types';
import { useCockpit } from '../cockpit/context';
import { MEMBER_STATES, investmentOf } from '../cockpit/items';
import { euContext, euMembers } from '../../../../drawings/data/geography-eu';
import { GlassCard } from './kit';
import { tipProps } from '../cockpit/tooltip';
import { SvgFlag } from '../components/Flag';
import { SCALE_NAMES, levelColour, scaleLegend } from '../utils/levels';

const { benchmark, eu27, year } = edition.defence_investment_2025;

/** The map's own units are scaled up, and moved to leave room for the side columns of labels. */
const K = 1.55;
const OX = 150;
const OY = 90 - 140 * K;
const at = (x: number, y: number): [number, number] => [OX + x * K, OY + y * K];

/** A label: flag and code on one line, the share on the next. */
const LABEL_W = 70;
const LABEL_H = 38;

/** The geography names one member state "Czechia"; the cockpit "Czech Republic". */
const codeOf = (name: string) =>
  name === 'Czechia' ? 'CZ' : MEMBER_STATES.find((m) => m.name === name)?.code;

/** The centre of a country: the area-weighted centroid of its largest ring (the mainland, not an island). */
function centre(d: string): { x: number; y: number; w: number; h: number } {
  const rings = d
    .split('M')
    .filter(Boolean)
    .map((r) =>
      r
        .replace(/Z/g, '')
        .split('L')
        .map((p) => p.split(',').map(Number) as [number, number]),
    );
  let best = { area: -1, x: 0, y: 0 };
  for (const ring of rings) {
    let a = 0;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < ring.length; i++) {
      const [x1, y1] = ring[i];
      const [x2, y2] = ring[(i + 1) % ring.length];
      const f = x1 * y2 - x2 * y1;
      a += f;
      cx += (x1 + x2) * f;
      cy += (y1 + y2) * f;
    }
    a /= 2;
    if (Math.abs(a) > best.area) best = { area: Math.abs(a), x: cx / (6 * a), y: cy / (6 * a) };
  }
  const xs = rings.flat().map((p) => p[0]);
  const ys = rings.flat().map((p) => p[1]);
  return { x: best.x, y: best.y, w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}

/** Each member state: its code, its centre on the map, and where its label goes. */
const PLACES = (() => {
  const places = euMembers
    .map((m) => ({ code: codeOf(m.name)!, name: m.name, d: m.d, ...centre(m.d) }))
    .filter((p) => p.code);
  // A state too small for its label (in scaled units) sends it to a side column: west of the map's middle, the left
  // column; east, the right column. The columns are sorted top to bottom and spaced so no two labels touch.
  const fits = (p: (typeof places)[number]) => p.w * K >= LABEL_W - 4 && p.h * K >= LABEL_H - 6;
  const middle = 260;
  const column = (side: 'west' | 'east') => {
    const out = places
      .filter((p) => !fits(p) && (side === 'west' ? p.x < middle : p.x >= middle))
      .sort((a, b) => a.y - b.y);
    let last = -Infinity;
    return out.map((p) => {
      const [, cy] = at(p.x, p.y);
      const y = Math.max(cy, last + LABEL_H + 14);
      last = y;
      return { code: p.code, x: side === 'west' ? OX + 30 * K : OX + 480 * K, y };
    });
  };
  const callouts = new Map([...column('west'), ...column('east')].map((c) => [c.code, c]));
  // Labels on the map start on their state's centre, then push each other apart until none overlaps; a label moved
  // off its state keeps a short leader line to it.
  const boxes = places.map((p) => {
    const c = callouts.get(p.code);
    const [cx, cy] = at(p.x, p.y);
    return c
      ? { code: p.code, x: c.x < cx ? c.x - LABEL_W / 2 : c.x + LABEL_W / 2, y: c.y, fixed: true }
      : { code: p.code, x: cx, y: cy, fixed: false };
  });
  for (let pass = 0; pass < 80; pass++) {
    let moved = false;
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const c = boxes[j];
        const dx = LABEL_W + 6 - Math.abs(a.x - c.x);
        const dy = LABEL_H + 6 - Math.abs(a.y - c.y);
        if (dx <= 0 || dy <= 0) continue;
        moved = true;
        // Move along the smaller overlap; a fixed (column) label never moves.
        const vertical = dy / LABEL_H <= dx / LABEL_W;
        const push = (vertical ? dy : dx) / (a.fixed || c.fixed ? 1 : 2);
        const sign = vertical ? Math.sign(c.y - a.y || 1) : Math.sign(c.x - a.x || 1);
        if (vertical) {
          if (!a.fixed) a.y -= sign * push;
          if (!c.fixed) c.y += sign * push;
        } else {
          if (!a.fixed) a.x -= sign * push;
          if (!c.fixed) c.x += sign * push;
        }
      }
    if (!moved) break;
  }
  const placed = new Map(boxes.map((b) => [b.code, b]));
  return places.map((p) => ({ ...p, callout: callouts.get(p.code), label: placed.get(p.code)! }));
})();

function EuMap() {
  const { member, selectMember } = useCockpit();
  return (
    <g
      role="group"
      aria-label={`Defence investment share of each member state, ${year}, against ${share(benchmark, 0)}`}
    >
      {/* Neighbours, faint: where Europe ends and the map goes on. */}
      <g transform={`translate(${OX} ${OY}) scale(${K})`} className="obs-map-context" aria-hidden="true">
        {euContext.map((c) => (
          <path key={c.name} d={c.d} />
        ))}
      </g>
      {PLACES.map((p) => {
        const row = investmentOf(p.code);
        if (!row) return null;
        const met = row.share >= benchmark;
        const colour = levelColour(row.share, 'investment');
        const on = member === p.code;
        const toggle = () => selectMember(on ? null : p.code);
        const [cx, cy] = at(p.x, p.y);
        const west = p.callout && p.callout.x < cx;
        // The label's box, centred where the placement put it.
        const lx = p.label.x - LABEL_W / 2;
        const ly = p.label.y - LABEL_H / 2;
        const off = Math.hypot(p.label.x - cx, p.label.y - cy) > LABEL_H * 0.6;
        // Where a leader meets the label: its near side.
        const ex = p.callout ? (west ? lx + LABEL_W : lx) : p.label.x < cx ? lx + LABEL_W : lx;
        return (
          <g
            key={p.code}
            role="button"
            tabIndex={0}
            aria-pressed={on}
            aria-label={`${p.name}: ${share(row.share)}${row.estimated ? ', estimated' : ''}, ${met ? 'at or above' : 'below'} the benchmark`}
            className={['obs-tap obs-map-state', on && 'is-selected', member && !on && 'is-dim']
              .filter(Boolean)
              .join(' ')}
            {...tipProps({
              kicker: `Member state · ${year}`,
              title: p.name,
              rows: [
                ['Defence investment', `${share(row.share)}${row.estimated ? ' (estimated)' : ''}`],
                ['Benchmark 20%', met ? 'reached' : 'missed'],
                ['EU27', share(eu27.share)],
              ],
              note: 'Tap for its drill-down',
            })}
            onClick={toggle}
            onKeyDown={(e: KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle();
              }
            }}
          >
            <path
              d={p.d}
              transform={`translate(${OX} ${OY}) scale(${K})`}
              className="obs-map-state__shape"
              fill={colour}
              stroke={on ? '#f6d77a' : '#061018'}
            />
            {(p.callout || off) && (
              <path
                className="obs-map-state__leader"
                d={`M${cx},${cy} L${ex},${p.label.y}`}
                stroke={colour}
              />
            )}
            {(p.callout || off) && <circle cx={cx} cy={cy} r={2.6} fill={colour} />}
            <rect
              className="obs-map-state__label"
              x={lx}
              y={ly}
              width={LABEL_W}
              height={LABEL_H}
              rx={8}
              stroke={on ? '#f6d77a' : colour}
            />
            <SvgFlag code={p.code} x={lx + 8} y={ly + 6} height={11} />
            <text className="obs-map-state__code" x={lx + 30} y={ly + 15}>
              {p.code}
            </text>
            <text className="obs-map-state__value" x={lx + 8} y={ly + 32} fill={colour}>
              {share(row.share, 0)}
              {row.estimated ? '*' : ''}
            </text>
          </g>
        );
      })}
      <GlassCard
        x={OX + 40 * K}
        y={OY + 150 * K}
        w={250}
        h={110}
        icon="🇪🇺"
        title={`EU27 in ${year}`}
        lines={[`${share(eu27.share)} of defence spending`, `invested · benchmark ${share(benchmark, 0)}`]}
        accent={levelColour(eu27.share, 'investment')}
      />
    </g>
  );
}

export const euMapScene: Scene = {
  world: { x: 0, y: 0, w: OX + 560 * K, h: OY + 700 * K },
  Component: EuMap,
  direction: {
    arrow: '↑',
    what: 'higher investment share',
    note: '20% is the collective benchmark. * Estimated by the source.',
  },
  legend: [
    { shape: 'none', colour: 'transparent', label: SCALE_NAMES.investment },
    ...scaleLegend('investment').map((l) => ({ shape: 'square' as const, ...l })),
  ],
};
