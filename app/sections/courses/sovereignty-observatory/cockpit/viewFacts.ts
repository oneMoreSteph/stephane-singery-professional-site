// Above every figure: one short question, the key figures (computed from the edition file, in the unit shown), and a
// one-line key to read it. Straight, visual, factual: no paragraph (DEC-054). The analysis stays in the Reading tab.
import { dataSource, edition, FIRST, LAST, tradeIn, type Unit } from '../edition';
import {
  CHAIN_KEYS,
  CHAINS,
  productName,
  SITUATIONS,
  stageChain,
  stageName,
  stateName,
  THRESHOLDS,
} from '../constants';
import { amount, integer, ratio, share } from '../utils/format';
import type { IconName } from '../components/Icon';
import { RANKED, investmentOf, memberName } from './items';
import type { ConceptId } from './glossary';
import type { ScaleId } from '../utils/levels';

/** good = green, bad = red, warn = amber (between two thresholds), flat = grey (balanced, no verdict). */
export type Tone = 'good' | 'bad' | 'warn' | 'flat';
export interface Fact {
  value: string;
  label: string;
  tone?: Tone;
  /** A figure with a range: its value on its scale gives its colour, red to green (DEC-064). */
  range?: { value: number; scale: ScaleId };
  glyph?: IconName;
  /** The colour of its icon when the icon is a chain's (the chain's own colour). */
  glyphColour?: string;
  /** The state the figure is about: its flag stands before the label. */
  flag?: string | null;
  /** What the figure is, for its bubble, when its name alone does not say it. */
  note?: string;
  /** The colour of its box when the figure has its own (a situation of the matrix); otherwise its tone's. */
  colour?: string;
  /** A small title above the value, with the figure's rank in a round badge when it has one (DEC-085). */
  kicker?: string;
  rank?: number;
}
export interface ViewCard {
  ask: string;
  /** How to read the figure, in a few words. */
  read: string;
  /** Show the three chains, named, under the question. */
  chains?: boolean;
  facts: (unit: Unit) => Fact[];
}

/* ---------------------------------------------------------------- reading rules, defined once
   Every figure with thresholds takes the colour of its range. */
const pts = (a: number, b: number) => `${share(a, 0)} → ${share(b, 0)}`;

const covAll = (u: Unit, year: number) => {
  const c = tradeIn(u).coverage;
  const sum = (f: 'imports' | 'exports') => CHAIN_KEYS.reduce((s, k) => s + c[k][String(year)][f], 0);
  return sum('exports') / sum('imports');
};
const stageRatios = (u: Unit) => Object.values(tradeIn(u).production.stages).map((s) => s.ratio);
const rawRatios = (u: Unit) => Object.values(tradeIn(u).production.raw_materials).map((s) => s.ratio);
const count = (xs: number[], test: (x: number) => boolean) => xs.filter(test).length;
const importStages = (u: Unit) => Object.keys(tradeIn(u).stage_concentration);
const chinaShare = (u: Unit, code: string, year: number) => {
  const s = tradeIn(u).product_suppliers[code].series;
  return s.series.CN?.[s.years.indexOf(year)] ?? 0;
};
/** HHI of one product in the last year: its supplier states' shares squared, grouped and hidden partners left out. */
const productHhi = (u: Unit, code: string) => {
  const s = tradeIn(u).product_suppliers[code].series;
  const i = s.years.indexOf(LAST);
  return Object.entries(s.series)
    .filter(([k]) => k !== 'Others' && k !== 'Undisclosed')
    .reduce((sum, [, v]) => sum + (v[i] ?? 0) ** 2, 0);
};
/** A stage named in full, as everywhere: "chain · stage" (DEC-033). */
const fullStage = (k: string) => `${CHAINS[stageChain(k)].name} · ${stageName(k)}`;
const RARE_EARTH_METALS = '280530';
const GALLIUM = '81129289';
const GERMANIUM = '81129295';

