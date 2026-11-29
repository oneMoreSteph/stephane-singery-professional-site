// The drawing kit of the scenes, in the language of the systemic cartography: faint dashed grids, monospace labels,
// hairline series, threshold lines instead of shaded boxes, and a direction line on every chart (what is better for
// sovereignty). No SVG filter anywhere: a blur is cut by its filter's rectangle and leaves a square behind the mark.
import type { KeyboardEvent, ReactNode } from 'react';
import type { Scale } from '../utils/scales';
import type { Evidence } from '../story/types';
import { SvgIcon, iconOf, plain, type IconName } from '../components/Icon';
import { tipProps } from '../cockpit/tooltip';
import { scoped } from '../cockpit/items';
import { SYMBOLS } from '../cockpit/glossary';
import { SCALES, levelColour } from '../utils/levels';

/** A horizontal grid with its labels on the left. */
export function GridY({
  values,
  y,
  x0,
  x1,
  format,
}: {
  values: number[];
  y: Scale;
  x0: number;
  x1: number;
  format: (v: number) => string;
}) {
  return (
    <g className="obs-grid" aria-hidden="true">
      {values.map((v) => (
        <g key={v}>
          <line x1={x0} x2={x1} y1={y(v)} y2={y(v)} />
          <text x={x0 - 10} y={y(v) + 4} textAnchor="end">
            {format(v)}
          </text>
        </g>
      ))}
    </g>
  );
}

/** A vertical grid with its labels at the bottom (or top). */
export function GridX({
  values,
  x,
  y0,
  y1,
  format,
  top = false,
}: {
  values: number[];
  x: Scale;
  y0: number;
  y1: number;
  format: (v: number) => string;
  top?: boolean;
}) {
  return (
    <g className="obs-grid" aria-hidden="true">
      {values.map((v) => (
        <g key={v}>
          <line x1={x(v)} x2={x(v)} y1={y0} y2={y1} />
          <text x={x(v)} y={top ? y0 - 10 : y1 + 20} textAnchor="middle">
            {format(v)}
          </text>
        </g>
      ))}
    </g>
  );
}

/** Every year of the period on the time axis, first and last included (monkey proof). */
export function YearAxis({ years, x, y }: { years: number[]; x: Scale; y: number }) {
  return (
    <g className="obs-grid obs-grid--years" aria-hidden="true">
      {years.map((year) => (
        <text key={year} x={x(year)} y={y} textAnchor="middle">
          {year}
        </text>
      ))}
    </g>
  );
}

/** What is better for Europe in a figure (DEC-014), shown right of the chart's question (DEC-098). One role, one layout (DEC-065): the same label, an arrow and a few words;
 *  why, in its bubble. How to read the figure (colours, marks, sizes) belongs to the key line or the legend. */
export interface Way {
  arrow: '↑' | '↓' | '→' | '←' | '↘';
  what: string;
  note?: string;
}

/** The same colour, more opaque: a threshold line drawn in the colour of its zone. */
const solid = (colour: string, alpha = 0.75) =>
  colour.startsWith('rgba') ? colour.replace(/,\s*[\d.]+\)$/, `, ${alpha})`) : colour;

/** A reading zone of the chart (balanced, concentrated…), drawn as its dashed threshold lines and its label: no
 *  shaded box. `axis` says which way the zone runs: "x" = between two values of x (vertical lines), "y" = between
 *  two values of y (horizontal lines). `edges` drops a line that would sit on the border of the plot. */
export function Band({
  x,
  y,
  w,
  h,
  colour,
  label,
  note,
  labelAt = 'top',
  axis = w < h ? 'x' : 'y',
  edges = 'both',
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  colour: string;
  label?: string;
  /** What the zone means and where its threshold comes from, shown in the label's bubble. */
  note?: string;
  labelAt?: 'top' | 'bottom';
  axis?: 'x' | 'y';
  edges?: 'both' | 'start' | 'end';
}) {
  const line = solid(colour);
  const lines =
    axis === 'x'
      ? [
          { at: 'start', x1: x, x2: x, y1: y, y2: y + h },
          { at: 'end', x1: x + w, x2: x + w, y1: y, y2: y + h },
        ]
      : [
          { at: 'start', x1: x, x2: x + w, y1: y + h, y2: y + h },
          { at: 'end', x1: x, x2: x + w, y1: y, y2: y },
        ];
  return (
    <g className="obs-band" aria-hidden="true">
      {lines
        .filter((l) => edges === 'both' || edges === l.at)
        .map((l) => (
          <line key={l.at} x1={l.x1} x2={l.x2} y1={l.y1} y2={l.y2} stroke={line} className="obs-band__line" />
        ))}
      {label && (
        <text
          x={x + 8}
          y={labelAt === 'top' ? y + (axis === 'x' ? -2 : 16) : y + h - 8}
          fill={solid(colour, 0.95)}
          className={note ? 'obs-has-tip' : undefined}
          {...(note ? tipProps({ title: plain(label), note }) : {})}
        >
          {label}
        </text>
      )}
    </g>
  );
}

