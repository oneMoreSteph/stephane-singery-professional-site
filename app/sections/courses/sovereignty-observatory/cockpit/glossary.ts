// The terms of the Observatory, each explained once in one line, for the hover bubbles (monkey proof: one name, one
// meaning). A figure's label is matched to the term it uses.

const TERMS: [RegExp, string][] = [
  [
    /exports ÷ imports|coverage|\bC\b/i,
    'Coverage ratio: what Europe sells to non-EU countries ÷ what it buys from them. Above 1, it sells more.',
  ],
  [
    /first (state|supplier)|top-state|S_top/i,
    'First state supplier’s share: the share of Europe’s imports that comes from the non-EU state it buys the most from. 25% or more = concentrated (our choice).',
  ],
  [
    /state suppliers ≥ 1%/i,
    'State suppliers ≥ 1%: the non-EU states that each supply at least 1% of Europe’s imports of a chain (our choice). More of them looks like diversification.',
  ],
  [
    /HHI|concentration/i,
    'Supplier concentration: the sum of each supplier state’s squared share. Above 0.20 = highly concentrated (EU bands).',
  ],
  [
    /65%|CRMA|cap/i,
    'The EU’s own cap: no more than 65% of a strategic raw material from one third country (CRMA, Art. 5).',
  ],
  [
    /R&T/i,
    'Defence research and technology, as a share of defence spending. EU member states set themselves 2%.',
  ],
  [
    /investment|invested/i,
    'Defence investment: equipment and defence R&D, as a share of defence spending. EDA benchmark: 20%.',
  ],
  [
    /apparent/i,
    'Only apparent: concentration fell, yet the same state, or a stronger one, still leads the raw materials.',
  ],
  [
    /stages? ≥ 10%|footprint/i,
    'Footprint: the stages where one state supplies at least 10% of Europe’s imports.',
  ],
  [/top 2,000|R&D/i, 'Share of the R&D spent by the world’s 2,000 biggest R&D investors, by home region.'],
  [/dependenc/i, 'Dependency: Europe buys more than it sells, and one state supplies at least 25%.'],
  [/watch/i, 'Watch: Europe buys more than it sells, but supply is spread.'],
  [/balanced/i, 'Balanced: exports and imports within 0.8 to 1.2.'],
  [/strength|sell more/i, 'Strength: Europe sells at least 1.2 times what it buys.'],
  [/buy more/i, 'Europe buys more than it sells (coverage ratio under 0.8).'],
  [/imports/i, 'What Europe buys from countries outside the EU (extra-EU), by value or by weight.'],
];

/** The one-line meaning of the term a label uses, if it uses one. */
export const explain = (label: string) => TERMS.find(([re]) => re.test(label))?.[1];

/** What a coloured figure means for Europe. */
export const toneNote = (tone?: 'good' | 'bad' | 'warn' | 'flat') =>
  tone === 'good'
    ? 'Good for Europe’s sovereignty'
    : tone === 'bad'
      ? 'Bad for Europe’s sovereignty'
      : tone === 'warn'
        ? 'Between the thresholds: to watch'
        : undefined;

/* ---------------------------------------------------------------- concepts: what each idea is, and why it matters */
export type ConceptId =
  | 'chain'
  | 'stage'
  | 'extraEU'
  | 'coverage'
  | 'topShare'
  | 'chokepoint'
  | 'hhi'
  | 'apparent'
  | 'footprint'
  | 'situation'
  | 'mark'
  | 'lever'
  | 'rt'
  | 'investment'
  | 'rdShare'
  | 'unit';

export interface Concept {
  name: string;
  what: string;
  why: string;
  /** The view of the cockpit that illustrates it, when there is one. */
  view?: string;
}

