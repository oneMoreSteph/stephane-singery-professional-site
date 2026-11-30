// The Observatory as a priority cockpit (DEC-051): the five watches on top, the stage in the middle (the played
// matrix, or any view of a watch, zoomable and tappable), the priority list and its details beside it (below it on a
// phone), and a guided tour that drives it all. The state lives in the address, so every view can be shared.
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import { dataSource, edition } from '../edition';
import type { Box } from '../hooks/useZoom';
import { useCockpitState, addressOf, panelFor, type CockpitState } from '../hooks/useCockpitState';
import { Stage } from '../components/Stage';
import { Icon, type IconName } from '../components/Icon';
import type { LinkResolver } from '../components/RichText';
import type { Evidence } from '../story/types';
import { matrixBox } from '../scenes/PlayMatrixScene';
import { CockpitContext, type CockpitShared } from './context';
import {
  DataChoices,
  TopBar,
  TourCard,
  ViewBar,
  ViewCard,
  Welcome,
  YearBar,
  closeWelcome,
  useWelcomeShown,
} from './chrome';
import { DetailPanel } from './DetailPanel';
import { RANKED, rowOf, scoped } from './items';
import { VIEW_CARDS } from './viewFacts';
import { LENSES, lensOf, whereIs, type LensId } from './model';
import { EvidencePanel, MemberPanel, ReadingPanel } from './panels';
import { DecisionBoard } from './DecisionBoard';
import { player } from './player';
import { PriorityList } from './PriorityList';
import { TOUR } from './tour';
import { WatchStrip } from './WatchStrip';
import { Splitter } from './Splitter';
import { useFullScreen } from './useFullScreen';
import { morph } from './morph';
import { cameFromCourses } from '../../arrival';
import { MemberBanner, NoCountryData } from './MemberBanner';
import { scopeOf } from './memberView';
import { Flag } from '../components/Flag';
import { memberName } from './items';
import { TooltipLayer, delegatedTips, tips } from './tooltip';

const MATRIX = '8-2';

/** A link of a reading to a step of the notebook opens that view; a section opens its watch. */
const resolve: LinkResolver = (href) => {
  const step = /^#sub-(\d+)-(\d+)$/.exec(href);
  const at = step ? whereIs(`${step[1]}-${step[2]}`) : null;
  if (at) return addressOf(at.lens, at.view);
  const part = /^#section-(\d+)$/.exec(href);
  const lens = part ? LENSES.find((l) => l.steps.some((s) => s.id.startsWith(`${part[1]}-`))) : undefined;
  return lens ? addressOf(lens.id, lens.steps[0].id) : null;
};

/** The four screen sizes (DEC-102): Desktop from 1280 px and Laptop from 1024 px keep the full-window cockpit; on a
 *  Tablet (768–1023 px) and a Phone (below 768 px) the page scrolls and the panel sits under the chart. */
const PHONE = '(max-width: 767px)';
const STACKED = '(max-width: 1023px)';
/** The folds shown on arriving from the Courses page, in ms: the earliest start after arriving (the tiles rise in) and
 *  after the welcome closes, how long each fold stays, and the pause between two folds. Slow enough to follow
 *  (DEC-137, Stéphane: "Slow down the three colapse/expand demonstration, it is too fast right now."): while it runs,
 *  the folds themselves move slower too (html.obs-demo, cockpit.css). */
const HINT = { rise: 1000, least: 600, folded: 1800, settle: 1200 };
/** How long a fold moves, in ms: its usual time, or the demonstration's slower one. */
const moveTime = () => (document.documentElement.classList.contains('obs-demo') ? 900 : 460);
/** Whether a media query matches, kept live: one subscription per query, made once. */
const mediaHook = (query: string) => {
  const subscribe = (cb: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
  };
  const matches = () => window.matchMedia(query).matches;
  return () => useSyncExternalStore(subscribe, matches, () => false);
};
const usePhone = mediaHook(PHONE);
const useStacked = mediaHook(STACKED);

