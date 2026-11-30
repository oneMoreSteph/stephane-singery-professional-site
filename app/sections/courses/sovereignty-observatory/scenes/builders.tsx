// Scene builders: the five kinds of figure the story uses, each configured per step with data selectors.
// Bars, lines over the years, dumbbells (two values per row), stacked shares with a picker, and a heat map.
// Every mark is tappable (its evidence opens in the story card), every chart carries its sovereignty direction,
// every time axis shows each year.
import { useId, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Unit } from '../edition';
import type { Evidence, Scene, SceneProps } from '../story/types';
import { linear, log, ticks as niceTicks, type Scale } from '../utils/scales';
import {
  BalanceLine,
  Band,
  GridX,
  GridY,
  IconText,
  YearAxis,
  tappable,
  type Way,
  ZoneRow,
  ZONE_ROW,
  StackedText,
} from './kit';
import { iconOf, plain, SvgIcon, type IconName } from '../components/Icon';
import { useCockpit } from '../cockpit/context';
import { tipProps, tips } from '../cockpit/tooltip';
import { SvgFlag, hasFlag } from '../components/Flag';
import { SvgItemImage } from '../components/ItemImage';

const W = 1000;

type ByUnit<T> = (unit: Unit) => T;
export interface Reference {
  value: number;
  label: string;
  colour: string;
  dashed?: boolean;
  /** What the line is and where it comes from, shown in its label's bubble. */
  note?: string;
  /** The country or union the line stands for: its flag stands before its label. */
  flag?: string;
  /** The balance line (exports = imports): drawn highlighted, in gold. */
  balance?: boolean;
}
export interface Zone {
  from: number;
  to: number;
  colour: string;
  label?: string;
  /** What the zone means and where its threshold comes from, shown in its label's bubble. */
  note?: string;
}

/* ================================================================================================= picker */
const CHIP_H = 28;
/** Width of one character of a chip label (12 px monospace, bold, letter-spaced), in scene units. */
const CHIP_CHAR = 7.9;

export interface ChipsLayout {
  items: { c: StackChoice; icon?: IconName; text: string; x: number; y: number; w: number }[];
  /** Where the last row of chips ends: the figure starts below it. */
  bottom: number;
}

/** Where each chip of a picker sits: each as wide as its whole label (never cut), wrapping within a row width. */
export function layoutChips(choices: StackChoice[], x: number, y: number, maxW: number): ChipsLayout {
  let cx = x;
  let cy = y;
  const items = choices.map((c) => {
    const lead = /^(\S+)\s/.exec(c.label)?.[1];
    const icon = lead ? iconOf(lead) : undefined;
    const text = plain(c.label);
    const w = Math.ceil(text.length * CHIP_CHAR + (icon ? 40 : 26));
    if (cx > x && cx + w > x + maxW) {
      cx = x;
      cy += CHIP_H + 8;
    }
    const at = { c, icon, text, x: cx, y: cy, w };
    cx += w + 8;
    return at;
  });
  return { items, bottom: cy + CHIP_H };
}