export const CONCEPTS: Record<ConceptId, Concept> = {
  chain: {
    name: 'Value chain',
    what: 'The path from raw materials to a system Europe relies on. The Observatory follows three: semiconductors → compute, telecommunications, space.',
    why: 'A chain is only as sovereign as its most exposed stage.',
    view: '1-3',
  },
  stage: {
    name: 'Stage',
    what: 'One step of a chain (raw materials, wafers, chips, servers…), measured as a set of official product codes.',
    why: 'Dependencies sit at a stage, not at the level of a whole chain.',
    view: '1-4',
  },
  extraEU: {
    name: 'Extra-EU trade',
    what: 'Trade with countries outside the EU; trade between member states is left out.',
    why: 'Sovereignty is about what Europe gets from the rest of the world.',
    view: '1-1',
  },
  coverage: {
    name: 'Coverage ratio',
    what: 'Exports ÷ imports. Above 1 Europe sells more than it buys; under 0.8 it buys more (our threshold).',
    why: 'It says whether Europe holds a strength or a gap.',
    view: '3-1',
  },
  topShare: {
    name: 'First state supplier’s share',
    what: 'The share of Europe’s imports that comes from the non-EU state it buys the most from. 25% or more = concentrated (our choice).',
    why: 'The higher it is, the more one state could use the supply as pressure.',
    view: '3-2',
  },
  chokepoint: {
    name: 'Chokepoint',
    what: 'A stage where one state supplies a large share of Europe’s imports.',
    why: 'If that state stops or restricts supply, the whole chain is exposed.',
    view: '5-1',
  },
  hhi: {
    name: 'Concentration (HHI)',
    what: 'The sum of every supplier state’s squared share, from 0 to 1. Above 0.20 = highly concentrated (European Commission bands).',
    why: 'A few large suppliers are easier to cut off than many small ones.',
    view: '3-3',
  },
  apparent: {
    name: 'Apparent diversification',
    what: 'Concentration falls, yet the same state, or a stronger one, still leads the raw materials.',
    why: 'The dependency has moved, not shrunk.',
    view: '6-2',
  },
  footprint: {
    name: 'Footprint',
    what: 'The stages where one state supplies at least 10% of Europe’s imports.',
    why: 'A state present at many stages could act on several systems at once.',
    view: '6-3',
  },
  situation: {
    name: 'Situation',
    what: 'Where an item stands once its first state supplier’s share and its coverage ratio are read together: dependency, watch, balanced or strength.',
    why: 'It says where to act first.',
    view: '8-2',
  },
  mark: {
    name: 'Production mark',
    what: 'Whether Europe produces the item itself, from one official EU fact: at scale, some, or little or none.',
    why: 'A trade deficit is not a production gap: the mark decides the lever.',
  },
  // One definition for both projects (audit M10 a): the cartography's five levers, read by its chips too.
  lever: {
    name: 'Lever of resilience',
    what: 'One of the cartography’s five: internal production, independent alternatives to internal production, independent alternatives to external production, secured access to primary resources, secured external supply chains.',
    why: 'Each situation calls for a different lever. The levers are complementary, not exclusive.',
    view: '8-2',
  },
  rt: {
    name: 'Defence R&T',
    what: 'Defence research and technology, as a share of defence spending. The member states’ collective benchmark is 2%.',
    why: 'It builds tomorrow’s capability to decide for itself.',
    view: '7-1',
  },
  investment: {
    name: 'Defence investment',
    what: 'Equipment and defence R&D, as a share of defence spending. The EDA benchmark is 20%.',
    why: 'It turns budgets into capability.',
    view: '7-2',
  },
  rdShare: {
    name: 'Share of the top 2,000 R&D',
    what: 'The share of the R&D spent by the world’s 2,000 biggest R&D investors that firms of a region carry.',
    why: 'Who funds research today owns tomorrow’s technology.',
    view: '7-3',
  },
  unit: {
    name: '€ or tonnes',
    what: 'Every trade figure exists by value (euros) and by weight (tonnes); the switch at the top changes all of them.',
    why: 'Euros favour expensive goods, tonnes heavy ones: a dependency can show in one and not the other.',
  },
};

/* ---------------------------------------------------------------- symbols: every letter of a formula, defined once
   Each formula is typeset as mathematics; each of its symbols carries a key (\sym{key}{…}) and shows this name and
   meaning in a bubble on hover. One key, one meaning, in every view. */
export interface SymbolDef {
  name: string;
  what: string;
}