export function Cockpit() {
  const [state, update] = useCockpitState();
  // The data every figure shows (DEC-084): the EU27, or the chosen member state's file once it is loaded.
  const loaded = useSyncExternalStore(dataSource.subscribe, dataSource.code, () => null);
  useEffect(() => {
    void dataSource.show(state.member);
  }, [state.member]);
  /** The member state the figures show: set once its data is loaded, so every figure turns at the same moment. */
  const member = state.member && loaded === state.member ? state.member : null;
  /** Remounts what holds figures when the data source changes, so nothing keeps the previous state's numbers. */
  const dataKey = loaded ?? 'EU27';
  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [target, setTarget] = useState<Box | null>(null);
  // The choice a picker view opens on: the item the reader came from (or the selected item, after a reload).
  const [chosen, setFocus] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [trails, setTrails] = useState(false);
  /** The height the figure needs: the stage ends there instead of leaving empty space under it. */
  const [fitHeight, setFitHeight] = useState<number | null>(null);
  const phone = usePhone();
  const stacked = useStacked();
  /** The side panel: on a Tablet or a Phone it sits under the chart, and a tap that opens a detail brings it in view. */
  const side = useRef<HTMLElement>(null);
  const reveal = useCallback(() => {
    if (!window.matchMedia(STACKED).matches) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() =>
      side.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }),
    );
  }, []);
  /** The side panel's scrolling body: every tab opens at its top. */
  const sideBody = useRef<HTMLDivElement>(null);
  /** The grid of the figure and the side panel: the splitter sets its panel width. */
  const main = useRef<HTMLDivElement>(null);
  /** The whole cockpit: what goes full screen. */
  const cockpit = useRef<HTMLElement>(null);
  const { full, toggle: toggleFull, leave: leaveFull } = useFullScreen(cockpit);
  /** A short window: the figure card shrinks until its chart reaches its least height (cockpit.css); below that, the
   *  cockpit scrolls instead of cutting the card, so the year bar and the zoom stay in reach. The card's least height is
   *  what sits above its chart, measured, plus that least height. */
  const cardKey = `${state.lens}|${state.view}|${dataKey}|${state.unit}`;
  useEffect(() => {
    const el = main.current;
    const cell = el?.querySelector<HTMLElement>('.obs-stage-cell');
    const box = el?.querySelector<HTMLElement>('.obs-stage-box');
    if (!el || !cell || !box) return;
    if (stacked || full) {
      el.style.removeProperty('--obs-main-min');
      return;
    }
    const px = (v: string) => parseFloat(v) || 0;
    const measure = () => {
      const m = getComputedStyle(el);
      const c = getComputedStyle(cell);
      const least =
        px(m.paddingTop) +
        px(c.borderTopWidth) +
        box.offsetTop +
        px(getComputedStyle(box).minHeight) +
        px(c.paddingBottom) +
        px(c.borderBottomWidth) +
        px(m.paddingBottom);
      el.style.setProperty('--obs-main-min', `${Math.ceil(least)}px`);
    };
    const watch = new ResizeObserver(measure);
    for (const child of cell.children) if (child !== box) watch.observe(child);
    measure();
    return () => watch.disconnect();
  }, [stacked, full, cardKey]);
  /** The reader closed the side panel: the chart takes the whole width. In full screen from its tabs; on a Laptop or
   *  a Desktop with a double click on the divider's stick (DEC-126). A tap that opens a detail opens the panel again. */
  const [shut, setShut] = useState(false);
  /** The panel slides out or in: the grid's columns move smoothly for that time only, so a drag of the divider stays
   *  immediate. */
  const [sliding, setSliding] = useState(false);
  useEffect(() => {
    if (!sliding) return;
    const done = window.setTimeout(() => setSliding(false), moveTime());
    return () => window.clearTimeout(done);
  }, [sliding]);
  /** Folds or unfolds the panel; it keeps its width while it slides, so its content moves instead of reflowing. */
  const foldPanel = useCallback((fold: boolean) => {
    const w = side.current?.getBoundingClientRect().width;
    if (fold && w) main.current?.style.setProperty('--obs-side-live', `${Math.round(w)}px`);
    setSliding(true);
    setShut(fold);
  }, []);
  /** A detail opened: the panel unfolds, reopens if it was closed, and comes into view on a Tablet or a Phone. */
  const bringPanel = useCallback(() => {
    setSheet(true);
    setSliding(true);
    setShut(false);
    reveal();
  }, [reveal]);
  const toTop = () => {
    sideBody.current?.scrollTo({ top: 0 });
  };

  const lens = lensOf(state.lens);
  const step = lens.steps.find((s) => s.id === state.view) ?? lens.steps[0];
  const row = rowOf(state.item);
  const focus = chosen ?? state.item;
  const onMatrix = step.id === MATRIX;
  const stop = state.tour ? TOUR[state.tour - 1] : null;
  /** The main view is in sight: neither the welcome card nor the tour covers the cockpit. */
  const welcomeShown = useWelcomeShown();
  /** The chart card's question card folded away, the view bar kept (DEC-133, DEC-134): open by default, the reader's
   *  choice for every view during the visit; the tour always shows it. It moves for the fold's time only, clipped. */
  const [headShut, setHeadShut] = useState(false);
  const [headMoving, setHeadMoving] = useState(false);
  const headFolded = headShut && !stop;
  const foldHead = useCallback(
    (fold: boolean) => {
      setHeadMoving(true);
      setHeadShut(fold);
      window.setTimeout(() => setHeadMoving(false), moveTime());
    },
    [setHeadShut],
  );
  const ask = scoped(VIEW_CARDS[step.id]?.ask ?? step.title);
  /** The panel is folded away: in full screen as the reader left it; beside the chart, not while the tour points at it. */
  const panelShut = shut && !stacked && (full || !stop);

  // Arriving from the Courses page (arrival.ts), once the main view is in sight (nothing over the cockpit): the
  // watches fold and unfold once, then the side panel does, then the question card, so the reader sees every fold
  // (Stéphane, 29 Nov 2026: "colapse and expand the score card once", "only do it while coming from the Course page",
  // "Can you colapse then expand while coming from Course page as well ?", and for the question card "while coming
  // from Course page, colapse and expand"). The panel's turn only beside the chart (Laptop, Desktop); never with
  // reduced motion.
  const [tilesHint, setTilesHint] = useState(false);
  const [greetTour, setGreetTour] = useState(false);
  const fromCourses = useRef<boolean | null>(null);
  const mountedAt = useRef(0);
  const hinted = useRef(false);
  /** The hint folded the panel, or the question card, and has not unfolded it yet. */
  const panelHinted = useRef(false);
  const headHinted = useRef(false);
  useEffect(() => {
    mountedAt.current = performance.now();
    fromCourses.current ??= cameFromCourses(window.location.pathname);
  }, []);
  const inSight = !welcomeShown && !stop;
  useEffect(() => {
    if (!inSight || hinted.current || !fromCourses.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hinted.current = true;
      return;
    }
    // after the tiles have risen in; each fold stays long enough for its gold bar to be seen
    const start = Math.max(HINT.least, HINT.rise - (performance.now() - mountedAt.current));
    const panel = !window.matchMedia(STACKED).matches;
    const steps: [number, () => void][] = [
      [
        start,
        () => {
          hinted.current = true;
          document.documentElement.classList.add('obs-demo');
          morph(() => setTilesHint(true), 'fold');
        },
      ],
      [start + HINT.folded, () => morph(() => setTilesHint(false), 'fold')],
    ];
    let next = start + HINT.folded + HINT.settle;
    if (panel) {
      steps.push(
        [
          next,
          () => {
            panelHinted.current = true;
            foldPanel(true);
          },
        ],
        [
          next + HINT.folded,
          () => {
            panelHinted.current = false;
            foldPanel(false);
          },
        ],
      );
      next += HINT.folded + HINT.settle;
    }
    steps.push(
      [
        next,
        () => {
          headHinted.current = true;
          foldHead(true);
        },
      ],
      [
        next + HINT.folded,
        () => {
          headHinted.current = false;
          foldHead(false);
        },
      ],
      // the last fold has moved back: the cockpit moves at its usual speed again
      [
        next + HINT.folded + HINT.settle,
        () => {
          document.documentElement.classList.remove('obs-demo');
          // last, the Tour brightens (DEC-153, Stéphane: "Make Tour brightening only when coming from Course page")
          setGreetTour(true);
        },
      ],
    );
    const timers = steps.map(([at, run]) => window.setTimeout(run, at));
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      document.documentElement.classList.remove('obs-demo');
      setTilesHint(false);
      if (panelHinted.current) {
        panelHinted.current = false;
        setShut(false);
      }
      if (headHinted.current) {
        headHinted.current = false;
        setHeadShut(false);
      }
    };
  }, [inSight, foldPanel, foldHead]);
  // starting the tour closes the welcome for the rest of the visit
  useEffect(() => {
    if (stop) closeWelcome();
  }, [stop]);

  /** Moves the cockpit: clears what belonged to the previous view (evidence, camera target). */
  const go = useCallback(
    (change: Partial<CockpitState>, options: { focus?: string | null; target?: Box | null } = {}) => {
      tips.hide();
      setEvidence(null);
      setTarget(options.target ?? null);
      if (options.focus !== undefined) setFocus(options.focus);
      update(change);
    },
    [update],
  );

  const select = useCallback(
    (key: string | null) => {
      setEvidence(null);
      setFocus(key);
      setTarget(key && onMatrix ? matrixBox(key, state.unit, player.get().t) : null);
      // The member view stays on: an item's detail is the EU27's, the cockpit keeps the member state (DEC-081).
      update({ item: key, panel: 'list' });
      if (key) bringPanel();
    },
    [onMatrix, state.unit, update, bringPanel],
  );

  /** Turns the cockpit to a member state (its own tab opens) or back to the EU27 (DEC-081). */
  const selectMember = useCallback(
    (code: string | null) => {
      setEvidence(null);
      update(
        code
          ? { member: code, panel: 'member' }
          : { member: null, ...(state.panel === 'member' ? { panel: panelFor(state.lens) } : {}) },
      );
      if (code) bringPanel();
    },
    [state.panel, state.lens, update, bringPanel],
  );

  const inspect = useCallback(
    (e: Evidence | null) => {
      setEvidence(e);
      setTarget(e?.box ?? null);
      if (e) bringPanel();
    },
    [bringPanel],
  );

  const tourTo = useCallback(
    (n: number) => {
      const s = TOUR[n - 1];
      if (!s) return;
      const box = s.item && s.view === MATRIX ? matrixBox(s.item, state.unit, player.get().t) : null;
      go(
        {
          lens: s.lens,
          view: s.view,
          item: s.item ?? null,
          panel: s.panel ?? panelFor(s.lens),
          member: null,
          tour: n,
        },
        { focus: s.item ?? null, target: box },
      );
      if (s.play) player.rewindThenPlay();
      else
        player.seek(player.get().t >= edition.data_to - 0.01 ? edition.data_to : Math.round(player.get().t));
      setSheet(false);
    },
    [go, state.unit],
  );

  // The opening move: when the cockpit opens on the matrix with nothing selected, the years play once.
  useEffect(() => {
    const opening = new URLSearchParams(window.location.search);
    if (!['lens', 'view', 'item', 'tour', 'panel'].some((p) => opening.has(p))) player.rewindThenPlay();
  }, []);

  // Keyboard: Escape closes what is open; ← → move through the tour.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName))
        return;
      if (e.key === 'Escape') {
        if (evidence) inspect(null);
        else if (state.item) select(null);
        else if (state.tour) update({ tour: 0 });
        // Nothing left to close: Escape leaves full screen (the browser's own full screen leaves by itself).
        else if (full) leaveFull();
      }
      if (state.tour && e.key === 'ArrowRight') tourTo(state.tour + 1);
      if (state.tour && e.key === 'ArrowLeft') tourTo(state.tour - 1);
      // Outside the tour, ← → move between the views of the watch; the decision support steps through its own views.
      if (!state.tour && state.panel !== 'decision' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const steps = lensOf(state.lens).steps;
        const i = steps.findIndex((s) => s.id === state.view);
        const to = steps[(i + (e.key === 'ArrowRight' ? 1 : -1) + steps.length) % steps.length];
        go({ view: to.id, panel: 'reading' }, { focus });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    evidence,
    focus,
    full,
    go,
    leaveFull,
    inspect,
    select,
    state.item,
    state.lens,
    state.panel,
    state.tour,
    state.view,
    tourTo,
    update,
  ]);

  const shared: CockpitShared = useMemo(
    () => ({
      item: state.item,
      select,
      hover,
      setHover,
      chain: state.chain,
      situations: state.situations,
      member,
      selectMember,
      focus,
      trails,
    }),
    [state.item, select, hover, state.chain, state.situations, member, selectMember, focus, trails],
  );

  // What the side panel shows, most specific first.
  const panel = evidence ? (
    <EvidencePanel
      evidence={evidence}
      onClose={() => inspect(null)}
      onOpen={(key) => {
        inspect(null);
        select(key);
      }}
    />
  ) : state.member && state.panel === 'member' ? (
    <MemberPanel
      code={state.member}
      unit={state.unit}
      onClose={() => update({ panel: panelFor(state.lens) })}
    />
  ) : state.panel === 'reading' ? (
    <ReadingPanel lens={lens} step={step} resolve={resolve} />
  ) : row ? (
    <DetailPanel
      row={row}
      unit={state.unit}
      onClose={() => select(null)}
      onExplore={(l: LensId, view: string, f?: string) =>
        go(
          { lens: l, view },
          {
            focus: f ?? state.item,
            target: view === MATRIX && state.item ? matrixBox(state.item, state.unit, player.get().t) : null,
          },
        )
      }
      onMember={selectMember}
    />
  ) : (
    <PriorityList
      unit={state.unit}
      chain={state.chain}
      situations={state.situations}
      onFilter={(change) => update(change)}
    />
  );

  const tabs: {
    id: CockpitState['panel'];
    icon: IconName;
    label: string;
    count?: number;
    tip: string;
    flag?: string;
  }[] = [
    {
      id: 'list',
      icon: 'traffic',
      label: 'Priorities',
      count: RANKED.length,
      tip: `The ${RANKED.length} stages and raw materials, ranked: where to act first`,
    },
    { id: 'reading', icon: 'bulb', label: 'Reading', tip: 'The analysis behind the figure on screen' },
    ...(state.member
      ? [
          {
            id: 'member' as const,
            icon: 'flag' as const,
            flag: state.member,
            label: memberName(state.member),
            tip: `${memberName(state.member)}: its figures, its defence investment and why`,
          },
        ]
      : []),
  ];

  // The tab the side panel shows, if any: the evidence and the decision support have none.
  const shownTab = !evidence && tabs.some((t) => t.id === state.panel) ? state.panel : null;

  // The scene fits between the view bar (top) and what covers the bottom of the stage: the year bar and the legend
  // on a Desktop or a Laptop. On a Tablet or a Phone nothing covers it: they sit under the chart (DEC-102).
  const padding = {
    top: 4,
    right: 0,
    bottom: stacked ? 8 : onMatrix ? 70 : 60,
  };

  // A tab always opens at its top: on a tab click, and whenever what the panel shows changes. The page itself is left
  // to the router: a new visit opens at the top, Back and a reload return to where the reader was (DEC-106).
  useEffect(() => toTop(), [state.panel, state.item, state.view, state.lens, state.member, evidence?.id]);

  return (
    <CockpitContext.Provider value={shared}>
      <section
        ref={cockpit}
        className={`obs-cockpit${phone ? ' is-phone' : ''}${full ? ' is-full' : ''}`}
        aria-label="European Technology Sovereignty Observatory"
        {...delegatedTips}
      >
        <TopBar
          unit={state.unit}
          unitApplies={step.units}
          onUnit={(unit) => go({ unit }, { focus })}
          member={state.member}
          onMember={selectMember}
          touring={!!state.tour}
          greet={greetTour}
          onTour={() => (state.tour ? update({ tour: 0 }) : tourTo(1))}
          onMethod={() => go({ lens: 'method', panel: 'reading', item: null })}
          onDecision={() =>
            go(
              state.panel === 'decision'
                ? { panel: panelFor(state.lens) }
                : { panel: 'decision', item: null },
            )
          }
          home={
            state.lens === 'priorities' && onMatrix && !state.item && !state.member && state.panel === 'list'
          }
          onHome={() =>
            go(
              { lens: 'priorities', view: MATRIX, item: null, member: null, panel: 'list', tour: 0 },
              { focus: null },
            )
          }
        />
        {member && <MemberBanner code={member} onLeave={() => selectMember(null)} />}
        <WatchStrip
          touring={!!state.tour}
          hint={tilesHint}
          member={member}
          unit={state.unit}
          lens={state.panel === 'decision' ? null : state.lens}
          onPick={(l) =>
            // The Priorities card always opens the Priorities tab, on the list (DEC-082); a card of watches 1–4 opens
            // the Reading tab, which reads the chart it brings (audit M8, as a chart tab does, DEC-063).
            l === 'priorities'
              ? go({ lens: l, tour: 0, panel: 'list', item: null }, { focus: null })
              : go({ lens: l, tour: 0, panel: 'reading' }, { focus: state.item })
          }
        />

        <div
          className={`obs-main${panelShut ? ' is-shut' : ''}${sliding && !full ? ' is-sliding' : ''}`}
          ref={main}
        >
          <div className="obs-stage-cell">
            {/* The view bar stays; folded, the question card leaves a "?" right after the list of charts (DEC-134). */}
            <ViewBar
              lens={lens}
              view={step.id}
              onView={(view) => go({ view, panel: 'reading' }, { focus })}
              tools={
                // full screen hides the top bar: its data choices come to the view bar (DEC-168)
                full && (
                  <DataChoices
                    unit={state.unit}
                    unitApplies={step.units}
                    onUnit={(unit) => go({ unit }, { focus })}
                    member={state.member}
                    onMember={selectMember}
                  />
                )
              }
              ask={
                headFolded
                  ? {
                      text: ask,
                      // one line, a small dot between (DEC-144): the bubble splits its lines at " · " only
                      kicker: `${lens.name} ⋅ ${lens.steps.indexOf(step) + 1} / ${lens.steps.length}`,
                      note: 'A click shows the question card',
                      way: step.scene.direction && {
                        label: scoped('Better for Europe'),
                        arrow: step.scene.direction.arrow,
                        what: scoped(step.scene.direction.what),
                      },
                      onOpen: () => foldHead(false),
                    }
                  : undefined
              }
            />
            {/* The question card folds away from the card's corner (DEC-133, DEC-134). */}
            <div
              className={`obs-stage-head${headFolded ? ' is-shut' : ''}${headMoving ? ' is-moving' : ''}`}
              inert={headFolded}
            >
              <div className="obs-stage-head__in">
                <ViewCard key={dataKey} view={step.id} unit={state.unit} way={step.scene.direction} />
              </div>
            </div>
            <button
              type="button"
              className="obs-stage-fold"
              aria-expanded={!headFolded}
              aria-label={headFolded ? 'Show the question card' : 'Fold the question card'}
              onClick={() => foldHead(!headFolded)}
              data-tip={headFolded ? 'Show the question card' : 'Fold the question card'}
              data-tip-note={
                headFolded
                  ? 'The question, its key figures and how to read the chart'
                  : 'The chart takes its height; a ? after the list of charts keeps the question'
              }
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 10l4-4 4 4" />
              </svg>
            </button>
            <div
              className="obs-stage-box"
              style={
                stacked
                  ? // On a Tablet or a Phone the chart takes the height its figure needs, within the screen (DEC-102),
                    // plus 16 px so the camera's margins (28 px above and below) never shrink the figure.
                    ({ '--obs-fit': fitHeight ? `${fitHeight + 16}px` : undefined } as CSSProperties)
                  : !full && fitHeight
                    ? { height: fitHeight }
                    : undefined
              }
            >
              {member && scopeOf(step.id) === 'none' ? (
                <NoCountryData code={member} onLeave={() => selectMember(null)} />
              ) : (
                <Stage
                  key={dataKey}
                  scene={step.scene}
                  viewId={step.id}
                  unit={state.unit}
                  inspected={evidence?.id ?? null}
                  inspect={inspect}
                  target={target}
                  padding={padding}
                  remount={focus ?? undefined}
                  home={phone ? step.scene.phoneWorld : undefined}
                  onFitHeight={setFitHeight}
                  full={full}
                  onFull={
                    stacked
                      ? undefined
                      : () => {
                          setShut(false);
                          toggleFull();
                        }
                  }
                  onReset={() => {
                    setTarget(null);
                    setEvidence(null);
                  }}
                />
              )}
              {onMatrix && <YearBar trails={trails} onTrails={() => setTrails(!trails)} />}
            </div>
            {full && panelShut && (
              <button
                type="button"
                className="obs-side-open"
                onClick={() => setShut(false)}
                data-tip="Open the panel"
                data-tip-note="Priorities, the reading and the details of what you tap"
              >
                <Icon name="panel" /> <span>Panel</span>
              </button>
            )}
            {state.panel === 'decision' && (
              <DecisionBoard
                key={dataKey}
                onItem={(key) => {
                  go(
                    { lens: 'priorities', view: MATRIX, item: key, panel: 'list' },
                    { focus: key, target: matrixBox(key, state.unit, player.get().t) },
                  );
                  setSheet(true);
                  reveal();
                }}
                onView={(l, view) => go({ lens: l, view, panel: panelFor(l) })}
                onClose={() => update({ panel: panelFor(state.lens) })}
              />
            )}
          </div>

          <Splitter main={main} folded={panelShut} onFold={foldPanel} />

          <aside
            ref={side}
            id="obs-side"
            className={`obs-side${sheet ? ' is-open' : ''}`}
            aria-label="Priorities, readings and evidence"
          >
            <button
              type="button"
              className="obs-side__handle"
              aria-expanded={sheet}
              aria-label={sheet ? 'Fold the panel' : 'Unfold the panel'}
              onClick={() => setSheet(!sheet)}
              data-tip={sheet ? 'Fold the panel' : 'Unfold the panel'}
            >
              <span />
            </button>
            <div className="obs-tabs" role="tablist" aria-label="Side panel">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  id={`obs-tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-controls="obs-side-panel"
                  aria-selected={state.panel === t.id && !evidence}
                  data-tip={t.tip}
                  onClick={() => {
                    setEvidence(null);
                    update({ panel: t.id, ...(t.id === 'list' ? { item: null } : {}) });
                    setSheet(true);
                    toTop();
                  }}
                >
                  {t.flag ? <Flag code={t.flag} /> : <Icon name={t.icon} />} {t.label}
                  {t.count !== undefined && <span className="obs-tab__count">{t.count}</span>}
                </button>
              ))}
              {full && (
                <button
                  type="button"
                  className="obs-tabs__shut"
                  onClick={() => setShut(true)}
                  data-tip="Close the panel"
                  data-tip-note="The chart takes the whole width; reopen it from the right edge"
                >
                  <Icon name="panel" /> Close
                </button>
              )}
            </div>
            {/* the tabs' panel (W3C: every tab has its tabpanel) */}
            <div
              className="obs-side__body"
              ref={sideBody}
              id="obs-side-panel"
              role="tabpanel"
              aria-labelledby={shownTab ? `obs-tab-${shownTab}` : undefined}
              aria-label={shownTab ? undefined : evidence ? 'Evidence' : 'Decision support'}
            >
              <Fragment key={dataKey}>{panel}</Fragment>
            </div>
          </aside>
        </div>
        <TooltipLayer />
        {/* The welcome of a first visit, centred on the screen above the whole cockpit at every size (DEC-102), and the
            tour's first stop (DEC-165): its "Take the tour" goes on to the second stop, the welcome being read. */}
        {(!stop || stop.welcome) && (
          <Welcome
            onTour={() => tourTo(2)}
            tour={
              stop
                ? { index: state.tour, total: TOUR.length, onGo: tourTo, onEnd: () => update({ tour: 0 }) }
                : undefined
            }
          />
        )}
        {/* The tour card floats over the cockpit and takes the height of its content (DEC-086). */}
        {stop && !stop.welcome && (
          <TourCard
            key={state.tour}
            stop={stop}
            unit={state.unit}
            index={state.tour}
            total={TOUR.length}
            onGo={tourTo}
            onEnd={() => update({ tour: 0 })}
          />
        )}
      </section>
    </CockpitContext.Provider>
  );
}
