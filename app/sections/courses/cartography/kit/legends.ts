// Every legend of the cartography folds to one word (DEC-130, Stéphane: "Perfect for the legend button, did you apply it
// everywhere ?"), as the Observatory's charts do (DEC-129): its first item, "Legend" with a key sign, folds it; the
// pointer on it (or the keyboard) shows it whole, and a click keeps it open. One choice for every block during the
// visit, folded by default (DEC-132, Stéphane: "The legend must be collapsed by default everywhere"). The engines write some legends again (Value chains on each redraw): this watches the block
// and gives each legend its button back.
import type { Life } from '../lifecycle';

/** The legends of the blocks: the map's, Value chains', the evidence map's, What if's key. */
const LEGENDS = '.legend, .wi-key';
const KEY_SIGN =
  '<svg class="carto-legend__key" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15.5" r="4"/>' +
  '<path d="M11 12.6 20 3.6M16.6 7l2.6 2.6M14.4 9.2l1.8 1.8"/></svg>';

/** Whether the legends are folded: folded by default; the reader's choice for this visit, on every block. */
let folded = true;

function apply(legend: HTMLElement) {
  legend.classList.add('carto-legend');
  legend.classList.toggle('is-folded', folded);
  let button = legend.querySelector<HTMLButtonElement>(':scope > .carto-legend__fold');
  if (!button) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'carto-legend__fold';
    button.innerHTML = `${KEY_SIGN}Legend`;
    legend.prepend(button);
  }
  button.setAttribute('aria-expanded', String(!folded));
  button.setAttribute('aria-label', folded ? 'Open the legend' : 'Fold the legend');
  // folded, the legend itself shows on hover: no bubble over it
  if (folded) {
    delete button.dataset.tip;
    delete button.dataset.tipNote;
  } else {
    button.dataset.tip = 'Fold the legend';
    button.dataset.tipNote = 'It folds to one word; point at it to read it';
  }
}

/** Gives every legend of the block its fold button, now and each time an engine writes one again. */
export function foldLegends(root: HTMLElement, life: Life) {
  const all = () => root.querySelectorAll<HTMLElement>(LEGENDS).forEach(apply);
  life.on(root, 'click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest('.carto-legend__fold')) return;
    folded = !folded;
    all();
    // Value chains draws its chart above its legend: it measures again.
    if (root.querySelector('#legend')) window.dispatchEvent(new Event('resize'));
  });
  const watch = new MutationObserver(all);
  watch.observe(root, { childList: true, subtree: true });
  life.add(() => watch.disconnect());
  all();
}
