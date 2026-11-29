// The guided tour of the cartography, as on the Observatory (DEC-086): what the cartography is for, how to read a
// block, each block in reading order, the evidence map, then the tools. Each stop opens its page, so the reader sees
// what the stop explains. Visitor wording, to be validated by Stéphane.
import type { PageId } from '../blocks';
import type { TourIconName } from './icons';

export interface TourStop {
  /** Its place in the briefing, shown above the title. */
  beat: string;
  /** The icon of the beat. */
  glyph: TourIconName;
  title: string;
  /** The page the stop opens. */
  page: PageId;
  /** What the stop explains, one fact per line. */
  points: { icon: TourIconName; text: string }[];
  /** What it brings to the reader, in one sentence. */
  brings: string;
  /** Where to look on the screen now. */
  look: string;
  /** Show the block's key figures (the four blocks). */
  figures?: boolean;
}

export const STOPS: TourStop[] = [
  {
    beat: 'Start here',
    glyph: 'eu',
    title: 'What Europe’s sovereignty rests on, from its needs to its levers',
    page: 'map',
    points: [
      {
        icon: 'question',
        text: 'One question: what does Europe’s technological sovereignty rest on, and where can it break?',
      },
      {
        icon: 'target',
        text: 'Five blocks answer it, in reading order: the map, the value chains, the independence test, the levers, then What if, which runs on them.',
      },
      { icon: 'search', text: 'Every link rests on an official EU text.' },
      { icon: 'scale', text: 'Every figure comes from EU trade data, 2015–2025.' },
    ],
    brings: 'The backbone the Observatory reads: what it measures, and why each measure matters.',
    look: 'The rings: the needs outside, sovereignty at the centre.',
  },
  {
    beat: 'Reading the screen',
    glyph: 'eye',
    title: 'Every block reads the same way',
    page: 'map',
    points: [
      {
        icon: 'question',
        text: 'Top left: the question, what it shows and why it matters. The arrow beside it brings the key figures, the key and the concepts.',
      },
      { icon: 'target', text: 'Top right: the five blocks, the evidence map and the Observatory.' },
      { icon: 'bulb', text: 'Tap a mark: the panel opens with its reading and its sources.' },
      {
        icon: 'search',
        text: 'Hover a mark, a chip or a button: a bubble gives its meaning and its figures.',
      },
    ],
    brings: 'Read the blocks in order, 1 to 5, then check a link in the evidence map.',
    look: 'Escape or a double click brings the whole view back.',
  },
  {
    beat: 'Block 1 of 5 · The map',
    glyph: 'target',
    title: 'What does Europe’s sovereignty depend on?',
    page: 'map',
    figures: true,
    points: [
      {
        icon: 'target',
        text: 'Outer ring → centre: technology needs feed critical systems, systems carry strategic functions.',
      },
      { icon: 'link', text: 'Each line is a dependency, from the cartography or from an official EU text.' },
      { icon: 'cycle', text: 'Rings, Flow and Tables show the same links three ways.' },
    ],
    brings: 'Which needs, once cut, stop a function Europe must keep running.',
    look: 'Tap a circle: its links light up and the panel gives their sources.',
  },
  {
    beat: 'Block 2 of 5 · Value chains',
    glyph: 'link',
    title: 'Who holds each step of the chain?',
    page: 'value-chains',
    figures: true,
    points: [
      {
        icon: 'link',
        text: 'Left → right: raw materials → system, for semiconductors → compute, telecommunications and space.',
      },
      { icon: 'flag', text: 'Each band is one state’s share of Europe’s imports at that step.' },
      {
        icon: 'scale',
        text: 'Under each step: Europe’s coverage ratio, exports ÷ imports, in the colour of its range.',
      },
      { icon: 'play', text: 'Play 2015 → 2025, or open Materials for each raw material.' },
    ],
    brings: 'At which step one state holds the supply, and where Europe holds a strength.',
    look: 'Tap a step: its suppliers, its figures and its sources.',
  },
  {
    beat: 'Block 3 of 5 · Independence test',
    glyph: 'globe',
    title: 'Two suppliers, one weak point?',
    page: 'independence-test',
    figures: true,
    points: [
      { icon: 'globe', text: 'Two supply paths, A and B, from the mine to Europe.' },
      { icon: 'warning', text: 'A red ring marks where they meet: one event there cuts both.' },
      {
        icon: 'search',
        text: 'Nine layers to check: the same mine, producer, law, port or power supply.',
      },
      { icon: 'play', text: 'Play a scenario: a real event, and whether Europe is still supplied.' },
    ],
    brings: 'Whether a second supplier truly lowers the risk.',
    look: 'Tap a layer under the globe: the globe turns to the sites it concerns.',
  },
  {
    beat: 'Block 4 of 5 · Levers',
    glyph: 'lever',
    title: 'Is Europe getting closer to its own targets?',
    page: 'levers',
    figures: true,
    points: [
      {
        icon: 'lever',
        text: 'Five levers of resilience, from internal production to secured external supply chains.',
      },
      {
        icon: 'target',
        text: 'One lane per measure: Europe year by year, against its EU target or benchmark.',
      },
      { icon: 'check', text: 'Up = closer. The gap left today takes its range colour, red to green.' },
    ],
    brings: 'Which lever brings Europe closer to its targets, and which one lags.',
    look: 'Tap a lane: its target, its source and the pace still needed by 2030.',
  },
  {
    beat: 'Block 5 of 5 · What if',
    glyph: 'warning',
    title: 'What if a link is missing?',
    page: 'what-if',
    figures: true,
    points: [
      {
        icon: 'globe',
        text: 'One lineage, left to right: the sellers, the raw materials and stages, the chains, the systems, the functions.',
      },
      {
        icon: 'target',
        text: 'Pick an element, then Cut: a raw material, a supplier state, a stage or a whole chain. Add more cuts.',
      },
      {
        icon: 'warning',
        text: 'The shock runs to the right through the cartography’s links, column by column, to the functions.',
      },
      {
        icon: 'search',
        text: 'Under the lineage, the impact by angle: geography, function, chain and time. It never forecasts a loss.',
      },
    ],
    brings: 'Where a missing link would be felt, and who inside the EU already sells it.',
    look: 'Cut China, then open the Geography angle: the member states most exposed are lit.',
  },
  {
    beat: 'Evidence map',
    glyph: 'map',
    title: 'Every link, back to its EU text',
    page: 'evidence-map',
    points: [
      { icon: 'map', text: 'The cartography, step by step, with the EU texts that back it.' },
      {
        icon: 'check',
        text: 'Blue where the texts confirm or add, red where they diverge, gold for the cartography’s positions.',
      },
      { icon: 'search', text: 'Each element opens its passage and its source.' },
    ],
    brings: 'Every claim of the cartography can be checked at its source.',
    look: 'The highlight lights one element every 2 seconds; pause it to read.',
  },
  {
    beat: 'Your tools',
    glyph: 'tools',
    title: 'Explore, check, measure',
    page: 'map',
    points: [
      { icon: 'target', text: 'Blocks: the five pills, top right, in reading order.' },
      { icon: 'map', text: 'Evidence map: the EU text behind each link.' },
      {
        icon: 'scale',
        text: 'Observatory →: the yearly measures of the same chains, by the watch that reads the block.',
      },
      { icon: 'bulb', text: 'Concepts: each chip gives its definition and opens the page that shows it.' },
    ],
    brings: 'Start with Block 1, then open the Observatory for this edition’s figures.',
    look: 'The Tour button, top right, starts this tour again.',
  },
];
