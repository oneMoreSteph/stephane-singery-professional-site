// Scene · 8.2, played: the exposure × coverage matrix (DEC-036, DEC-047) from the first year to the last. Each stage,
// and each raw material, moves along its own path: its coverage ratio (x, log scale) and its first state supplier's share (y),
// a circle as large as its imports, ringed with the colour of its situation, with the trail of the years behind it.
// The motion answers the headline question: is it getting better or worse, and where?
import { tipProps } from '../cockpit/tooltip';
import type { KeyboardEvent } from 'react';
import { edition, FIRST, LAST, type MatrixRow, type PathPoint, type Unit } from '../edition';
import { CHAINS, SITUATIONS, THRESHOLDS, stateName } from '../constants';
import { amount, ratio, share } from '../utils/format';
import { linear, log } from '../utils/scales';
import type { Scene, SceneProps } from '../story/types';
import { useCockpit } from '../cockpit/context';
import { RANKED, itemChains, itemColour, itemKicker, itemName } from '../cockpit/items';
import { player, usePlayer } from '../cockpit/player';
import { tips, type Tip } from '../cockpit/tooltip';
import { BalanceLine, GridX, GridY, StackedText } from './kit';
import { plain } from '../components/Icon';

const X0 = 120;
const X1 = 1010;
const Y0 = 90;
const Y1 = 570;
const X_DOMAIN: [number, number] = [0.08, 16];
const x = log(X_DOMAIN, [X0, X1]);
const y = linear([0, 1], [Y1, Y0]);

/** Items that are imported enough to have a first state supplier (spacecraft is hardly imported: it has none). */
const rowsIn = (unit: Unit) => RANKED.filter((r) => r[unit].share !== null);
const largest = (unit: Unit) => Math.max(...rowsIn(unit).flatMap((r) => r[unit].path.map((p) => p.imports)));
const LARGEST = { eur: largest('eur'), t: largest('t') };
/** The circle's area follows the imports: value is not criticality, a small flow can be a large dependency. */
const radius = (imports: number, unit: Unit) => 5 + 21 * Math.sqrt(imports / LARGEST[unit]);

const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const pointAt = (path: PathPoint[], year: number) =>
  path.find((p) => p.year === year) ??
  path.reduce((best, p) => (Math.abs(p.year - year) < Math.abs(best.year - year) ? p : best));

/** The item between two years: the coverage ratio moves on the log scale, the rest in a straight line. */
export function itemAt(row: MatrixRow, unit: Unit, t: number) {
  const year = Math.floor(t);
  const f = t - year;
  const a = pointAt(row[unit].path, year);
  const b = pointAt(row[unit].path, Math.min(LAST, year + 1));
  const near = f < 0.5 ? a : b;
  return {
    ratio: Math.exp(lerp(Math.log(a.ratio), Math.log(b.ratio), f)),
    share: lerp(a.share ?? 0, b.share ?? 0, f),
    imports: lerp(a.imports, b.imports, f),
    situation: near.situation,
    state: near.first_state,
  };
}
const px = (r: number) => x(Math.min(X_DOMAIN[1], Math.max(X_DOMAIN[0], r)));

/** The region of the world around an item, for the camera to fly to. */
export function matrixBox(key: string, unit: Unit, t: number) {
  const row = rowsIn(unit).find((r) => r.key === key);
  if (!row) return null;
  const p = itemAt(row, unit, t);
  return { x: px(p.ratio) - 300, y: y(p.share) - 210, w: 600, h: 420 };
}

/** Labels placed where they overlap no label already placed (greedy, from the top), when the matrix stands still. */
const PLACES = [
  { dx: 1, dy: 4, anchor: 'start' },
  { dx: -1, dy: 4, anchor: 'end' },
  { dx: 0, dy: -1, anchor: 'middle' },
  { dx: 0, dy: 1, anchor: 'middle' },
] as const;
type Place = (typeof PLACES)[number];
function placeLabels(points: { key: string; x: number; y: number; r: number; text: string }[]) {
  const boxes: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const out: Record<string, { x: number; y: number; anchor: Place['anchor'] }> = {};
  for (const p of [...points].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const width = p.text.length * 7 + 8;
    const at = (pl: Place) => ({
      x: p.x + pl.dx * (p.r + 8),
      y: pl.dy === 4 ? p.y + 4 : p.y + pl.dy * (p.r + 12) + (pl.dy > 0 ? 4 : 0),
      anchor: pl.anchor,
    });
    const boxOf = (pl: Place) => {
      const a = at(pl);
      const x0 = a.anchor === 'start' ? a.x : a.anchor === 'end' ? a.x - width : a.x - width / 2;
      return { x0, x1: x0 + width, y0: a.y - 13, y1: a.y + 4 };
    };
    const free = PLACES.find((pl) => {
      const b = boxOf(pl);
      return !boxes.some((o) => b.x0 < o.x1 && o.x0 < b.x1 && b.y0 < o.y1 && o.y0 < b.y1);
    });
    const chosen = free ?? PLACES[0];
    boxes.push(boxOf(chosen));
    out[p.key] = at(chosen);
  }
  return out;
}

