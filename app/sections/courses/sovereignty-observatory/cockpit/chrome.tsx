// The cockpit's controls: the top bar (path back to the site, title, data date, the way home, unit, member state,
// tour, decision, method), the view bar of the lens on the stage, the caption of the view (its question, what it
// shows, how to read it), the year bar of the played matrix, and the tour card.
import { oncePerVisit } from '~/components/oncePerVisit';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { Link } from 'react-router';
import { edition, FIRST, LAST, YEARS, type Unit } from '../edition';
import { Glyphs, Icon, Lines } from '../components/Icon';
import { HudLabel } from '../components/HudBox';
import { UnitSwitch } from '../components/UnitSwitch';
import { MEMBER_STATES, memberName, scoped } from './items';
import { useCockpit } from './context';
import { scopeOf } from './memberView';
import type { Lens } from './model';
import { player, usePlayer } from './player';
import { TOUR, type BriefingStop } from './tour';
import type { Way } from '../scenes/kit';
import { ABOUT_CHAINS, VIEW_CARDS, VIEW_CONCEPTS, type Fact } from './viewFacts';
import { CHAINS, CHAIN_KEYS } from '../constants';
import { explain, toneNote } from './glossary';
import { ConceptChips } from './concepts';
import { Flag, FlagText } from '../components/Flag';
import { LEVELS, levelOf, SCALES, type Level, type ScaleId } from '../utils/levels';
import { cardFold, useCardFolded } from './prefs';
import { EfreiLogo } from '../../origin';

/* ================================================================================================= top bar */
interface TopBarProps {
  unit: Unit;
  unitApplies: boolean;
  onUnit: (unit: Unit) => void;
  member: string | null;
  onMember: (code: string | null) => void;
  touring: boolean;
  onTour: () => void;
  onMethod: () => void;
  onDecision: () => void;
  /** Back to the cockpit's main view: the played matrix and the priority list. */
  onHome: () => void;
  /** Whether the main view is already shown. */
  home: boolean;
  /** The Tour button brightens: arriving from the Courses page, after the folds' demonstration (DEC-153). */
  greet?: boolean;
}

export function TopBar({
  unit,
  unitApplies,
  onUnit,
  member,
  onMember,
  touring,
  onTour,
  onMethod,
  onDecision,
  onHome,
  home,
  greet = false,
}: TopBarProps) {
  return (
    <header className="obs-top">
      <div className="obs-top__title">
        <p className="obs-crumb">
          <Link
            to="/courses#european-technology-sovereignty"
            className="obs-back"
            data-tip="Back to the site"
            data-tip-note="Stéphane Singery’s courses"
            prefetch="intent"
            viewTransition
          >
            ← Back to the site
          </Link>{' '}
          <span
            data-tip={`Edition ${edition.edition} · data ${FIRST}–${LAST}`}
            data-tip-note={`Data downloaded from the official catalogues on ${edition.downloaded}`}
          >
            <span className="obs-line">
              Edition {edition.edition} · Data {FIRST}–{LAST}
            </span>
            <span className="obs-line">Last edited {__LAST_EDITED__}</span>
          </span>
        </p>
        <h1>European Technology Sovereignty Observatory</h1>
        <p className="obs-top__sub">
          Is Europe’s technological sovereignty strengthening or weakening, and where?
        </p>
      </div>
      <div className="obs-top__controls">
        <button
          type="button"
          className={`obs-pill obs-pill--home${home ? ' is-on' : ''}`}
          onClick={onHome}
          aria-pressed={home}
          data-tip="The main view"
          data-tip-note="The matrix played 2015 → 2025, and the priority list"
        >
          <Icon name="home" /> Main view
        </button>
        <DataChoices
          unit={unit}
          unitApplies={unitApplies}
          onUnit={onUnit}
          member={member}
          onMember={onMember}
        />
        <button
          type="button"
          // The Tour stands out while it is not running (DEC-093); it brightens only on an arrival from the Courses page,
          // as the demonstration's last step (DEC-153).
          className={`obs-pill obs-pill--gold${touring ? ' is-on' : ' is-calling'}${greet && !touring ? ' is-greeting' : ''}`}
          onClick={onTour}
          data-tip="Guided tour"
          data-tip-note={`${TOUR.length} stops: the welcome, what the Observatory is for, the five watches in reading order, the decision support, your tools`}
        >
          {touring ? (
            <>
              <Icon name="close" /> End the tour
            </>
          ) : (
            <>
              <Icon name="play" /> Tour
            </>
          )}
        </button>
        <button
          type="button"
          className="obs-pill obs-pill--decision"
          onClick={onDecision}
          data-tip="Decision support"
          data-tip-note="The last step: what to act on, protect and watch, with the levers"
        >
          <Icon name="flag" /> Decision
        </button>
        <button
          type="button"
          className="obs-pill"
          onClick={onMethod}
          data-tip="Method"
          data-tip-note="Sources, quality checks, and how each figure is measured"
        >
          <Icon name="compass" /> Method
        </button>
        {/* The other project, one tap away, as the cartography links back here (audit M3 d). */}
        <Link
          to="/courses/cartography"
          className="obs-pill obs-pill--carto"
          prefetch="intent"
          viewTransition
          data-tip="Systemic cartography"
          data-tip-note="What Europe’s sovereignty rests on: each watch reads one of its blocks"
        >
          Cartography <span aria-hidden="true">→</span>
        </Link>
      </div>
    </header>
  );
}

