// The guided tour (DEC-086): a briefing for the EU officials the observatory is built for. It says what the
// observatory is for, how to read a screen, what each of the five watches brings to a decision, in the order to read
// them, and which tools to use next. Each stop drives the cockpit (watch, view, item, panel) so the reader sees what
// the stop explains. Visitor wording, to be validated by Stéphane.
import type { IconName } from '../components/Icon';
import { WATCHES, type WatchId } from '../constants';
import { FIRST, LAST } from '../edition';
import type { LensId } from './model';
import type { Panel } from '../hooks/useCockpitState';

/** A watch's stop carries the watch's own question as its title: one wording per question (audit M10 b). */
const ask = (id: WatchId) => WATCHES.find((w) => w.id === id)?.question ?? '';

/** What every stop drives in the cockpit. */
interface StopBase {
  lens: LensId;
  view: string;
  item?: string;
  panel?: Panel;
  /** Plays the matrix from the first year to the last when the stop opens. */
  play?: boolean;
}

/** The first stop: the welcome card itself, with the tour's controls instead of its two buttons (DEC-165). */
export interface WelcomeStop extends StopBase {
  welcome: true;
}

/** A briefing stop, drawn in the tour card. */
export interface BriefingStop extends StopBase {
  welcome?: never;
  /** Its place in the briefing, shown above the title. */
  beat: string;
  /** The icon of the beat: a watch's own icon for the five watches. */
  glyph: IconName;
  title: string;
  /** What the stop explains, one fact per line. */
  points: { icon: IconName; text: string }[];
  /** What it brings to the reader's decision, in one sentence. */
  brings: string;
  /** Where to look on the screen now. */
  look: string;
  /** Show the key figures of the view (the five watches). */
  figures?: boolean;
  /** The box sits right below the watch tile it presents (the five watches), on a screen wide enough. */
  atTile?: boolean;
}

export type TourStop = WelcomeStop | BriefingStop;

