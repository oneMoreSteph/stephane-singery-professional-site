// The figures of the watches, each a scene builder fed with its edition data (the same figures as the validated
// notebook, step by step). Pure configuration: what is drawn, in which unit, and what each mark's evidence says.
import { dataSource, edition, FIRST, LAST, YEARS, tradeIn, type ChainKey, type Unit } from '../edition';
import {
  CHAINS,
  CHAIN_KEYS,
  THRESHOLDS,
  isRawStage,
  productName,
  stageChain,
  stageName,
  stateColour,
  stateName,
  supplierName,
} from '../constants';
import { amount, integer, millions, ratio, share, UNIT_NAME } from '../utils/format';
import {
  barsScene,
  dumbbellScene,
  heatScene,
  linesScene,
  stackedScene,
  type BarItem,
  type DumbbellRow,
  type Series,
} from '../scenes/builders';
import type { Scene } from './types';

import { SCALE_NAMES, levelColour, scaleLegend, type ScaleId } from '../utils/levels';
import { wrapLines } from '../scenes/kit';

import { codeOfName } from '../components/Flag';
import { SMALL_FLOW } from '../cockpit/memberView';
import { memberName } from '../cockpit/items';

const L = String(LAST);
/** A coverage ratio's colour: five levels, red to green (DEC-064). */
const balanceColour = (r: number) => levelColour(r, 'coverage');
/** A chart coloured by a scale shows its five ranges as its legend. */
const withLegend = (scene: Scene, scale: ScaleId): Scene => ({
  ...scene,
  legend: [
    { shape: 'none' as const, colour: 'transparent', label: SCALE_NAMES[scale] },
    ...scaleLegend(scale).map((l) => ({ shape: 'square' as const, ...l })),
  ],
});
const reading = (r: number) =>
  r >= THRESHOLDS.sellsMore
    ? 'Europe sells more than it buys.'
    : r >= THRESHOLDS.buysMore
      ? 'Balanced (0.8–1.2, our choice).'
      : 'Europe buys more than it sells.';
const BALANCE_ZONES = () => [
  { from: THRESHOLDS.sellsMore, to: 99, colour: 'rgba(127, 224, 176, 0.07)' },
  {
    from: THRESHOLDS.buysMore,
    to: THRESHOLDS.sellsMore,
    colour: 'rgba(154, 174, 182, 0.12)',
    label: 'BALANCED 0.8–1.2',
    note: 'Exports and imports within 0.8 to 1.2 of each other: our choice.',
  },
  { from: 0, to: THRESHOLDS.buysMore, colour: 'rgba(240, 122, 104, 0.06)' },
];
const IMPORT_STAGES = CHAIN_KEYS.flatMap((c) => edition.chains[c].stages).filter((k) => k !== 'space_sys');
const RAW_CODES = Object.keys(edition.trade.production.raw_materials);
/** The raw materials of the data shown: a member state may not import them all (DEC-084). */
const rawCodes = (unit: Unit) => RAW_CODES.filter((c) => tradeIn(unit).production.raw_materials[c]);
const big = (unit: Unit) => (unit === 'eur' ? 1e9 : 1e3);
const bigUnit = (unit: Unit) => (unit === 'eur' ? '€ bn' : 'kt');

/* ---------------------------------------------------------------- 4.1 Europe, the three chains together */
function overall(unit: Unit, year: number) {
  const c = tradeIn(unit).coverage;
  const sum = (f: 'imports' | 'exports') => CHAIN_KEYS.reduce((s, k) => s + c[k][String(year)][f], 0);
  return { exports: sum('exports'), imports: sum('imports'), ratio: sum('exports') / sum('imports') };
}
export const europeScene = linesScene({
  aria: (u) => `Europe, the three chains together: exports ÷ imports, ${UNIT_NAME[u]}, every year`,
  direction: { arrow: '↑', what: 'higher coverage ratio', note: 'Above 1, Europe sells more than it buys.' },
  years: YEARS,
  domain: () => [0.4, 1.3],
  tick: (v) => v.toFixed(1),
  zones: BALANCE_ZONES,
  refs: () => [{ value: 1, label: 'BALANCE', colour: '#f2fbfd', balance: true }],
  end: (v) => ratio(v),
  series: (unit) => [
    {
      id: 'europe',
      label: '🇪🇺',
      colour: '#f6d77a',
      years: YEARS,
      values: YEARS.map((y) => overall(unit, y).ratio),
      evidence: (year) => {
        const o = overall(unit, year);
        return {
          id: `europe-${year}`,
          kicker: '🇪🇺 Three chains together',
          title: `${year}: ${ratio(o.ratio)}`,
          rows: [
            ['Exports', amount(o.exports, unit)],
            ['Imports', amount(o.imports, unit)],
          ],
          note: reading(o.ratio),
        };
      },
    },
  ],
});