/** Props that make an element of a scene a tappable, keyboard-reachable source of evidence. */
export function tappable(
  evidence: Evidence,
  inspected: string | null,
  inspect: (e: Evidence | null) => void,
  label: string,
) {
  const toggle = () => inspect(inspected === evidence.id ? null : evidence);
  return {
    role: 'button',
    tabIndex: 0,
    'aria-label': label,
    'aria-pressed': inspected === evidence.id,
    className: [
      'obs-tap',
      inspected === evidence.id && 'is-selected',
      inspected && inspected !== evidence.id && 'is-dim',
    ]
      .filter(Boolean)
      .join(' '),
    onClick: toggle,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    },
    ...tipProps(() => ({
      title: evidence.title,
      kicker: evidence.kicker,
      rows: evidence.rows?.slice(0, 5),
      note: evidence.note,
    })),
  };
}

/** A glass card drawn in a scene: an icon, an uppercase title, a few lines; tappable when it carries evidence. */
export function GlassCard({
  x,
  y,
  w,
  h,
  icon,
  glyph,
  title,
  lines,
  accent = '#97e0e8',
  evidence,
  inspected,
  inspect,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  icon?: string;
  /** The line icon to draw, when it differs from the icon token's (a watch's own icon). */
  glyph?: IconName;
  title: string;
  lines: string[];
  accent?: string;
  evidence?: Evidence;
  inspected?: string | null;
  inspect?: (e: Evidence | null) => void;
}) {
  const props =
    evidence && inspect
      ? tappable(evidence, inspected ?? null, inspect, `${plain(title)}: ${lines.map(plain).join(' ')}`)
      : tipProps({ title: plain(title), note: lines.map(plain).join(' · ') });
  // The icon: the one given, or the token that opens the title (✅, 🪤…), drawn as a line icon.
  const lead = icon ?? /^\S+/.exec(title)?.[0] ?? '';
  const name = glyph ?? iconOf(lead);
  // One fact per line (DEC-070): the title keeps its first fact, the others open the lines; the card grows to hold them.
  const [head, ...rest] = plain(title).split(/\s+·\s+/);
  const rows = [...rest, ...lines.flatMap((l) => plain(l).split(/\s+·\s+/))];
  const height = Math.max(h, 56 + rows.length * 20 + 6);
  return (
    <g {...props}>
      <rect className="obs-glass" x={x} y={y} width={w} height={height} rx={14} stroke={accent} />
      <rect x={x} y={y + 14} width={3} height={height - 28} rx={1.5} fill={accent} />
      {name && <SvgIcon name={name} x={x + 18} y={y + 15} size={20} colour={accent} />}
      <text className="obs-card-title" x={x + (name ? 46 : 20)} y={y + 30} fill={accent}>
        {head.toUpperCase()}
      </text>
      {rows.map((line, i) => (
        <text key={line} className="obs-card-line" x={x + 20} y={y + 56 + i * 20}>
          {plain(line)}
        </text>
      ))}
    </g>
  );
}

/** An SVG label whose leading emoji token (💻, 📡, 🛰️…) is drawn as a line icon on its outer side: left of a
 *  left-aligned label, right of a right-aligned one. A centred label, or a token with no icon, is written plain. */
export function IconText({
  x,
  y,
  text,
  anchor = 'start',
  className,
  fill,
  size = 14,
}: {
  x: number;
  y: number;
  text: string;
  anchor?: 'start' | 'middle' | 'end';
  className?: string;
  fill?: string;
  size?: number;
}) {
  const lead = /^(\S+)\s/.exec(text)?.[1];
  const name = lead && anchor !== 'middle' ? iconOf(lead) : undefined;
  const body = plain(text);
  if (!name) return <StackedText text={body} x={x} y={y} className={className} anchor={anchor} fill={fill} />;
  const gap = size + 6;
  return (
    <g>
      <SvgIcon name={name} x={anchor === 'end' ? x - size : x} y={y - size + 3} size={size} />
      <StackedText
        text={body}
        x={anchor === 'end' ? x - gap : x + gap}
        y={y}
        className={className}
        anchor={anchor}
        fill={fill}
      />
    </g>
  );
}

/** The balance line, highlighted in white (a reference, never a data colour): where exports equal imports (a coverage ratio of 1, or a net balance of 0).
 *  Every figure that has one draws it the same way, with its label. */
export function BalanceLine({
  x1,
  y1,
  x2,
  y2,
  label,
  note = 'Exports = imports: Europe sells exactly what it buys.',
  labelAt = 'start',
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  note?: string;
  /** A vertical line's label above its top (start) or under its bottom, below the axis values (end). */
  labelAt?: 'start' | 'end';
}) {
  const horizontal = y1 === y2;
  return (
    <g className="obs-key-line" aria-hidden="true">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <text
        x={horizontal ? x2 : x1}
        y={horizontal ? y1 - 9 : labelAt === 'end' ? Math.max(y1, y2) + 34 : Math.min(y1, y2) - 8}
        textAnchor={horizontal ? 'end' : 'middle'}
        className="obs-has-tip"
        {...tipProps({ title: 'Balance', note })}
      >
        {label}
      </text>
    </g>
  );
}