export const SYMBOLS: Record<string, SymbolDef> = {
  C: {
    name: 'Coverage ratio',
    what: 'Exports ÷ imports. Under 0.8 Europe buys more; from 1.2 it sells more (our thresholds).',
  },
  X: { name: 'Exports', what: 'What Europe sells to non-EU countries, in € or in tonnes.' },
  M: {
    name: 'Imports',
    what: 'What Europe buys from non-EU countries, in the same unit, hidden partners included.',
  },
  k: { name: 'Supplier state k', what: 'Any non-EU state Europe buys from.' },
  Mk: { name: 'Imports from state k', what: 'What Europe buys from the non-EU state k.' },
  max: { name: 'The largest', what: 'The largest value, over every supplier state k.' },
  Stop: {
    name: 'First state supplier’s share',
    what: 'The share of Europe’s imports that comes from the non-EU state it buys the most from. From 25%: concentrated (our choice).',
  },
  HHI: {
    name: 'Concentration (HHI)',
    what: 'From near 0 (many small suppliers) to 1 (one single supplier). Above 0.20: highly concentrated (EU bands).',
  },
  sum: { name: 'Sum over the supplier states', what: 'Add up over every supplier state k.' },
  sk: { name: 'Share of state k', what: 'Its imports ÷ the imports from all identified states.' },
  sumj: {
    name: 'Sum over the identified states',
    what: 'Every supplier state whose name is published; hidden partners are left out.',
  },
  Mj: { name: 'Imports from state j', what: 'What Europe buys from the identified state j.' },
  HHIc: {
    name: 'Concentration of a chain',
    what: 'The HHI of its stages, each weighted by the stage’s imports.',
  },
  sumi: { name: 'Sum over the stages', what: 'Add up over every stage i of the chain.' },
  HHIi: { name: 'Concentration of stage i', what: 'The HHI of one stage of the chain.' },
  Mi: { name: 'Imports of stage i', what: 'Its extra-EU imports: the weight of the stage in its chain.' },
  apparent: {
    name: 'Apparent diversification',
    what: 'Concentration fell, yet the same state, or a stronger one, still leads the raw materials.',
  },
  iff: { name: 'Exactly when', what: 'The left side is true when, and only when, the right side is.' },
  and: { name: 'And', what: 'Both conditions must hold.' },
  or: { name: 'Or', what: 'At least one of the two must hold.' },
  kstar: {
    name: 'First state supplier at the raw materials',
    what: 'The state Europe buys the most of the chain’s raw materials from, that year.',
  },
  Sraw: {
    name: 'First state supplier’s share at the raw materials',
    what: 'That state’s share of the chain’s raw-material imports, that year.',
  },
  Nk: {
    name: 'Footprint of state k',
    what: 'The number of stages where state k supplies at least 10% of Europe’s imports.',
  },
  count: { name: 'Number of', what: 'How many stages the set holds.' },
  i: { name: 'Stage i', what: 'One stage of a chain.' },
  ski: { name: 'Share of state k at stage i', what: 'What state k supplies ÷ Europe’s imports of stage i.' },
  R: {
    name: 'Defence R&T share',
    what: 'Defence research and technology ÷ defence expenditure, member states together.',
  },
  T: {
    name: 'Defence R&T',
    what: 'Defence research and technology, € million: the research done before a specific weapon system is designed.',
  },
  D: { name: 'Defence expenditure', what: 'Total defence spending, € million.' },
  Rstar: {
    name: 'R&T benchmark',
    what: '2% of defence expenditure, set by the EU member states themselves.',
  },
  gap: { name: 'Gap', what: 'What reaching 2% would cost each year, € million.' },
  I: {
    name: 'Defence investment share',
    what: 'Defence investment ÷ defence expenditure, per member state.',
  },
  V: { name: 'Defence investment', what: 'Equipment procurement + defence R&D, € million.' },
  Istar: {
    name: 'Investment benchmark',
    what: '20% of defence expenditure: the collective benchmark (PESCO).',
  },
  E: { name: 'Europe’s R&D share', what: 'The share of the sector’s top-2,000 R&D that EU firms carry.' },
  f: { name: 'Firm f', what: 'One of the world’s 2,000 biggest R&D investors in the sector.' },
  RDf: { name: 'R&D of firm f', what: 'What firm f spends on R&D, € million.' },
  EU: {
    name: 'EU firms',
    what: 'Firms whose head office is in an EU member state (the Joint Research Centre’s reclassification).',
  },
  top: { name: 'Top 2,000', what: 'The world’s 2,000 biggest R&D investors of the sector.' },
  situation: {
    name: 'Situation',
    what: 'Where an item stands, read from its coverage ratio and its first state supplier’s share.',
  },
  dep: { name: 'Dependency', what: 'Europe buys more than it sells, and one state supplies at least 25%.' },
  watch: { name: 'Watch', what: 'Europe buys more than it sells, but supply is spread.' },
  bal: { name: 'Balanced', what: 'Exports and imports within 0.8 to 1.2.' },
  str: { name: 'Strength', what: 'Europe sells at least 1.2 times what it buys.' },
  lever: { name: 'Lever', what: 'What Europe can do, read from the situation and the production mark.' },
  mark: {
    name: 'Production mark',
    what: 'Whether Europe produces the item: at scale, some of it, or little or none (official EU facts).',
  },
  none: { name: 'Little or none', what: 'Europe produces little or none of it.' },
  protect: { name: 'Protect', what: 'Protect it, and use it as leverage.' },
  case: { name: 'Case by case', what: 'Balanced: each item is read on its own.' },
  L1: { name: 'Lever 1 · internal production', what: 'Buy from European producers, or grow their output.' },
  L3: {
    name: 'Lever 3 · independent alternatives to external production',
    what: 'For a stage Europe hardly produces.',
  },
  L4: {
    name: 'Lever 4 · secured access to primary resources',
    what: 'For a raw material Europe hardly produces.',
  },
  L5: { name: 'Lever 5 · secured external supply', what: 'Spread and secure what Europe must still buy.' },
};
