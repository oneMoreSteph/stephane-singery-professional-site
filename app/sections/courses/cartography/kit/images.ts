// The image of each stage and raw material (DEC-071): a stage drawn as its object in its chain's colour, a raw
// material as its tile in the periodic table. The same drawings and tiles as the Observatory's (Icon.tsx, ELEMENTS in
// constants.ts), copied here because constants.ts loads the whole edition file. Plain SVG, so the engines' HTML and
// their figures show the same image.

const SVG = 'http://www.w3.org/2000/svg';

/** Each stage's object, on the 24-unit grid of the line icons. */
const STAGE_PATHS = {
  ore: 'M7 4h10l4 5-9 12L3 9zM3 9h18M9 4l3 5 3-5M12 9v12M7 4l2 5M17 4l-2 5',
  wafer:
    'M8.5 3.7A9 9 0 1 0 15.5 3.7zM8.5 3.7h7M6.5 8.5h11M5.3 12h13.4M6.5 15.5h11M9 5.5v13.5M12 3.7V21M15 5.5v13.5',
  litho: 'M4 14h16v6H4zM9 3h6l-1.2 6h-3.6zM12 9v5M7.5 17h3M15.5 17h1',
  die: 'M7 7h10v10H7zM10 10h4v4h-4zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  rack: 'M4 3h16v5H4zM4 9.5h16v5H4zM4 16h16v5H4zM7 5.5h1M7 12h1M7 18.5h1M12 5.5h5M12 12h5M12 18.5h5',
  transistor: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18zM3 12h6M9 7v10M9 10l6-4v-3M9 14l6 4v3M13 16.3l2 1.7-2.6.3',
  router:
    'M3 14h18v6H3zM7 17h.5M10.5 17h.5M14 17h4M12 14v-3M9 8.5a4.2 4.2 0 0 1 6 0M6.5 6a7.8 7.8 0 0 1 11 0',
  fibre: 'M3 18c6 0 7-9 13-9M3 14c5 0 6-7 13-7M3 21c7 0 8-10 13-10M18 9a2 2 0 1 0 0 .1',
  rocket:
    'M12 2c3 2.6 4 6.6 4 11l-4 3-4-3c0-4.4 1-8.4 4-11zM8 12l-3 4.5h3.5M16 12l3 4.5h-3.5M12 7.5v2.5M10.3 18.5L12 22l1.7-3.5',
  // a permanent magnet: a horseshoe with its two poles
  magnet: 'M6 4h4v8a2 2 0 0 0 4 0V4h4v8a6 6 0 0 1-12 0zM6 7.5h4M14 7.5h4',
} as const;

/** The stages of the Observatory's chains, by their id in the edition (DEC-071). */
const STAGE_GLYPH: Record<string, keyof typeof STAGE_PATHS> = {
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
  '850511': 'magnet',
};

/** A raw material as the element it is: its symbol and atomic number, by its product code or by its name. */
const ELEMENTS: Record<string, { symbol: string; number: string; name: string }> = {
  '280461': { symbol: 'Si', number: '14', name: 'Silicon' },
  '81129289': { symbol: 'Ga', number: '31', name: 'Gallium' },
  '81129295': { symbol: 'Ge', number: '32', name: 'Germanium' },
  '8108': { symbol: 'Ti', number: '22', name: 'Titanium' },
  '280530': { symbol: 'Ln', number: '57–71', name: 'Rare-earth metals (lanthanides)' },
  '2846': { symbol: 'Ln', number: 'oxides', name: 'Rare-earth compounds' },
  '8105': { symbol: 'Co', number: '27', name: 'Cobalt' },
  '2822': { symbol: 'Co', number: 'oxides', name: 'Cobalt oxides' },
  Nd: { symbol: 'Nd', number: '60', name: 'Neodymium' },
};
const BY_NAME: Record<string, string> = {
  silicon: '280461',
  gallium: '81129289',
  germanium: '81129295',
  titanium: '8108',
  'rare-earth metals': '280530',
  'rare-earth compounds': '2846',
  'rare earths': '280530',
  'unwrought cobalt': '8105',
  cobalt: '8105',
  'cobalt oxides': '2822',
  neodymium: 'Nd',
};

/** The element of a product code or a raw material's name, if it is one. */
export const elementOf = (codeOrName: string) =>
  ELEMENTS[codeOrName] ? codeOrName : BY_NAME[codeOrName.toLowerCase()];

const create = (tag: string, attrs: Record<string, string | number>) => {
  const el = document.createElementNS(SVG, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
};

/** Draws a stage's object into an SVG group, `size` units wide at (x, y) top-left; false when it has no object. */
export function drawStage(
  parent: Element,
  stage: string,
  x: number,
  y: number,
  size: number,
  colour: string,
) {
  const glyph = STAGE_GLYPH[stage];
  if (!glyph) return false;
  const g = create('g', { class: 'carto-stage', transform: `translate(${x} ${y}) scale(${size / 24})` });
  g.setAttribute('style', `color:${colour}`);
  g.append(create('path', { d: STAGE_PATHS[glyph] }));
  parent.append(g);
  return true;
}

/** Draws a raw material's element tile into an SVG group, `size` units wide at (x, y) top-left. */
export function drawElement(parent: Element, codeOrName: string, x: number, y: number, size = 22) {
  const code = elementOf(codeOrName);
  if (!code) return false;
  const e = ELEMENTS[code];
  const g = create('g', { class: 'carto-element', transform: `translate(${x} ${y}) scale(${size / 30})` });
  g.append(create('rect', { x: 1, y: 1, width: 28, height: 28, rx: 5, class: 'carto-element__box' }));
  const n = create('text', { x: 4.5, y: 9.5, class: 'carto-element__number' });
  n.textContent = e.number;
  const s = create('text', { x: 15, y: 23, 'text-anchor': 'middle', class: 'carto-element__symbol' });
  s.textContent = e.symbol;
  g.append(n, s);
  parent.append(g);
  return true;
}

/** A raw material's tile as inline HTML, as high as the text around it. */
export function elementHtml(codeOrName: string) {
  const code = elementOf(codeOrName);
  if (!code) return '';
  const e = ELEMENTS[code];
  return (
    `<svg class="carto-element carto-element--inline" viewBox="0 0 30 30" role="img" aria-label="${e.name}">` +
    `<rect x="1" y="1" width="28" height="28" rx="5" class="carto-element__box"/>` +
    `<text x="4.5" y="9.5" class="carto-element__number">${e.number}</text>` +
    `<text x="15" y="23" text-anchor="middle" class="carto-element__symbol">${e.symbol}</text></svg>`
  );
}

/** A stage's object as inline HTML, in its chain's colour, as high as the text around it. */
export function stageHtml(stage: string, colour: string) {
  const glyph = STAGE_GLYPH[stage];
  return glyph
    ? `<svg class="carto-stage carto-stage--inline" viewBox="0 0 24 24" style="color:${colour}" aria-hidden="true"><path d="${STAGE_PATHS[glyph]}"/></svg>`
    : '';
}
