// The cartography's guided tour, the Observatory's own (its chrome.tsx: TourCard and the Tour button of the top bar), across the five pages. The stop lives in the address (?tour=N), as the Observatory keeps its
// state there: a stop opens its page, Previous and Next move through the stops, ← → too, Escape ends the tour.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { oncePerVisit } from '~/components/oncePerVisit';
import { EfreiLogo, ORIGIN } from '../../origin';
import { pageOf } from '../blocks';
import { TourIcon } from './icons';
import { STOPS } from './stops';
import './tour.css';

/** The stop the address names (1-based), or 0 outside the tour; moving to a stop opens its page. */
export function useTour() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const asked = Number(params.get('tour'));
  const index = Number.isInteger(asked) && asked >= 1 && asked <= STOPS.length ? asked : 0;
  const go = useCallback(
    (n: number) => {
      if (n < 1 || n > STOPS.length) return;
      const path = pageOf(STOPS[n - 1].page).path;
      // A stop on the same page keeps the block's own state (its hash); a new page opens as it comes.
      navigate(`${path}?tour=${n}${path === pathname ? hash : ''}`, {
        replace: true,
        preventScrollReset: true,
      });
    },
    [navigate, pathname, hash],
  );
  const end = useCallback(
    () => navigate({ pathname, hash }, { replace: true, preventScrollReset: true }),
    [navigate, pathname, hash],
  );
  return { index, go, end };
}

/** The gold Tour button: it calls until the reader has opened the tour once (DEC-093). */
export function TourButton() {
  const { index, go, end } = useTour();
  return (
    <button
      type="button"
      // The Tour calls on every arrival while it is not running (DEC-093, 26 Nov: even after a first tour).
      className={`carto-pill carto-pill--gold${index ? ' is-on' : ' is-calling'}`}
      onClick={() => (index ? end() : go(1))}
      data-tip="Guided tour"
      data-tip-note={`${STOPS.length} stops: what the cartography is for, the five blocks in reading order, the evidence map, your tools`}
    >
      {index ? (
        <>
          <TourIcon name="close" /> End the tour
        </>
      ) : (
        <>
          <TourIcon name="play" /> Tour
        </>
      )}
    </button>
  );
}

/** The block's key figures as its question card shows them: the engine writes them into #facts, so the card follows
 *  that element. */
const watchFacts = (change: () => void) => {
  const facts = document.getElementById('facts');
  if (!facts) return () => undefined;
  const watch = new MutationObserver(change);
  watch.observe(facts, { childList: true, subtree: true, characterData: true });
  return () => watch.disconnect();
};
const readFacts = () => document.getElementById('facts')?.innerHTML ?? '';
const noFacts = () => '';

function useFacts(on: boolean) {
  const html = useSyncExternalStore(watchFacts, readFacts, noFacts);
  return on ? html : '';
}

function TourCard({ index, go, end }: { index: number; go: (n: number) => void; end: () => void }) {
  // A briefing (DEC-086): what the stop explains, what it brings, where to look; the box takes the height of its
  // content.
  const stop = STOPS[index - 1];
  const facts = useFacts(Boolean(stop.figures));
  const total = STOPS.length;
  return (
    <aside className="carto-tour" aria-label="Guided tour" aria-live="polite">
      <header>
        <span className="carto-tour__beat">
          <TourIcon name={stop.glyph} />
          <span>{stop.beat}</span>
        </span>
        <span className="carto-tour__count">
          {index} / {total}
        </span>
        <button
          type="button"
          className="carto-tour__close"
          onClick={end}
          aria-label="End the tour"
          data-tip="End the tour"
        >
          <TourIcon name="close" />
        </button>
      </header>
      <h2>{stop.title}</h2>
      <ul className="carto-tour__points">
        {stop.points.map((p) => (
          <li key={p.text}>
            <TourIcon name={p.icon} />
            <span>{p.text}</span>
          </li>
        ))}
      </ul>
      <p className="carto-tour__brings">
        <b>What it brings you</b>
        <span>{stop.brings}</span>
      </p>
      {facts && <div className="carto-tour__facts" dangerouslySetInnerHTML={{ __html: facts }} />}
      <p className="carto-tour__look">
        <TourIcon name="eye" /> {stop.look}
      </p>
      <nav className="carto-tour__nav">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 1}
          data-tip="Previous stop · ←"
        >
          ← Previous
        </button>
        <span className="carto-tour__dots" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i + 1 === index ? 'is-current' : undefined} />
          ))}
        </span>
        {index < total ? (
          <button type="button" onClick={() => go(index + 1)} data-tip="Next stop · →">
            Next →
          </button>
        ) : (
          <button type="button" onClick={end} data-tip="End the tour and explore">
            Explore <TourIcon name="check" />
          </button>
        )}
      </nav>
    </aside>
  );
}