/* ---------------------------------------------------------------- 4.3 net balance of each stage */
export const netBalanceScene = barsScene({
  aria: (u) => `Net balance of each stage, exports − imports, ${LAST}, ${UNIT_NAME[u]}`,
  direction: { arrow: '→', what: 'larger surplus', note: 'Right of 0, the stage sells more than it buys.' },
  rows: 11,
  domain: (unit) => {
    const m = Math.max(
      ...Object.values(tradeIn(unit).production.stages).map(
        (s) => Math.abs(s.exports - s.imports) / big(unit),
      ),
    );
    return [-m * 1.15, m * 1.15];
  },
  tick: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}`,
  items: (unit) =>
    CHAIN_KEYS.flatMap((c) => edition.chains[c].stages)
      .filter((k) => tradeIn(unit).production.stages[k])
      .map((k): BarItem => {
        const s = tradeIn(unit).production.stages[k];
        const net = (s.exports - s.imports) / big(unit);
        const c = stageChain(k);
        return {
          id: k,
          image: { kind: 'stage', code: k },
          label: stageName(k),
          sub: `${CHAINS[c].icon} ${CHAINS[c].name}`,
          value: net,
          colour: CHAINS[c].colour,
          text: `${net > 0 ? '+' : ''}${net.toFixed(net && Math.abs(net) < 1 ? 2 : 1)} ${bigUnit(unit)}`,
          evidence: {
            id: k,
            kicker: `${CHAINS[c].icon} ${CHAINS[c].name}`,
            title: stageName(k),
            rows: [
              ['Exports', amount(s.exports, unit)],
              ['Imports', amount(s.imports, unit)],
              ['Net balance', `${net > 0 ? '+' : ''}${net.toFixed(2)} ${bigUnit(unit)}`],
            ],
            note: reading(s.ratio),
          },
        };
      }),
});

/* ---------------------------------------------------------------- 4.6 raw materials one by one */
export const rawBalanceScene = withLegend(
  dumbbellScene({
    aria: (u) => `Raw materials one by one: imports and exports, ${LAST}, ${UNIT_NAME[u]}`,
    direction: {
      arrow: '→',
      what: 'exports beyond imports',
      note: 'Exports to the right of imports: Europe sells more than it buys.',
    },
    count: RAW_CODES.length,
    logScale: true,
    domain: (unit) => {
      const v = rawCodes(unit).flatMap((c) => [
        tradeIn(unit).production.raw_materials[c].imports,
        tradeIn(unit).production.raw_materials[c].exports,
      ]);
      return [Math.min(...v) / 2, Math.max(...v) * 2];
    },
    ticks: (unit) => (unit === 'eur' ? [1e6, 1e7, 1e8, 1e9] : [1, 10, 100, 1e3, 1e4, 1e5]),
    tick: (v) =>
      v >= 1e9 ? `${v / 1e9}${'bn'}` : v >= 1e6 ? `${v / 1e6}m` : v >= 1e3 ? `${v / 1e3}k` : String(v),
    aLabel: 'imports',
    bLabel: 'exports',
    rows: (unit) =>
      rawCodes(unit).map((code): DumbbellRow => {
        const r = tradeIn(unit).production.raw_materials[code];
        return {
          id: code,
          image: { kind: 'raw material', code },
          label: productName(code),
          sub: `first state supplier: ${stateName(r.top_state)} ${share(r.top_share, 0)}`,
          colour: balanceColour(r.ratio),
          a: r.imports,
          b: r.exports,
          aText: amount(r.imports, unit),
          bText: `×${ratio(r.ratio)}`,
          evidence: {
            id: code,
            kicker: 'Raw material',
            title: `${productName(code)} (${code})`,
            rows: [
              ['Imports', amount(r.imports, unit)],
              ['Exports', amount(r.exports, unit)],
              ['Coverage ratio', ratio(r.ratio)],
              ['First state supplier', `${stateName(r.top_state)} ${share(r.top_share)}`],
            ],
            ranges: {
              'Coverage ratio': { value: r.ratio, scale: 'coverage' },
              ...(r.top_share === undefined
                ? {}
                : { 'First state supplier': { value: r.top_share, scale: 'topShare' as const } }),
            },
            note: reading(r.ratio),
          },
        };
      }),
  }),
  'coverage',
);

/* ---------------------------------------------------------------- 4.7 member states */
const memberRows = (chain: ChainKey) =>
  edition.trade.member_states.coverage
    .filter((r) => r.chain === chain && r.imports > 1e8)
    .map((r) => r.reporter);
export const memberStatesScene = withLegend(
  barsScene({
    aria: (u) => `Coverage ratio of each member state, ${LAST}, ${UNIT_NAME[u]}`,
    direction: {
      arrow: '→',
      what: 'higher coverage ratio',
      note: 'Right of 1, the member state sells more than it buys.',
    },
    choices: CHAIN_KEYS.map((c) => ({ id: c, label: `${CHAINS[c].icon} ${CHAINS[c].name}` })),
    rows: Math.max(...CHAIN_KEYS.map((c) => memberRows(c).length)),
    domain: () => [0, 3],
    ticks: () => [0, 0.5, 0.8, 1, 1.2, 2, 3],
    tick: (v) => String(v),
    zones: () => [{ from: 0.8, to: 1.2, colour: 'rgba(154, 174, 182, 0.12)', label: 'BALANCED' }],
    balanceAt: 1,
    zoneRow: true,
    items: (unit, chain) =>
      tradeIn(unit)
        .member_states.coverage.filter(
          (r) => r.chain === chain && memberRows(chain as ChainKey).includes(r.reporter),
        )
        .sort((a, b) => b.coverage - a.coverage)
        .map((r): BarItem => ({
          id: `${chain}-${r.reporter}`,
          label: stateName(r.reporter),
          flag: r.reporter,
          value: Math.min(r.coverage, 3),
          colour: balanceColour(r.coverage),
          text: r.coverage > 3 ? `${ratio(r.coverage)} (off the scale)` : ratio(r.coverage),
          evidence: {
            id: `${chain}-${r.reporter}`,
            kicker: `${CHAINS[chain as ChainKey].icon} ${CHAINS[chain as ChainKey].name} · ${LAST}`,
            title: stateName(r.reporter),
            rows: [
              ['Exports', amount(r.exports, unit)],
              ['Imports', amount(r.imports, unit)],
              ['Coverage ratio', ratio(r.coverage)],
            ],
            ranges: { 'Coverage ratio': { value: r.coverage, scale: 'coverage' } },
            note: `${reading(r.coverage)} Member-state figures include goods in transit (the Rotterdam effect).`,
          },
        })),
  }),
  'coverage',
);

/* ---------------------------------------------------------------- 5.1 and 5.3 first state supplier's share */
const CONCENTRATED_ZONE = () => [
  {
    from: THRESHOLDS.concentrated,
    to: 1,
    colour: 'rgba(240, 122, 104, 0.07)',
    label: 'CONCENTRATED ≥ 25%',
    note: 'One state supplies at least 25% of Europe’s imports: our choice.',
  },
];
export const stageTopShareScene = barsScene({
  aria: (u) => `First state supplier's share of each stage, ${LAST}, ${UNIT_NAME[u]}`,
  direction: {
    arrow: '←',
    what: 'smaller first state supplier’s share',
    note: 'Shorter bars: no single state dominates the supply.',
  },
  rows: IMPORT_STAGES.length,
  domain: () => [0, 1],
  ticks: () => [0, 0.25, 0.5, 0.75, 1],
  tick: (v) => `${v * 100}%`,
  zones: CONCENTRATED_ZONE,
  // A member state chosen (DEC-084): its own first state supplier at each stage it imports; a stage under 2% of its
  // imports is a small flow, drawn grey (its share swings on a few shipments).
  items: (unit, _choice, member) => {
    const sc = tradeIn(unit).stage_concentration;
    const shown = IMPORT_STAGES.filter((k) => sc[k]?.[L]);
    const total = shown.reduce((t, k) => t + sc[k][L].imports, 0);
    return shown.map((k): BarItem => {
      const s = sc[k][L];
      const c = stageChain(k);
      const small = !!member && s.imports < SMALL_FLOW * total;
      return {
        id: k,
        image: { kind: 'stage', code: k },
        label: stageName(k),
        sub: `${CHAINS[c].icon} ${CHAINS[c].name}`,
        value: s.top_share,
        colour: small ? '#5d7178' : CHAINS[c].colour,
        text: `${stateName(s.top_state)} ${share(s.top_share)}${small ? ' · small flow' : ''}`,
        textFlag: s.top_state,
        evidence: {
          id: k,
          kicker: `${CHAINS[c].icon} ${CHAINS[c].name} · ${LAST}`,
          title: stageName(k),
          rows: [
            ['First state supplier', `${stateName(s.top_state)} ${share(s.top_share)}`],
            ['Hidden partners', share(s.hidden_share)],
            ['Imports', amount(s.imports, unit)],
            ['Concentration (HHI)', s.hhi.toFixed(3)],
          ],
          ranges: {
            'First state supplier': { value: s.top_share, scale: 'topShare' },
            'Concentration (HHI)': { value: s.hhi, scale: 'hhi' },
          },
          note: small
            ? 'A small flow: under 2% of the imports of the three chains, so its share swings on a few shipments.'
            : isRawStage(k)
              ? 'A raw-material stage mixes products: read them one by one in 5.3.'
              : undefined,
        },
      };
    });
  },
});

