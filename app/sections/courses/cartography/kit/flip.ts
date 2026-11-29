// A figure that eases into its new room when the question card folds or unfolds, as the Observatory's chart follows its
// card (DEC-096, DEC-108): the block draws its figure for the final room at once, then this sets the new drawing where
// the old one stood and eases it home, with the card's own timing. "Reduce motion" settles it at once.

/** The card's fold timing (cartography.css --carto-fold, the Observatory's --obs-fold). */
export const FOLD_MS = 380;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface D3Selection {
  node(): SVGGraphicsElement | null;
  attr(name: string, value: string): D3Selection;
  transition(): {
    duration(ms: number): { ease(fn: (t: number) => number): { attr(name: string, value: string): unknown } };
  };
}

/** Eases a group drawn for `after` from where `before` stood back to its own place. */
export function easeInto(group: D3Selection, before: Box | null, after: Box | null) {
  const d3 = (window as unknown as { d3?: { easeCubicOut: (t: number) => number } }).d3;
  if (!d3 || !before || !after || !after.width || !after.height) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sx = before.width / after.width,
    sy = before.height / after.height,
    tx = before.x - after.x * sx,
    ty = before.y - after.y * sy;
  if (Math.abs(tx) < 0.5 && Math.abs(ty) < 0.5 && Math.abs(sx - 1) < 0.002 && Math.abs(sy - 1) < 0.002)
    return;
  group
    .attr('transform', `translate(${tx},${ty}) scale(${sx},${sy})`)
    .transition()
    .duration(FOLD_MS)
    .ease(d3.easeCubicOut)
    .attr('transform', 'translate(0,0) scale(1,1)');
}
