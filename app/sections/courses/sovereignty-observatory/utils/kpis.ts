// The headline figure of each watch, read from the edition file (pure functions: no React, no state).
import { edition, LAST, matrixRows, tradeIn, type Unit } from '../edition';
import { CHAIN_KEYS, productName, stateName } from '../constants';
import { ratio, share } from './format';

export interface Kpi {
  watch: string;
  value: string;
  label: string;
  /** What the figure is, for its bubble. */
  note: string;
  /** The sovereignty direction of the figure (DEC-014). */
  direction: string;
  part: number;
}

/** All three chains together: extra-EU exports ÷ extra-EU imports in the last year. */
export function overallCoverage(unit: Unit): number {
  const coverage = tradeIn(unit).coverage;
  const total = (field: 'imports' | 'exports') =>
    CHAIN_KEYS.reduce((sum, c) => sum + (coverage[c][String(LAST)]?.[field] ?? 0), 0);
  return total('exports') / total('imports');
}

export function kpis(unit: Unit): Kpi[] {
  const trade = tradeIn(unit);
  const raws = Object.entries(trade.production.raw_materials).sort(
    ([, a], [, b]) => (b.top_share ?? 0) - (a.top_share ?? 0),
  );
  const [topCode, top] = raws[0] ?? ['', { top_share: 0, top_state: '' }];
  const flagged = CHAIN_KEYS.filter((c) => trade.apparent_diversification[c]?.flag).length;
  const dependencies = matrixRows().filter((r) => r.eur.situation === '🔴 Dependency').length;
  const rt = edition.defence_rt;
  return [
    {
      watch: 'Dependencies',
      value: ratio(overallCoverage(unit)),
      label: `coverage ratio, three chains, ${LAST}`,
      note: 'Exports ÷ imports of the three chains together.',
      direction: '↑ higher = Europe sells more than it buys',
      part: 2,
    },
    {
      watch: 'Chokepoints',
      value: share(top.top_share, 0),
      // one line, the state then what it supplies, as the other tiles' labels (DEC-143)
      label: `${stateName(top.top_state)}, ${productName(topCode).toLowerCase()}`,
      note: `First state supplier’s share of Europe’s ${productName(topCode).toLowerCase()} imports, the most concentrated raw material.`,
      direction: '↓ lower = no state dominates the supply',
      part: 3,
    },
    {
      watch: 'Instrumentalisation risk',
      value: `${flagged} of ${CHAIN_KEYS.length}`,
      label: 'chains: only apparent',
      note: 'Chains whose diversification is only apparent: concentration fell, yet the same or a stronger state still leads the raw materials.',
      direction: '↓ fewer = diversification is real',
      part: 4,
    },
    {
      watch: 'Levers',
      value: share(rt.pct_of_target, 0),
      label: `of the 2% R&T target, ${rt.year}`,
      note: 'Defence research and technology, EU27, against the 2% of defence spending member states set themselves.',
      direction: '↑ higher = closer to Europe’s own target',
      part: 5,
    },
    {
      watch: 'Priorities',
      value: String(dependencies),
      label: 'dependencies to act on first',
      note: 'From the exposure × coverage matrix, by value: one state supplies at least 25% and Europe buys more than it sells.',
      direction: '↓ fewer = fewer real dependencies',
      part: 6,
    },
  ];
}
