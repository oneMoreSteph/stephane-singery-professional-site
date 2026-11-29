// The executive overview: one tile per watch, with its latest value, its trend since the first year drawn as a line,
// and whether that trend is good or bad for sovereignty (DEC-014). A tile opens its watch in the cockpit.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { edition, FIRST, LAST, YEARS, matrixRows, tradeIn, type Unit } from '../edition';
import { CHAINS, CHAIN_KEYS, WATCHES, stateName } from '../constants';
import { share } from '../utils/format';
import { kpis } from '../utils/kpis';
import { Icon, Lines } from '../components/Icon';
import type { LensId } from './model';
import { Flag } from '../components/Flag';
import { investmentOf, memberName } from './items';
import { morph } from './morph';

/** The parts of a tile that level across the five (DEC-143): each takes the tallest one's height. The trend line sits
 *  at the tile's foot. */
const PARTS = [
  ['head', '.obs-watch__head'],
  ['main', '.obs-watch__main'],
  ['label', '.obs-watch__label'],
] as const;

/** Levels the tiles' parts: on a Laptop or a Desktop, the tiles unfolded on one line; otherwise each part keeps its own
 *  height. The tiles keep the height they had before (Stéphane: "I never ask to increase the height of the score
 *  card"): measured first, then held; the trend line gives up what the levelling takes. */
function level(nav: HTMLElement) {
  const bar = nav.parentElement;
  if (!bar) return;
  PARTS.forEach(([k]) => bar.style.removeProperty(`--obs-row-${k}`));
  bar.style.removeProperty('--obs-tile-h');
  if (bar.classList.contains('is-folded') || !window.matchMedia('(min-width: 1024px)').matches) return;
  const tiles = [...nav.querySelectorAll<HTMLElement>('.obs-watch')];
  const own = Math.max(0, ...tiles.map((t) => t.getBoundingClientRect().height));
  bar.style.setProperty('--obs-tile-h', `${own}px`);
  PARTS.forEach(([k, part]) => {
    const tallest = Math.max(
      0,
      ...tiles.map((t) => t.querySelector<HTMLElement>(part)?.getBoundingClientRect().height ?? 0),
    );
    bar.style.setProperty(`--obs-row-${k}`, `${tallest}px`);
  });
}

interface Trend {
  values: number[];
  /** +1: higher is better for sovereignty; −1: lower is better. */
  better: 1 | -1;
  format: (v: number) => string;
}

/** The yearly series behind each tile's value: the same measure as the value, so the line explains the number. */
function trends(unit: Unit): Partial<Record<LensId, Trend>> {
  const trade = tradeIn(unit);
  const coverage = YEARS.map((y) => {
    const sum = (f: 'imports' | 'exports') =>
      CHAIN_KEYS.reduce((s, c) => s + (trade.coverage[c][String(y)]?.[f] ?? 0), 0);
    return sum('exports') / sum('imports');
  });
  const [topCode] = Object.entries(trade.production.raw_materials).sort(
    ([, a], [, b]) => (b.top_share ?? 0) - (a.top_share ?? 0),
  )[0] ?? [''];
  const chokepoint = YEARS.map((y) => trade.product_suppliers[topCode]?.by_year[String(y)]?.top_share ?? 0);
  const rtYears = Object.keys(edition.defence_rt.series).map(Number);
  const rt = rtYears.map((y) => edition.defence_rt.series[String(y)].share / edition.defence_rt.target);
  const dependencies = YEARS.map(
    (y) =>
      matrixRows().filter((r) => r.eur.path.find((p) => p.year === y)?.situation === '🔴 Dependency').length,
  );
  return {
    dependencies: { values: coverage, better: 1, format: (v) => v.toFixed(2) },
    chokepoints: { values: chokepoint, better: -1, format: (v) => `${Math.round(v * 100)}%` },
    levers: { values: rt, better: 1, format: (v) => `${Math.round(v * 100)}%` },
    priorities: { values: dependencies, better: -1, format: (v) => String(Math.round(v)) },
  };
}