export const rawTopShareScene = barsScene({
  aria: (u) => `First state supplier's share of each raw material, ${LAST}, ${UNIT_NAME[u]}`,
  direction: {
    arrow: '←',
    what: 'smaller first state supplier’s share',
    note: 'Shorter bars: no single state dominates the supply.',
  },
  rows: RAW_CODES.length,
  domain: () => [0, 1],
  ticks: () => [0, 0.25, 0.5, 0.75, 1],
  tick: (v) => `${v * 100}%`,
  zones: CONCENTRATED_ZONE,
  items: (unit) =>
    rawCodes(unit)
      .filter((code) => tradeIn(unit).product_suppliers[code]?.by_year[L])
      .sort(
        (a, b) =>
          (tradeIn(unit).production.raw_materials[b].top_share ?? 0) -
          (tradeIn(unit).production.raw_materials[a].top_share ?? 0),
      )
      .map((code): BarItem => {
        const last = tradeIn(unit).product_suppliers[code].by_year[L];
        return {
          id: code,
          image: { kind: 'raw material', code },
          label: productName(code),
          sub: code,
          value: last.top_share,
          colour: stateColour(last.top_state),
          text: `${stateName(last.top_state)} ${share(last.top_share)}`,
          textFlag: last.top_state,
          evidence: {
            id: code,
            kicker: `Raw material · ${LAST}`,
            title: `${productName(code)} (${code})`,
            rows: [
              ['First state supplier', `${stateName(last.top_state)} ${share(last.top_share)}`],
              ['Hidden partners', share(last.hidden_share)],
              ['Imports', amount(last.imports, unit)],
            ],
            ranges: { 'First state supplier': { value: last.top_share, scale: 'topShare' } },
          },
        };
      }),
});

