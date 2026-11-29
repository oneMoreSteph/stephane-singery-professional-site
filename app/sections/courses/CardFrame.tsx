// The frame every picture of the Courses page shares (DEC-109): one size, the drawing centred in the same area above,
// the caption under it in the same place and the same type (a name in capitals, then one fact per line). A picture
// gives its drawing, the drawing's own bounds in its own units, and its caption; the frame scales and centres it.
import type { ReactNode } from 'react';

/** The frame, in picture units: every picture has this shape, so they sit alike side by side. */
export const FRAME = { w: 460, h: 520 } as const;
/** Where the drawing goes: the whole width, the height above the caption. */
const AREA = { x: 16, y: 16, w: 428, h: 420 };
/** The caption: right-aligned at the same margin; its last line always on the same baseline, so every caption ends
 *  at the same distance from the bottom, one line or two. */
const CAPTION = { x: 444, last: 496, step: 18 };

export interface Bounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Rounded, so the page drawn on the server and in the browser match to the digit. */
const round = (v: number, places = 2) => Math.round(v * 10 ** places) / 10 ** places;

export function CardFrame({
  bounds,
  caption,
  lines,
  className,
  defs,
  children,
}: {
  bounds: Bounds;
  caption: string;
  lines: string[];
  className?: string;
  defs?: ReactNode;
  children: ReactNode;
}) {
  const k = Math.min(AREA.w / bounds.w, AREA.h / bounds.h);
  const tx = AREA.x + (AREA.w - bounds.w * k) / 2 - bounds.x * k;
  const ty = AREA.y + (AREA.h - bounds.h * k) / 2 - bounds.y * k;
  return (
    <svg viewBox={`0 0 ${FRAME.w} ${FRAME.h}`} className={`course-pic${className ? ` ${className}` : ''}`}>
      {defs}
      <g transform={`translate(${round(tx)} ${round(ty)}) scale(${round(k, 4)})`}>{children}</g>
      <text
        x={CAPTION.x}
        y={CAPTION.last - CAPTION.step * lines.length - 1}
        className="course-pic__caption"
        textAnchor="end"
      >
        {caption}
      </text>
      {lines.map((line, i) => (
        <text
          key={line}
          x={CAPTION.x}
          y={CAPTION.last - CAPTION.step * (lines.length - 1 - i)}
          className="course-pic__sub"
          textAnchor="end"
        >
          {line}
        </text>
      ))}
    </svg>
  );
}