/** The bubble of an item, at the year the matrix shows. */
function tipOf(row: MatrixRow, unit: Unit): Tip {
  const t = player.get().t;
  const p = itemAt(row, unit, t);
  return {
    kicker: `${itemKicker(row)} · ${Math.round(t)}`,
    title: itemName(row),
    rows: [
      ['Situation', p.situation],
      ['First state supplier', `${stateName(p.state)} ${share(p.share, 0)}`],
      ['Coverage ratio', ratio(p.ratio)],
      ['Imports', amount(p.imports, unit)],
      ['Own production', `${row.mark} ${edition.production_facts.marks[row.mark]}`],
    ],
    note: `Lever: ${row.lever}`,
  };
}

const ZONES = [
  { s: '🔴 Dependency', x0: X_DOMAIN[0], x1: THRESHOLDS.buysMore, y0: THRESHOLDS.concentrated, y1: 1 },
  { s: '🟠 Watch', x0: X_DOMAIN[0], x1: THRESHOLDS.buysMore, y0: 0, y1: THRESHOLDS.concentrated },
  { s: '⚪ Balanced', x0: THRESHOLDS.buysMore, x1: THRESHOLDS.sellsMore, y0: 0, y1: 1 },
  { s: '🟢 Strength', x0: THRESHOLDS.sellsMore, x1: X_DOMAIN[1], y0: 0, y1: 1 },
] as const;

