// A raw material drawn as its tile in the periodic table (DEC-071): its atomic number above, its symbol in the middle.
// The same tile in HTML (lists, panels) and in SVG (figures), so a material is recognised everywhere at a glance.
import { ELEMENTS } from '../constants';

/** The tile in a line of text, as high as the text. */
export function ElementTile({ code }: { code: string }) {
  const e = ELEMENTS[code];
  if (!e) return null;
  return (
    <svg className="obs-element" viewBox="0 0 30 30" role="img" aria-label={e.name}>
      <rect x="1" y="1" width="28" height="28" rx="5" className="obs-element__box" />
      <text x="4.5" y="9.5" className="obs-element__number">
        {e.number}
      </text>
      <text x="15" y="23" textAnchor="middle" className="obs-element__symbol">
        {e.symbol}
      </text>
    </svg>
  );
}

/** The tile inside a figure, at (x, y) top-left, `size` scene units wide. */
export function SvgElement({ code, x, y, size = 24 }: { code: string; x: number; y: number; size?: number }) {
  const e = ELEMENTS[code];
  if (!e) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 30})`} className="obs-element" aria-hidden="true">
      <rect x="1" y="1" width="28" height="28" rx="5" className="obs-element__box" />
      <text x="4.5" y="9.5" className="obs-element__number">
        {e.number}
      </text>
      <text x="15" y="23" textAnchor="middle" className="obs-element__symbol">
        {e.symbol}
      </text>
    </g>
  );
}