/** The welcome card, back once per visit (Stéphane, 29 Nov: "Yes, once per visit"; removed on 25 Nov because "a card
 *  on every reload makes no sense"): on the first block page of a visit, bottom left so the figure stays in view (25
 *  Nov), until it is closed or the tour starts. A reload or another page of the same visit does not show it again. */
const welcome = oncePerVisit('carto-welcome-visit');

function Welcome({ onTour }: { onTour: () => void }) {
  const shown = welcome.useShown();
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') welcome.close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shown]);
  if (!shown) return null;
  return (
    <aside className="carto-welcome" aria-label="About this cartography">
      <span className="carto-welcome__label">
        <TourIcon name="eu" />
        <span className="carto-welcome__label-text">
          <span>Edition 2026</span>
          <span className="carto-welcome__label-sub">data 2015–2025</span>
        </span>
      </span>
      <h2>What does Europe’s sovereignty rest on, from its needs to its levers?</h2>
      <ul className="carto-welcome__lines">
        <li>
          <TourIcon name="target" /> <TourIcon name="link" /> <TourIcon name="globe" />{' '}
          <TourIcon name="lever" /> <TourIcon name="warning" />
          <span>
            <span className="carto-welcome__line">5 blocks and an evidence map</span>
            <span className="carto-welcome__line">Official EU texts</span>
            <span className="carto-welcome__line">EU trade data, 2015–2025</span>
          </span>
        </li>
        <li>
          <TourIcon name="shield" /> Where one cut could stop a function Europe must keep running
        </li>
        <li>
          <TourIcon name="eye" />
          <span>
            <span className="carto-welcome__line">The question, top left</span>
            <span className="carto-welcome__line">Tap any mark for its sources</span>
          </span>
        </li>
      </ul>
      {/* Where this work comes from, as the Observatory's card says its own (29 Nov): the speech, then the Observatory
          that reads it. */}
      <p className="carto-welcome__origin">
        <EfreiLogo className="carto-welcome__logo" />
        <span>
          <span className="carto-welcome__line">
            Born from my EFREI speech <q>{ORIGIN[0].quote}</q>.
          </span>
          <span className="carto-welcome__line">
            Read by my{' '}
            <Link to="/courses/sovereignty-observatory" prefetch="intent" viewTransition>
              Observatory
            </Link>
            .
          </span>
        </span>
      </p>
      <div className="carto-welcome__actions">
        <button
          type="button"
          className="carto-pill carto-pill--gold"
          onClick={() => {
            welcome.close();
            onTour();
          }}
        >
          <TourIcon name="play" /> Take the tour ({STOPS.length} stops)
        </button>
        <button
          type="button"
          className="carto-pill"
          onClick={welcome.close}
          data-tip="Close this card and explore"
        >
          Explore on my own
        </button>
      </div>
    </aside>
  );
}

/** The tour card while the tour runs, on every page of the cartography; the welcome card otherwise, once per visit. */
export function CartographyTour() {
  const { index, go, end } = useTour();
  // starting the tour, from the header or the card, closes the welcome for the rest of the visit
  useEffect(() => {
    if (index) welcome.close();
  }, [index]);
  // ← → move through the stops, Escape ends the tour; a field keeps its own keys.
  useEffect(() => {
    if (!index) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest('input, select, textarea')) return;
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
      else if (e.key === 'Escape') end();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, go, end]);
  return index ? <TourCard key={index} index={index} go={go} end={end} /> : <Welcome onTour={() => go(1)} />;
}