export const TOUR: TourStop[] = [
  // The welcome card opens the tour (DEC-165, Stéphane: "Add also the welcome card as first step of the Tour"), over
  // the main view, as on the first page of a visit.
  { welcome: true, lens: 'priorities', view: '8-2' },
  {
    beat: 'Start here',
    glyph: 'eu',
    title: 'A yearly sovereignty check of Europe’s technology chains',
    lens: 'priorities',
    view: '8-2',
    play: true,
    points: [
      {
        icon: 'question',
        text: 'One question: is Europe’s technological sovereignty strengthening or weakening, and where?',
      },
      {
        icon: 'chip',
        text: 'Three value chains, from raw materials to systems: semiconductors → compute, telecommunications, space.',
      },
      { icon: 'target', text: 'Five watches answer it, each with one fixed measure.' },
      {
        icon: 'cycle',
        text: `One edition a year: official EU data, ${FIRST}–${LAST}, the same rules each time.`,
      },
    ],
    brings:
      'For an analyst in an EU economic-security unit: which dependencies a foreign state could turn against Europe, which to treat first, which lever to recommend.',
    look: `The matrix plays ${FIRST} → ${LAST}: each circle is a stage, each diamond a raw material.`,
  },
  {
    beat: 'Reading the screen',
    glyph: 'eye',
    title: 'Three areas, read the same way everywhere',
    lens: 'dependencies',
    view: '4-1',
    panel: 'reading',
    points: [
      {
        icon: 'traffic',
        text: `Top: the five watches. Each tile gives its latest value and its trend since ${FIRST}.`,
      },
      { icon: 'eye', text: 'Left: the chart of the open watch, with its question and its key figures.' },
      {
        icon: 'bulb',
        text: 'Right: the panel. The priority list, the reading of the chart, the evidence of what you tap.',
      },
      { icon: 'compass', text: 'Right of every question, in green: what is better for Europe.' },
      {
        icon: 'eu',
        text: 'Top bar: EU27 or one member state. Pick one: the figures turn to it, and the comparisons of the 27 light it.',
      },
    ],
    brings: 'Read the watches in order, 1 to 5, then open the Decision board.',
    look: 'Hover any tile, bar or line: a bubble gives its definition and its figures.',
  },
  {
    beat: 'Watch 1 of 5 · Dependencies',
    glyph: 'scale',
    title: ask('dependencies'),
    lens: 'dependencies',
    view: '4-1',
    figures: true,
    atTile: true,
    points: [
      {
        icon: 'scale',
        text: 'Measure: the coverage ratio, exports ÷ imports, in trade with states outside the EU.',
      },
      { icon: 'check', text: 'Above 1, Europe sells more than it buys. Under 0.8, it buys clearly more.' },
      {
        icon: 'ruler',
        text: 'Read it for the three chains, then chain by chain, stage by stage, raw material by raw material.',
      },
    ],
    brings: 'Where Europe relies on others, and where it holds a strength.',
    look: 'The line: the three chains together, every year.',
  },
  {
    beat: 'Watch 2 of 5 · Chokepoints',
    glyph: 'funnel',
    title: ask('chokepoints'),
    lens: 'chokepoints',
    view: '5-1',
    figures: true,
    atTile: true,
    points: [
      {
        icon: 'funnel',
        text: 'Measure: the first state supplier’s share of Europe’s imports, stage by stage.',
      },
      {
        icon: 'warning',
        text: 'From 25%, the supply is concentrated. For a strategic raw material, the EU sets 65% as its cap.',
      },
      { icon: 'cycle', text: 'Then: who supplies each stage over time, and each raw material one by one.' },
    ],
    brings: 'Where a single decision abroad could stop a chain.',
    look: 'Each bar is a stage: the longer it is, the more one state holds.',
  },
  {
    beat: 'Watch 3 of 5 · Instrumentalisation risk',
    glyph: 'mask',
    title: ask('instrumentalisation'),
    lens: 'instrumentalisation',
    view: '6-2',
    figures: true,
    atTile: true,
    points: [
      {
        icon: 'mask',
        text: 'Measure: supplier concentration (HHI), from near 0, many suppliers, to 1, a single one.',
      },
      {
        icon: 'check',
        text: 'Diversification is real when a new first state supplier holds less than the old one.',
      },
      {
        icon: 'globe',
        text: 'The footprint shows the states holding large shares at several stages at once.',
      },
    ],
    brings: 'Whether new suppliers truly reduce the risk, or move it elsewhere.',
    look: `Each chain: its concentration, ${FIRST} → ${LAST}, and who leads its raw materials.`,
  },
  {
    beat: 'Watch 4 of 5 · Levers',
    glyph: 'lever',
    title: ask('levers'),
    lens: 'levers',
    view: '7-1',
    figures: true,
    atTile: true,
    points: [
      {
        icon: 'flask',
        text: 'Defence research and technology, against the 2% target the member states set themselves.',
      },
      { icon: 'building', text: 'Each member state’s defence investment, against the 20% benchmark.' },
      { icon: 'globe', text: 'Europe’s share of the R&D of the world’s 2,000 largest investors.' },
    ],
    brings: 'Whether Europe’s own effort matches its own targets.',
    look: 'The gold line: the 2% target.',
  },
  {
    beat: 'Watch 5 of 5 · Priorities',
    glyph: 'traffic',
    title: ask('priorities'),
    lens: 'priorities',
    view: '8-2',
    item: 'tel_net',
    figures: true,
    atTile: true,
    points: [
      {
        icon: 'target',
        text: 'Each stage and raw material, placed by exposure (up) and coverage ratio (right).',
      },
      { icon: 'traffic', text: 'Four situations: dependency, watch, balanced, strength.' },
      { icon: 'lever', text: 'Each item comes with a suggested lever, based on Europe’s own production.' },
    ],
    brings: 'The ranked list of what to act on first.',
    look: 'The list on the right ranks every item; tap one for its evidence and its lever.',
  },
  {
    beat: 'Decision support',
    glyph: 'flag',
    title: 'The answer of the edition, on one board',
    lens: 'priorities',
    view: '8-2',
    panel: 'decision',
    points: [
      { icon: 'alert', text: 'Act first: the dependencies, each with its lever.' },
      { icon: 'shield', text: 'Protect: the strengths Europe can use as leverage.' },
      { icon: 'eye', text: 'Signals: what moved in this edition.' },
      { icon: 'lever', text: 'Europe’s own effort: the levers year by year, against their targets.' },
      { icon: 'warning', text: 'Limits: what the data cannot say.' },
    ],
    brings: 'The answer of the edition, ready to brief upwards.',
    look: 'Tap a card: its evidence, its path since 2015 and its lever.',
  },
  {
    beat: 'Your tools',
    glyph: 'tools',
    title: 'Brief, compare, check',
    lens: 'priorities',
    view: '8-2',
    panel: 'decision',
    points: [
      { icon: 'flag', text: 'Decision: opens the decision support again, from the top bar.' },
      {
        icon: 'eu',
        text: 'Member state: pick one in the top bar; every figure with member-state data turns to it.',
      },
      { icon: 'euro', text: 'Value or tonnes: one switch for every trade figure.' },
      { icon: 'compass', text: 'Method: the sources, the quality checks and how each measure is computed.' },
      { icon: 'download', text: 'CSV: the priority list, exported as you filtered it.' },
      {
        icon: 'map',
        text: 'Cartography: the five blocks behind the watches; its What if cuts one link and follows the shock.',
      },
    ],
    brings: 'Start each edition with the five tiles, then the decision support.',
    look: 'Each watch’s Reading names the cartography block it reads.',
  },
];
