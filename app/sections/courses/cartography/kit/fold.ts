// Secondary information folded (DEC-061): in every detail panel of the cartography, the sections that back or source
// the reading (its EU texts, its source, the instruments behind it, what the Observatory can measure) open on a
// click, under a chevron. The engines write their panels as HTML; this watches the panel body and folds those
// sections each time it is written, so every block follows the rule without its own code.
import type { Life } from '../lifecycle';

/** The headings of the sections that are secondary to the reading. */
const SECONDARY = /^(source|official eu texts?|eu instruments behind it|can the observatory see it)/i;

function fold(body: HTMLElement) {
  [...body.querySelectorAll('h3')].forEach((h3) => {
    if (h3.parentElement?.tagName === 'SUMMARY' || !SECONDARY.test((h3.textContent ?? '').trim())) return;
    const details = document.createElement('details');
    details.className = 'carto-fold';
    const summary = document.createElement('summary');
    summary.innerHTML = h3.innerHTML;
    details.append(summary);
    // the section runs to the next heading
    let next = h3.nextSibling;
    while (next && !(next instanceof HTMLHeadingElement)) {
      const move = next;
      next = next.nextSibling;
      details.append(move);
    }
    h3.replaceWith(details);
  });
}

/** Folds the secondary sections of the panel body each time an engine writes it. */
export function foldPanels(root: HTMLElement, life: Life) {
  const body = root.querySelector<HTMLElement>('#pbody');
  if (!body) return;
  const observer = new MutationObserver(() => {
    observer.disconnect();
    fold(body);
    observer.observe(body, { childList: true });
  });
  observer.observe(body, { childList: true });
  life.add(() => observer.disconnect());
}
