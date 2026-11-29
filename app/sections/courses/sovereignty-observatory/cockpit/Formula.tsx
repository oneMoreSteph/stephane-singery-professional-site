// A formula typeset as mathematics (KaTeX), each of its symbols defined in a bubble on hover: the formula alone, no
// key below it. A symbol is written \sym{key}{…} in the LaTeX; the key points to its one name and meaning in SYMBOLS
// (glossary.ts), read by the cockpit's hover bubbles (tooltip.tsx).
import katex from 'katex';
import { Glyphs, Icon } from '../components/Icon';
import { HudLabel } from '../components/HudBox';
import type { Step } from '../story/types';
import { SYMBOLS } from './glossary';

const rendered = new Map<string, string>();

/** The HTML of a LaTeX formula; \sym{key}{body} marks a symbol with its key. Rendered once per formula. */
export function typeset(tex: string, display = true): string {
  const id = `${display ? 'D' : 'I'}${tex}`;
  let html = rendered.get(id);
  if (!html) {
    html = katex.renderToString(tex, {
      displayMode: display,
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

/** Math written in a validated reading ($C = X / M$): each single-letter symbol that has a meaning gets its bubble. */
export const withSymbols = (tex: string) =>
  tex.replace(/(?<![\\A-Za-z])([A-Z])(?![A-Za-z])/g, (m, letter: string) =>
    SYMBOLS[letter] ? `\\sym{${letter}}{${letter}}` : m,
  );

/** How a view's indicator is measured: secondary information, so folded under its label until the reader opens it. */
export function FormulaBox({ formula }: { formula: NonNullable<Step['formula']> }) {
  return (
    <details className="obs-hud-box obs-tone--dim obs-hud-details obs-formula-box">
      <summary
        data-tip="How it is measured"
        data-tip-note="The formula of the indicator, typeset, with a worked example. Hover a symbol for its meaning."
      >
        <HudLabel icon="formula" tone="dim">
          How it is measured
        </HudLabel>
      </summary>
      <div className="obs-hud-box__body">
        <div className="obs-math" dangerouslySetInnerHTML={{ __html: typeset(formula.tex) }} />
        <p className="obs-formula-box__hint">Hover a symbol for its meaning</p>
        <p className="obs-formula-box__example">
          <Icon name="pencil" /> <Glyphs text={formula.example} />
        </p>
      </div>
    </details>
  );
}