/** A row of glass chips drawn in the scene: pick what the scene shows (a chain, a stage, a product, a sector). */
export function Chips({
  layout,
  current,
  onPick,
}: {
  layout: ChipsLayout;
  current: string;
  onPick: (id: string) => void;
}) {
  return (
    <g className="obs-chips" role="group" aria-label="Choose what to show">
      {layout.items.map(({ c, icon, text, x, y, w }) => {
        const on = c.id === current;
        return (
          <g
            key={c.id}
            role="button"
            tabIndex={0}
            aria-pressed={on}
            aria-label={`Show ${text}`}
            className={`obs-chip${on ? ' is-on' : ''}`}
            {...tipProps({ title: `Show ${text}`, note: 'The figure redraws for this choice' })}
            onClick={() => onPick(c.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onPick(c.id);
              }
            }}
          >
            <rect x={x} y={y} width={w} height={CHIP_H} rx={CHIP_H / 2} />
            {icon && <SvgIcon name={icon} x={x + 12} y={y + 7} size={14} />}
            <text x={x + (icon ? 32 : 13)} y={y + 18.5}>
              {text}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/* ================================================================================================= bars */
export interface BarItem {
  id: string;
  label: string;
  /** A second, smaller line under the label (a code, a chain, an estimate). */
  sub?: string;
  /** The state the row is: its flag stands before the label. */
  flag?: string;
  /** The stage or raw material the row is: its image stands before the label (DEC-071). */
  image?: { kind: string; code: string };
  /** The state named in the value at the end of the bar: its flag stands before that value. */
  textFlag?: string;
  value: number;
  colour: string;
  /** The value written at the end of the bar. */
  text: string;
  evidence: Evidence;
}
export interface BarsConfig {
  aria: ByUnit<string>;
  direction: Way;
  /** Optional picker drawn in the scene (a chain, a sector): items then depend on the choice. */
  choices?: StackChoice[];
  /** The bars; member: the member state chosen (DEC-081), for a view that turns to it. */
  items: (unit: Unit, choice: string, member: string | null) => BarItem[];
  domain: ByUnit<[number, number]>;
  tick: (v: number) => string;
  ticks?: ByUnit<number[]>;
  refs?: ByUnit<Reference[]>;
  /** Draw the highlighted balance line at this value (a coverage ratio of 1). */
  balanceAt?: number;
  /** A coverage-ratio axis: draw the zone row over the bars (worse, balanced, better for Europe, DEC-067, DEC-131). */
  zoneRow?: boolean;
  zones?: ByUnit<Zone[]>;
  /** Rows per scene (fixes the world's height). */
  rows: number;
}

const BAR = { x0: 330, x1: 900, top: 110, row: 40 };
/** The room a value written left of a negative bar takes: its longest line in the mono figures at their largest zoom
 *  (12 px × 0.6 per character × 1.25, Stage.tsx), the 10 px gap to the bar, a 6 px margin. */
const valueRoom = (text: string) =>
  16 +
  9 *
    Math.max(
      ...plain(text)
        .split(/\s+·\s+/)
        .map((l) => l.length),
    );

export function barsScene(config: BarsConfig): Scene {
  const chips = config.choices ? layoutChips(config.choices, 20, 68, 880) : null;
  /** The top of the bars: below the chips, with a full step for the balance and zone labels; the zone row, when drawn,
   *  takes its room above the bars (DEC-131). */
  const top = (chips ? Math.max(BAR.top, chips.bottom + 56) : BAR.top) + (config.zoneRow ? ZONE_ROW.room : 0);
  const height = top + config.rows * BAR.row + 70;
  function Bars({ unit, inspected, inspect }: SceneProps) {
    const [choice, setChoice] = useState(config.choices?.[0].id ?? '');
    const { member } = useCockpit();
    const items = config.items(unit, choice, member);
    const [d0, d1] = config.domain(unit);
    // A negative value is written left of its bar: the bars start just far enough right for each one to stay clear of
    // the row names (DEC-160). Solved for the start L: L + t × (x1 − L) ≥ x0 + its room, t its place in the domain.
    const start = items.reduce((at, item) => {
      const t = (item.value - d0) / (d1 - d0);
      if (item.value >= 0 || t >= 1) return at;
      return Math.max(at, (BAR.x0 + valueRoom(item.text) - t * BAR.x1) / (1 - t));
    }, BAR.x0);
    const x = linear([d0, d1], [start, BAR.x1]);
    const bottom = top + items.length * BAR.row;
    const yOf = (i: number) => top + i * BAR.row + BAR.row / 2;
    return (
      <g role="group" aria-label={config.aria(unit)}>
        {chips && (
          <Chips
            layout={chips}
            current={choice}
            onPick={(id) => {
              setChoice(id);
              inspect(null);
            }}
          />
        )}
        {config.zones?.(unit).map((z) => (
          <Band
            key={z.label ?? z.from}
            x={x(z.from)}
            y={top - 8}
            w={x(z.to) - x(z.from)}
            h={bottom - top + 16}
            colour={z.colour}
            label={config.zoneRow ? undefined : z.label}
            note={z.note}
            axis="x"
            edges={z.to >= d1 ? 'start' : z.from <= d0 ? 'end' : 'both'}
          />
        ))}
        {d0 < 0 && (
          <BalanceLine
            x1={x(0)}
            x2={x(0)}
            y1={top - 4}
            y2={bottom + 6}
            labelAt="end"
            label="BALANCE"
            note="Exports − imports = 0: Europe sells exactly what it buys."
          />
        )}
        {config.balanceAt !== undefined && (
          <BalanceLine
            x1={x(config.balanceAt)}
            x2={x(config.balanceAt)}
            y1={top - 4}
            y2={bottom + 6}
            labelAt={config.zoneRow ? 'start' : 'end'}
            label="BALANCE"
          />
        )}
        <GridX
          values={config.ticks?.(unit) ?? niceTicks([d0, d1], 5)}
          x={x}
          y0={top - 6}
          y1={bottom}
          format={config.tick}
        />
        {config.zoneRow && <ZoneRow above x={x} from={d0 > 0 ? d0 : 0.01} to={d1} y={top - ZONE_ROW.room} />}
        {config.refs?.(unit).map((r) => (
          <g key={r.label}>
            <line
              x1={x(r.value)}
              x2={x(r.value)}
              y1={top - 22}
              y2={bottom + 6}
              stroke={r.colour}
              strokeWidth={1.6}
              strokeDasharray={r.dashed ? '6 5' : '2 4'}
            />
            {r.flag && <SvgFlag code={r.flag} x={x(r.value) - 10.5} y={top - 58} />}
            <text
              className={r.note ? 'obs-note obs-has-tip' : 'obs-note'}
              x={x(r.value)}
              y={top - 28}
              textAnchor="middle"
              fill={r.colour}
              {...(r.note ? tipProps({ title: plain(r.label), note: r.note }) : {})}
            >
              {plain(r.label)}
            </text>
          </g>
        ))}
        {items.map((item, i) => (
          <g
            key={item.id}
            {...tappable(item.evidence, inspected, inspect, `${plain(item.label)}: ${plain(item.text)}`)}
          >
            <rect x={20} y={yOf(i) - BAR.row / 2} width={BAR.x1 + 70} height={BAR.row} fill="transparent" />
            {/* The member state chosen stands out in gold (DEC-081). */}
            {member && item.flag === member && (
              <rect
                className="obs-bar-member"
                x={14}
                y={yOf(i) - BAR.row / 2 + 2}
                width={BAR.x1 + 84}
                height={BAR.row - 4}
                rx={8}
              />
            )}
            {item.flag && <SvgFlag code={item.flag} x={BAR.x0 - 37} y={yOf(i) + (item.sub ? -13 : -7)} />}
            {item.image && (
              <SvgItemImage
                kind={item.image.kind}
                code={item.image.code}
                x={BAR.x0 - 40}
                y={yOf(i) - 12}
                size={24}
              />
            )}
            <IconText
              className="obs-row-label"
              x={BAR.x0 - (item.flag ? 44 : item.image ? 50 : 16)}
              y={yOf(i) + (item.sub ? -1 : 5)}
              anchor="end"
              text={item.label}
            />
            {item.sub && (
              <IconText
                className="obs-row-sub"
                x={BAR.x0 - (item.flag ? 44 : item.image ? 50 : 16)}
                y={yOf(i) + 14}
                anchor="end"
                text={item.sub}
              />
            )}
            <rect
              x={Math.min(x(Math.max(d0, 0)), x(item.value))}
              y={yOf(i) - 11}
              width={Math.max(2, Math.abs(x(item.value) - x(Math.max(d0, 0))))}
              height={22}
              rx={3}
              fill={item.colour}
              opacity={0.85}
            />
            {item.textFlag && item.value >= 0 && (
              <SvgFlag code={item.textFlag} x={x(item.value) + 10} y={yOf(i) - 7} />
            )}
            <StackedText
              className="obs-value"
              x={x(item.value) + (item.value < 0 ? -10 : item.textFlag ? 38 : 10)}
              y={yOf(i) + 5}
              anchor={item.value < 0 ? 'end' : 'start'}
              text={item.text}
              centre
            />
          </g>
        ))}
      </g>
    );
  }
  return { world: { x: 0, y: 0, w: W + 40, h: height + 30 }, Component: Bars, direction: config.direction };
}

/* ================================================================================================= lines */
export interface Series {
  id: string;
  label: string;
  colour: string;
  years: number[];
  values: (number | null)[];
  evidence: (year: number, value: number) => Evidence;
  dashed?: boolean;
}
export interface LinesConfig {
  aria: ByUnit<string>;
  direction: Way;
  /** Optional picker drawn in the scene: the series then depend on the choice. */
  choices?: StackChoice[];
  series: (unit: Unit, choice: string) => Series[];
  domain: ByUnit<[number, number]>;
  years: number[];
  tick: (v: number) => string;
  zones?: ByUnit<Zone[]>;
  refs?: ByUnit<Reference[]>;
  /** A dated event drawn as a vertical line (a fact, with its source in the step). */
  event?: { year: number; label: string };
  /** Value written at the end of each series. */
  end: (v: number) => string;
}

const LINE = { x0: 110, x1: 860, y0: 100, y1: 520 };

/** Where each series' end label sits: at its last value, pushed apart when two series end at the same height. */
function endPositions(series: Series[], y: Scale): Record<string, number> {
  const ends = series
    .map((s) => {
      const values = s.values.filter((v): v is number => v !== null);
      return values.length ? { id: s.id, y: y(values[values.length - 1]) } : null;
    })
    .filter((e): e is { id: string; y: number } => e !== null)
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 18);
  return Object.fromEntries(ends.map((e) => [e.id, e.y]));
}

export function linesScene(config: LinesConfig): Scene {
  const chips = config.choices ? layoutChips(config.choices, LINE.x0, 70, 760) : null;
  /** The plot starts below its chips; it keeps its height. */
  const y0 = chips ? Math.max(LINE.y0, chips.bottom + 36) : LINE.y0;
  const y1 = LINE.y1 + (y0 - LINE.y0);
  function Lines({ unit, inspected, inspect }: SceneProps) {
    const [choice, setChoice] = useState(config.choices?.[0].id ?? '');
    const [d0, d1] = config.domain(unit);
    const x = linear([config.years[0], config.years[config.years.length - 1]], [LINE.x0, LINE.x1]);
    const y = linear([d0, d1], [y1, y0]);
    const series = config.series(unit, choice);
    const endY = endPositions(series, y);
    return (
      <g role="group" aria-label={config.aria(unit)}>
        {config.zones?.(unit).map((z) => (
          <Band
            key={z.label ?? z.from}
            x={LINE.x0}
            y={y(Math.min(d1, z.to))}
            w={LINE.x1 - LINE.x0}
            h={y(Math.max(d0, z.from)) - y(Math.min(d1, z.to))}
            colour={z.colour}
            label={z.label}
            note={z.note}
            axis="y"
            edges={z.to >= d1 ? 'start' : z.from <= d0 ? 'end' : 'both'}
          />
        ))}
        {chips && (
          <Chips
            layout={chips}
            current={choice}
            onPick={(id) => {
              setChoice(id);
              inspect(null);
            }}
          />
        )}
        <GridY values={niceTicks([d0, d1], 6)} y={y} x0={LINE.x0} x1={LINE.x1} format={config.tick} />
        <YearAxis years={config.years} x={x} y={y1 + 28} />
        {config.refs?.(unit).map((r) => (
          <g key={r.label}>
            {r.balance ? (
              <BalanceLine
                x1={LINE.x0}
                x2={LINE.x1}
                y1={y(r.value)}
                y2={y(r.value)}
                label={r.label}
                note={r.note}
              />
            ) : (
              <>
                <line
                  className="obs-balance-line"
                  x1={LINE.x0}
                  x2={LINE.x1}
                  y1={y(r.value)}
                  y2={y(r.value)}
                  stroke={r.colour}
                />
                <text
                  className={r.note ? 'obs-note obs-has-tip' : 'obs-note'}
                  x={LINE.x1}
                  y={y(r.value) - 8}
                  textAnchor="end"
                  fill={r.colour}
                  {...(r.note ? tipProps({ title: r.label, note: r.note }) : {})}
                >
                  {r.label}
                </text>
              </>
            )}
          </g>
        ))}
        {config.event && (
          <g>
            <line
              x1={x(config.event.year)}
              x2={x(config.event.year)}
              y1={y0 - 10}
              y2={y1}
              stroke="#f07a68"
              strokeDasharray="3 5"
            />
            <StackedText
              className="obs-note"
              x={x(config.event.year) - 8}
              y={y0 - 16}
              anchor="end"
              fill="#f07a68"
              text={config.event.label}
            />
          </g>
        )}
        {series.map((s) => {
          const pts = s.years.map((yr, i) => [yr, s.values[i]] as const).filter((p) => p[1] !== null) as [
            number,
            number,
          ][];
          if (!pts.length) return null;
          const path = pts.map(([yr, v], i) => `${i ? 'L' : 'M'}${x(yr)},${y(v)}`).join(' ');
          const [lastYear, lastValue] = pts[pts.length - 1];
          return (
            <g key={s.id}>
              <path
                d={path}
                className="obs-series"
                stroke={s.colour}
                strokeDasharray={s.dashed ? '6 5' : undefined}
              />
              {pts.map(([yr, v]) => {
                const evidence = s.evidence(yr, v);
                return (
                  <circle
                    key={yr}
                    cx={x(yr)}
                    cy={y(v)}
                    r={5}
                    fill={inspected === evidence.id ? s.colour : '#0b1f2b'}
                    stroke={s.colour}
                    strokeWidth={2}
                    {...tappable(evidence, inspected, inspect, `${s.label}, ${yr}: ${config.end(v)}`)}
                  />
                );
              })}
              <IconText
                className="obs-end-label"
                x={x(lastYear) + 14}
                y={(endY[s.id] ?? y(lastValue)) + 4}
                fill={s.colour}
                text={`${s.label} ${config.end(lastValue)}`}
              />
            </g>
          );
        })}
      </g>
    );
  }
  return {
    world: { x: 0, y: 0, w: W + 120, h: 580 + (y0 - LINE.y0) },
    Component: Lines,
    direction: config.direction,
  };
}

/* ================================================================================================= dumbbells */
export interface DumbbellRow {
  id: string;
  label: string;
  /** The stage or raw material the row is: its image stands before the label (DEC-071). */
  image?: { kind: string; code: string };
  sub?: string;
  colour: string;
  a: number;
  b: number;
  aText: string;
  bText: string;
  evidence: Evidence;
}
export interface DumbbellConfig {
  aria: ByUnit<string>;
  direction: Way;
  rows: ByUnit<DumbbellRow[]>;
  count: number;
  domain: ByUnit<[number, number]>;
  logScale: boolean;
  ticks: ByUnit<number[]>;
  tick: (v: number) => string;
  aLabel: string;
  bLabel: string;
  zones?: ByUnit<Zone[]>;
}

export function dumbbellScene(config: DumbbellConfig): Scene {
  const height = BAR.top + config.count * 46 + 70;
  function Dumbbells({ unit, inspected, inspect }: SceneProps) {
    const rows = config.rows(unit);
    const domain = config.domain(unit);
    const x: Scale = config.logScale ? log(domain, [BAR.x0, BAR.x1]) : linear(domain, [BAR.x0, BAR.x1]);
    const bottom = BAR.top + rows.length * 46;
    const yOf = (i: number) => BAR.top + i * 46 + 23;
    return (
      <g role="group" aria-label={config.aria(unit)}>
        {config.zones?.(unit).map((z) => (
          <Band
            key={z.label ?? z.from}
            x={x(z.from)}
            y={BAR.top - 8}
            w={x(z.to) - x(z.from)}
            h={bottom - BAR.top + 16}
            colour={z.colour}
            label={z.label}
            note={z.note}
            axis="x"
          />
        ))}
        <GridX values={config.ticks(unit)} x={x} y0={BAR.top - 6} y1={bottom} format={config.tick} />
        <StackedText
          className="obs-note"
          x={BAR.x1}
          y={BAR.top - 44}
          anchor="end"
          text={`○ ${config.aLabel} · ● ${config.bLabel}`}
        />
        {rows.map((r, i) => (
          <g
            key={r.id}
            {...tappable(r.evidence, inspected, inspect, `${plain(r.label)}: ${r.aText} → ${r.bText}`)}
          >
            <rect x={20} y={yOf(i) - 23} width={BAR.x1 + 60} height={46} fill="transparent" />
            {r.image && (
              <SvgItemImage
                kind={r.image.kind}
                code={r.image.code}
                x={BAR.x0 - 40}
                y={yOf(i) - 12}
                size={24}
              />
            )}
            <IconText
              className="obs-row-label"
              x={BAR.x0 - (r.image ? 50 : 16)}
              y={yOf(i) + (r.sub ? -1 : 5)}
              anchor="end"
              text={r.label}
            />
            {r.sub && (
              <IconText
                className="obs-row-sub"
                x={BAR.x0 - (r.image ? 50 : 16)}
                y={yOf(i) + 14}
                anchor="end"
                text={r.sub}
              />
            )}
            <line
              x1={x(r.a)}
              x2={x(r.b)}
              y1={yOf(i)}
              y2={yOf(i)}
              stroke={r.colour}
              strokeWidth={2.5}
              opacity={0.7}
            />
            <circle cx={x(r.a)} cy={yOf(i)} r={6} fill="#061018" stroke={r.colour} strokeWidth={2} />
            <circle cx={x(r.b)} cy={yOf(i)} r={7.5} fill={r.colour} />
            <text
              className="obs-value"
              x={x(r.b) + (r.b >= r.a ? 14 : -14)}
              y={yOf(i) + 5}
              textAnchor={r.b >= r.a ? 'start' : 'end'}
            >
              {r.bText}
            </text>
          </g>
        ))}
      </g>
    );
  }
  return { world: { x: 0, y: 0, w: W + 20, h: height }, Component: Dumbbells, direction: config.direction };
}

/* ================================================================================================= stacked shares */
export interface StackChoice {
  id: string;
  label: string;
}
export interface StackedConfig {
  aria: ByUnit<string>;
  direction: Way;
  choices: StackChoice[];
  /** Shares (0–1) of each supplier, year by year, for one choice, in one unit. */
  data: (unit: Unit, choice: string) => { years: number[]; series: Record<string, number[]> };
  name: (supplier: string) => string;
  colour: (supplier: string) => string;
  event?: { year: number; label: string };
}

const STACK = { x0: 110, x1: 860, y0: 150, y1: 540 };

/** A smooth line through points that never overshoots a value (monotone cubic), as an SVG path. Used for stacked bands:
 *  two bands share the same edge, drawn by the same curve, so they always meet. */
function smooth(points: [number, number][]): string {
  const n = points.length;
  if (n < 3) return points.map(([px, py], i) => `${i ? 'L' : 'M'}${px},${py}`).join(' ');
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(points[i + 1][0] - points[i][0]);
    m.push((points[i + 1][1] - points[i][1]) / dx[i]);
  }
  const t = [m[0]];
  for (let i = 1; i < n - 1; i++)
    t.push(
      m[i - 1] * m[i] <= 0
        ? 0
        : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]),
    );
  t.push(m[n - 2]);
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${points[i][0] + h},${points[i][1] + t[i] * h} ${points[i + 1][0] - h},${points[i + 1][1] - t[i + 1] * h} ${points[i + 1][0]},${points[i + 1][1]}`;
  }
  return d;
}

export function stackedScene(config: StackedConfig): Scene {
  const chips = layoutChips(config.choices, STACK.x0, 72, 760);
  /** The plot starts below its chips; it keeps its height. */
  const y0 = Math.max(STACK.y0, chips.bottom + 36);
  const y1 = STACK.y1 + (y0 - STACK.y0);
  function Stacked({ unit, inspected, inspect }: SceneProps) {
    // Opens on the item the reader came from, when there is one (the stage remounts the scene when it changes).
    const { focus } = useCockpit();
    const [choice, setChoice] = useState(() =>
      focus && config.choices.some((c) => c.id === focus) ? focus : config.choices[0].id,
    );
    const { years, series } = config.data(unit, choice);
    const x = linear([years[0], years[years.length - 1]], [STACK.x0, STACK.x1]);
    const y = linear([0, 1], [y1, y0]);
    // Largest supplier of the last year at the bottom; "Others" and hidden partners on top.
    const order = Object.keys(series).sort((a, b) => {
      const rank = (k: string) => (k === 'Undisclosed' ? 2 : k === 'Others' ? 1 : 0);
      return rank(a) - rank(b) || series[b][years.length - 1] - series[a][years.length - 1];
    });
    const label = config.choices.find((c) => c.id === choice)?.label ?? choice;
    const uid = `stack${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
    /** The state under the pointer: its band lights up, the others step back. */
    const [hover, setHover] = useState<string | null>(null);
    /** The year under the pointer: a cursor line, and that year's breakdown in the bubble. */
    const [cursor, setCursor] = useState<number | null>(null);
    // Each supplier's band: its lower and upper edge, every year, stacked from the bottom.
    const base = years.map(() => 0);
    const bands = order.map((supplier) => {
      const lower = [...base];
      const upper = base.map((b, i) => b + (series[supplier][i] ?? 0));
      upper.forEach((u, i) => (base[i] = u));
      return { supplier, lower, upper };
    });
    const points = (values: number[]) => years.map((yr, i): [number, number] => [x(yr), y(values[i])]);
    const area = (lower: number[], upper: number[]) =>
      `${smooth(points(upper))} ${smooth(points(lower).reverse()).replace(/^M/, 'L')} Z`;
    // End labels at each band's middle in the last year, pushed apart so none overlaps.
    const n = years.length - 1;
    const ends = bands
      .filter((b) => (series[b.supplier][n] ?? 0) >= 0.04)
      .map((b) => ({ supplier: b.supplier, at: y((b.upper[n] + b.lower[n]) / 2) }))
      .sort((a, b) => a.at - b.at);
    ends.forEach((e, k) => {
      if (k && e.at - ends[k - 1].at < 22) e.at = ends[k - 1].at + 22;
    });
    /** The year under the pointer, from its position in the scene's own units. */
    const yearAt = (e: ReactPointerEvent<SVGGElement>) => {
      const m = e.currentTarget.getScreenCTM();
      if (!m) return null;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      const t = (p.x - STACK.x0) / (STACK.x1 - STACK.x0);
      return Math.max(0, Math.min(n, Math.round(t * n)));
    };
    const onMove = (e: ReactPointerEvent<SVGGElement>) => {
      const i = yearAt(e);
      if (i === null) return;
      setCursor(i);
      tips.show(
        {
          kicker: plain(label),
          title: String(years[i]),
          rows: order
            .map((s): [string, number] => [s, series[s][i] ?? 0])
            .filter(([, v]) => v >= 0.01)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(([s, v]): [string, string] => [plain(config.name(s)), `${(v * 100).toFixed(0)}%`]),
          note: 'Tap a band for its evidence',
        },
        e,
      );
    };
    const onLeave = () => {
      setCursor(null);
      setHover(null);
      tips.hide();
    };
    return (
      <g role="group" aria-label={config.aria(unit)}>
        <Chips
          layout={chips}
          current={choice}
          onPick={(id) => {
            setChoice(id);
            inspect(null);
          }}
        />
        <defs>
          {order.map((s) => (
            <linearGradient key={s} id={`${uid}-${s}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={config.colour(s)} stopOpacity={0.95} />
              <stop offset="100%" stopColor={config.colour(s)} stopOpacity={0.55} />
            </linearGradient>
          ))}
          <clipPath id={`${uid}-plot`}>
            <rect x={STACK.x0} y={y0} width={STACK.x1 - STACK.x0} height={y1 - y0} rx={12} />
          </clipPath>
        </defs>
        <GridY
          values={[0, 0.25, 0.5, 0.75, 1]}
          y={y}
          x0={STACK.x0}
          x1={STACK.x1}
          format={(v) => `${v * 100}%`}
        />
        <YearAxis years={years} x={x} y={y1 + 28} />
        <g clipPath={`url(#${uid}-plot)`} onPointerMove={onMove} onPointerLeave={onLeave}>
          {bands.map(({ supplier, lower, upper }) => {
            const last = series[supplier][n] ?? 0;
            const evidence: Evidence = {
              id: `${choice}-${supplier}`,
              kicker: label,
              title: config.name(supplier),
              rows: years.map((yr, i) => [String(yr), `${((series[supplier][i] ?? 0) * 100).toFixed(1)}%`]),
              box: { x: STACK.x0 - 40, y: y0 - 90, w: STACK.x1 - STACK.x0 + 220, h: y1 - y0 + 140 },
            };
            const tap = tappable(
              evidence,
              inspected,
              inspect,
              `${config.name(supplier)}: ${(last * 100).toFixed(0)}% in ${years[n]}`,
            );
            return (
              <g
                key={supplier}
                {...tap}
                onPointerEnter={() => setHover(supplier)}
                onPointerMove={undefined}
                onPointerLeave={undefined}
              >
                <path
                  className="obs-stack-band"
                  d={area(lower, upper)}
                  fill={`url(#${uid}-${supplier})`}
                  opacity={hover && hover !== supplier ? 0.28 : 1}
                  stroke="rgba(6, 16, 24, 0.85)"
                  strokeWidth={1}
                />
                <path
                  d={smooth(points(upper))}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.35)"
                  strokeWidth={hover === supplier ? 1.6 : 0.6}
                />
              </g>
            );
          })}
          {cursor !== null && (
            <line className="obs-stack-cursor" x1={x(years[cursor])} x2={x(years[cursor])} y1={y0} y2={y1} />
          )}
        </g>
        <rect
          className="obs-stack-frame"
          x={STACK.x0}
          y={y0}
          width={STACK.x1 - STACK.x0}
          height={y1 - y0}
          rx={12}
        />
        {ends.map(({ supplier, at }) => {
          const b = bands.find((band) => band.supplier === supplier)!;
          const mid = y((b.upper[n] + b.lower[n]) / 2);
          return (
            <g key={supplier} opacity={hover && hover !== supplier ? 0.35 : 1}>
              <path
                d={`M${STACK.x1 + 2},${mid} C${STACK.x1 + 10},${mid} ${STACK.x1 + 6},${at} ${STACK.x1 + 14},${at}`}
                fill="none"
                stroke={config.colour(supplier)}
                strokeWidth={1}
              />
              <SvgFlag code={supplier} x={STACK.x1 + 18} y={at - 7} />
              <text
                className="obs-end-label"
                x={STACK.x1 + (hasFlag(supplier) ? 44 : 18)}
                y={at + 4}
                fill={config.colour(supplier)}
              >
                {`${plain(config.name(supplier))} ${((series[supplier][n] ?? 0) * 100).toFixed(0)}%`}
              </text>
            </g>
          );
        })}
        {config.event && (
          <g>
            <line
              x1={x(config.event.year)}
              x2={x(config.event.year)}
              y1={y0 - 6}
              y2={y1}
              stroke="#f07a68"
              strokeWidth={1.6}
              strokeDasharray="3 5"
            />
            <StackedText
              className="obs-note"
              x={x(config.event.year) - 6}
              y={y0 - 12}
              anchor="end"
              fill="#f07a68"
              text={config.event.label}
            />
          </g>
        )}
      </g>
    );
  }
  return {
    world: { x: 0, y: 0, w: W + 140, h: 600 + (y0 - STACK.y0) },
    Component: Stacked,
    direction: config.direction,
  };
}

/* ================================================================================================= heat map */
export interface HeatConfig {
  aria: ByUnit<string>;
  direction: Way;
  rows: ByUnit<{ id: string; label: string; flag?: string }[]>;
  cols: ByUnit<
    {
      id: string;
      label: string[];
      colour?: string;
      /** The column's stage or raw material: its image heads the column (DEC-071). */
      image?: { kind: string; code: string };
      /** The group the column belongs to (a chain): one header spans its columns. */
      group?: { id: string; label: string; colour: string };
      /** The column's full name, for its bubble. */
      name?: string;
    }[]
  >;
  value: (unit: Unit, row: string, col: string) => number | null;
  colour: (v: number) => string;
  text: (v: number) => string;
  evidence: (unit: Unit, row: string, col: string, v: number) => Evidence;
  rowCount: number;
  colCount: number;
}

export function heatScene(config: HeatConfig): Scene {
  /** Wide cells, and room above them for the chain band, the stage image and its name on two lines. */
  const cell = { x0: 230, y0: 230, w: Math.min(100, 900 / config.colCount), h: 40 };
  const width = cell.x0 + config.colCount * cell.w + 40;
  const height = cell.y0 + config.rowCount * cell.h + 40;
  function Heat({ unit, inspected, inspect }: SceneProps) {
    const rows = config.rows(unit);
    const cols = config.cols(unit);
    return (
      <g role="group" aria-label={config.aria(unit)}>
        {/* One band per chain over its columns; under it, each column's image and its name on two lines. */}
        {cols
          .map((c, j) => ({ c, j }))
          .filter(({ c, j }) => c.group && (j === 0 || cols[j - 1].group?.id !== c.group.id))
          .map(({ c, j }) => {
            const span = cols.slice(j).findIndex((d) => d.group?.id !== c.group?.id);
            const n = span < 0 ? cols.length - j : span;
            const x0 = cell.x0 + j * cell.w + 6;
            const x1 = cell.x0 + (j + n) * cell.w - 6;
            return (
              <g key={c.group!.id} className="obs-col-group">
                <IconText
                  className="obs-col-group__label"
                  x={x0}
                  y={cell.y0 - 132}
                  text={c.group!.label}
                  fill={c.group!.colour}
                  size={15}
                />
                <line
                  x1={x0}
                  x2={x1}
                  y1={cell.y0 - 120}
                  y2={cell.y0 - 120}
                  stroke={c.group!.colour}
                  strokeOpacity={0.6}
                />
              </g>
            );
          })}
        {cols.map((c, j) => {
          const cx = cell.x0 + j * cell.w + cell.w / 2;
          return (
            <g
              key={c.id}
              {...tipProps({
                title: plain(c.name ?? c.label.join(' ')),
                kicker: c.group ? plain(c.group.label) : undefined,
              })}
            >
              {c.image && (
                <SvgItemImage
                  kind={c.image.kind}
                  code={c.image.code}
                  x={cx - 14}
                  y={cell.y0 - 108}
                  size={28}
                />
              )}
              <text className="obs-col-label" x={cx} y={cell.y0 - 62} textAnchor="middle" fill={c.colour}>
                {c.label.map((line, k) => (
                  <tspan key={line} x={cx} dy={k === 0 ? 0 : '1.25em'}>
                    {plain(line)}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
        {rows.map((r, i) => (
          <g key={r.id}>
            {r.flag && <SvgFlag code={r.flag} x={cell.x0 - 35} y={cell.y0 + i * cell.h + cell.h / 2 - 7} />}
            <IconText
              className="obs-row-label"
              x={cell.x0 - (r.flag ? 42 : 14)}
              y={cell.y0 + i * cell.h + cell.h / 2 + 5}
              anchor="end"
              text={r.label}
            />
            {cols.map((c, j) => {
              const v = config.value(unit, r.id, c.id);
              const cx = cell.x0 + j * cell.w;
              const cy = cell.y0 + i * cell.h;
              if (v === null)
                return (
                  <rect
                    key={c.id}
                    x={cx + 2}
                    y={cy + 2}
                    width={cell.w - 4}
                    height={cell.h - 4}
                    rx={5}
                    className="obs-cell--empty"
                  />
                );
              const evidence = config.evidence(unit, r.id, c.id, v);
              return (
                <g
                  key={c.id}
                  {...tappable(
                    evidence,
                    inspected,
                    inspect,
                    `${r.label}, ${c.label.join(' ')}: ${config.text(v)}`,
                  )}
                >
                  <rect
                    x={cx + 2}
                    y={cy + 2}
                    width={cell.w - 4}
                    height={cell.h - 4}
                    rx={5}
                    fill={config.colour(v)}
                  />
                  <text
                    className="obs-cell-text"
                    x={cx + cell.w / 2}
                    y={cy + cell.h / 2 + 4}
                    textAnchor="middle"
                  >
                    {config.text(v)}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </g>
    );
  }
  return { world: { x: 0, y: 0, w: width, h: height }, Component: Heat, direction: config.direction };
}
