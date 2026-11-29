// The key figures of the cartography, as the Observatory shows them (DEC-061, DEC-062, DEC-064, DEC-070): each figure
// in its own coloured box; the colour from the figure's range (the Observatory's five levels, one source of truth) or
// from its verdict, a calm colour with a meaning otherwise; its label one fact per line; its description in the bubble.
import { LEVELS, levelColour, type ScaleId } from '../../sovereignty-observatory/utils/levels';
import { flagHtml } from './flags';
import { esc } from './html';

export interface Fact {
  value: string;
  /** The label; parts joined by " · " show one per line. */
  label: string;
  /** A verdict for Europe, when the figure has no range. */
  tone?: 'good' | 'bad' | 'warn' | 'flat' | '';
  /** A figure with thresholds: its value and its scale give the colour (DEC-064). */
  range?: { value: number; scale: ScaleId };
  /** A colour with a meaning of its own (a level of the map, a chain). */
  colour?: string;
  /** What the figure is, how it is read: shown in the bubble. */
  note?: string;
  /** A country code: its flag before the label's first line. */
  flag?: string;
}

const TONE = { good: LEVELS[5].colour, bad: LEVELS[1].colour, warn: LEVELS[2].colour, flat: '#9aaeb6' };
/** A figure without a verdict: one calm colour (DEC-061). */
const CALM = '#7fd8e6';

export function factColour(f: Fact) {
  if (f.range) return levelColour(f.range.value, f.range.scale);
  return f.colour ?? (f.tone ? TONE[f.tone] : CALM);
}

/** The figures as HTML boxes, for an engine's #facts. */
export function factsHtml(facts: Fact[]) {
  return facts
    .map((f) => {
      const parts = f.label.split(' · ');
      const label = parts.map((p, i) => `<span>${i === 0 ? flagHtml(f.flag) : ''}${esc(p)}</span>`).join('');
      // a ranged figure's bubble draws its colour key (DEC-097)
      const scale = f.range ? ` data-tip-scale="${f.range.scale}" data-tip-value="${f.range.value}"` : '';
      return (
        `<div class="carto-fact" style="--fact:${factColour(f)}" data-tip="${esc(f.label)}"${f.flag ? ` data-tip-flag="${esc(f.flag)}"` : ''}` +
        `${f.note ? ` data-tip-note="${esc(f.note)}"` : ''}${scale} data-tip-kicker="${esc(f.value)}">` +
        `<b>${esc(f.value)}</b>${label}</div>`
      );
    })
    .join('');
}