/** The Levers tile of a member state (DEC-084): the source publishes defence R&T for the EU27 only, so a member state's
 *  lever is its defence investment share, 2025, against the 20% benchmark. Its own figure only, no EU27 beside it. */
interface MemberTile {
  value: string;
  label: string;
  note: string;
  direction: string;
  chip: { text: string; good: boolean };
}
function leverTile(code: string): MemberTile | undefined {
  const investment = investmentOf(code);
  const { benchmark, year } = edition.defence_investment_2025;
  if (!investment) return undefined;
  return {
    value: `${share(investment.share, 0)}${investment.estimated ? '*' : ''}`,
    label: `defence investment share, ${year}`,
    note: `Defence investment as a share of ${memberName(code)}’s defence spending, ${year} (European Defence Agency). 20% is the collective benchmark. The source publishes defence R&T for the EU27 only.${investment.estimated ? ' * Estimated by the source.' : ''}`,
    direction: '↑ higher = closer to the 20% benchmark',
    chip: {
      text: investment.share >= benchmark ? '✓ 20% reached' : '✗ below 20%',
      good: investment.share >= benchmark,
    },
  };
}

/** A long word may break in a narrow tile: at its soft hyphen, shown as a hyphen (DEC-085). */
const tileName = (name: string) => name.replace('Instrumentalisation', 'Instrumental\u00adisation');

function Spark({ trend }: { trend: Trend }) {
  const { values } = trend;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pts = values.map((v, i) => [
    4 + (i / (values.length - 1)) * 112,
    30 - ((v - lo) / (hi - lo || 1)) * 24,
  ]);
  const d = `M${pts.map((p) => p.join(',')).join(' L')}`;
  return (
    <svg className="obs-spark" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} className="obs-spark__line" pathLength={1} />
    </svg>
  );
}

interface Props {
  unit: Unit;
  /** The watch open in the cockpit; none while the decision support stands alone (DEC-128). */
  lens: LensId | null;
  onPick: (lens: LensId) => void;
  /** The member state chosen: tiles with member-state data show its figures, the others say they are the EU27's. */
  member?: string | null;
  /** The tour is on: it points at the tiles, so they show whatever the reader folded. */
  touring?: boolean;
  /** The fold shown on arriving from the Courses page (DEC-125, DEC-126): the cockpit folds the tiles for a moment. */
  hint?: boolean;
}

