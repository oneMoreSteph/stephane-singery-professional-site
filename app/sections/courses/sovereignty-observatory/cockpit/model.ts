// The lenses of the cockpit (DEC-051): one per watch, plus the method. Each lens shows the views of the validated
// notebook that read its watch, as explorable scenes.
import { WATCHES, type WatchId } from '../constants';
import { CHAPTERS } from '../story/story';
import type { Step } from '../story/types';
import type { IconName } from '../components/Icon';
import { euMapScene } from '../scenes/EuMapScene';

/* ================================================================================================= lenses */
export type LensId = WatchId | 'method';

export interface Lens {
  id: LensId;
  icon: string;
  /** The lens's line icon. */
  glyph: IconName;
  name: string;
  question: string;
  /** The views of the lens: the steps of the validated notebook that read this watch. */
  steps: Step[];
  /** Key of the validated conclusion of the watch (🏁 what it found). */
  conclusion?: string;
}

const stepsOf = (...numbers: number[]) =>
  CHAPTERS.filter((c) => numbers.includes(c.number)).flatMap((c) => c.steps);

/** Chapter 8 splits between two watches (DEC-052, audit M7): the matrix, played from the first year to the last, is the
 *  Priorities watch, beside its list; the ranking of the stages by the first state supplier's share (8-1) closes the
 *  Chokepoints watch, so one screen holds one ranking. */
const [ranking, matrix] = stepsOf(8);

/** The levers watch gains the member states on a map, next to the validated bars (7.2). */
const levers = (() => {
  const steps = stepsOf(7);
  const investment = steps.findIndex((s) => s.id === '7-2');
  const map: Step = {
    ...steps[investment],
    id: '7-2-map',
    title: 'Defence investment on the map of member states, 2025',
    scene: euMapScene,
  };
  return [...steps.slice(0, investment + 1), map, ...steps.slice(investment + 1)];
})();

/** The chapter of the notebook that reads each watch. */
const CHAPTER_OF: Record<WatchId, number> = {
  dependencies: 4,
  chokepoints: 5,
  instrumentalisation: 6,
  levers: 7,
  priorities: 8,
};

const LENS_STEPS: Record<LensId, Step[]> = {
  dependencies: stepsOf(4),
  chokepoints: [...stepsOf(5), ranking],
  instrumentalisation: stepsOf(6),
  levers,
  priorities: [matrix],
  method: [stepsOf(0)[0], ...stepsOf(1, 2, 3)],
};

export const LENSES: Lens[] = [
  ...WATCHES.map((w) => ({
    id: w.id,
    icon: w.icon,
    glyph: w.glyph,
    name: w.name,
    question: w.question,
    steps: LENS_STEPS[w.id],
    conclusion: CHAPTERS.find((c) => c.number === CHAPTER_OF[w.id])?.conclusion,
  })),
  {
    id: 'method' as const,
    icon: '🧭',
    glyph: 'compass' as const,
    name: 'Method',
    question: 'What we watch, whether the data can be trusted, and how each indicator is measured.',
    steps: LENS_STEPS.method,
  },
];
export const LENS_IDS = LENSES.map((l) => l.id);
export const lensOf = (id: LensId) => LENSES.find((l) => l.id === id) ?? LENSES[4];
/** The lens and the view where a step of the notebook is shown, for links in the readings. */
export const whereIs = (stepId: string) => {
  const lens = LENSES.find((l) => l.steps.some((s) => s.id === stepId));
  return lens ? { lens: lens.id, view: stepId } : null;
};