/** A symbol of a formula drawn in a figure: math italic (upright for a name such as HHI), its name and meaning on
 *  hover, as in the typeset formulas of the reading panel. */
export function Sym({ k, up, children }: { k: string; up?: boolean; children: ReactNode }) {
  const def = SYMBOLS[k];
  return (
    <tspan
      className={up ? 'obs-sym obs-sym--up' : 'obs-sym'}
      {...tipProps({ kicker: 'Symbol', title: def.name, note: def.what })}
    >
      {children}
    </tspan>
  );
}

/** A subscript, upright when it is a word (top, China). */
export const Sub = ({ children }: { children: ReactNode }) => (
  <tspan className="obs-sub" baselineShift="sub" fontSize="62%">
    {children}
  </tspan>
);

export const Sup = ({ children }: { children: ReactNode }) => (
  <tspan className="obs-sup" baselineShift="super" fontSize="62%">
    {children}
  </tspan>
);

/** A label cut into lines of at most `max` characters, at spaces, so a text always stays inside its box: the box
 *  grows with the number of lines instead of cutting the text. */
export function wrapLines(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && `${line} ${word}`.length > max) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

/** The zone row over a chart (DEC-131): the room it takes above the bars, its band's place in it. */
export const ZONE_ROW = { room: 72, band: 34 };

/** What each part of a coverage-ratio axis means for Europe (DEC-067): the axis split in the five colours of the
 *  coverage ratio, and three words: worse for Europe (it buys more), balanced, better for Europe (it sells more). Each
 *  word explains itself in its bubble. `above`: over the chart, the words then the band right above the bars, the
 *  axis's values staying under the chart (DEC-131, Stéphane: "Move this king of helper on top of the chart", "But
 *  maintain the scale below"); otherwise under the axis, the band then the words. */
export function ZoneRow({
  x,
  from,
  to,
  y,
  above = false,
}: {
  x: (v: number) => number;
  from: number;
  to: number;
  y: number;
  above?: boolean;
}) {
  const bandY = above ? y + ZONE_ROW.band : y;
  const wordY = above ? y + 10 : y + 32;
  const cuts = [from, ...SCALES.coverage.cuts.filter((c) => c > from && c < to), to];
  const [buysMore, , , sellsMore] = SCALES.coverage.cuts;
  const zones = [
    {
      at: (x(from) + x(buysMore)) / 2,
      text: scoped('WORSE FOR EUROPE'),
      sub: 'buys more',
      colour: levelColour(from, 'coverage'),
      note: `Coverage ratio under ${buysMore}: Europe buys clearly more than it sells.`,
    },
    {
      at: (x(buysMore) + x(sellsMore)) / 2,
      text: 'BALANCED',
      sub: '0.8 to 1.2',
      colour: '#e9f1f3',
      note: `Coverage ratio from ${buysMore} to ${sellsMore}: exports and imports close to each other (our choice).`,
    },
    {
      at: (x(sellsMore) + x(to)) / 2,
      text: scoped('BETTER FOR EUROPE'),
      sub: 'sells more',
      colour: levelColour(to, 'coverage'),
      note: `Coverage ratio from ${sellsMore}: Europe sells clearly more than it buys.`,
    },
  ];
  return (
    <g className="obs-zone-row" aria-label="Worse for Europe, balanced, better for Europe">
      {cuts.slice(0, -1).map((a, i) => (
        <rect
          key={a}
          x={x(a)}
          y={bandY}
          width={Math.max(1, x(cuts[i + 1]) - x(a) - 2)}
          height={10}
          rx={3}
          fill={levelColour((a + cuts[i + 1]) / 2, 'coverage')}
          opacity={0.6}
        />
      ))}
      {zones.map((z) => (
        <text
          key={z.text}
          className="obs-note obs-has-tip"
          x={z.at}
          y={wordY}
          textAnchor="middle"
          fill={z.colour}
          {...tipProps({ title: z.text.toLowerCase().replace(/^./, (c) => c.toUpperCase()), note: z.note })}
        >
          <tspan x={z.at}>{z.text}</tspan>
          <tspan x={z.at} dy="1.4em" className="obs-zone-row__sub">
            {z.sub}
          </tspan>
        </text>
      ))}
    </g>
  );
}

/** SVG text with one fact per line: its " · "-joined parts are stacked (DEC-070). `centre` keeps the block centred on
 *  y (a value beside a bar); otherwise the first line sits on y and the others go below. */
export function StackedText({
  text,
  x,
  y,
  className,
  anchor,
  fill,
  centre = false,
}: {
  text: string;
  x: number;
  y: number;
  className?: string;
  anchor?: 'start' | 'middle' | 'end';
  fill?: string;
  centre?: boolean;
}) {
  const parts = plain(text)
    .split(/\s+·\s+/)
    .filter(Boolean);
  const first = centre ? -(parts.length - 1) * 0.6 : 0;
  return (
    <text className={className} x={x} y={y} textAnchor={anchor} fill={fill}>
      {parts.map((part, i) => (
        <tspan key={i} x={x} dy={i ? '1.2em' : `${first}em`}>
          {part}
        </tspan>
      ))}
    </text>
  );
}