/* ---------------------------------------------------------------- 5.2 and 5.4 suppliers over time */
export const stageSuppliersScene = stackedScene({
  aria: (u) => `Each supplier's share of a stage's imports, ${FIRST}–${LAST}, ${UNIT_NAME[u]}`,
  direction: {
    arrow: '↓',
    what: 'smaller first state supplier’s share',
    note: 'Many colours of similar size: no single state dominates the supply.',
  },
  choices: IMPORT_STAGES.map((k) => ({ id: k, label: `${CHAINS[stageChain(k)].icon} ${stageName(k)}` })),
  data: (unit, k) => tradeIn(unit).supplier_series[k],
  name: supplierName,
  colour: stateColour,
});
export const rawSuppliersScene = stackedScene({
  aria: (u) => `Each supplier's share of a raw material's imports, ${FIRST}–${LAST}, ${UNIT_NAME[u]}`,
  direction: {
    arrow: '↓',
    what: 'smaller first state supplier’s share',
    note: 'Many colours of similar size: no single state dominates the supply.',
  },
  choices: RAW_CODES.map((c) => ({ id: c, label: productName(c) })),
  data: (unit, c) => tradeIn(unit).product_suppliers[c].series,
  name: supplierName,
  colour: stateColour,
});

/* ---------------------------------------------------------------- 6.1 concentration of each chain */
export const hhiScene = linesScene({
  aria: (u) => `Supplier concentration (HHI) of each chain, ${UNIT_NAME[u]}, every year`,
  direction: {
    arrow: '↓',
    what: 'lower concentration (HHI)',
    note: 'A lower line: supply spread among more states.',
  },
  years: YEARS,
  domain: (unit) => [
    0.05,
    Math.max(
      0.36,
      ...CHAIN_KEYS.flatMap((c) => YEARS.map((y) => (tradeIn(unit).chain_hhi[c]?.[String(y)] ?? 0) + 0.03)),
    ),
  ],
  tick: (v) => v.toFixed(2),
  zones: () => [
    {
      from: 0.2,
      to: 1,
      colour: 'rgba(240, 122, 104, 0.08)',
      label: 'HIGHLY CONCENTRATED > 0.20',
      note: 'The European Commission’s bands for the HHI.',
    },
    { from: 0.1, to: 0.2, colour: 'rgba(232, 183, 126, 0.08)', label: 'MODERATELY 0.10–0.20' },
    { from: 0, to: 0.1, colour: 'rgba(127, 224, 176, 0.07)', label: 'NOT CONCENTRATED < 0.10' },
  ],
  end: (v) => v.toFixed(3),
  series: (unit) =>
    CHAIN_KEYS.map((c): Series => ({
      id: c,
      label: CHAINS[c].icon,
      colour: CHAINS[c].colour,
      years: YEARS,
      values: YEARS.map((y) => tradeIn(unit).chain_hhi[c]?.[String(y)] ?? 0),
      evidence: (year, v) => ({
        id: `${c}-${year}`,
        kicker: `${CHAINS[c].icon} ${CHAINS[c].name}`,
        title: `${year}: HHI ${v.toFixed(3)}`,
        rows: [['Concentration (HHI)', v.toFixed(3)]],
        note:
          v > 0.2
            ? 'Highly concentrated (EU bands).'
            : v > 0.1
              ? 'Moderately concentrated.'
              : 'Not concentrated.',
      }),
    })),
});

