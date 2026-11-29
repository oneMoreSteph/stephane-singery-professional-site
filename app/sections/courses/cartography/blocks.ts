// The cartography's pages, in reading order: the four blocks of DEC-002, Block 5, What if (DEC-113), and the evidence map. The cartography is an
// independent work with its own place in the portfolio (DEC-030); the Observatory reads it, one watch per block
// (DEC-015). One list: the header pills, the page titles and the links to the Observatory all read it.

export type PageId = 'map' | 'value-chains' | 'independence-test' | 'levers' | 'what-if' | 'evidence-map';

export interface CartographyPage {
  id: PageId;
  /** Address on the site. */
  path: string;
  /** Block number in DEC-002; the evidence map has none. */
  block?: number;
  /** Name in the header pills, also used in the page title. */
  name: string;
  /** Description for search engines and link previews (the standalone page's own). */
  description: string;
  /** The Observatory watch that reads this block (DEC-015). */
  watch?: { lens: string; name: string };
}

export const ROOT = '/courses/cartography';

export const PAGES: CartographyPage[] = [
  {
    id: 'map',
    path: ROOT,
    block: 1,
    name: 'The map',
    description:
      'Block 1 of the systemic cartography, as a live graph: every link between technology needs, critical systems and strategic functions, from the cartography’s mapping tables, enriched and backed by EU texts.',
    watch: { lens: 'dependencies', name: 'Dependencies' },
  },
  {
    id: 'value-chains',
    path: `${ROOT}/value-chains`,
    block: 2,
    name: 'Value chains',
    description:
      'Block 2 of the systemic cartography: who supplies Europe at each step of its value chains and materials, 2015–2025, from Eurostat Comext (the Observatory’s dataset).',
    watch: { lens: 'chokepoints', name: 'Chokepoints' },
  },
  {
    id: 'independence-test',
    path: `${ROOT}/independence-test`,
    block: 3,
    name: 'Independence test',
    description:
      'Block 3 of the systemic cartography: on a world map centred on Europe, two suppliers’ paths from the mine to Europe, and where they meet. Real cases from EU texts and the Observatory’s own data.',
    watch: { lens: 'instrumentalisation', name: 'Instrumentalisation risk' },
  },
  {
    id: 'levers',
    path: `${ROOT}/levers`,
    block: 4,
    name: 'Levers',
    description:
      'Block 4 of the systemic cartography: the levers that reduce Europe’s dependencies, each with where Europe stands today against the EU target.',
    watch: { lens: 'levers', name: 'Levers' },
  },
  {
    id: 'what-if',
    path: `${ROOT}/what-if`,
    block: 5,
    name: 'What if',
    // What if runs on every block: the Observatory's Priorities, which reads them all, is its way back (audit M3).
    watch: { lens: 'priorities', name: 'Priorities' },
    description:
      'Block 5 of the systemic cartography: the cartography as a lineage, from the sellers to the strategic functions. Cut a raw material, a supplier state, a stage or a whole chain, and see what it reaches through the cartography’s links, and who inside the EU already sells it. It traces dependencies from official EU trade data; it never forecasts losses.',
  },
  {
    id: 'evidence-map',
    path: `${ROOT}/evidence-map`,
    name: 'Evidence map',
    description:
      'Stéphane’s systemic cartography of Europe’s technology dependencies and resilience, made more reliable with EU texts: blue where they confirm or add, red where they diverge.',
  },
];

export const pageOf = (id: PageId) => PAGES.find((p) => p.id === id) as CartographyPage;

/** The Observatory's address for the watch that reads a block. */
export const observatoryLink = (lens: string) => `/courses/sovereignty-observatory?lens=${lens}`;
/** A view of the Observatory's Method, with its reading open: where a measure is defined (audit M10 e). */
export const methodLink = (view: string) =>
  `/courses/sovereignty-observatory?lens=method&view=${view}&panel=reading`;