const balanceCounts = (xs: number[], what: string): Fact[] => [
  { value: String(count(xs, (r) => r >= THRESHOLDS.sellsMore)), label: `${what} · sell more`, tone: 'good' },
  {
    value: String(count(xs, (r) => r >= THRESHOLDS.buysMore && r < THRESHOLDS.sellsMore)),
    label: 'balanced',
    tone: 'flat',
  },
  { value: String(count(xs, (r) => r < THRESHOLDS.buysMore)), label: `${what} · buy more`, tone: 'bad' },
];

/* ---------------------------------------------------------------- every view */
export const VIEW_CARDS: Record<string, ViewCard> = {
  /* method */
  '0-1': {
    ask: 'Where does Europe depend on one foreign state?',
    read: 'Node = stage · % = its first state supplier’s share',
    chains: true,
    facts: (u) => [
      { value: '3', label: 'value chains' },
      { value: String(Object.keys(tradeIn(u).stages).length), label: 'stages' },
      { value: String(Object.keys(tradeIn(u).production.raw_materials).length), label: 'raw materials' },
    ],
  },
  '1-1': {
    ask: 'Where do the figures come from?',
    read: 'Tap a source for its publisher and scope',
    facts: () => [
      { value: '3', label: 'public sources', glyph: 'institution' },
      { value: integer(edition.quality.rows as number), label: 'trade values', glyph: 'ship' },
      { value: `${FIRST}–${LAST}`, label: 'years' },
    ],
  },
  '1-3': {
    ask: 'What is a value chain, and a stage?',
    read: 'Left → right: raw materials → system',
    chains: true,
    facts: (u) => [
      { value: '3', label: 'value chains' },
      { value: String(Object.keys(tradeIn(u).stages).length), label: 'stages' },
    ],
  },
  '1-4': {
    ask: 'Which products make each stage?',
    read: 'One chip = one official product code',
    facts: () => [
      { value: String(Object.keys(edition.labels.products_short).length), label: 'product codes' },
    ],
  },
  '2-1': {
    ask: 'Can the data be trusted?',
    read: 'One card = one check',
    facts: () => [
      { value: String(edition.quality.missing_values), label: 'missing values', tone: 'good' },
      { value: String(edition.quality.duplicates), label: 'duplicates', tone: 'good' },
      { value: 'All pass', label: 'quality checks', tone: 'good', glyph: 'check' },
    ],
  },
  '2-3': {
    ask: 'Which errors would have gone unseen?',
    read: 'One card = one trap and its fix',
    facts: () => [{ value: '6', label: 'traps found and fixed', tone: 'good', glyph: 'bug' }],
  },
  '3-1': {
    ask: 'Does Europe sell as much as it buys?',
    read: 'Coverage ratio: under 0.8 Europe buys more · from 1.2 it sells more',
    facts: (u) => {
      const c = tradeIn(u).coverage.telecom[String(LAST)];
      return [
        { value: amount(c.exports, u), label: `exports · ${CHAINS.telecom.name}`, glyph: 'export' },
        { value: amount(c.imports, u), label: 'imports', glyph: 'import' },
        {
          value: ratio(c.coverage),
          label: `coverage ratio, ${LAST}`,
          range: { value: c.coverage, scale: 'coverage' },
        },
      ];
    },
  },
  '3-2': {
    ask: 'How much comes from one single state?',
    read: 'First slice = first state supplier’s share · ≥ 25% = concentrated',
    facts: (u) => {
      const r = tradeIn(u).production.raw_materials[RARE_EARTH_METALS];
      if (!r) return [];
      return [
        {
          value: share(r.top_share, 0),
          label: `${stateName(r.top_state)} · ${productName(RARE_EARTH_METALS)}`,
          flag: r.top_state,
          range: { value: r.top_share ?? 0, scale: 'topShare' },
        },
      ];
    },
  },
  '3-3': {
    ask: 'Many suppliers, or a few?',
    read: 'Square = one state’s share, squared · their sum above 0.20 = highly concentrated',
    facts: (u) => {
      const h = productHhi(u, RARE_EARTH_METALS);
      return [
        {
          value: h.toFixed(3),
          label: `HHI · ${productName(RARE_EARTH_METALS)}`,
          range: { value: h, scale: 'hhi' },
        },
      ];
    },
  },
  /* dependencies */
  '4-1': {
    ask: 'Does Europe sell as much as it buys?',
    read: 'Above 1 = sells more than it buys',
    chains: true,
    facts: (u) => [
      {
        value: ratio(covAll(u, FIRST)),
        label: `coverage ratio, ${FIRST}`,
        range: { value: covAll(u, FIRST), scale: 'coverage' },
      },
      {
        value: ratio(covAll(u, LAST)),
        label: `coverage ratio, ${LAST}`,
        range: { value: covAll(u, LAST), scale: 'coverage' },
      },
      covAll(u, LAST) < 1
        ? { value: 'Buys more', label: 'than it sells', tone: 'bad' }
        : { value: 'Sells more', label: 'than it buys', tone: 'good' },
    ],
  },
  '4-2': {
    ask: 'Which chain sells more than it buys?',
    read: 'One line per chain · above 1 = sells more',
    facts: (u) =>
      CHAIN_KEYS.map((c) => {
        const r = tradeIn(u).coverage[c][String(LAST)].coverage;
        return {
          value: ratio(r),
          label: CHAINS[c].name,
          range: { value: r, scale: 'coverage' },
          glyph: CHAINS[c].glyph,
          glyphColour: CHAINS[c].colour,
        };
      }),
  },
  '4-3': {
    ask: 'Which stages pull each chain down?',
    read: 'Right of 0 = surplus · left = deficit',
    facts: (u) =>
      CHAIN_KEYS.map((c) => {
        const sum = (field: 'exports' | 'imports') =>
          edition.chains[c].stages.reduce((s, k) => s + (tradeIn(u).production.stages[k]?.[field] ?? 0), 0);
        const net = sum('exports') - sum('imports');
        return {
          value: `${net >= 0 ? '+' : '−'}${amount(Math.abs(net), u)}`,
          label: `${CHAINS[c].name}, ${LAST}`,
          note: 'Exports − imports of the chain’s stages; coloured by its coverage ratio.',
          range: { value: sum('exports') / sum('imports'), scale: 'coverage' as const },
          glyph: CHAINS[c].glyph,
          glyphColour: CHAINS[c].colour,
        };
      }),
  },
  '4-4': {
    ask: 'Where does Europe sell more, where does it buy more?',
    read: '○ 2015 → ● 2025 · right = sells more',
    facts: (u) => balanceCounts(stageRatios(u), 'stages'),
  },
  '4-6': {
    ask: 'Which raw materials are a strength, which a dependency?',
    read: '● exports right of ○ imports = strength',
    facts: (u) => balanceCounts(rawRatios(u), 'materials'),
  },
  '4-7': {
    ask: 'Which member states sell more than they buy?',
    read: 'Pick a chain · right of 1 = sells more',
    facts: (u) =>
      CHAIN_KEYS.map((c) => {
        const rows = tradeIn(u).member_states.coverage.filter((m) => m.chain === c);
        const n = count(
          rows.map((m) => m.coverage),
          (r) => r >= 1,
        );
        return {
          value: `${n} of ${rows.length}`,
          label: `sell more · ${CHAINS[c].name}`,
          range: { value: n / rows.length, scale: 'memberShare' as const },
          note: 'Member states that sell more of the chain than they buy.',
          glyph: CHAINS[c].glyph,
          glyphColour: CHAINS[c].colour,
        };
      }),
  },
  /* chokepoints */
  '5-1': {
    ask: 'Where does one state hold most of the supply?',
    read: 'Longer bar = one state holds more · dashed line 25%',
    facts: (u) => {
      const rows = importStages(u)
        .filter((k) => tradeIn(u).stage_concentration[k][String(LAST)])
        .map((k) => ({ k, ...tradeIn(u).stage_concentration[k][String(LAST)] }));
      if (!rows.length) return [];
      const top = rows.reduce((a, b) => (b.top_share > a.top_share ? b : a));
      return [
        {
          value: share(top.top_share, 0),
          label: `${stateName(top.top_state)} · ${fullStage(top.k)}`,
          flag: top.top_state,
          range: { value: top.top_share, scale: 'topShare' },
        },
        {
          value: `${count(
            rows.map((r) => r.top_share),
            (s) => s >= THRESHOLDS.concentrated,
          )} of ${rows.length}`,
          label: 'concentrated stages',
          note: 'Stages where one state supplies at least 25% of Europe’s imports (our choice).',
          tone: 'bad',
        },
      ];
    },
  },
  '5-2': {
    ask: 'Did the first state supplier change in ten years?',
    read: 'Pick a stage · one colour per state',
    facts: (u) => {
      const sc = tradeIn(u).stage_concentration;
      const ks = importStages(u);
      const changed = ks.filter((k) => sc[k][String(FIRST)]?.top_state !== sc[k][String(LAST)]?.top_state);
      return [
        {
          value: `${changed.length} of ${ks.length}`,
          label: `stages with a new first state supplier since ${FIRST}`,
        },
      ];
    },
  },
  '5-3': {
    ask: 'Which raw material is the tightest chokepoint?',
    read: 'Longer bar = one state holds more',
    facts: (u) => {
      const raws = Object.entries(tradeIn(u).production.raw_materials);
      const [code, top] = raws.reduce((a, b) => ((b[1].top_share ?? 0) > (a[1].top_share ?? 0) ? b : a));
      return [
        {
          value: share(top.top_share, 0),
          label: `${stateName(top.top_state)} · ${productName(code)}`,
          flag: top.top_state,
          tone: 'bad',
        },
        {
          value: `${count(
            raws.map(([, r]) => r.top_share ?? 0),
            (s) => s > 0.65,
          )} of ${raws.length}`,
          label: 'above the EU’s 65% cap',
          tone: 'bad',
        },
      ];
    },
  },
  '5-4': {
    ask: 'Is China’s hold growing?',
    read: 'Pick a material · one colour per state',
    facts: (u) =>
      [RARE_EARTH_METALS, GALLIUM].map((c) => {
        const a = chinaShare(u, c, FIRST);
        const b = chinaShare(u, c, LAST);
        return {
          value: pts(a, b),
          label: `China · ${productName(c)}`,
          flag: 'CN',
          range: { value: Math.round((b - a) * 100), scale: 'holdChange' as const },
        };
      }),
  },
  /* instrumentalisation risk */
  '6-1': {
    ask: 'Is supply getting more spread out?',
    read: 'One line per chain · dashed lines = EU bands 0.10 / 0.20',
    facts: (u) =>
      CHAIN_KEYS.map((c) => {
        const h = tradeIn(u).chain_hhi[c][String(LAST)];
        return {
          value: h.toFixed(2),
          label: `HHI · ${CHAINS[c].name}`,
          range: { value: h, scale: 'hhi' },
          glyph: CHAINS[c].glyph,
          glyphColour: CHAINS[c].colour,
        };
      }),
  },
  '6-2': {
    ask: 'Is the diversification real?',
    read: 'Same or stronger first state supplier = only apparent',
    chains: true,
    facts: (u) => {
      const n = count(
        CHAIN_KEYS.map((c) => (tradeIn(u).apparent_diversification[c]?.flag ? 1 : 0)),
        (x) => x === 1,
      );
      return [
        { value: `${n} of ${CHAIN_KEYS.length}`, label: 'chains: only apparent', tone: n ? 'bad' : 'good' },
      ];
    },
  },
  '6-3': {
    ask: 'Which state is present across many stages?',
    read: 'Darker cell = larger share · dark row = wide footprint',
    facts: (u) => {
      const f = tradeIn(u).footprint;
      return ['CN', 'US'].map((code) => {
        const row = f.shares[f.states.indexOf(code)] ?? [];
        return {
          value: `${count(row, (s) => s >= 0.1)} of ${f.stages.length}`,
          label: `footprint · ${stateName(code)}`,
          flag: code,
          note: `Stages where ${stateName(code)} supplies at least 10% of Europe’s imports.`,
          tone: 'bad' as Tone,
        };
      });
    },
  },
  '6-4': {
    ask: 'Did China’s 2023 export controls change Europe’s supply?',
    read: 'Marked line = China’s export controls, August 2023',
    facts: (u) =>
      [GALLIUM, GERMANIUM].map((c) => {
        const a = chinaShare(u, c, 2022);
        const b = chinaShare(u, c, LAST);
        return {
          value: pts(a, b),
          label: `China · ${productName(c)}, 2022 → ${LAST}`,
          flag: 'CN',
          range: { value: Math.round((b - a) * 100), scale: 'holdChange' as const },
        };
      }),
  },
  /* levers */
  '7-1': {
    ask: 'Does Europe spend 2% of defence on R&T?',
    read: 'Gold line = the 2% target',
    facts: () => {
      const r = edition.defence_rt;
      return [
        {
          value: share(r.actual, 2),
          label: `R&T share, EU27, ${r.year}`,
          note: 'Coloured by the share of the 2% target it reaches.',
          range: { value: r.actual / r.target, scale: 'ofTarget' },
        },
        { value: share(r.target, 0), label: 'target' },
        { value: amount(r.gap_meur * 1e6, 'eur'), label: 'short each year', tone: 'bad' },
      ];
    },
  },
  '7-2': {
    ask: 'Does every member state invest in equipment and R&D?',
    read: 'One bar per member state · dashed line = 20% benchmark',
    facts: () => {
      const d = edition.defence_investment_2025;
      // A member state chosen (DEC-084): its own share first, in place of the EU27's.
      const m = dataSource.code();
      const own = m ? investmentOf(m) : undefined;
      const first = own
        ? { value: share(own.share), label: `${memberName(m!)}, ${d.year}`, flag: m, share: own.share }
        : { value: share(d.eu27.share), label: `EU27, ${d.year}`, flag: undefined, share: d.eu27.share };
      return [
        {
          value: first.value,
          label: first.label,
          flag: first.flag,
          range: { value: first.share, scale: 'investment' },
        },
        {
          value: String(
            count(
              d.member_states.map((m) => m.share),
              (s) => s < d.benchmark,
            ),
          ),
          label: 'member states below 20%',
          tone: 'bad',
        },
      ];
    },
  },
  '7-2-map': {
    ask: 'Where does defence investment fall short?',
    read: 'One colour per member state · colour = investment share · tap a state',
    facts: () => {
      const d = edition.defence_investment_2025;
      return [
        {
          value: share(d.eu27.share),
          label: `EU27, ${d.year}`,
          range: { value: d.eu27.share, scale: 'investment' },
        },
        {
          value: String(
            count(
              d.member_states.map((m) => m.share),
              (s) => s < d.benchmark,
            ),
          ),
          label: 'member states below 20%',
          tone: 'bad',
        },
      ];
    },
  },
  '7-3': {
    ask: 'Is Europe keeping its share of the world’s research?',
    read: 'Pick a sector · one line per region',
    facts: () =>
      Object.entries(edition.rd_shares).map(([sector, d]) => {
        // A member state chosen (DEC-084): its own share, first year to last.
        const m = dataSource.code();
        const eu = m ? d.years.map((y) => d.member_states[m]?.share[String(y)] ?? 0) : d.shares.EU;
        return {
          value: pts(eu[0], eu[eu.length - 1]),
          label: `${m ? memberName(m) : 'EU'} · ${sector}, ${d.years[0]} → ${d.years[d.years.length - 1]}`,
          range: {
            value: Math.round((eu[eu.length - 1] - eu[0]) * 1000) / 10,
            scale: 'shareChange' as const,
          },
        };
      }),
  },
  '7-4': {
    ask: 'Is it carried by one or two member states?',
    read: 'Pick a sector · one bar per member state',
    facts: () =>
      Object.entries(edition.rd_shares).map(([sector, d]) => {
        const last = String(d.years[d.years.length - 1]);
        const [code, top] = Object.entries(d.member_states).reduce((a, b) =>
          (b[1].share[last] ?? 0) > (a[1].share[last] ?? 0) ? b : a,
        );
        return { value: share(top.share[last] ?? 0), label: `${memberName(code)} · ${sector}, ${last}` };
      }),
  },
  /* priorities */
  '8-1': {
    ask: 'Which stage is most exposed to one state?',
    read: 'Rank 1 = largest share · colour = coverage ratio',
    facts: (u) => {
      const p = tradeIn(u).priorities[0];
      return [
        {
          value: share(p.top_share, 0),
          rank: 1,
          kicker: 'Most exposed stage',
          label: `${stateName(p.top_state)} · ${fullStage(p.stage)}`,
          flag: p.top_state,
          tone: 'bad',
          note: `Rank 1 of the ranking: the stage where one state holds the largest share of the imports. ${stateName(p.top_state)} supplies ${share(p.top_share, 0)} of them.`,
        },
      ];
    },
  },
  '8-2': {
    ask: 'Where must Europe act first?',
    read: 'Up = one state holds more · right = sells more · ● stage ◆ raw material · size = imports · ring = situation',
    facts: () =>
      (
        [
          ['🔴 Dependency', 'dependencies', 'bad'],
          ['🟠 Watch', 'to watch', 'flat'],
          ['⚪ Balanced', 'balanced', 'flat'],
          ['🟢 Strength', 'strengths', 'good'],
        ] as const
      ).map(([s, label, tone]) => ({
        value: String(RANKED.filter((r) => r.eur.situation === s).length),
        label,
        tone,
        colour: SITUATIONS[s].colour,
      })),
  },
};