/* ---------------------------------------------------------------- 6.3 single-state footprint */
const fp = (unit: Unit) => tradeIn(unit).footprint;
export const footprintScene = heatScene({
  aria: (u) => `Each state's share of each stage, ${LAST}, ${UNIT_NAME[u]}`,
  direction: {
    arrow: '↓',
    what: 'smaller shares, at fewer stages',
    note: 'Lighter cells: no state holds a large share at many stages.',
  },
  rowCount: edition.trade.footprint.states.length,
  colCount: edition.trade.footprint.stages.length,
  rows: (unit) => fp(unit).states.map((s) => ({ id: s, label: stateName(s), flag: s })),
  cols: (unit) =>
    fp(unit).stages.map((k) => ({
      id: k,
      label: wrapLines(stageName(k), 13),
      name: stageName(k),
      colour: '#cfe6ea',
      image: { kind: 'stage', code: k },
      group: {
        id: stageChain(k),
        label: `${CHAINS[stageChain(k)].icon} ${CHAINS[stageChain(k)].name}`,
        colour: CHAINS[stageChain(k)].colour,
      },
    })),
  value: (unit, s, k) => {
    const f = fp(unit);
    const i = f.states.indexOf(s);
    const j = f.stages.indexOf(k);
    return i < 0 || j < 0 ? null : f.shares[i][j];
  },
  colour: (v) => `rgba(240, 122, 104, ${Math.min(0.95, 0.06 + v * 1.8)})`,
  text: (v) => (v >= 0.005 ? `${Math.round(v * 100)}%` : '·'),
  evidence: (unit, s, k, v) => ({
    id: `${s}-${k}`,
    kicker: `${CHAINS[stageChain(k)].icon} ${stageName(k)} · ${LAST}`,
    title: stateName(s),
    rows: [[`Share of Europe’s extra-EU imports, ${UNIT_NAME[unit]}`, share(v)]],
    note:
      v >= 0.1
        ? 'At least 10%: this stage counts in the state’s footprint.'
        : 'Under 10%: not counted in the footprint.',
  }),
});