export function WatchStrip({ unit, lens, onPick, member = null, touring = false, hint = false }: Props) {
  const figures = kpis(unit);
  const series = trends(unit);
  // The tiles show on every arrival (Stéphane: "The score card must appear by default."): the fold lasts while the
  // reader stays on the cockpit, and is not kept for the next visit.
  const [foldedByReader, setFolded] = useState(false);
  const folded = (foldedByReader || hint) && !touring;
  const foldLabel = folded ? 'Unfold the watches' : 'Fold the watches';
  // The fold bar spans the tiles exactly: the strip reports its own padding and gap (they change with the screen), and
  // how many lines its tiles take (one on a Laptop or a Desktop, more on a Tablet or a Phone), at every size, folded
  // or not: folded, the strip takes as many rows (DEC-128).
  const strip = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = strip.current;
    const bar = nav?.parentElement;
    if (!nav || !bar) return;
    const measure = () => {
      const s = getComputedStyle(nav);
      bar.style.setProperty('--obs-tiles-top', s.paddingTop);
      bar.style.setProperty('--obs-tiles-bottom', s.paddingBottom);
      bar.style.setProperty('--obs-tiles-gap', s.rowGap);
      const tiles = [...nav.querySelectorAll<HTMLElement>('.obs-watch')];
      bar.style.setProperty('--obs-tile-lines', String(new Set(tiles.map((el) => el.offsetTop)).size));
      // a tile's own spacing, for the whole tile shown over a folded row: read while the tiles are whole
      if (bar.classList.contains('is-folded') || !tiles[0]) return;
      const t = getComputedStyle(tiles[0]);
      bar.style.setProperty('--obs-tile-pad', t.padding);
      bar.style.setProperty('--obs-tile-gap', t.rowGap);
    };
    const watch = new ResizeObserver(() => {
      measure();
      level(nav);
    });
    watch.observe(nav, { box: 'border-box' });
    measure();
    return () => watch.disconnect();
  }, []);
  // the tiles' parts level again after every render (a unit, a member state, a fold changes their content)
  useLayoutEffect(() => {
    if (strip.current) level(strip.current);
  });
  return (
    <div className={`obs-watchbar${folded ? ' is-folded' : ''}`}>
      {/* A thin bar in the left gutter (DEC-124): it folds the tiles to one row each, their number, sign, figure and
          trend; the pointer on a row shows its whole tile over the chart (DEC-128). */}
      <button
        type="button"
        className="obs-watchfold"
        aria-expanded={!folded}
        aria-controls="obs-watches"
        aria-label={foldLabel}
        onClick={() => morph(() => setFolded(!folded), 'fold')}
        data-tip={foldLabel}
        data-tip-note={
          folded ? 'The five tiles in full' : 'One row each; the pointer on a row shows the whole tile'
        }
      />
      <nav
        ref={strip}
        id="obs-watches"
        className="obs-watches"
        aria-label="The five watches: latest value and trend"
      >
        {WATCHES.map((w, i) => {
          const k = figures[i];
          const trend = series[w.id];
          const first = trend?.values[0] ?? 0;
          const last = trend?.values[trend.values.length - 1] ?? 0;
          const better = trend ? Math.sign(last - first) === trend.better : null;
          const flat = trend ? Math.abs(last - first) < 1e-9 : true;
          const years =
            w.id === 'levers' ? Object.keys(edition.defence_rt.series) : [String(FIRST), String(LAST)];
          const own = member && w.id === 'levers' ? leverTile(member) : undefined;
          const on = lens === w.id;
          // The figure and its chip: a member state's own lever, or the watch's. The chip is a mark and a word; a narrow
          // folded row keeps the mark alone, in its colour (DEC-128).
          const value = <strong className="obs-watch__value">{own ? own.value : k.value}</strong>;
          const [tone, mark, word] = own
            ? [own.chip.good ? 'is-good' : 'is-bad', own.chip.text.slice(0, 1), own.chip.text.slice(2)]
            : trend
              ? [
                  flat ? 'is-flat' : better ? 'is-good' : 'is-bad',
                  flat ? '=' : last > first ? '▲' : '▼',
                  flat ? 'no change' : better ? 'better' : 'worse',
                ]
              : ['is-bad', '▼', 'worse'];
          const chip = (
            <span className={`obs-watch__chip ${tone}`}>
              {mark} {word}
            </span>
          );
          const rowChip = (
            <span className={`obs-watch__chip ${tone}`} title={word}>
              {mark}
              <span className="obs-watch__word"> {word}</span>
            </span>
          );
          // The tile as it reads unfolded; folded, the same content shows over the chart while the pointer is on its row.
          const body = own ? (
            <>
              <span className="obs-watch__head">
                <span className="obs-watch__n">{i + 1}</span>
                <Icon name={w.glyph} /> <span className="obs-watch__name">{tileName(w.name)}</span>{' '}
                {member && <Flag code={member} />}
              </span>
              <span className="obs-watch__main">
                {value}
                {chip}
              </span>
              <span className="obs-watch__label">
                <Lines text={own.label} />
              </span>
            </>
          ) : (
            <>
              {/* numbered 1 to 5, the order the tour reads them in; watch N reads the cartography's Block N (audit M10 d) */}
              <span className="obs-watch__head">
                <span className="obs-watch__n">{i + 1}</span>
                <Icon name={w.glyph} /> <span className="obs-watch__name">{tileName(w.name)}</span>
                {member && <Flag code={member} />}
              </span>
              <span className="obs-watch__main">
                {value}
                {chip}
              </span>
              <span className="obs-watch__label">
                <Lines text={k.label} />
              </span>
              {trend ? (
                <span className="obs-watch__trend">
                  <span>
                    {years[0]} <b>{trend.format(first)}</b>
                  </span>
                  <Spark trend={trend} />
                  <span>
                    {years[years.length - 1]} <b>{trend.format(last)}</b>
                  </span>
                </span>
              ) : (
                <span className="obs-watch__trend obs-watch__chains">
                  {CHAIN_KEYS.map((c) => {
                    const d = tradeIn(unit).apparent_diversification[c];
                    // A member state that imported nothing at a chain's raw materials in the first or last year: no reading.
                    if (!d)
                      return (
                        <span
                          key={c}
                          data-tip={`${CHAINS[c].name}: no reading`}
                          data-tip-note={`No imports at its raw materials in ${FIRST} or ${LAST}.`}
                        >
                          <Icon name={CHAINS[c].glyph} />
                          <b aria-hidden="true">–</b>
                        </span>
                      );
                    const apparent = d.flag;
                    const upstream = `at its raw materials, ${stateName(d.upstream_top_first)} ${share(d.upstream_share_first, 0)} in ${FIRST} → ${stateName(d.upstream_top_last)} ${share(d.upstream_share_last, 0)} in ${LAST}`;
                    const hhi = `${d.hhi_first.toFixed(3)} → ${d.hhi_last.toFixed(3)}`;
                    return (
                      <span
                        key={c}
                        data-tip={`${CHAINS[c].name}: diversification ${apparent ? 'only apparent' : d.hhi_last < d.hhi_first ? 'real' : 'absent'}`}
                        data-tip-kicker="Is the diversification real?"
                        data-tip-note={
                          apparent
                            ? `Concentration fell (${hhi}), yet one state still leads, or leads more: ${upstream}.`
                            : d.hhi_last < d.hhi_first
                              ? `Concentration fell (${hhi}) and the new first state supplier holds less: ${upstream}.`
                              : `Concentration did not fall (${hhi}): ${upstream}.`
                        }
                      >
                        <Icon name={CHAINS[c].glyph} />
                        <Icon
                          name={apparent ? 'cross' : 'check'}
                          className={apparent ? 'is-bad' : 'is-good'}
                        />
                      </span>
                    );
                  })}
                </span>
              )}
            </>
          );
          const tip = own
            ? {
                'data-tip': w.question,
                'data-tip-kicker': member ? `${memberName(member)} · ${LAST}` : undefined,
                'data-tip-note': `${own.note} · ${own.direction}`,
              }
            : {
                'data-tip': w.question,
                'data-tip-kicker': member ? `${memberName(member)} · ${FIRST}–${LAST}` : undefined,
                'data-tip-note': `${k.note} · ${k.direction}`,
              };
          return (
            <button
              key={w.id}
              type="button"
              className={`obs-watch${member ? ' is-member' : ''}${on ? ' is-on' : ''}`}
              aria-pressed={on}
              data-watch={w.id}
              onClick={() => onPick(w.id)}
              style={own ? undefined : { animationDelay: `${i * 70}ms` }}
              // folded, the tile itself shows on hover: no bubble on top of it
              {...(folded ? { 'aria-label': `${w.name}: ${own ? own.value : k.value}` } : tip)}
            >
              {folded ? (
                <>
                  {/* one row: its number, its sign, its figure and its trend (DEC-128) */}
                  <span className="obs-watch__row">
                    <span className="obs-watch__n">{i + 1}</span>
                    <Icon name={w.glyph} />
                    {value}
                    {rowChip}
                  </span>
                  <span className="obs-watch__pop" aria-hidden="true">
                    {body}
                  </span>
                </>
              ) : (
                body
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
