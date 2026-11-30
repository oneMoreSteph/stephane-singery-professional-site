// The five-colour reading of every figure that has a range (DEC-064): red, orange, yellow, blue, green, from worst to
// best for Europe. Each measure has four thresholds adapted to its scale and its nature; the thresholds the project
// already uses (coverage 0.8 and 1.2, 25% concentrated, the EU's 65% cap, the EU's HHI bands 0.10 and 0.20, the 20%
// investment benchmark, 100% of a target) are kept as edges, the others are our choice. Pure functions, no React.

export type Level = 1 | 2 | 3 | 4 | 5;

export const LEVELS: Record<Level, { colour: string; name: string }> = {
  1: { colour: '#f07a68', name: 'red' },
  2: { colour: '#f2a65a', name: 'orange' },
  3: { colour: '#f1d36b', name: 'yellow' },
  4: { colour: '#7fb2f0', name: 'blue' },
  5: { colour: '#7fe0b0', name: 'green' },
};

export interface Scale {
  /** The four thresholds, in increasing order of the value. */
  cuts: [number, number, number, number];
  /** Which way is better for Europe. */
  better: 'higher' | 'lower';
  /** How a threshold is written in the bubble. */
  format: (v: number) => string;
  /** The stretch of values the scale strip of an evidence card draws (DEC-092); a value beyond it sits at its end. */
  span: [number, number];
}

const pct = (v: number) => `${Math.round(v * 100)}%`;
const pts = (v: number) => `${v > 0 ? '+' : ''}${v} pts`;

export const SCALES = {
  /** Coverage ratio: exports ÷ imports. 0.8 and 1.2 are the reading thresholds; 1.0 and 1.1 split the balanced zone. */
  coverage: { cuts: [0.8, 1.0, 1.1, 1.2], better: 'higher', format: (v) => v.toFixed(1), span: [0, 1.6] },
  /** First state supplier's share: 25% concentrated (our choice), 65% the EU's cap (CRMA). */
  topShare: { cuts: [0.1, 0.25, 0.4, 0.65], better: 'lower', format: pct, span: [0, 1] },
  /** Concentration (HHI): the EU's bands 0.10 and 0.20; 0.15 splits the moderate band, 0.40 marks one dominant state. */
  hhi: { cuts: [0.1, 0.15, 0.2, 0.4], better: 'lower', format: (v) => v.toFixed(2), span: [0, 0.6] },
  /** Share of the member states that sell more than they buy. */
  memberShare: { cuts: [0.25, 0.4, 0.5, 0.75], better: 'higher', format: pct, span: [0, 1] },
  /** Share of a target reached (defence R&T against 2%). */
  ofTarget: { cuts: [0.5, 0.75, 0.9, 1.0], better: 'higher', format: pct, span: [0, 1.25] },
  /** Share of a cut the member states' surpluses together could cover (What if): 100% would replace it all; the lower
   *  edges are our choice. */
  cutCovered: { cuts: [0.5, 0.75, 0.9, 1.0], better: 'higher', format: pct, span: [0, 1.25] },
  /** Defence investment share of defence spending: the 20% benchmark. */
  investment: { cuts: [0.1, 0.15, 0.2, 0.3], better: 'higher', format: pct, span: [0, 0.4] },
  /** A change, in points, of a share that is better lower (one state's hold on a supply). */
  holdChange: { cuts: [-5, -1, 1, 5], better: 'lower', format: pts, span: [-10, 10] },
  /** A change, in points, of a share that is better higher (Europe's share of R&D). */
  shareChange: { cuts: [-2, -0.5, 0.5, 2], better: 'higher', format: pts, span: [-4, 4] },
} satisfies Record<string, Scale>;

export type ScaleId = keyof typeof SCALES;

/** The level of a value on its scale: 1 (red, worst for Europe) to 5 (green, best). */
export function levelOf(value: number, scale: ScaleId): Level {
  const s: Scale = SCALES[scale];
  const above = s.cuts.filter((c) => value >= c).length;
  return (s.better === 'higher' ? above + 1 : 5 - above) as Level;
}

export const levelColour = (value: number, scale: ScaleId) => LEVELS[levelOf(value, scale)].colour;

/** What each scale measures, for the title of its legend. */
export const SCALE_NAMES: Record<ScaleId, string> = {
  coverage: 'Colour = coverage ratio',
  topShare: 'Colour = first state supplier’s share',
  hhi: 'Colour = concentration (HHI)',
  memberShare: 'Colour = share of member states that sell more',
  ofTarget: 'Colour = share of the target reached',
  cutCovered: 'Colour = share of the cut the member surpluses cover',
  investment: 'Colour = defence investment share',
  holdChange: 'Colour = change of one state’s share',
  shareChange: 'Colour = change of Europe’s share',
};

/** The five ranges of a scale as legend entries, from the lowest value up. */
export function scaleLegend(scale: ScaleId): { colour: string; label: string; level: Level }[] {
  const s: Scale = SCALES[scale];
  const [a, b, c, d] = s.cuts.map(s.format);
  const labels = [`< ${a}`, `${a}–${b}`, `${b}–${c}`, `${c}–${d}`, `≥ ${d}`];
  const order: Level[] = s.better === 'higher' ? [1, 2, 3, 4, 5] : [5, 4, 3, 2, 1];
  return labels.map((label, i) => ({ colour: LEVELS[order[i]].colour, label, level: order[i] }));
}