/** The data the cockpit reads: € or tonnes, and the EU27 or one member state. The top bar holds them; in full screen,
 *  where the top bar steps aside, the view bar does (DEC-168). */
export function DataChoices({
  unit,
  unitApplies,
  onUnit,
  member,
  onMember,
}: Pick<TopBarProps, 'unit' | 'unitApplies' | 'onUnit' | 'member' | 'onMember'>) {
  return (
    <>
      <UnitSwitch unit={unit} onChange={onUnit} disabled={!unitApplies} />
      <MemberPicker member={member} onMember={onMember} />
    </>
  );
}

/* ================================================================================================= view bar */
/** The question of a view whose question card is folded (DEC-134): a "?" right after the list of charts. */
interface Ask {
  text: string;
  kicker: string;
  note: string;
  /** What is better for Europe on this chart, drawn in the bubble with its green compass (DEC-136). */
  way?: { label: string; arrow: string; what: string };
  onOpen: () => void;
}

/** The room the "?" takes after the list of charts: its width and its gap. */
const ASK_ROOM = 38;

export function ViewBar({
  lens,
  view,
  onView,
  ask,
  tools,
}: {
  lens: Lens;
  view: string;
  onView: (id: string) => void;
  ask?: Ask;
  /** Controls at the bar's right end: in full screen, the data choices of the top bar (DEC-168). */
  tools?: ReactNode;
}) {
  const i = lens.steps.findIndex((s) => s.id === view);
  const go = (to: number) => onView(lens.steps[(to + lens.steps.length) % lens.steps.length].id);
  /** The room left for the view tabs, and the tabs themselves on one line: they show only when they fit. */
  const slot = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(true);
  const hasAsk = !!ask;
  useLayoutEffect(() => {
    const box = slot.current;
    const row = ruler.current;
    if (!box || !row) return;
    // the "?" after the list takes its room too
    const measure = () => setFits(row.scrollWidth + (hasAsk ? ASK_ROOM : 0) <= box.clientWidth + 1);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(box);
    resize.observe(row);
    void document.fonts?.ready.then(measure);
    return () => resize.disconnect();
  }, [lens.id, hasAsk]);
  return (
    <nav className="obs-viewbar" aria-label={`Views of the ${lens.name} watch`}>
      <span className="obs-viewbar__lens" data-tip={lens.question} data-tip-note="The watch you are reading">
        <Icon name={lens.glyph} /> {lens.name}
      </span>
      {/* a watch with one view (Priorities) has nothing to step through */}
      {lens.steps.length > 1 && (
        <span className="obs-viewbar__step">
          <button
            type="button"
            onClick={() => go(i - 1)}
            aria-label="Previous view"
            data-tip="Previous view · ←"
          >
            ‹
          </button>
          <span>
            {i + 1} / {lens.steps.length}
          </span>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next view" data-tip="Next view · →">
            ›
          </button>
        </span>
      )}
      {/* The view tabs when they all fit on one line, the view menu when they do not: nothing is cut (DEC-102). */}
      <div ref={slot} className={`obs-viewbar__views${fits ? '' : ' is-menu'}`}>
        <div ref={ruler} className="obs-viewbar__chips" aria-hidden={!fits} inert={!fits}>
          {lens.steps.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === view}
              onClick={() => onView(s.id)}
              data-tip={scoped(VIEW_CARDS[s.id]?.ask ?? s.title)}
            >
              {scoped(s.title)}
            </button>
          ))}
        </div>
        {!fits && <ViewMenu lens={lens} view={view} onView={onView} />}
        {ask && (
          <button
            type="button"
            className="obs-viewbar__ask"
            aria-label={`The question: ${ask.text}`}
            onClick={ask.onOpen}
            data-tip={ask.text}
            data-tip-kicker={ask.kicker}
            data-tip-note={ask.note}
            data-tip-way={ask.way?.label}
            data-tip-way-arrow={ask.way?.arrow}
            data-tip-way-what={ask.way?.what}
          >
            {/* a plain sign in its round frame, centred (DEC-136) */}
            <svg className="obs-viewbar__ask-sign" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.5" />
              <circle cx="12" cy="16.6" r=".4" />
            </svg>
          </button>
        )}
      </div>
      <ScopeTag view={view} lens={lens.id} />
      {tools && <div className="obs-viewbar__tools">{tools}</div>}
    </nav>
  );
}