/** The concepts each view relies on, shown as chips under its question (what each is, why it matters). */
export const VIEW_CONCEPTS: Record<string, ConceptId[]> = {
  '0-1': ['chain', 'stage', 'topShare'],
  '1-1': ['extraEU'],
  '1-3': ['chain', 'stage'],
  '1-4': ['stage'],
  '3-1': ['coverage', 'extraEU'],
  '3-2': ['topShare'],
  '3-3': ['hhi'],
  '4-1': ['chain', 'coverage', 'extraEU', 'unit'],
  '4-2': ['chain', 'coverage', 'unit'],
  '4-3': ['chain', 'stage'],
  '4-4': ['stage', 'coverage'],
  '4-6': ['coverage'],
  '4-7': ['coverage'],
  '5-1': ['chokepoint', 'topShare', 'stage'],
  '5-2': ['topShare', 'stage'],
  '5-3': ['chokepoint', 'topShare'],
  '5-4': ['topShare'],
  '6-1': ['hhi', 'chain'],
  '6-2': ['apparent', 'hhi'],
  '6-3': ['footprint', 'stage'],
  '6-4': ['topShare'],
  '7-1': ['rt'],
  '7-2': ['investment'],
  '7-2-map': ['investment'],
  '7-3': ['rdShare'],
  '7-4': ['rdShare'],
  '8-1': ['topShare', 'coverage'],
  '8-2': ['situation', 'coverage', 'topShare', 'mark', 'lever'],
};

