// The executive overview: one tile per watch, with its latest value, its trend since the first year drawn as a line,
// and whether that trend is good or bad for sovereignty (DEC-014). A tile opens its watch in the cockpit.
import { edition, FIRST, LAST, YEARS, matrixRows, tradeIn, type Unit } from '../edition';
import { CHAINS, CHAIN_KEYS, WATCHES, stateName } from '../constants';
import { share } from '../utils/format';
import { kpis } from '../utils/kpis';
import { Icon, Lines } from '../components/Icon';
import type { LensId } from './model';
import { Flag } from '../components/Flag';
import { investmentOf, memberName } from './items';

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
  lens: LensId;
  onPick: (lens: LensId) => void;
  /** The member state chosen: tiles with member-state data show its figures, the others say they are the EU27's. */
  member?: string | null;
}

export function WatchStrip({ unit, lens, onPick, member = null }: Props) {
  const figures = kpis(unit);
  const series = trends(unit);
  return (
    <nav className="obs-watches" aria-label="The five watches: latest value and trend">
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
        if (member && own)
          return (
            <button
              key={w.id}
              type="button"
              className={`obs-watch is-member${lens === w.id ? ' is-on' : ''}`}
              aria-pressed={lens === w.id}
              data-watch={w.id}
              onClick={() => onPick(w.id)}
              data-tip={w.question}
              data-tip-kicker={`${memberName(member)} · ${LAST}`}
              data-tip-note={`${own.note} · ${own.direction}`}
            >
              <span className="obs-watch__head">
                <span className="obs-watch__n">{i + 1}</span>
                <Icon name={w.glyph} /> <span className="obs-watch__name">{tileName(w.name)}</span>{' '}
                <Flag code={member} />
              </span>
              <span className="obs-watch__main">
                <strong className="obs-watch__value">{own.value}</strong>
                <span className={`obs-watch__chip ${own.chip.good ? 'is-good' : 'is-bad'}`}>
                  {own.chip.text}
                </span>
              </span>
              <span className="obs-watch__label">
                <Lines text={own.label} />
              </span>
            </button>
          );
        return (
          <button
            key={w.id}
            type="button"
            className={`obs-watch${lens === w.id ? ' is-on' : ''}${member ? ' is-member' : ''}`}
            aria-pressed={lens === w.id}
            data-watch={w.id}
            onClick={() => onPick(w.id)}
            style={{ animationDelay: `${i * 70}ms` }}
            data-tip={w.question}
            data-tip-kicker={member ? `${memberName(member)} · ${FIRST}–${LAST}` : undefined}
            data-tip-note={`${k.note} · ${k.direction}`}
          >
            {/* numbered 1 to 5, the order the tour reads them in; watch N reads the cartography's Block N (audit M10 d) */}
            <span className="obs-watch__head">
              <span className="obs-watch__n">{i + 1}</span>
              <Icon name={w.glyph} /> <span className="obs-watch__name">{tileName(w.name)}</span>
              {member && <Flag code={member} />}
            </span>
            <span className="obs-watch__main">
              <strong className="obs-watch__value">{k.value}</strong>
              {trend ? (
                <span className={`obs-watch__chip ${flat ? 'is-flat' : better ? 'is-good' : 'is-bad'}`}>
                  {flat ? '= no change' : `${last > first ? '▲' : '▼'} ${better ? 'better' : 'worse'}`}
                </span>
              ) : (
                <span className="obs-watch__chip is-bad">▼ worse</span>
              )}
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
                      <Icon name={apparent ? 'cross' : 'check'} className={apparent ? 'is-bad' : 'is-good'} />
                    </span>
                  );
                })}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
