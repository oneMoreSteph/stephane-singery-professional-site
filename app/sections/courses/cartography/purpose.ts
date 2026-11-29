// What each view of the cartography shows, and why it matters: the Observatory's two boxes (Reading panel, DEC-066),
// one sentence each, under each block's question (Stéphane, 26 Nov: "In the dashboard, we have What, Why it matters
// … I want the exact same thing"). A block with several views gives one sentence per view, keyed by the view's id;
// the evidence map gives one pair per step. Visitor wording, to validate by Stéphane.
import { iconSvg } from './kit/icons';
import { esc } from './kit/html';

/** One sentence, or one per view of the block (the first is the view the block opens on). */
export type PerView = string | Record<string, string>;

export interface Purpose {
  shows: PerView;
  why: PerView;
}

export const PURPOSE: Record<'map' | 'value-chains' | 'independence-test' | 'levers' | 'what-if', Purpose> = {
  map: {
    shows: {
      orbit:
        'Every technology need, critical system and strategic function of the cartography, on rings around sovereignty, with the links between them.',
      funnel:
        'The same elements from left to right: each need, the critical systems it feeds, the strategic functions they keep running.',
      tables:
        'The cartography’s two mapping tables: needs to critical systems, and critical systems to strategic functions.',
    },
    why: {
      orbit: 'One picture tells what Europe’s sovereignty rests on, before any trade figure.',
      funnel: 'It follows one need to every strategic function that relies on it.',
      tables: 'Every line of the graph traces back to a row of these tables.',
    },
  },
  'value-chains': {
    shows: {
      supply:
        'Each value chain step by step, from raw materials to the system, with each supplier state’s share of Europe’s imports, 2015 to 2025.',
      materials:
        'Each raw material of the chains, with each supplier state’s share of Europe’s imports, 2015 to 2025.',
    },
    why: 'A dependency sits at one step: the chain shows which step, and which state holds it.',
  },
  'independence-test': {
    shows:
      'Two supplier states on a world map centred on Europe, each with its path from the mine to Europe, and the point where their paths meet.',
    why: 'Where the paths meet, one event cuts both suppliers: it tells real independence from a longer list of suppliers.',
  },
  levers: {
    shows: 'Europe’s value for each lever of resilience, year by year, against the target the EU set itself.',
    why: 'It says which lever is closing its gap, and how far each one still has to go.',
  },
  'what-if': {
    shows:
      'The cartography as a lineage, from the sellers at the left to the strategic functions at the right. Cut any element: the shock runs to the right through its links.',
    why: 'It shows what one missing supplier, material or stage would reach, and who inside the EU already sells it.',
  },
};

/** The evidence map, one pair per step, in the order of its tabs. */
export const EVIDENCE_PURPOSE: Purpose[] = [
  {
    shows:
      'The whole cartography in one scene: needs, critical systems, strategic functions, value chains, independence and levers.',
    why: 'Each element is set against the EU’s own texts: blue where they confirm or add, red where they diverge.',
  },
  {
    shows: 'The end the cartography serves: keeping Europe’s essential functions running.',
    why: 'Every need, system and lever is judged by the functions it keeps running.',
  },
  {
    shows:
      'The seven technology needs, the six critical systems they feed and the six strategic functions those systems support.',
    why: 'It says which strategic function relies on which need, and through which system.',
  },
  {
    shows: 'Each value chain stage by stage, from extraction to the delivered system.',
    why: 'Each stage can hold its own dependency: a secured mine leaves the later stages open.',
  },
  {
    shows: 'The six dimensions that test whether more suppliers bring real independence.',
    why: 'Two suppliers sharing one refiner are one point of failure: the test finds it.',
  },
  {
    shows: 'The cartography’s five levers of resilience, beside the EU’s own tools.',
    why: 'It shows where an EU tool already backs a lever, and where a lever looks further ahead.',
  },
];

export type PurposeKey = 'shows' | 'why';

/** The two titles, the Observatory's words and icons. */
export const PURPOSE_TITLES = [
  { key: 'shows', icon: 'eye', label: 'What it shows' },
  { key: 'why', icon: 'key', label: 'Why it matters' },
] as const satisfies readonly { key: PurposeKey; icon: 'eye' | 'key'; label: string }[];

/** The sentence of the view on screen (the first view's when none is pressed yet). */
export const pick = (v: PerView, view: string | null) =>
  typeof v === 'string' ? v : ((view && v[view]) ?? Object.values(v)[0]);

/** The two titles as HTML, for the engines (the evidence map, one pair per step); the React card draws the same. A tap
 *  opens the sentence under the titles (purposeClick). */
export function purposeHtml(p: Purpose) {
  const titles = PURPOSE_TITLES.map(
    (t) =>
      `<button type="button" class="carto-purpose__title" aria-expanded="false" data-key="${t.key}" data-tip="${t.label}" data-tip-note="${esc(pick(p[t.key], null))}">${iconSvg(t.icon)}${t.label}</button>`,
  ).join('');
  return `<div class="carto-purpose">${titles}<div class="carto-purpose__text" aria-live="polite" inert></div></div>`;
}

/** A tap on a title of purposeHtml opens its sentence; a second tap closes it. Returns whether it handled the click. */
export function purposeClick(e: Event) {
  const title = (e.target as Element | null)?.closest<HTMLElement>('.carto-purpose__title');
  const box = title?.closest<HTMLElement>('.carto-purpose');
  if (!title || !box) return false;
  const text = box.querySelector<HTMLElement>('.carto-purpose__text');
  const opening = title.getAttribute('aria-expanded') !== 'true';
  box.querySelectorAll('.carto-purpose__title').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  title.setAttribute('aria-expanded', String(opening));
  if (text) {
    if (opening) text.textContent = title.dataset.tipNote ?? '';
    text.inert = !opening;
  }
  box.classList.toggle('is-open', opening);
  return true;
}
