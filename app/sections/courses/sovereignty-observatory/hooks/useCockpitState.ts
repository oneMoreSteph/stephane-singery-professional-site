// The view state of the cockpit, kept in the address (search parameters), so any view can be shared and the back
// button works: the lens and its view, the selected item, the unit, the filters, the member state, the side panel and
// the tour stop. Every value is checked against what the edition holds: an impossible value falls back to the default.
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { useSearchParams } from 'react-router';
import type { ChainKey, Situation, Unit } from '../edition';
import { CHAIN_KEYS, SITUATIONS, SITUATION_KEYS } from '../constants';
import { LENS_IDS, lensOf, type LensId } from '../cockpit/model';
import { MEMBER_CODES, RANKED } from '../cockpit/items';
import { TOUR } from '../cockpit/tour';

export type Panel = 'list' | 'reading' | 'decision' | 'member';
const PANELS: Panel[] = ['list', 'reading', 'decision', 'member'];
/** The side panel a view opens on (DEC-158, Stéphane: "reading displays for all section view, except for Priorities
 *  section and Decision"): the Priorities watch opens on its list, every other watch on the reading of its chart. */
export const panelFor = (lens: LensId): Panel => (lens === 'priorities' ? 'list' : 'reading');

export interface CockpitState {
  lens: LensId;
  /** The step of the notebook the stage shows, e.g. "8-2". */
  view: string;
  /** The key of the selected stage or raw material. */
  item: string | null;
  /** € (value) or tonnes (weight), DEC-039; euros by default. */
  unit: Unit;
  chain: ChainKey | 'all';
  situations: Situation[];
  member: string | null;
  panel: Panel;
  /** The tour stop being read (1, 2, …), or 0 outside the tour. */
  tour: number;
}

const short = (s: Situation) => SITUATIONS[s].short.toLowerCase();

function read(params: URLSearchParams): CockpitState {
  const lensParam = params.get('lens') as LensId | null;
  const lens = lensParam && LENS_IDS.includes(lensParam) ? lensParam : 'priorities';
  const steps = lensOf(lens).steps;
  const view = params.get('view');
  const item = params.get('item');
  const chain = params.get('chain') as ChainKey | null;
  const member = params.get('member');
  const panel = params.get('panel') as Panel | null;
  const sit = (params.get('sit') ?? '').split(',');
  const tour = Number(params.get('tour'));
  return {
    lens,
    view: view && steps.some((s) => s.id === view) ? view : steps[0].id,
    item: item && RANKED.some((r) => r.key === item) ? item : null,
    unit: params.get('unit') === 't' ? 't' : 'eur',
    chain: chain && CHAIN_KEYS.includes(chain) ? chain : 'all',
    situations: SITUATION_KEYS.filter((s) => sit.includes(short(s))),
    member: member && MEMBER_CODES.includes(member) ? member : null,
    panel: panel && PANELS.includes(panel) ? panel : panelFor(lens),
    tour: Number.isInteger(tour) && tour >= 1 && tour <= TOUR.length ? tour : 0,
  };
}

function write(state: CockpitState): URLSearchParams {
  const out = new URLSearchParams();
  if (state.lens !== 'priorities') out.set('lens', state.lens);
  if (state.view !== lensOf(state.lens).steps[0].id) out.set('view', state.view);
  if (state.item) out.set('item', state.item);
  if (state.unit !== 'eur') out.set('unit', state.unit);
  if (state.chain !== 'all') out.set('chain', state.chain);
  if (state.situations.length) out.set('sit', state.situations.map(short).join(','));
  if (state.member) out.set('member', state.member);
  if (state.panel !== panelFor(state.lens)) out.set('panel', state.panel);
  if (state.tour) out.set('tour', String(state.tour));
  return out;
}

const never = () => () => undefined;
/** False while React hydrates the prerendered page, true afterwards. */
export const useHydrated = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

export function useCockpitState() {
  const [params, setParams] = useSearchParams();
  // The page is prerendered without search parameters: the first render matches it (the default view), then the
  // cockpit moves to the view of the address.
  const hydrated = useHydrated();
  const state = useMemo(() => read(hydrated ? params : new URLSearchParams()), [params, hydrated]);

  const update = useCallback(
    (change: Partial<CockpitState>) => {
      const next = { ...state, ...change };
      // A new lens opens on its first view unless a view is given.
      if (change.lens && !change.view) next.view = lensOf(change.lens).steps[0].id;
      setParams(write(next), { replace: true, preventScrollReset: true });
    },
    [state, setParams],
  );

  return [state, update] as const;
}

/** The address of a lens and view, for links in the readings. */
export const addressOf = (lens: LensId, view: string) =>
  `?${write({ ...read(new URLSearchParams()), lens, view }).toString()}`;