function PlayMatrix({ unit }: SceneProps) {
  const { t, playing } = usePlayer();
  const { item, select, hover, setHover, chain, situations, trails } = useCockpit();
  const rows = rowsIn(unit);
  const year = Math.round(t);
  const shown = rows.map((r) => {
    const p = itemAt(r, unit, t);
    return { row: r, p, cx: px(p.ratio), cy: y(p.share), r: radius(p.imports, unit) };
  });
  const kept = (r: MatrixRow) =>
    (chain === 'all' || itemChains(r).includes(chain)) &&
    (situations.length === 0 || situations.includes(r[unit].situation));
  const focus = item ?? hover;
  const places = placeLabels(
    shown.map((s) => ({ key: s.row.key, x: s.cx, y: s.cy, r: s.r, text: itemName(s.row) })),
  );
  // The selected or hovered item is drawn last, above the others.
  const order = [...shown].sort((a, b) => Number(a.row.key === focus) - Number(b.row.key === focus));

  return (
    <g
      role="group"
      aria-label={`Exposure × coverage matrix, ${unit === 'eur' ? 'by value' : 'by weight'}, ${year}`}
      className={playing ? 'obs-matrix is-playing' : 'obs-matrix'}
    >
      {/* The four zones, drawn by their boundaries only: no shaded box behind the items. */}
      <g className="obs-zone-lines" aria-hidden="true">
        <line x1={x(THRESHOLDS.buysMore)} x2={x(THRESHOLDS.buysMore)} y1={Y0} y2={Y1} />
        <line x1={x(THRESHOLDS.sellsMore)} x2={x(THRESHOLDS.sellsMore)} y1={Y0} y2={Y1} />
        <line
          x1={X0}
          x2={x(THRESHOLDS.buysMore)}
          y1={y(THRESHOLDS.concentrated)}
          y2={y(THRESHOLDS.concentrated)}
        />
      </g>
      {ZONES.map((z) => (
        <g key={z.s}>
          <text
            className="obs-card-title"
            x={(x(z.x0) + x(z.x1)) / 2}
            y={z.y1 === 1 ? y(1) + 22 : y(0) - 12}
            textAnchor="middle"
            fill={SITUATIONS[z.s].colour}
          >
            {plain(z.s).toUpperCase()}
          </text>
        </g>
      ))}
      <text className="obs-watermark" x={(X0 + X1) / 2} y={(Y0 + Y1) / 2 + 70} textAnchor="middle">
        {year}
      </text>
      <GridX values={[0.1, 0.2, 0.5, 0.8, 1, 1.2, 2, 5, 10]} x={x} y0={Y0} y1={Y1} format={String} />
      <GridY
        values={[0, 0.25, 0.5, 0.65, 0.75, 1]}
        y={y}
        x0={X0}
        x1={X1}
        format={(v) => `${Math.round(v * 100)}%`}
      />
      <BalanceLine x1={x(1)} x2={x(1)} y1={Y0 + 34} y2={Y1} label="" />
      <line x1={X0} x2={X1} y1={y(0.65)} y2={y(0.65)} stroke="#f07a68" strokeDasharray="6 5" />
      <text
        className="obs-note obs-has-tip"
        x={X1}
        y={y(0.65) - 8}
        textAnchor="end"
        fill="#f07a68"
        {...tipProps({
          title: 'EU cap: 65%',
          note: 'No more than 65% of a strategic raw material from one third country (Critical Raw Materials Act, Art. 5).',
        })}
      >
        EU CAP 65%
      </text>
      <text
        className="obs-note obs-has-tip"
        x={X1}
        y={Y1 + 44}
        textAnchor="end"
        {...tipProps({
          title: 'Coverage ratio',
          note: 'Exports ÷ imports, on a log scale. Right of 1, Europe sells more than it buys.',
        })}
      >
        COVERAGE RATIO →
      </text>
      <text
        className="obs-note obs-has-tip"
        x={X0 - 80}
        y={Y0 - 14}
        {...tipProps({
          title: 'First state supplier’s share',
          note: 'The share of Europe’s imports that comes from the non-EU state it buys the most from.',
        })}
      >
        ↑ FIRST STATE SUPPLIER&apos;S SHARE
      </text>

      {/* The trail of the years, only when the reader asks for it ("Show trails", DEC-085): faint for every item, bright
          with its years for the one selected or hovered. Selecting an item alone draws no trail. */}
      {order.map(({ row, cx, cy }) => {
        const past = row[unit].path.filter((p) => p.year <= t && p.share !== null);
        if (!past.length || !trails) return null;
        const d = `M${past.map((p) => `${px(p.ratio)},${y(p.share ?? 0)}`).join(' L')} L${cx},${cy}`;
        const on = row.key === focus;
        return (
          <g key={`trail-${row.key}`} className={kept(row) ? undefined : 'is-filtered'}>
            <path
              d={d}
              className={on ? 'obs-trail is-on' : 'obs-trail'}
              stroke={itemColour(row)}
              fill="none"
            />
            {on &&
              past.map((p) => (
                <g key={p.year}>
                  <circle cx={px(p.ratio)} cy={y(p.share ?? 0)} r={3} fill={itemColour(row)} />
                  <text
                    className="obs-trail-year"
                    x={px(p.ratio)}
                    y={y(p.share ?? 0) - 8}
                    textAnchor="middle"
                  >
                    {p.year}
                  </text>
                </g>
              ))}
          </g>
        );
      })}

      {order.map(({ row, p, cx, cy, r }) => {
        const on = row.key === focus;
        const ring = SITUATIONS[p.situation].colour;
        const label = places[row.key];
        const name = itemName(row);
        const toggle = () => select(item === row.key ? null : row.key);
        return (
          <g
            key={row.key}
            role="button"
            tabIndex={0}
            aria-pressed={item === row.key}
            aria-label={`${name}: ${SITUATIONS[p.situation].short}, ${stateName(p.state)} ${share(p.share, 0)}, coverage ratio ${ratio(p.ratio)}, ${year}`}
            className={[
              'obs-tap obs-bubble',
              on && 'is-selected',
              focus && !on && 'is-dim',
              !kept(row) && 'is-filtered',
              p.situation === '🔴 Dependency' && 'is-dependency',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={toggle}
            onKeyDown={(e: KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle();
              }
            }}
            onPointerEnter={(e) => {
              setHover(row.key);
              tips.show(tipOf(row, unit), e);
            }}
            onPointerMove={(e) => tips.move(e)}
            onPointerLeave={() => {
              setHover(null);
              tips.hide();
            }}
          >
            <circle cx={cx} cy={cy} r={r + 6} fill={itemColour(row)} className="obs-bubble__halo" />
            {row.kind === 'raw material' ? (
              <rect
                x={cx - r * 0.85}
                y={cy - r * 0.85}
                width={r * 1.7}
                height={r * 1.7}
                transform={`rotate(45 ${cx} ${cy})`}
                fill={itemColour(row)}
                stroke={ring}
                className="obs-bubble__shape"
              />
            ) : (
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={itemColour(row)}
                stroke={ring}
                className="obs-bubble__shape"
              />
            )}
            <circle cx={cx} cy={cy} r={r + 7} stroke={ring} className="obs-bubble__pulse" />
            <text
              className="obs-point-label"
              x={playing ? cx + r + 8 : label.x}
              y={playing ? cy + 4 : label.y}
              textAnchor={playing ? 'start' : label.anchor}
            >
              {name}
            </text>
            {on && (
              <StackedText
                className="obs-bubble__figures"
                x={cx}
                y={cy + r + 24}
                anchor="middle"
                text={`${stateName(p.state)} ${share(p.share, 0)} · coverage ${ratio(p.ratio)}`}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

export const playMatrixScene: Scene = {
  world: { x: 20, y: 20, w: 1080, h: 610 },
  // On a phone: the left half, where Europe buys more than it sells (dependency, watch, balanced).
  phoneWorld: { x: 20, y: 14, w: x(1.5) - 20, h: 616 },
  Component: PlayMatrix,
  direction: {
    arrow: '↘',
    what: 'lower share, further right',
    note: 'Top left: act first (one state holds much and Europe buys more). Right: protect (Europe sells more).',
  },
  legend: [
    { shape: 'dot', colour: CHAINS.semis.colour, label: `${CHAINS.semis.icon} Stage` },
    { shape: 'dot', colour: CHAINS.telecom.colour, label: `${CHAINS.telecom.icon} Stage` },
    { shape: 'diamond', colour: '#c9d6dc', label: 'Raw material' },
    { shape: 'ring', colour: SITUATIONS['🔴 Dependency'].colour, label: 'Ring = situation' },
    { shape: 'line', colour: '#9aaeb6', label: `Trail = ${FIRST} → ${LAST}` },
  ],
};
