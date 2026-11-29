// The question card of the four blocks: the question with its icon, the key figures the engine computes from the data
// (#facts, each in its coloured box), the key, one chip per item (DEC-076): how to read the figure, never a verdict
// (DEC-065), and the concepts the block uses, each a chip with its definition (DEC-056). An arrow right of the
// question folds the figures, the key and the concepts, as on the Observatory (DEC-079, DEC-085, DEC-095, DEC-096).
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
  type TransitionEvent,
} from 'react';
import { Link } from 'react-router';
import { CONCEPTS, type ConceptId } from './kit/concepts';
import { Icon } from './kit/Icon';
import { pick, PURPOSE_TITLES, type Purpose, type PurposeKey } from './purpose';

/** The view on screen, for a block with several (the map's data-view, the value chains' data-v), followed as the
 *  reader switches. */
function useViewOnScreen(ref: RefObject<HTMLElement | null>) {
  const [view, setView] = useState<string | null>(null);
  useEffect(() => {
    const scope = ref.current?.closest('main');
    if (!scope) return;
    const read = () => {
      const on = scope.querySelector<HTMLElement>(
        '[data-view][aria-pressed="true"], [data-v][aria-pressed="true"]',
      );
      setView(on ? (on.dataset.view ?? on.dataset.v ?? null) : null);
    };
    const watch = new MutationObserver(read);
    watch.observe(scope, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    read();
    return () => watch.disconnect();
  }, [ref]);
  return view;
}

/**
 * What the view shows and why it matters, the Observatory's two titles (DEC-066), under the question and outside the
 * fold. Only the titles show (Stéphane, 26 Nov: "the title to appear only, with information displayed when hovering
 * over the title"): the mouse reads the sentence in the bubble; a tap or Enter opens it just under the title, over the
 * figure, so nothing moves; a second tap, Escape or a tap elsewhere closes it. A block with several views gives the
 * sentence of the view on screen.
 */
function PurposeTitles({ purpose }: { purpose: Purpose }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const view = useViewOnScreen(ref);
  const [open, setOpen] = useState<PurposeKey | null>(null);
  // the sentence stays while the panel fades out
  const [shown, setShown] = useState<PurposeKey>('shows');
  useClearOfControls(ref);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div className={`carto-purpose${open ? ' is-open' : ''}`} ref={ref}>
      {PURPOSE_TITLES.map((t) => (
        <button
          key={t.key}
          type="button"
          className="carto-purpose__title"
          aria-expanded={open === t.key}
          aria-controls={`${id}-text`}
          data-tip={t.label}
          data-tip-note={pick(purpose[t.key], view)}
          onClick={() => {
            setShown(t.key);
            setOpen(open === t.key ? null : t.key);
          }}
        >
          <Icon name={t.icon} />
          {t.label}
        </button>
      ))}
      <div className="carto-purpose__text" id={`${id}-text`} aria-live="polite" inert={!open}>
        {pick(purpose[shown], view)}
      </div>
    </div>
  );
}

/** The block's own controls floating over the figure (the map's views, the chains' menus, the scenarios). */
const floating = (scope: Element, card: Element) =>
  [...scope.children].filter(
    (c): c is HTMLElement =>
      c instanceof HTMLElement &&
      c !== card &&
      c.classList.contains('hud') &&
      /absolute|fixed/.test(getComputedStyle(c).position),
  );

/**
 * The two titles never run under the block's controls: beside them they wrap onto two lines while there is room,
 * otherwise they start just under them. The figure then takes its room again (`carto:reframe`, frame.ts).
 */
function useClearOfControls(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = ref.current;
    const card = el?.closest('.hud.title');
    const scope = card?.parentElement;
    if (!el || !card || !scope) return;
    const fit = () => {
      const before = `${el.style.maxWidth}|${el.style.marginTop}`;
      el.style.maxWidth = '';
      el.style.marginTop = '';
      const controls = floating(scope, card);
      for (let pass = 0; pass < 3; pass++) {
        const box = el.getBoundingClientRect();
        const hit = controls
          .map((c) => c.getBoundingClientRect())
          .find(
            (r) =>
              r.width > 0 &&
              r.height > 0 &&
              r.left < box.right &&
              r.right > box.left &&
              r.top < box.bottom &&
              r.bottom > box.top,
          );
        if (!hit) break;
        const room = hit.left - box.left - 12;
        if (room >= 170 && !el.style.maxWidth) el.style.maxWidth = `${Math.floor(room)}px`;
        else {
          el.style.maxWidth = '';
          const margin = parseFloat(getComputedStyle(el).marginTop) || 0;
          el.style.marginTop = `${Math.ceil(margin + hit.bottom - box.top + 10)}px`;
        }
      }
      if (`${el.style.maxWidth}|${el.style.marginTop}` !== before)
        window.dispatchEvent(new Event('carto:reframe'));
    };
    const watch = new ResizeObserver(fit);
    [card, ...floating(scope, card)].forEach((c) => watch.observe(c));
    window.addEventListener('resize', fit);
    fit();
    return () => {
      watch.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [ref]);
}

// The card is folded each time a block opens (Stéphane, 25 Nov: "I want it closed"; 26 Nov: "Once again I want it to
// be collapsed by default"), so the figure opens with its whole height. The arrow opens it for this visit only: no
// choice is kept, and the Observatory's own fold preference never reaches the cartography.