/** Every view of a watch in one menu (DEC-102): it takes the place of the view tabs when they do not fit. */
function ViewMenu({ lens, view, onView }: { lens: Lens; view: string; onView: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const steps = lens.steps;
  const at = Math.max(
    0,
    steps.findIndex((s) => s.id === view),
  );
  const [active, setActive] = useState(at);
  const choose = (k: number) => {
    onView(steps[k].id);
    setOpen(false);
  };
  return (
    <div
      className="obs-picker obs-viewmenu"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        className="obs-viewmenu__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`View ${at + 1} of ${steps.length}: ${scoped(steps[at].title)}`}
        data-tip={`Every view of the ${lens.name} watch`}
        data-tip-note={`${steps.length} views: pick one`}
        onClick={() => {
          setActive(at);
          setOpen(!open);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
            setActive((k) => (k + (e.key === 'ArrowDown' ? 1 : -1) + steps.length) % steps.length);
          } else if (e.key === 'Enter' && open) {
            e.preventDefault();
            choose(active);
          } else if (e.key === 'Escape') setOpen(false);
        }}
      >
        <span className="obs-viewmenu__label">{scoped(steps[at].title)}</span>
        <span className="obs-picker__chevron" aria-hidden="true" />
      </button>
      {open && (
        <ul
          className="obs-picker__list obs-viewmenu__list"
          role="listbox"
          aria-label={`Views of the ${lens.name} watch`}
        >
          {steps.map((s, k) => (
            <li
              key={s.id}
              role="option"
              aria-selected={s.id === view}
              className={k === active ? 'is-active' : undefined}
              onMouseEnter={() => setActive(k)}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(k);
              }}
            >
              <span className="obs-viewmenu__n">{k + 1}</span>
              <span>{scoped(s.title)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** With a member state chosen (DEC-084), what the chart shows: its own figures, or every member state with it
 *  highlighted, or no figure (the source has no member-state data). */
function ScopeTag({ view, lens }: { view: string; lens: string }) {
  const { member } = useCockpit();
  if (!member || lens === 'method') return null;
  const name = memberName(member);
  const scope = scopeOf(view);
  const tag = {
    member: {
      text: `${name} figures`,
      tip: `${name}’s own figures`,
      note: 'Its trade with states outside the EU, every year. A member state’s figures include goods passing through its ports.',
    },
    highlight: {
      text: `${name} highlighted`,
      tip: `Every member state, ${name} in gold`,
      note: 'This chart compares the 27 member states: the chosen one is lit in gold.',
    },
    none: {
      text: `No ${name} data`,
      tip: `No ${name} data for this chart`,
      note: 'The source publishes this measure for the EU27 only.',
    },
  }[scope];
  return (
    <span className={`obs-scope is-${scope}`} data-tip={tag.tip} data-tip-note={tag.note}>
      <Flag code={member} /> {tag.text}
    </span>
  );
}

/** A block that folds and unfolds smoothly (DEC-096): its height and its opacity ease; folded, it is inert. */
export function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div className={`obs-fold${open ? ' is-open' : ''}`} inert={!open}>
      {children}
    </div>
  );
}

function CardToggle() {
  const folded = useCardFolded();
  const label = folded ? 'Show the key figures' : 'Hide the key figures';
  // A plain arrow right of the chart's question (DEC-085): down to unfold, up to fold.
  return (
    <button
      type="button"
      className="obs-vcard__toggle"
      aria-expanded={!folded}
      aria-label={label}
      onClick={() => cardFold.set(!folded)}
      data-tip={label}
      data-tip-note={
        folded ? 'Figures, key and concepts above the chart' : 'The chart takes the whole height'
      }
    >
      <span className="obs-vcard__chevron" aria-hidden="true" />
    </button>
  );
}

/* ================================================================================================= view card */
/** Where a figure sits on its five ranges (DEC-092): the five colours along its scale, a mark at its value. */
function ScaleStrip({ value, scale }: { value: number; scale: ScaleId }) {
  const s = SCALES[scale];
  const [lo, hi] = s.span;
  const at = (v: number) => ((Math.min(Math.max(v, lo), hi) - lo) / (hi - lo)) * 100;
  const edges = [lo, ...s.cuts, hi];
  const order: Level[] = s.better === 'higher' ? [1, 2, 3, 4, 5] : [5, 4, 3, 2, 1];
  return (
    <span className="obs-fact__scale" aria-hidden="true">
      {order.map((level, k) => (
        <span
          key={level}
          style={{
            left: `${at(edges[k])}%`,
            width: `${at(edges[k + 1]) - at(edges[k])}%`,
            background: LEVELS[level].colour,
          }}
        />
      ))}
      <span className="obs-fact__mark" style={{ left: `${at(value)}%` }} />
    </span>
  );
}

/** The figures of a view as tiles: the value large, its label small, coloured good or bad for Europe. `illustrated` (an evidence card, DEC-092): a state's name carries its flag, and a figure with a
 *  range shows where it sits on its scale. */
export function FactTiles({ facts, illustrated = false }: { facts: Fact[]; illustrated?: boolean }) {
  return (
    <div className={`obs-facts${illustrated ? ' is-illustrated' : ''}`}>
      {facts.map((f) => (
        <div
          key={`${f.value}-${f.label}`}
          className={`obs-fact${f.range ? ` is-l${levelOf(f.range.value, f.range.scale)}` : f.tone ? ` is-${f.tone}` : ''}`}
          style={f.colour ? ({ '--fact': f.colour } as CSSProperties) : undefined}
          data-tip={f.kicker ? `${f.kicker} · ${f.value}` : `${f.value} · ${f.label}`}
          data-tip-note={
            [f.note ?? explain(f.label), f.range ? undefined : toneNote(f.tone)]
              .filter(Boolean)
              .join(' · ') || undefined
          }
          data-tip-scale={f.range?.scale}
          data-tip-value={f.range?.value}
        >
          {f.kicker && (
            <span className="obs-fact__kicker">
              {f.rank !== undefined && <b aria-label={`Rank ${f.rank}`}>{f.rank}</b>}
              {f.kicker}
            </span>
          )}
          <strong>
            {f.glyph && (
              <span className="obs-fact__glyph" style={f.glyphColour ? { color: f.glyphColour } : undefined}>
                <Icon name={f.glyph} />
              </span>
            )}
            {illustrated ? <FlagText text={f.value} /> : <Glyphs text={f.value} />}
          </strong>
          <span>
            <Lines text={f.label} />
          </span>
          {illustrated && f.range && <ScaleStrip value={f.range.value} scale={f.range.scale} />}
        </div>
      ))}
    </div>
  );
}

/** Above every figure: the question, the three chains when the view is about them, the key figures, the key. */
/** What is better for Europe on the chart, in green right of its question (DEC-098): the same words, colours and
 *  type as the line the chart used to carry. */
function BetterLine({ way }: { way: Way }) {
  return (
    <span
      className="obs-better"
      data-tip-kicker={scoped('Better for Europe')}
      data-tip={`${way.arrow} ${scoped(way.what)}`}
      data-tip-note={way.note}
    >
      <Icon name="compass" />
      <span className="obs-better__label">{scoped('Better for Europe')}</span>
      <span className="obs-better__arrow">{way.arrow}</span>
      {/* two figures, one per line: "a · b" (DEC-133) */}
      <span>
        <Lines text={scoped(way.what)} />
      </span>
    </span>
  );
}

export function ViewCard({ view, unit, way }: { view: string; unit: Unit; way?: Way }) {
  const card = VIEW_CARDS[view];
  const folded = useCardFolded();
  const { member } = useCockpit();
  if (!card) return null;
  return (
    <section className={`obs-vcard${folded ? ' is-folded' : ''}`} aria-label="What this figure answers">
      {/* The question in the left half, what is better for Europe in the right half (DEC-101). */}
      <p className={`obs-vcard__ask${way ? ' has-way' : ''}`}>
        <span className="obs-vcard__q">
          <Icon name="question" /> {scoped(card.ask)}
          {/* A new chart, a new arrow: it brightens each time a chart opens (DEC-095). */}
          <CardToggle key={view} />
        </span>
        {way && <BetterLine way={way} />}
      </p>
      {/* Two rows: the key figures beside the chains, then the key and the concepts; folded, the chart takes it all. */}
      <Fold open={!folded && !(member && scopeOf(view) === 'none')}>
        <div className="obs-vcard__body">
          <FactTiles facts={card.facts(unit)} />
          <div className="obs-vcard__keys">
            <p className="obs-vcard__read">
              <Icon name="eye" />
              {/* How to read the figure: one key per chip, the chips one after the other, so the card stays low. */}
              <span className="obs-vcard__key-chips">
                {card.read
                  .split(/\s+·\s+/)
                  .filter(Boolean)
                  .map((k) => (
                    <span key={k} className="obs-key-chip">
                      <Lines text={k} />
                    </span>
                  ))}
              </span>
            </p>
            <ConceptChips ids={VIEW_CONCEPTS[view] ?? []} />
          </div>
          {(card.chains || ABOUT_CHAINS.has(view)) && (
            <ul className="obs-vcard__chains" aria-label="Legend: the three value chains">
              {CHAIN_KEYS.map((c) => (
                <li
                  key={c}
                  style={{ color: CHAINS[c].colour }}
                  data-tip={CHAINS[c].name}
                  data-tip-note={edition.chains[c].stages
                    .map((k) => edition.trade.stages[k].name)
                    .join(' → ')}
                >
                  <Icon name={CHAINS[c].glyph} /> {CHAINS[c].name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Fold>
    </section>
  );
}

/* ================================================================================================= year bar */
/** The years a narrow year bar still labels: the first, the middle and the last. */
const KEY_YEARS = new Set([FIRST, Math.round((FIRST + LAST) / 2), LAST]);

export function YearBar({ trails, onTrails }: { trails: boolean; onTrails: () => void }) {
  const { t, playing } = usePlayer();
  const year = Math.round(t);
  return (
    // Folded to its play button, the block shows while the pointer is on it, or the keyboard, or the years play
    // (DEC-144, cockpit.css).
    <div className={`obs-yearbar${playing ? ' is-playing' : ''}`} role="group" aria-label="Play the years">
      <div
        className="obs-yearbar__track"
        data-tip="Drag to a year"
        data-tip-note="The matrix shows that year"
      >
        <input
          type="range"
          min={FIRST}
          max={LAST}
          step={0.01}
          value={t}
          aria-label="Year"
          aria-valuetext={String(year)}
          onChange={(e) => player.seek(Number(e.target.value))}
          onPointerUp={() => player.seek(Math.round(player.get().t))}
          onKeyUp={() => player.seek(Math.round(player.get().t))}
        />
        {/* Every year when the track is wide enough, else the first, middle and last (DEC-085): each label sits
            under its own position on the track. */}
        <div className="obs-yearbar__ticks" aria-hidden="true">
          {YEARS.map((y, i) => (
            <span
              key={y}
              className={
                [y === year && 'is-on', KEY_YEARS.has(y) && 'is-key'].filter(Boolean).join(' ') || undefined
              }
              style={{ left: `${(i / (YEARS.length - 1)) * 100}%` }}
            >
              {y}
            </span>
          ))}
        </div>
      </div>
      <output className="obs-yearbar__year">{year}</output>
      <button
        type="button"
        className={`obs-yearbar__trails${trails ? ' is-on' : ''}`}
        aria-pressed={trails}
        onClick={onTrails}
        data-tip="Trails"
        data-tip-note="The path of every item, 2015 → 2025; the selected one shows its years"
      >
        <Icon name="cycle" /> <span>{trails ? 'Hide trails' : 'Show trails'}</span>
      </button>
      {/* The play button closes the bar on the right: folded, it stands alone in the figure's bottom right corner
          (DEC-166). */}
      <button
        type="button"
        className="obs-yearbar__play"
        onClick={() => (playing ? player.pause() : player.play())}
        aria-label={playing ? 'Pause' : `Play ${FIRST} to ${LAST}`}
        data-tip={playing ? 'Pause' : `Play ${FIRST} → ${LAST}`}
        data-tip-note="Every item moves along its path, year by year"
      >
        <Icon name={playing ? 'pause' : 'play'} />
      </button>
    </div>
  );
}

/* ================================================================================================= tour */
/** Where the tour stands and how to move in it: the tour card and the welcome, its first stop, share them. */
export interface TourControls {
  index: number;
  total: number;
  onGo: (n: number) => void;
  onEnd: () => void;
}
interface TourCardProps extends TourControls {
  stop: BriefingStop;
  unit: Unit;
}

/** The tour's way through its stops: previous, one dot per stop, next (or Explore at the last stop). */
function TourNav({ index, total, onGo, onEnd }: TourControls) {
  return (
    <nav className="obs-card__nav">
      <button
        type="button"
        onClick={() => onGo(index - 1)}
        disabled={index === 1}
        data-tip="Previous stop · ←"
      >
        ← Previous
      </button>
      <span className="obs-card__dots" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i + 1 === index ? 'is-current' : undefined} />
        ))}
      </span>
      {index < total ? (
        <button type="button" onClick={() => onGo(index + 1)} data-tip="Next stop · →">
          Next →
        </button>
      ) : (
        <button type="button" onClick={onEnd} data-tip="End the tour and explore">
          Explore <Icon name="check" />
        </button>
      )}
    </nav>
  );
}

/** A stop that presents a watch puts its box right below that watch's tile (DEC-089): its left edge under the tile's
 *  left edge, or its right edge under the tile's right edge when the screen ends first. A phone, full screen (the
 *  watches step aside), a window too short for the box or a tile scrolled out of sight keep the box in its corner. */
function useTileAnchor(ref: RefObject<HTMLElement | null>, lens: string, on: boolean) {
  useLayoutEffect(() => {
    const box = ref.current;
    if (!on || !box) return;
    let frame = 0;
    const put = () => {
      frame = 0;
      const tile = document.querySelector<HTMLElement>(`.obs-watch[data-watch="${lens}"]`);
      const r = tile?.getBoundingClientRect();
      const wide = window.matchMedia('(min-width: 1024px)').matches;
      // Room under the tile: the whole box, or at least 320 px (the rest scrolls inside the box).
      const fits = r && window.innerHeight - r.bottom - 28 >= Math.min(box.scrollHeight, 320);
      if (!r || !r.height || !wide || r.bottom < 0 || !fits) {
        box.removeAttribute('data-at-tile');
        return;
      }
      const room = document.documentElement.clientWidth - 20;
      const left = r.left + box.offsetWidth <= room ? r.left : Math.max(20, r.right - box.offsetWidth);
      box.style.setProperty('--obs-tour-top', `${Math.round(r.bottom + 12)}px`);
      box.style.setProperty('--obs-tour-left', `${Math.round(left)}px`);
      box.setAttribute('data-at-tile', '');
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(put);
    };
    put();
    const watches = document.querySelector('.obs-watches');
    const resize = new ResizeObserver(ask);
    if (watches) resize.observe(watches);
    window.addEventListener('resize', ask);
    window.addEventListener('scroll', ask, true);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('resize', ask);
      window.removeEventListener('scroll', ask, true);
    };
  }, [ref, lens, on]);
}

export function TourCard({ stop, unit, index, total, onGo, onEnd }: TourCardProps) {
  // A briefing (DEC-086): what the stop explains, what it brings to a decision, where to look; the box takes the
  // height of its content.
  const card = stop.figures ? VIEW_CARDS[stop.view] : undefined;
  const box = useRef<HTMLElement>(null);
  useTileAnchor(box, stop.lens, Boolean(stop.atTile));
  return (
    <aside ref={box} className="obs-tour" aria-label="Guided tour" aria-live="polite">
      <header>
        <span className="obs-tour__beat">
          <Icon name={stop.glyph} />
          <span>{stop.beat}</span>
        </span>
        <span className="obs-tour__count">
          {index} / {total}
        </span>
        <button
          type="button"
          className="obs-icon-btn"
          onClick={onEnd}
          aria-label="End the tour"
          data-tip="End the tour"
        >
          <Icon name="close" />
        </button>
      </header>
      <h2>{stop.title}</h2>
      <ul className="obs-tour__points">
        {stop.points.map((p) => (
          <li key={p.text}>
            <Icon name={p.icon} />
            <span>{p.text}</span>
          </li>
        ))}
      </ul>
      <p className="obs-tour__brings">
        <b>What it brings you</b>
        <span>{stop.brings}</span>
      </p>
      {card && <FactTiles facts={card.facts(unit)} />}
      <p className="obs-tour__look">
        <Icon name="eye" /> {stop.look}
      </p>
      <TourNav index={index} total={total} onGo={onGo} onEnd={onEnd} />
    </aside>
  );
}

/* ================================================================================================= welcome */
/** Shown once per visit (Stéphane, 29 Nov: "Yes, once per visit"; before, once per edition and browser, DEC-102):
 *  on the first page of a visit, until it is closed; a reload does not bring it back. */
const welcome = oncePerVisit('obs-welcome-visit');
/** Starting the tour closes it for the rest of the visit. */
export const closeWelcome = welcome.close;
/** Whether the welcome card covers the cockpit on this page. */
export const useWelcomeShown = welcome.useShown;

/** The first screen of a visit: what the Observatory is, for whom, and how to read it. The tour and the main view stay
 *  one tap away. It is also the tour's first stop (DEC-165): there the tour's count, close and way through the stops
 *  replace its two buttons. */
export function Welcome({ onTour, tour }: { onTour: () => void; tour?: TourControls }) {
  const shown = welcome.useShown() || !!tour;
  // Esc closes it, as "Explore on my own" does.
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') welcome.close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shown]);
  if (!shown) return null;
  const close = welcome.close;
  return (
    <aside className={`obs-welcome${tour ? ' is-touring' : ''}`} aria-label="About this Observatory">
      <HudLabel icon="eu" tone="gold">
        Edition {edition.edition} · data {FIRST}–{LAST}
      </HudLabel>
      {tour && (
        <span className="obs-welcome__tour">
          <span className="obs-tour__count">
            {tour.index} / {tour.total}
          </span>
          <button
            type="button"
            className="obs-icon-btn"
            onClick={tour.onEnd}
            aria-label="End the tour"
            data-tip="End the tour"
          >
            <Icon name="close" />
          </button>
        </span>
      )}
      <h2>Is Europe’s technological sovereignty strengthening or weakening, and where?</h2>
      <ul className="obs-welcome__lines">
        <li>
          <Icon name="eu" /> For an analyst in an EU economic-security unit
        </li>
        <li>
          <Icon name="chip" /> <Icon name="antenna" /> <Icon name="satellite" />
          <span>
            <span className="obs-line">3 value chains</span>
            <span className="obs-line">
              {FIRST}–{LAST}
            </span>
            <span className="obs-line">Official EU datasets</span>
          </span>
        </li>
        <li>
          <Icon name="traffic" /> Where Europe depends on one state, and which lever fits
        </li>
        <li>
          <Icon name="eye" />
          <span>
            <span className="obs-line">Up = one state holds more</span>
            <span className="obs-line">Right = Europe sells more</span>
          </span>
        </li>
      </ul>
      {/* Where this work comes from (corrected 29 Nov, Stéphane: "this dashboard is the fruit of the Data Viz course, and
          content is from official EU datasets"): the course, the data, then the cartography it reads. */}
      <p className="obs-welcome__origin">
        <EfreiLogo className="obs-welcome__logo" />
        <span>
          <span className="obs-line">My Data Visualisation &amp; BI project at EFREI.</span>
          <span className="obs-line">
            Official EU datasets: Eurostat, the European Defence Agency and the Commission’s Joint Research
            Centre.
          </span>
          <span className="obs-line">
            Built on my{' '}
            <Link to="/courses/cartography" prefetch="intent" viewTransition>
              systemic cartography
            </Link>
            .
          </span>
        </span>
      </p>
      {tour ? (
        <TourNav {...tour} />
      ) : (
        <div className="obs-welcome__actions">
          <button
            type="button"
            className="obs-pill obs-pill--gold"
            onClick={() => {
              close();
              onTour();
            }}
          >
            <Icon name="play" /> Take the tour ({TOUR.length} stops)
          </button>
          <button type="button" className="obs-pill" onClick={close} data-tip="Close this card and explore">
            Explore on my own
          </button>
        </div>
      )}
    </aside>
  );
}

/** EU27, then the member states in alphabetical order: the picker's list, built once. */
const MEMBER_OPTIONS = [
  { code: null as string | null, name: 'EU27', flag: 'EU' },
  ...[...MEMBER_STATES]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((m) => ({ code: m.code, name: m.name, flag: m.code })),
];

/* ================================================================================================= member picker */
/** EU27 or one member state, each with its flag (DEC-071): a list the reader opens, arrows and Enter work in it. */
function MemberPicker({
  member,
  onMember,
}: {
  member: string | null;
  onMember: (code: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const options = MEMBER_OPTIONS;
  const current = options.find((o) => o.code === member) ?? options[0];
  const choose = (i: number) => {
    onMember(options[i].code);
    setOpen(false);
  };
  return (
    <div
      className="obs-picker"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        className="obs-picker__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Member state: ${current.name}`}
        data-tip="Member state"
        data-tip-note="Open one member state’s figures"
        onClick={() => {
          setActive(Math.max(0, options.indexOf(current)));
          setOpen(!open);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
            setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
          } else if (e.key === 'Enter' && open) {
            e.preventDefault();
            choose(active);
          } else if (e.key === 'Escape') setOpen(false);
        }}
      >
        <Flag code={current.flag} /> {current.name}
        <span className="obs-picker__chevron" aria-hidden="true" />
      </button>
      {open && (
        <ul className="obs-picker__list" role="listbox" aria-label="Member state">
          {options.map((o, i) => (
            <li
              key={o.name}
              role="option"
              aria-selected={o.code === member}
              className={i === active ? 'is-active' : undefined}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(i);
              }}
            >
              <Flag code={o.flag} /> {o.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
