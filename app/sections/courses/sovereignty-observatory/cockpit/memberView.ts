// The country view (DEC-084): choosing a member state turns every figure that has member-state data to that state
// alone, every year (its own edition file, `dataSource` in edition.ts). The comparisons of the 27 member states keep
// all 27 and light the chosen one; a measure the source publishes for the EU27 only shows no figure. Pure data and
// functions: no React (scenes import this).

/** What a view shows once a member state is chosen: its own figures, every member state with it highlighted (the
 *  comparisons of the 27), or nothing, when the source has no member-state data (defence R&T). */
export type Scope = 'member' | 'highlight' | 'none';

const HIGHLIGHT_VIEWS = new Set(['4-7', '7-2', '7-2-map', '7-4']);
const NO_DATA_VIEWS = new Set(['7-1']);

export const scopeOf = (view: string): Scope =>
  NO_DATA_VIEWS.has(view) ? 'none' : HIGHLIGHT_VIEWS.has(view) ? 'highlight' : 'member';

/** A stage under 2% of a member state's imports of the three chains is a small flow: its share swings on a few
 *  shipments, so 5.1 draws it grey. */
export const SMALL_FLOW = 0.02;