/**
 * The figure follows the fold, as the Observatory's chart does: on the click, the card says where its bottom will be
 * once folded or open (`data-bottom`), and the blocks lay their figure out for that room at once, easing into it while
 * the card eases (`carto:reframe`, frame.ts). The card's own height animates with the Observatory's timing.
 */
function announce(card: HTMLElement, opening: boolean) {
  const fold = card.querySelector<HTMLElement>('.carto-card__fold'),
    body = card.querySelector<HTMLElement>('.carto-card__body');
  if (!fold || !body) return;
  const now = fold.getBoundingClientRect().height,
    goal = opening ? body.scrollHeight : 0;
  card.dataset.bottom = String(Math.round(card.getBoundingClientRect().bottom + goal - now));
  window.dispatchEvent(new Event('carto:reframe'));
}

/** The Observatory's arrow, with its words: down to unfold, up to fold. */
function CardToggle({ folded, onToggle }: { folded: boolean; onToggle: () => void }) {
  const label = folded ? 'Show the key figures' : 'Hide the key figures';
  return (
    <button
      type="button"
      className="carto-card__toggle"
      aria-expanded={!folded}
      aria-controls="carto-card-fold"
      aria-label={label}
      onClick={(e) => {
        onToggle();
        const card = e.currentTarget.closest<HTMLElement>('.hud.title');
        if (card) announce(card, folded);
      }}
      data-tip={label}
      data-tip-note={
        folded ? 'Figures, key and concepts above the chart' : 'The chart takes the whole height'
      }
    >
      <span className="carto-card__chevron" aria-hidden="true" />
    </button>
  );
}

/** Once the card has eased to its new height, it measures as it is again. */
function settle(e: TransitionEvent<HTMLDivElement>) {
  if (e.target !== e.currentTarget || e.propertyName !== 'grid-template-rows') return;
  const card = e.currentTarget.closest<HTMLElement>('.hud.title');
  if (card) delete card.dataset.bottom;
}

export function QuestionCard({
  question,
  keys,
  concepts,
  purpose,
}: {
  question: string;
  keys: ReactNode[];
  concepts: ConceptId[];
  /** What the view shows and why it matters (purpose.ts). */
  purpose?: Purpose;
}) {
  // Folded at every opening. The fold eases only once the reader uses the arrow, so the figure lays out a single time.
  const [eased, setEased] = useState(false);
  const [folded, setFolded] = useState(true);
  return (
    // data-react: React drives this card, so the engine's reset keeps its node (useEngine.ts).
    <div className={`hud title${folded ? ' is-folded' : ''}`} data-react="">
      <p className="ask">
        <svg className="qi" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.5" />
          <circle cx="12" cy="16.6" r=".4" />
        </svg>
        {question}
        <CardToggle
          folded={folded}
          onToggle={() => {
            setEased(true);
            setFolded(!folded);
          }}
        />
      </p>
      {purpose && <PurposeTitles purpose={purpose} />}
      {/* Folded, the figures, the key and the concepts step aside smoothly and the chart takes the whole height. */}
      <div
        id="carto-card-fold"
        className={`carto-card__fold${folded ? '' : ' is-open'}${eased ? ' is-eased' : ''}`}
        inert={folded}
        onTransitionEnd={settle}
      >
        <div className="carto-card__body">
          <div className="facts" id="facts"></div>
          <div
            className="read"
            data-tip="How to read the figure"
            data-tip-note="The marks, colours and lines of the drawing"
          >
            <svg className="qi" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M2.5 12C4.8 7.6 8 5.5 12 5.5s7.2 2.1 9.5 6.5c-2.3 4.4-5.5 6.5-9.5 6.5S4.8 16.4 2.5 12z" />
              <circle cx="12" cy="12" r="2.8" />
            </svg>
            {/* One short key line, at most three chips (DEC-108). */}
            <ul className="carto-keys" aria-label="How to read the figure">
              {/* A fixed list, never reordered: its position is its identity. */}
              {keys.map((key, i) => (
                <li key={i} className="carto-key">
                  {key}
                </li>
              ))}
            </ul>
          </div>
          {/* The concepts behind their label, as plain underlined words, as on the Observatory (DEC-056, DEC-108). */}
          <p className="carto-concepts">
            <span className="carto-concepts__label">
              <svg className="qi" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M9.2 18h5.6M10.2 21h3.6M8.6 14.6A6 6 0 1 1 15.4 14.6c-.4.3-.6.8-.6 1.3V18H9.2v-2.1c0-.5-.2-1-.6-1.3z" />
              </svg>
              Concepts
            </span>
            {concepts.map((id) => {
              const c = CONCEPTS[id];
              return (
                <Link
                  key={id}
                  to={c.to}
                  className="carto-concept"
                  data-tip={c.name}
                  data-tip-kicker="Concept"
                  data-tip-note={`${c.what} · ${c.why}`}

                  viewTransition
                >
                  {c.name}
                </Link>
              );
            })}
          </p>
        </div>
      </div>
    </div>
  );
}

/** The detail panel every block opens on a tap (#panel); the engine writes its title and body. */
export function DetailPanel() {
  return (
    <aside className="panel closed" id="panel" aria-live="polite">
      <header>
        <span className="k" id="pk"></span>
        <button type="button" id="pclose" aria-label="Close the panel" data-tip="Close the panel">
          <Icon name="close" />
        </button>
      </header>
      <div className="body" id="pbody"></div>
    </aside>
  );
}
