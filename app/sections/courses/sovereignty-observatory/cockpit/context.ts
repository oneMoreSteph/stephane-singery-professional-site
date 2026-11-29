// What the scenes of the cockpit share with it: the selected item, the hovered item, the filters that dim the rest,
// the member state being read, and the item a view opens on. Scenes keep their props (unit, evidence) and read the
// rest here, so the same scene works in every lens.
import { createContext, useContext } from 'react';
import type { ChainKey, Situation } from '../edition';

export interface CockpitShared {
  /** The stage or raw material selected in the priority list or the matrix (its key). */
  item: string | null;
  select: (key: string | null) => void;
  hover: string | null;
  setHover: (key: string | null) => void;
  chain: ChainKey | 'all';
  /** Situations kept by the filter; empty = all. */
  situations: Situation[];
  /** The member state being read (its code), or null for the EU27. */
  member: string | null;
  selectMember: (code: string | null) => void;
  /** The choice a view with a picker opens on (a stage, a raw material), when the reader came from an item. */
  focus: string | null;
  /** Whether the matrix draws the trail of every item (off by default; selecting an item draws none, DEC-085). */
  trails: boolean;
}

const none = () => undefined;
export const CockpitContext = createContext<CockpitShared>({
  item: null,
  select: none,
  hover: null,
  setHover: none,
  chain: 'all',
  situations: [],
  member: null,
  selectMember: none,
  focus: null,
  trails: false,
});

export const useCockpit = () => useContext(CockpitContext);
