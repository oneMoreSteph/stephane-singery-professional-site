// Evidence blocks of the detail panel. Each block is a small live chart (hover or tap a year to read it) that flips
// to the table of exactly what it draws, exports that table as a CSV, and can open the full view on the stage.
import { useState, type ReactNode } from 'react';
import { FIRST, LAST, tradeIn, type MatrixRow, type SupplierSeries, type Unit } from '../edition';
import { SITUATIONS, stateColour, stateName, supplierName } from '../constants';
import { amount, ratio, share, UNIT_NAME } from '../utils/format';
import { linear, log } from '../utils/scales';
import { downloadCsv, itemName } from './items';
import { Icon, Lines } from '../components/Icon';
import { explain } from './glossary';
import { Flag } from '../components/Flag';

type Cell = string | number | null;

/* ================================================================================================= frame */
interface BlockProps {
  title: string;
  /** One sentence: what the block shows and which way is good. */
  hint: string;
  table: { header: string[]; rows: Cell[][] };
  csvName: string;
  onExplore?: () => void;
  children: ReactNode;
}

export function Block({ title, hint, table, csvName, onExplore, children }: BlockProps) {
  const [asTable, setAsTable] = useState(false);
  return (
    <section className="obs-block">
      <header className="obs-block__head">
        <h4>{title}</h4>
        <div className="obs-block__tools">
          <div className="obs-seg obs-seg--small" role="group" aria-label={`${title}: chart or table`}>
            <button
              type="button"
              aria-pressed={!asTable}
              onClick={() => setAsTable(false)}
              data-tip="Show as a chart"
            >
              Chart
            </button>
            <button
              type="button"
              aria-pressed={asTable}
              onClick={() => setAsTable(true)}
              data-tip="Show the table"
              data-tip-note="Exactly the figures the chart draws"
            >
              Table
            </button>
          </div>
          <button
            type="button"
            className="obs-icon-btn"
            onClick={() => downloadCsv(csvName, table.header, table.rows)}
            aria-label={`Download ${title} as CSV`}
            data-tip="Download this table as CSV"
          >
            <Icon name="download" />
          </button>
          {onExplore && (
            <button
              type="button"
              className="obs-icon-btn"
              onClick={onExplore}
              aria-label={`Explore ${title} on the stage`}
              data-tip="Explore it full size"
            >
              <Icon name="expand" />
            </button>
          )}
        </div>
      </header>
      <p className="obs-block__hint">
        <Lines text={hint} />
      </p>
      {asTable ? (
        <div className="obs-block__table">
          <table>
            <thead>
              <tr>
                {table.header.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j}>{c ?? '—'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </section>
  );
}

/* ================================================================================================= path */
const W = 360;
const PAD = { l: 34, r: 12, t: 12, b: 22 };

/** The item year by year: its first state supplier's share and its coverage ratio, each with its thresholds. */
export function PathBlock({ row, unit }: { row: MatrixRow; unit: Unit }) {
  const [hover, setHover] = useState<number | null>(null);
  const path = row[unit].path;
  const x = linear([FIRST, LAST], [PAD.l, W - PAD.r]);
  const yShare = linear([0, 1], [100 - PAD.b, PAD.t]);
  const ratios = path.map((p) => p.ratio);
  const lo = Math.min(0.1, ...ratios);
  const hi = Math.max(2, ...ratios.map((r) => Math.min(r, 50)));
  const yRatio = log([lo, hi], [100 - PAD.b, PAD.t]);
  const at = hover ?? LAST;
  const p = path.find((q) => q.year === at) ?? path[path.length - 1];
  const hasShare = path.some((q) => q.share !== null);

  const table = {
    header: [
      'year',
      'first state supplier',
      `first state supplier's share (${unit === 'eur' ? '€' : 't'})`,
      'coverage ratio',
      'situation',
      `imports ${UNIT_NAME[unit]}`,
    ],
    rows: path.map((q): Cell[] => [
      q.year,
      stateName(q.first_state),
      q.share === null ? null : share(q.share),
      ratio(q.ratio),
      SITUATIONS[q.situation].short,
      amount(q.imports, unit),
    ]),
  };

  const chart = (
    title: string,
    y: (v: number) => number,
    value: (q: (typeof path)[number]) => number | null,
    refs: { v: number; label: string; colour: string }[],
    fmt: (v: number) => string,
  ) => {
    const pts = path.filter((q) => value(q) !== null);
    const d = `M${pts.map((q) => `${x(q.year)},${y(value(q) ?? 0)}`).join(' L')}`;
    return (
      <svg viewBox={`0 0 ${W} 100`} className="obs-mini" role="img" aria-label={title}>
        <text className="obs-mini__title" x={PAD.l} y={9}>
          {title}
        </text>
        {refs.map((r) => (
          <g key={r.label}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(r.v)} y2={y(r.v)} stroke={r.colour} strokeDasharray="3 3" />
            <text className="obs-mini__ref" x={W - PAD.r} y={y(r.v) - 3} textAnchor="end" fill={r.colour}>
              {r.label}
            </text>
          </g>
        ))}
        <path d={d} className="obs-mini__line" />
        {pts.map((q) => (
          <circle
            key={q.year}
            cx={x(q.year)}
            cy={y(value(q) ?? 0)}
            r={q.year === at ? 4.5 : 3}
            fill={SITUATIONS[q.situation].colour}
            className="obs-mini__dot"
          />
        ))}
        <line x1={x(at)} x2={x(at)} y1={PAD.t} y2={100 - PAD.b} className="obs-mini__cursor" />
        <text
          className="obs-mini__value"
          x={x(at) + (at > LAST - 3 ? -6 : 6)}
          y={PAD.t + 10}
          textAnchor={at > LAST - 3 ? 'end' : 'start'}
        >
          {value(p) === null ? '—' : fmt(value(p) ?? 0)}
        </text>
        {[FIRST, LAST].map((yr) => (
          <text key={yr} className="obs-mini__axis" x={x(yr)} y={98} textAnchor="middle">
            {yr}
          </text>
        ))}
        {/* One invisible band per year: hover or tap reads that year. */}
        {path.map((q) => (
          <rect
            key={q.year}
            x={x(q.year) - (W - PAD.l - PAD.r) / (LAST - FIRST) / 2}
            y={0}
            width={(W - PAD.l - PAD.r) / (LAST - FIRST)}
            height={100}
            fill="transparent"
            onPointerEnter={() => setHover(q.year)}
            onPointerLeave={() => setHover(null)}
            onClick={() => setHover(q.year)}
          />
        ))}
      </svg>
    );
  };

  return (
    <Block
      title={`Its path, ${FIRST} → ${LAST}`}
      hint={`${at}: ${stateName(p.first_state)} ${share(p.share, 0)} · coverage ${ratio(p.ratio)} · dot colour = situation`}
      table={table}
      csvName={`path_${row.key}_${unit}`}
    >
      {hasShare &&
        chart(
          'FIRST STATE SUPPLIER’S SHARE',
          yShare,
          (q) => q.share,
          [
            { v: 0.25, label: '25%', colour: '#e8b77e' },
            { v: 0.65, label: '65% CAP', colour: '#f07a68' },
          ],
          (v) => share(v, 0),
        )}
      {chart(
        'COVERAGE RATIO (LOG)',
        yRatio,
        (q) => Math.min(q.ratio, 50),
        [
          { v: 0.8, label: '0.8', colour: '#e8b77e' },
          { v: 1, label: '1 = BALANCE', colour: '#f2fbfd' },
          { v: 1.2, label: '1.2', colour: '#7fe0b0' },
        ],
        (v) => ratio(v),
      )}
    </Block>
  );
}

/* ================================================================================================= suppliers */
/** Who supplies the item, year by year: one colour per state, the largest at the bottom. */
export function SuppliersBlock({
  row,
  series,
  unit,
  onExplore,
}: {
  row: MatrixRow;
  series: SupplierSeries;
  unit: Unit;
  onExplore: () => void;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const { years } = series;
  const n = years.length - 1;
  const order = Object.keys(series.series).sort((a, b) => {
    const rank = (k: string) => (k === 'Undisclosed' ? 2 : k === 'Others' ? 1 : 0);
    return rank(a) - rank(b) || series.series[b][n] - series.series[a][n];
  });
  const x = linear([years[0], years[n]], [PAD.l, W - PAD.r]);
  const y = linear([0, 1], [140 - PAD.b, PAD.t]);
  const base = years.map(() => 0);
  const layers = order.map((s) => {
    const lower = [...base];
    const upper = base.map((b, i) => b + (series.series[s][i] ?? 0));
    upper.forEach((u, i) => (base[i] = u));
    return { s, lower, upper };
  });
  const at = hover ?? years[n];
  const i = years.indexOf(at);
  const top = [...order]
    .filter((s) => s !== 'Others' && s !== 'Undisclosed')
    .sort((a, b) => series.series[b][i] - series.series[a][i])[0];

  return (
    <Block
      title="Who supplies it"
      hint={`${at}: ${supplierName(top)} ${share(series.series[top][i], 0)} · one colour per state`}
      table={{
        header: ['year', ...order.map(supplierName)],
        rows: years.map((yr, k): Cell[] => [yr, ...order.map((s) => share(series.series[s][k] ?? 0))]),
      }}
      csvName={`suppliers_${row.key}_${unit}`}
      onExplore={onExplore}
    >
      <svg
        viewBox={`0 0 ${W} 140`}
        className="obs-mini"
        role="img"
        aria-label={`Suppliers of ${itemName(row)}, ${years[0]}–${years[n]}`}
      >
        {layers.map(({ s, lower, upper }) => (
          <path
            key={s}
            d={`M${years.map((yr, k) => `${x(yr)},${y(upper[k])}`).join(' L')} L${[...years]
              .reverse()
              .map((yr, k) => `${x(yr)},${y(lower[n - k])}`)
              .join(' L')} Z`}
            fill={stateColour(s)}
            className={`obs-mini__layer${s === top ? ' is-top' : ''}`}
          >
            <title>{supplierName(s)}</title>
          </path>
        ))}
        <line x1={x(at)} x2={x(at)} y1={PAD.t} y2={140 - PAD.b} className="obs-mini__cursor" />
        {order
          .filter((s) => series.series[s][i] >= 0.08)
          .map((s) => {
            const layer = layers.find((l) => l.s === s);
            if (!layer) return null;
            const mid = (layer.upper[i] + layer.lower[i]) / 2;
            const right = at > years[n] - 3;
            return (
              <text
                key={s}
                className="obs-mini__tag"
                x={x(at) + (right ? -5 : 5)}
                y={y(mid) + 3}
                textAnchor={right ? 'end' : 'start'}
              >
                {supplierName(s)} {share(series.series[s][i], 0)}
              </text>
            );
          })}
        {[years[0], years[n]].map((yr) => (
          <text key={yr} className="obs-mini__axis" x={x(yr)} y={138} textAnchor="middle">
            {yr}
          </text>
        ))}
        {years.map((yr) => (
          <rect
            key={yr}
            x={x(yr) - (W - PAD.l - PAD.r) / n / 2}
            y={0}
            width={(W - PAD.l - PAD.r) / n}
            height={140}
            fill="transparent"
            onPointerEnter={() => setHover(yr)}
            onPointerLeave={() => setHover(null)}
            onClick={() => setHover(yr)}
          />
        ))}
      </svg>
    </Block>
  );
}

/* ================================================================================================= members */
/** Which member states import the stage the most, and who supplies each of them (last year only). */
export function MembersBlock({
  row,
  unit,
  onPick,
}: {
  row: MatrixRow;
  unit: Unit;
  onPick: (code: string) => void;
}) {
  const members = tradeIn(unit)
    .member_states.stages.filter((m) => m.stage === row.key)
    .sort((a, b) => b.imports - a.imports);
  if (!members.length) return null;
  const max = members[0].imports;
  return (
    <Block
      title={`Member states, ${LAST}`}
      hint="Imports per member state · its own first state supplier · tap one"
      table={{
        header: [
          'member state',
          `imports ${UNIT_NAME[unit]}`,
          'first state supplier',
          "first state supplier's share",
        ],
        rows: members.map((m): Cell[] => [
          m.reporter,
          amount(m.imports, unit),
          stateName(m.top_state),
          share(m.top_share),
        ]),
      }}
      csvName={`member-states_${row.key}_${unit}`}
    >
      <ul className="obs-mbars">
        {members.slice(0, 8).map((m) => (
          <li key={m.reporter}>
            <button
              type="button"
              onClick={() => onPick(m.reporter)}
              data-tip={`${m.reporter}: ${amount(m.imports, unit)} imported`}
              data-tip-note={`Its own first state supplier: ${stateName(m.top_state)} ${share(m.top_share, 0)}. Tap to open the member state.`}
            >
              <span className="obs-mbars__code">
                <Flag code={m.reporter} /> {m.reporter}
              </span>
              <span className="obs-mbars__bar">
                <i style={{ width: `${(m.imports / max) * 100}%` }} />
              </span>
              <span className="obs-mbars__value">{amount(m.imports, unit)}</span>
              <span className="obs-mbars__top" style={{ color: stateColour(m.top_state) }}>
                <Flag code={m.top_state} /> {stateName(m.top_state)} {share(m.top_share, 0)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Block>
  );
}

/* ================================================================================================= benchmark */
export interface BenchRow {
  measure: string;
  actual: string;
  benchmark: string;
  difference: string;
  change: string;
  /** Whether the actual value meets the benchmark, in the sovereignty direction. */
  met: boolean | null;
}

/** Actual | benchmark | difference | change since the first year (the course's comparison). */
export function BenchmarkTable({
  rows,
  caption,
  captionNote,
}: {
  rows: BenchRow[];
  caption: string;
  /** Its source and footnotes, in the caption's bubble rather than on screen. */
  captionNote?: string;
}) {
  return (
    <div className="obs-bench">
      <table>
        <caption data-tip={captionNote ? caption : undefined} data-tip-note={captionNote}>
          <Lines text={caption} />
        </caption>
        <thead>
          <tr>
            <th scope="col">Measure</th>
            <th scope="col">Actual</th>
            <th scope="col">Benchmark</th>
            <th scope="col">Gap</th>
            <th scope="col">Since {FIRST}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.measure} data-tip={`${r.measure}: ${r.actual}`} data-tip-note={explain(r.measure)}>
              <th scope="row">
                {r.met === null ? null : (
                  <Icon name={r.met ? 'check' : 'cross'} className={r.met ? 'is-good' : 'is-bad'} />
                )}{' '}
                {r.measure}
              </th>
              <td>{r.actual}</td>
              <td>{r.benchmark}</td>
              <td>{r.difference}</td>
              <td>{r.change}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