/* ---------------------------------------------------------------- 6.4 the signal: gallium and germanium */
const chinaShare = (unit: Unit, code: string) => {
  const s = tradeIn(unit).product_suppliers[code].series;
  return YEARS.map((y) => s.series.CN?.[s.years.indexOf(y)] ?? 0);
};
export const signalScene = linesScene({
  aria: (u) => `China's share of Europe's imports of gallium and germanium, ${UNIT_NAME[u]}, every year`,
  direction: {
    arrow: '↓',
    what: 'smaller share from China',
    note: 'A lower line: Europe buys less of it from China.',
  },
  years: YEARS,
  domain: () => [0, 1],
  tick: (v) => `${Math.round(v * 100)}%`,
  event: { year: 2023.6, label: 'CHINA’S EXPORT CONTROLS · 1 AUG 2023' },
  end: (v) => share(v, 0),
  series: (unit) =>
    (['81129289', '81129295'] as const).map((code, i): Series => ({
      id: code,
      label: productName(code).split(',')[0],
      colour: i ? '#c6a0f0' : '#f07a68',
      dashed: i === 1,
      years: YEARS,
      values: chinaShare(unit, code),
      evidence: (year, v) => ({
        id: `${code}-${year}`,
        kicker: `${productName(code)} (${code})`,
        title: `${year}: China ${share(v)}`,
        rows: [['China’s share of Europe’s extra-EU imports', share(v)]],
        note: 'China’s export controls from 1 August 2023 (Announcement No. 23 of 2023).',
      }),
    })),
});

/* ---------------------------------------------------------------- 7.1 defence R&T against 2% */
const RT_YEARS = Object.keys(edition.defence_rt.series).map(Number);
export const rtScene = linesScene({
  aria: () => 'Defence research and technology as a share of defence expenditure, EU27, every year',
  direction: {
    arrow: '↑',
    what: 'higher R&T share',
    note: 'The gold line is the 2% target the member states set themselves.',
  },
  years: RT_YEARS,
  domain: () => [0, 0.025],
  tick: (v) => `${(v * 100).toFixed(1)}%`,
  zones: () => [{ from: 0, to: THRESHOLDS.rtTarget, colour: 'rgba(240, 122, 104, 0.05)' }],
  refs: () => [
    {
      value: THRESHOLDS.rtTarget,
      label: 'BENCHMARK 2%',
      note: 'The collective benchmark EU member states set themselves (PESCO).',
      colour: '#f6d77a',
    },
  ],
  end: (v) => share(v, 2),
  series: () => [
    {
      id: 'rt',
      label: '🇪🇺',
      colour: '#97e0e8',
      years: RT_YEARS,
      values: RT_YEARS.map((y) => edition.defence_rt.series[String(y)].share),
      evidence: (year, v) => {
        const s = edition.defence_rt.series[String(year)];
        return {
          id: `rt-${year}`,
          kicker: '🛡️ EU27 defence',
          title: `${year}: ${share(v, 2)}`,
          rows: [
            ['Defence R&T', millions(s.rt_meur)],
            ['Defence expenditure', millions(s.total_meur)],
            ['Share of the 2% target', share(v / THRESHOLDS.rtTarget, 0)],
          ],
          verdict: {
            met: v >= THRESHOLDS.rtTarget,
            text: v >= THRESHOLDS.rtTarget ? '2% target reached' : 'Below the 2% target',
          },
          ranges: { 'Share of the 2% target': { value: v / THRESHOLDS.rtTarget, scale: 'ofTarget' } },
        };
      },
    },
  ],
});