/* ---------------------------------------------------------------- what each reading means for Europe
   Our reading of each validated takeaway and watch finding (the texts stay as validated): red when it is bad news
   for Europe's sovereignty, green when it is good news, gold when it is mixed or about the method. */
export type ReadingTone = 'bad' | 'good' | 'mixed';
export const READING_TONE: Record<string, ReadingTone> = {
  '4-1': 'bad',
  '4-2': 'bad',
  '4-3': 'bad',
  '4-4': 'mixed',
  '4-5': 'bad',
  '4-6': 'bad',
  '4-7': 'bad',
  '5-1': 'mixed',
  '5-2': 'bad',
  '5-3': 'bad',
  '5-4': 'bad',
  '6-1': 'mixed',
  '6-2': 'bad',
  '6-3': 'bad',
  '6-4': 'good',
  '7-1': 'bad',
  '7-2': 'good',
  '7-3': 'mixed',
  '7-4': 'bad',
  c4: 'bad',
  c5: 'bad',
  c6: 'bad',
  c7: 'mixed',
};

/** The box colour and the words that say it, so the colour is never the only sign. */
export const toneOfReading = (key?: string) => {
  const tone = key ? READING_TONE[key] : undefined;
  return tone === 'bad'
    ? { colour: 'red' as const, words: 'bad for Europe' }
    : tone === 'good'
      ? { colour: 'green' as const, words: 'good for Europe' }
      : { colour: 'gold' as const, words: '' };
};

