// Formulas typeset as mathematics (DEC-058), in the Observatory's notation: KaTeX's typefaces, each symbol written
// \sym{key}{…} so the hover bubble gives its name and meaning from the Observatory's SYMBOLS (one source of truth).
// Shown folded under "How it is measured" (DEC-061), as on the Observatory.
import katex from 'katex';

/** The cartography's measures, in the same LaTeX as the Observatory's story.ts. */
const FORMULAS = {
  coverage: String.raw`\sym{C}{C} = \dfrac{\sym{X}{X}}{\sym{M}{M}}`,
  topShare: String.raw`\sym{Stop}{S_{\text{top}}} = \dfrac{\sym{max}{\max_{k}}\, \sym{Mk}{M_k}}{\sym{M}{M}}`,
} as const;

export type FormulaId = keyof typeof FORMULAS;

const rendered = new Map<FormulaId, string>();

/** The HTML of a measure's formula, typeset once. */
export function formulaHtml(id: FormulaId): string {
  let html = rendered.get(id);
  if (!html) {
    html = katex.renderToString(FORMULAS[id], {
      displayMode: true,
      throwOnError: false,
      strict: 'ignore',
      output: 'htmlAndMathml',
      trust: (context) => context.command === '\\htmlData',
      macros: { '\\sym': '\\htmlData{sym=#1}{#2}' },
    });
    rendered.set(id, html);
  }
  return html;
}

/** "How it is measured": each formula with one plain sentence, folded under a chevron. */
export function measuredHtml(items: [FormulaId, string][]) {
  return (
    `<details class="carto-fold carto-measured"><summary>How it is measured</summary>` +
    items
      .map(
        ([id, sentence]) => `<div class="carto-math">${formulaHtml(id)}</div><p class="note">${sentence}</p>`,
      )
      .join('') +
    `</details>`
  );
}

/** The two sentences, in plain words (no formula in plain characters, DEC-058). */
export const SAY = {
  topShare: 'The share of Europe’s imports that comes from the non-EU state it buys the most from.',
  coverage: 'Europe’s exports divided by its imports: under 0.8 it buys more, from 1.2 it sells more.',
} as const;