/* ---------------------------------------------------------------- 7.2 defence investment per member state */
const inv = edition.defence_investment_2025;
export const investmentScene = withLegend(
  barsScene({
    aria: () => `Defence investment as a share of defence expenditure, by member state, ${inv.year}`,
    direction: { arrow: '→', what: 'higher investment share', note: '20% is the collective benchmark.' },
    rows: inv.member_states.length,
    domain: () => [0, 0.6],
    ticks: () => [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6],
    tick: (v) => `${Math.round(v * 100)}%`,
    refs: () => [
      { value: inv.benchmark, label: 'BENCHMARK 20%', colour: '#f6d77a', dashed: true },
      { value: inv.eu27.share, label: `EU27 ${share(inv.eu27.share)}`, colour: '#eaf3f4', flag: 'EU' },
    ],
    items: () =>
      [...inv.member_states]
        .sort((a, b) => b.share - a.share)
        .map((m): BarItem => ({
          id: m.member_state,
          label: `${m.member_state}${m.estimated ? ' *' : ''}`,
          flag: codeOfName(m.member_state),
          value: m.share,
          colour: levelColour(m.share, 'investment'),
          text: share(m.share),
          evidence: {
            id: m.member_state,
            kicker: `🛡️ Defence investment · ${inv.year}`,
            title: m.member_state,
            rows: [
              ['Defence investment', millions(m.investment_meur)],
              ['Defence expenditure', millions(m.total_meur)],
              ['Share', share(m.share)],
            ],
            verdict: {
              met: m.share >= inv.benchmark,
              text: m.share >= inv.benchmark ? '20% benchmark reached' : 'Below the 20% benchmark',
            },
            ranges: { Share: { value: m.share, scale: 'investment' } },
            member: codeOfName(m.member_state),
            note: m.estimated ? 'The source estimates this figure.' : undefined,
          },
        })),
  }),
  'investment',
);