/** The views about the three value chains: each shows the chain legend (icon, colour, name). */
export const ABOUT_CHAINS = new Set([
  '0-1',
  '1-3',
  '1-4',
  '3-1',
  '4-1',
  '4-2',
  '4-3',
  '4-4',
  '4-6',
  '4-7',
  '5-1',
  '5-2',
  '5-3',
  '5-4',
  '6-1',
  '6-2',
  '6-3',
  '6-4',
  '8-1',
  '8-2',
]);

/* ---------------------------------------------------------------- what each figure shows, and why it matters
   One sentence each, for the Reading panel (DEC-066): the question asks, "What it shows" describes the figure, "Why it
   matters" says what it brings to the decision. Visitor wording, to validate by Stéphane (DEC-054). */
export const VIEW_PURPOSE: Record<string, { shows: string; why: string }> = {
  '0-1': {
    shows:
      'Every stage of the three chains as a node, from raw materials to the system, with its first state supplier’s share.',
    why: 'One picture tells where Europe could be pressured, before any detail.',
  },
  '1-1': {
    shows: 'The three public sources the Observatory reads, and the watches each one feeds.',
    why: 'Every figure can be traced back to an official source.',
  },
  '1-3': {
    shows: 'The three value chains, each cut into its stages, from raw materials to the delivered system.',
    why: 'Dependencies sit at a stage, not at the level of a whole chain.',
  },
  '1-4': {
    shows: 'The official product codes behind each stage, with their Eurostat labels.',
    why: 'Anyone can check what each stage covers.',
  },
  '2-1': {
    shows: 'The quality checks run on the data, by value and by weight.',
    why: 'A missing value or a total read as a partner would distort every figure that follows.',
  },
  '2-3': {
    shows: 'Six traps found in the raw data, and how each one is fixed.',
    why: 'The fixes run at every edition, so the figures stay comparable year after year.',
  },
  '3-1': {
    shows: 'What Europe sells and buys in telecommunications, and the coverage ratio on its reading scale.',
    why: 'One number says whether Europe sells or buys more.',
  },
  '3-2': {
    shows: 'Europe’s imports of rare-earth metals as one bar, one slice per supplier state.',
    why: 'The first slice is the leverage one state holds over Europe.',
  },
  '3-3': {
    shows:
      'Each supplier of rare-earth metals as a square whose area is its share squared; their sum is the HHI.',
    why: 'It tells many small suppliers from a few large ones, on the same total.',
  },
  '4-1': {
    shows: 'The coverage ratio of the three chains together, every year from 2015 to 2025.',
    why: 'It says whether Europe as a whole relies on others for these systems.',
  },
  '4-2': {
    shows: 'The coverage ratio of each chain, every year from 2015 to 2025.',
    why: 'A chain falling below 1 is one where Europe is losing ground.',
  },
  '4-3': {
    shows: 'Each stage’s surplus or deficit, grouped by chain.',
    why: 'A chain’s average can hide deficits behind one large surplus.',
  },
  '4-4': {
    shows: 'Each stage’s coverage ratio in 2015 and in 2025.',
    why: 'A stage that moved below balance is a strength Europe lost.',
  },
  '4-6': {
    shows: 'The exports and imports of each raw material, side by side.',
    why: 'A raw-material stage mixes strengths and dependencies: each material is read on its own.',
  },
  '4-7': {
    shows: 'The coverage ratio of each member state, in the chain you pick.',
    why: 'Europe’s balance rests on a few member states; the others buy more than they sell.',
  },
  '5-1': {
    shows: 'Each stage’s first state supplier and its share of Europe’s imports, ranked.',
    why: 'The higher the share, the more one state could use the supply as pressure.',
  },
  '5-2': {
    shows: 'Who supplied the stage you pick, year by year, one colour per state.',
    why: 'A dependency can change hands rather than shrink.',
  },
  '5-3': {
    shows: 'Each raw material’s first state supplier and its share of Europe’s imports.',
    why: 'One raw material can be the chokepoint of a whole chain.',
  },
  '5-4': {
    shows: 'Who supplied the raw material you pick, year by year, one colour per state.',
    why: 'It shows whether China’s hold grows, or Europe finds other suppliers.',
  },
  '6-1': {
    shows: 'The concentration (HHI) of each chain, every year from 2015 to 2025, against the EU bands.',
    why: 'A falling line looks like diversification; the next view tests whether it is real.',
  },
  '6-2': {
    shows:
      'For each chain, its concentration in 2015 and 2025, and the first state supplier at its raw materials.',
    why: 'Diversification is real only if no state keeps, or gains, its hold upstream.',
  },
  '6-3': {
    shows: 'Each state’s share at each stage, across the three chains.',
    why: 'A state present at many stages could act on several systems at once.',
  },
  '6-4': {
    shows:
      'China’s share of Europe’s gallium and germanium imports, before and after its August 2023 export controls.',
    why: 'It tests whether Europe could turn to other suppliers when one state restricted supply.',
  },
  '7-1': {
    shows:
      'Defence research and technology as a share of defence spending, every year, against the 2% target.',
    why: 'Research and technology build tomorrow’s capability to decide alone.',
  },
  '7-2': {
    shows: 'Each member state’s defence investment share in 2025, against the 20% benchmark.',
    why: 'Europe’s average can hide member states that invest little.',
  },
  '7-2-map': {
    shows: 'The same defence investment shares, on a map of the member states.',
    why: 'It shows where the shortfall sits.',
  },
  '7-3': {
    shows:
      'Each region’s share of the R&D spent by the world’s 2,000 biggest investors, in the sector you pick.',
    why: 'Who funds research today owns tomorrow’s technology.',
  },
  '7-4': {
    shows: 'Each member state’s part of Europe’s R&D share, in the sector you pick.',
    why: 'A strength carried by one or two member states is fragile.',
  },
  '8-1': {
    shows: 'The stages ranked by their first state supplier’s share, coloured by their coverage ratio.',
    why: 'Exposure alone mixes strengths with dependencies; the colour tells them apart.',
  },
  '8-2': {
    shows:
      'Each stage and raw material placed by its first state supplier’s share and its coverage ratio, year by year.',
    why: 'It sorts real dependencies from strengths, and gives each one its lever.',
  },
};
