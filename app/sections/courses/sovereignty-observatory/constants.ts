// Names, colours and rules of the Observatory, defined once and used by every view (monkey proof: one name per thing).
import { edition, type ChainKey, type Situation } from './edition';
import type { IconName } from './components/Icon';

/** One icon and one colour per chain (DEC-033), tuned for the site's dark field. */
/** `icon` is the chain's token in texts (drawn as its line icon); `glyph` names that icon for the drawings. */
export const CHAINS: Record<ChainKey, { icon: string; glyph: IconName; name: string; colour: string }> = {
  semis: { icon: '💻', glyph: 'chip', name: 'Semiconductors → compute', colour: '#7aa7ff' },
  telecom: { icon: '📡', glyph: 'antenna', name: 'Telecommunications', colour: '#5fd0dc' },
  space: { icon: '🛰️', glyph: 'satellite', name: 'Space', colour: '#b9a4f5' },
};
export const CHAIN_KEYS = Object.keys(CHAINS) as ChainKey[];

/** The four situations of the exposure × coverage matrix (DEC-036): circles mean only these (DEC-049). */
export const SITUATIONS: Record<
  Situation,
  { short: string; colour: string; order: number; meaning: string }
> = {
  '🔴 Dependency': {
    short: 'Dependency',
    colour: '#f07a68',
    order: 0,
    meaning: 'Europe buys more than it sells, and one state supplies at least 25%',
  },
  '🟠 Watch': {
    short: 'Watch',
    colour: '#e8b77e',
    order: 1,
    meaning: 'Europe buys more than it sells; supply is spread',
  },
  '⚪ Balanced': {
    short: 'Balanced',
    colour: '#9aaeb6',
    order: 2,
    meaning: 'exports and imports within 0.8–1.2',
  },
  '🟢 Strength': {
    short: 'Strength',
    colour: '#7fe0b0',
    order: 3,
    meaning: 'Europe sells at least 1.2 times what it buys',
  },
};
export const SITUATION_KEYS = Object.keys(SITUATIONS) as Situation[];

/** Reading thresholds, our choice (DEC-035, DEC-037), and the reference bands and targets (DEC-044, PESCO). */
export const THRESHOLDS = {
  buysMore: 0.8,
  sellsMore: 1.2,
  concentrated: 0.25,
  hhiModerate: 0.1,
  hhiHigh: 0.2,
  rtTarget: edition.defence_rt.target,
  investmentBenchmark: edition.defence_investment_2025.benchmark,
};

/** The five watches of the Observatory, one part each, in reading order. */
export const WATCHES = [
  {
    id: 'dependencies',
    part: 2,
    icon: '⚖️',
    glyph: 'scale',
    name: 'Dependencies',
    block: 'Block 1',
    question: 'Does Europe sell as much as it buys?',
  },
  {
    id: 'chokepoints',
    part: 3,
    icon: '🔗',
    glyph: 'funnel',
    name: 'Chokepoints',
    block: 'Block 2',
    question: 'At which stage is Europe most exposed, and for which product?',
  },
  {
    id: 'instrumentalisation',
    part: 4,
    icon: '🎭',
    glyph: 'mask',
    name: 'Instrumentalisation risk',
    block: 'Block 3',
    question: 'Which single state, and is diversification real?',
  },
  {
    id: 'levers',
    part: 5,
    icon: '🏗️',
    glyph: 'lever',
    name: 'Levers',
    block: 'Block 4',
    question: 'Is Europe building the capacity to decide for itself?',
  },
  {
    id: 'priorities',
    part: 6,
    icon: '🚦',
    glyph: 'traffic',
    name: 'Priorities',
    block: 'All blocks',
    question: 'Where must Europe act first, and with which lever?',
  },
] as const;
export type WatchId = (typeof WATCHES)[number]['id'];

/** Stage names, always read as "chain · stage". */
export const stageName = (key: string) => edition.trade.stages[key].name;
export const stageChain = (key: string) => edition.trade.stages[key].chain;
export const stageLabel = (key: string) => `${CHAINS[stageChain(key)].icon} ${stageName(key)}`;

/** Names instead of codes: states and products (Eurostat labels, with two shortened). */
const STATE_FIX: Record<string, string> = { KR: 'South Korea', IE: 'Ireland' };
export const stateName = (code: string | null | undefined) =>
  code ? (STATE_FIX[code] ?? edition.labels.partners[code] ?? code) : '—';
export const productName = (code: string) => edition.labels.products_short[code] ?? code;

/** The chains that use each raw material, in chain order. */
export const RAW_CHAINS: Record<string, ChainKey[]> = Object.fromEntries(
  Object.keys(edition.trade.production.raw_materials).map((code) => [
    code,
    CHAIN_KEYS.filter((c) =>
      edition.chains[c].stages.some((s) => edition.trade.stages[s].codes.includes(code)),
    ),
  ]),
);

/** Raw-material stages are read product by product (DEC-036): the matrix replaces them by their raw materials. */
export const isRawStage = (key: string) => edition.trade.stages[key].block2.startsWith('Extraction');

/** One colour per supplier state across every scene, so a state is recognised at a glance. */
const STATE_COLOURS: Record<string, string> = {
  CN: '#f07a68',
  US: '#7aa7ff',
  TW: '#e8b77e',
  JP: '#e5b0ca',
  KR: '#75d3ae',
  MY: '#c6a0f0',
  VN: '#d8a775',
  GB: '#9ba5ed',
  CA: '#8fd0c4',
  RU: '#d97a9c',
  NO: '#a9e7f1',
  Others: '#3d5a66',
  Undisclosed: '#6f8f99',
};
const EXTRA = ['#b8c6cf', '#9fd38c', '#e0c36a', '#c79bd8', '#86b6d8', '#d8b4a0'];
export const stateColour = (code: string) =>
  STATE_COLOURS[code] ?? EXTRA[[...code].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % EXTRA.length];
/** Names for the two grouped series of the supplier charts. */
export const supplierName = (code: string) =>
  code === 'Others' ? 'Other states' : code === 'Undisclosed' ? 'Hidden partners' : stateName(code);

/* ---------------------------------------------------------------- the image of each stage and raw material (DEC-071)
   A stage is drawn as its object (a wafer, a router, a launcher…); a raw material as its tile in the periodic table. */
export const STAGE_GLYPH: Record<string, IconName> = {
  semis_up: 'ore',
  semis_wafer: 'wafer',
  semis_equip: 'litho',
  semis_ic: 'die',
  semis_server: 'rack',
  tel_up: 'ore',
  tel_comp: 'transistor',
  tel_net: 'router',
  tel_fibre: 'fibre',
  space_up: 'ore',
  space_sys: 'rocket',
};

/** A raw material as the element it is: its symbol and atomic number (rare earths: the lanthanides, Ln, 57–71). */
export const ELEMENTS: Record<string, { symbol: string; number: string; name: string }> = {
  '280461': { symbol: 'Si', number: '14', name: 'Silicon' },
  '81129289': { symbol: 'Ga', number: '31', name: 'Gallium' },
  '81129295': { symbol: 'Ge', number: '32', name: 'Germanium' },
  '8108': { symbol: 'Ti', number: '22', name: 'Titanium' },
  '280530': { symbol: 'Ln', number: '57–71', name: 'Rare-earth metals (lanthanides)' },
  '2846': { symbol: 'Ln', number: 'oxides', name: 'Rare-earth compounds' },
};