/* ---------------------------------------------------------------- 7.3 and 7.4 industrial R&D */
const SECTORS = Object.keys(edition.rd_shares);
const REGIONS: [string, string][] = [
  ['EU', '#f6d77a'],
  ['US', '#7aa7ff'],
  ['China', '#f07a68'],
];
export const rdScene = linesScene({
  aria: () => "Share of the R&D of the world's top 2,000 R&D investors, by region of the head office",
  direction: {
    arrow: '↑',
    what: 'higher EU share',
    note: 'Europe’s share of the R&D of the sector’s 2,000 biggest investors.',
  },
  choices: SECTORS.map((s) => ({ id: s, label: s })),
  years: edition.rd_shares[SECTORS[0]].years,
  // A member state chosen (DEC-084): its own share of the sector's top-2,000 R&D, every year, alone.
  domain: () => {
    const m = dataSource.code();
    if (!m) return [0, 0.6];
    const values = SECTORS.flatMap((x) => Object.values(edition.rd_shares[x].member_states[m]?.share ?? {}));
    return [0, Math.max(0.02, ...values) * 1.3];
  },
  tick: (v) => `${(v * 100).toFixed(v < 0.1 ? 1 : 0)}%`,
  end: (v) => share(v, 1),
  series: (_unit, sector) => {
    const d = edition.rd_shares[sector];
    const m = dataSource.code();
    if (m) {
      const own = d.member_states[m];
      return [
        {
          id: `${sector}-${m}`,
          label: memberName(m),
          colour: '#f6d77a',
          years: d.years,
          values: d.years.map((y) => own?.share[String(y)] ?? 0),
          evidence: (year, v) => ({
            id: `${sector}-${m}-${year}`,
            kicker: `🔬 ${sector} · top 2,000`,
            title: `${memberName(m)} ${year}: ${share(v)}`,
            rows: [
              ['Share of the sector’s top-2,000 R&D', share(v)],
              ['Its firms in the top 2,000', integer(own?.firms[String(year)] ?? 0)],
            ],
            note: 'A company counts in the member state of its head office (the Joint Research Centre’s reclassification).',
          }),
        },
      ];
    }
    return REGIONS.map(([region, colour]): Series => ({
      id: `${sector}-${region}`,
      label: region,
      colour,
      years: d.years,
      values: d.shares[region],
      evidence: (year, v) => ({
        id: `${sector}-${region}-${year}`,
        kicker: `🔬 ${sector} · top 2,000`,
        title: `${region} ${year}: ${share(v)}`,
        rows: [
          ['Share of the sector’s top-2,000 R&D', share(v)],
          ['Companies of the sector in the top 2,000', integer(d.companies[d.years.indexOf(year)])],
        ],
      }),
    }));
  },
});
export const rdMembersScene = barsScene({
  aria: () => "EU member states' shares of the world's top-2,000 R&D, by sector, 2024",
  direction: {
    arrow: '→',
    what: 'more member states carrying it',
    note: 'Shares spread over many member states: the strength does not rest on one or two.',
  },
  choices: SECTORS.map((s) => ({ id: s, label: s })),
  rows: Math.max(...SECTORS.map((s) => Object.keys(edition.rd_shares[s].member_states).length)),
  domain: () => [0, 0.3],
  tick: (v) => `${Math.round(v * 100)}%`,
  items: (_unit, sector) => {
    const d = edition.rd_shares[sector];
    const last = String(d.years[d.years.length - 1]);
    return Object.entries(d.member_states)
      .map(([code, m]) => ({ code, s: m.share[last] ?? 0, firms: m.firms[last] ?? 0 }))
      .filter((m) => m.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((m): BarItem => ({
        id: `${sector}-${m.code}`,
        label: stateName(m.code),
        flag: m.code,
        value: m.s,
        colour: '#f6d77a',
        text: `${share(m.s)} · ${m.firms} firm${m.firms > 1 ? 's' : ''}`,
        evidence: {
          id: `${sector}-${m.code}`,
          kicker: `🔬 ${sector} · ${last}`,
          title: stateName(m.code),
          rows: [
            ['Share of the sector’s top-2,000 R&D', share(m.s)],
            ['Firms in the top 2,000', String(m.firms)],
          ],
          note: 'A company counts in the member state of its head office (the Joint Research Centre’s reclassification).',
        },
      }));
  },
});

/* ---------------------------------------------------------------- 8.1 ranking of the stages */
export const rankingScene = withLegend(
  barsScene({
    aria: (u) => `Stages ranked by their first state supplier's share, ${LAST}, ${UNIT_NAME[u]}`,
    direction: {
      arrow: '←',
      what: 'smaller first state supplier’s share',
      note: 'A shorter bar: no single state dominates the stage’s supply. The colour shows the coverage ratio.',
    },
    rows: edition.trade.priorities.length,
    domain: () => [0, 1],
    ticks: () => [0, 0.25, 0.5, 0.75, 1],
    tick: (v) => `${v * 100}%`,
    zones: CONCENTRATED_ZONE,
    items: (unit) =>
      tradeIn(unit).priorities.map((p, i): BarItem => {
        const balance = tradeIn(unit).production.stages[p.stage] ?? { ratio: 0 };
        return {
          id: p.stage,
          image: { kind: 'stage', code: p.stage },
          label: `${i + 1}. ${stageName(p.stage)}`,
          sub: `${CHAINS[p.chain].icon} ${CHAINS[p.chain].name}`,
          value: p.top_share,
          colour: balanceColour(balance.ratio),
          text: `${stateName(p.top_state)} ${share(p.top_share)} · ${amount(p.value_top_state, unit)}`,
          textFlag: p.top_state,
          evidence: {
            id: p.stage,
            kicker: `Rank ${i + 1} · ${CHAINS[p.chain].icon} ${CHAINS[p.chain].name}`,
            title: stageName(p.stage),
            rows: [
              ['First state supplier', `${stateName(p.top_state)} ${share(p.top_share)}`],
              ['Supplied by the first state supplier', amount(p.value_top_state, unit)],
              ['Coverage ratio', ratio(balance.ratio)],
              ['Concentration (HHI)', p.hhi.toFixed(3)],
            ],
            ranges: {
              'First state supplier': { value: p.top_share, scale: 'topShare' },
              'Coverage ratio': { value: balance.ratio, scale: 'coverage' },
              'Concentration (HHI)': { value: p.hhi, scale: 'hhi' },
            },
            note: reading(balance.ratio),
          },
        };
      }),
  }),
  'coverage',
);
