// Decision support as a board (DEC-054): what to act on first, what to protect, what to watch, how Europe's own
// effort moves, and the limits, as cards with their figure, their trend and a link to the evidence. Every figure is
// computed from the edition file, by value (€): the lever follows the situation by value (DEC-046). The notebook's
// synthesis (its section 9) stays in the notebook: the board is its visual telling (DEC-077). Under the cards, which
// are its evidence, the brief's "Decision Support / Recommendations" in Stéphane's validated words (DEC-122). The two
// are two views of the board, switched as a watch's views (DEC-126): ‹ › or ← →, or a view's chip. Each group of the
// first view is a band, its cards side by side on shared rows, so their edges line up and no gap opens (DEC-128).
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { edition, FIRST, LAST, tradeIn, type MatrixRow } from '../edition';
import { CHAINS, CHAIN_KEYS, SITUATIONS, WATCHES, stateName } from '../constants';
import { amount, ratio, share } from '../utils/format';
import { Icon, Lines, MarkGlyph, type IconName } from '../components/Icon';
import { HudLabel } from '../components/HudBox';
import { RANKED, itemChains, itemName } from './items';
import type { LensId } from './model';
import { ConceptChips } from './concepts';
import { Flag } from '../components/Flag';
import { ItemImage } from '../components/ItemImage';
import type { Tone } from '../components/HudBox';
import { DECISION_SUPPORT, type SupportItem, type SupportLink } from './decisionSupport';
import { tips } from './tooltip';

/** A small line of a series: grey, its last point coloured by the reading (good or bad for Europe). */
function Spark({ values, tone }: { values: number[]; tone: 'good' | 'bad' | 'flat' }) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pts = values.map((v, i) => [
    2 + (i / Math.max(1, values.length - 1)) * 76,
    20 - ((v - lo) / (hi - lo || 1)) * 16,
  ]);
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg className={`obs-board__spark is-${tone}`} viewBox="0 0 80 24" aria-hidden="true">
      <path d={`M${pts.map((p) => p.join(',')).join(' L')}`} />
      <circle cx={lx} cy={ly} r={2.6} />
    </svg>
  );
}

/** A lever written with its number and name (DEC-043), one chip per lever. */
function Levers({ lever }: { lever: string }) {
  return (
    <span className="obs-board__levers">
      {lever.split(' + ').map((l) => (
        <span key={l} className="obs-board__lever">
          <Icon name="lever" />
          <span>
            <Lines text={l.replace(/^lever /, 'Lever ')} />
          </span>
        </span>
      ))}
    </span>
  );
}

/** One group of the decision support: its label, then its items, each with the button to the view that proves it. Two
 *  columns whose boxes share rows (DEC-126, Stéphane: "Always fill the gap and align"): the insights on the left, the
 *  recommendations on the right, the limitation below the third insight across both (DEC-141). An insight opens with
 *  the watch and the question it answers, then its notion before its finding (DEC-146), so no two read alike. */
/** A click on a box of the board brings it to the middle of the board's window (DEC-161, Stéphane: "while cliking on the
 *  reco/insight/limitation box, center vertically over it"); a box taller than the window shows its top. */
function centre(box: HTMLElement) {
  tips.hide();
  let frame = box.parentElement;
  while (frame && !/auto|scroll/.test(getComputedStyle(frame).overflowY)) frame = frame.parentElement;
  const room = frame && frame.scrollHeight > frame.clientHeight ? frame.clientHeight : window.innerHeight;
  box.scrollIntoView({
    block: box.offsetHeight > room ? 'start' : 'center',
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
}

/** A sentence of the board with its links on their words (DEC-164): a page of the site, or an item's detail. */
function Linked({
  text,
  links = [],
  onItem,
}: {
  text: string;
  links?: SupportLink[];
  onItem: (key: string) => void;
}) {
  const link = links.find((l) => text.includes(l.words));
  if (!link) return text;
  const at = text.indexOf(link.words);
  const rest = links.filter((l) => l !== link);
  const tip = { 'data-tip': link.tip, 'data-tip-note': link.note };
  return (
    <>
      <Linked text={text.slice(0, at)} links={rest} onItem={onItem} />
      {'page' in link ? (
        <Link className="obs-support__ref" to={link.page} prefetch="intent" viewTransition {...tip}>
          {link.words}
        </Link>
      ) : (
        <button type="button" className="obs-support__ref" onClick={() => onItem(link.item)} {...tip}>
          {link.words}
        </button>
      )}
      <Linked text={text.slice(at + link.words.length)} links={rest} onItem={onItem} />
    </>
  );
}

function SupportGroup({
  kind,
  label,
  icon,
  tone,
  items,
  onView,
  onItem,
}: {
  kind: 'insights' | 'recommendations' | 'limitation';
  label: string;
  icon: IconName;
  tone: Tone;
  items: SupportItem[];
  onView: (lens: LensId, view: string) => void;
  onItem: (key: string) => void;
}) {
  const numbered = items.length > 1;
  return (
    <section className={`obs-support__group obs-support__group--${kind} is-${tone}`} aria-label={label}>
      <HudLabel icon={icon} tone={tone}>
        {label}
      </HudLabel>
      <ol className="obs-support__items">
        {items.map(({ title, intro, asks, rows, links, evidence }, i) => (
          <li
            key={title}
            className="obs-support__item"
            onClick={(e) => {
              // Its own link keeps its job.
              if ((e.target as Element).closest('a, button')) return;
              centre(e.currentTarget);
            }}
            data-tip={title}
            data-tip-note={
              evidence
                ? `Its evidence: “${evidence.question}”`
                : 'It reads the whole edition: every figure comes from trade statistics.'
            }
          >
            {/* the limitation reads the whole edition: its kicker names the method (DEC-167) */}
            {intro && (evidence || asks) && (
              <p className="obs-support__kicker">
                <span>{evidence ? WATCHES.find((w) => w.id === evidence.lens)?.name : 'Method'}</span>
                <span>{asks ?? evidence?.question}</span>
              </p>
            )}
            <h4 className="obs-support__head">
              {numbered && (
                <span className="obs-support__num" aria-hidden="true">
                  {i + 1}
                </span>
              )}
              <span>{title}</span>
            </h4>
            {intro && (
              <p className="obs-support__intro">
                <Linked text={intro} links={links} onItem={onItem} />
              </p>
            )}
            {rows.map((row) => (
              <p key={row}>
                <Linked text={row} links={links} onItem={onItem} />
              </p>
            ))}
            {evidence && (
              <button
                type="button"
                className="obs-support__link"
                onClick={() => onView(evidence.lens, evidence.view)}
                data-tip="See the evidence"
                data-tip-note={`Opens the view “${evidence.question}”`}
              >
                See the evidence <span aria-hidden="true">→</span>
              </button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The board's two views (DEC-126): the cards, then the recommendations in Stéphane's words. Each title is the view's
 *  heading. */
const PAGES = [
  { title: 'Where to act', heading: 'Where Europe must act, and with which lever' },
  { title: 'Recommendations', heading: 'Decision Support / Recommendations' },
] as const;

const shares = (r: MatrixRow) => r.eur.path.map((p) => p.share ?? 0);
const last = (xs: number[]) => xs[xs.length - 1];

interface Props {
  onItem: (key: string) => void;
  onView: (lens: LensId, view: string) => void;
  onClose: () => void;
}

export function DecisionBoard({ onItem, onView, onClose }: Props) {
  const trade = tradeIn('eur');
  const act = RANKED.filter((r) => r.eur.situation === '🔴 Dependency');
  const protect = RANKED.filter((r) => r.eur.situation === '🟢 Strength');

  // Watch: the signals of this edition.
  const telecom = (y: number) => trade.coverage.telecom[String(y)].coverage;
  const telecomSeries = Object.keys(trade.coverage.telecom).map((y) => telecom(Number(y)));
  const apparent = CHAIN_KEYS.filter((c) => trade.apparent_diversification[c]?.flag).length;
  const footprint = (code: string) => {
    const row = trade.footprint.shares[trade.footprint.states.indexOf(code)] ?? [];
    return row.filter((s) => s >= 0.1).length;
  };

  // Levers: Europe's own effort.
  const rt = edition.defence_rt;
  const rtSeries = Object.values(rt.series).map((v) => v.share);
  const ict = edition.rd_shares['ICT hardware']?.shares.EU ?? [];
  const inv = edition.defence_investment_2025;
  const invMet = inv.member_states.filter((m) => m.share >= inv.benchmark).length;

  // The view shown; ← → step through the views while the board is open, as through a watch's views.
  const [page, setPage] = useState(0);
  const step = (by: number) => setPage((k) => (k + by + PAGES.length) % PAGES.length);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName))
        return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section className="obs-board" aria-label="Decision support">
      {/* The sections' own title layout (DEC-145, Stéphane: "This title layout should be the same as for the
          sections"): the view bar (the gold name, the step, the views), then the title in the question's line, the
          edition at its right where a chart says what is better for Europe. */}
      <header className="obs-board__head">
        <nav className="obs-viewbar obs-board__bar" aria-label="Views of the decision support">
          <span className="obs-viewbar__lens">
            <Icon name="flag" /> Decision support
          </span>
          <span className="obs-viewbar__step">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous view"
              data-tip="Previous view · ←"
            >
              ‹
            </button>
            <span>
              {page + 1} / {PAGES.length}
            </span>
            <button type="button" onClick={() => step(1)} aria-label="Next view" data-tip="Next view · →">
              ›
            </button>
          </span>
          <div className="obs-viewbar__views">
            <span className="obs-viewbar__chips">
              {PAGES.map((p, k) => (
                <button
                  key={p.title}
                  type="button"
                  aria-pressed={k === page}
                  onClick={() => setPage(k)}
                  data-tip={p.heading}
                >
                  {p.title}
                </button>
              ))}
            </span>
          </div>
        </nav>
        <button
          type="button"
          className="obs-icon-btn"
          onClick={onClose}
          aria-label="Close the decision support"
          data-tip="Close the decision support"
        >
          <Icon name="close" />
        </button>
        <div className="obs-board__title">
          <div className="obs-vcard__ask has-way">
            <h2 className="obs-vcard__q">{PAGES[page].heading}</h2>
            <p className="obs-board__edition obs-tone--gold">
              <span className="obs-line">Edition {edition.edition}</span>
              <span className="obs-line">by value (€)</span>
            </p>
          </div>
          {page === 0 && <ConceptChips ids={['situation', 'lever', 'mark', 'coverage', 'topShare']} />}
        </div>
      </header>

      {page === 0 ? (
        <div key="act" className="obs-board__page">
          <div className="obs-board__grid">
            {/* ------------------------------------------------ act first */}
            <section className="obs-board__group obs-board__group--act">
              <HudLabel icon="alert" tone="red">
                Act first · {act.length} dependencies
              </HudLabel>
              <div className="obs-board__cards" data-n={act.length}>
                {act.map((r) => (
                  /* The card, then its loss simulated in the cartography (DEC-157): a link cannot sit inside the
                     card's button, so both share a cell and the link is drawn in the card's foot. */
                  <div key={r.key} className="obs-board__cell">
                    <button
                      type="button"
                      className="obs-board__card is-bad"
                      onClick={() => onItem(r.key)}
                      data-tip={`Open ${itemName(r)}`}
                      data-tip-note="Its evidence, its path since 2015 and its lever · coverage ratio = exports ÷ imports"
                    >
                      <span className="obs-board__name">
                        <ItemImage kind={r.kind} code={r.key} />{' '}
                        {itemChains(r).map((c) => (
                          <Icon key={c} name={CHAINS[c].glyph} />
                        ))}{' '}
                        {itemName(r)} <MarkGlyph token={r.mark} />
                      </span>
                      <span className="obs-board__figures">
                        <b>{share(r.eur.share, 0)}</b>
                        <small>
                          <Flag code={r.eur.first_state} /> {stateName(r.eur.first_state)}
                        </small>
                        <b>{ratio(r.eur.ratio)}</b>
                        <small>coverage ratio</small>
                        <Spark values={shares(r)} tone={last(shares(r)) > shares(r)[0] ? 'bad' : 'good'} />
                      </span>
                      <Levers lever={r.lever} />
                    </button>
                    <Link
                      className="obs-whatif obs-whatif--card"
                      to={`/courses/cartography/what-if?cut=${encodeURIComponent(r.key)}`}
                      prefetch="intent"
                      viewTransition
                      aria-label={`What if ${itemName(r)} is missing?`}
                      data-tip="What if it is missing?"
                      data-tip-note={`The cartography’s What if block opens with ${itemName(r)} cut: where the shock travels, which member states are exposed, which functions are hit.`}
                    >
                      What if it is missing? <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* ------------------------------------------------ protect */}
            <section className="obs-board__group obs-board__group--protect">
              <div className="obs-board__bandhead">
                <HudLabel icon="shield" tone="green">
                  Protect · {protect.length} strengths
                </HudLabel>
                <p className="obs-board__note">
                  <Icon name="takeaway" /> Protect them, use them as leverage
                </p>
              </div>
              <div className="obs-board__cards" data-n={protect.length}>
                {protect.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    className="obs-board__card is-good"
                    onClick={() => onItem(r.key)}
                    data-tip={`Open ${itemName(r)}`}
                    data-tip-note="Its evidence, its path since 2015 and its lever · coverage ratio = exports ÷ imports"
                  >
                    <span className="obs-board__name">
                      <ItemImage kind={r.kind} code={r.key} />{' '}
                      {itemChains(r).map((c) => (
                        <Icon key={c} name={CHAINS[c].glyph} />
                      ))}{' '}
                      {itemName(r)}
                    </span>
                    <span className="obs-board__figures">
                      <b>{r.eur.ratio > 100 ? 'Exported' : `×${ratio(r.eur.ratio)}`}</b>
                      <small>{r.eur.ratio > 100 ? 'hardly imported' : 'coverage ratio'}</small>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* ------------------------------------------------ watch */}
            <section className="obs-board__group">
              <HudLabel icon="eye" tone="gold">
                Signals
              </HudLabel>
              <div className="obs-board__cards" data-n={3}>
                <button
                  type="button"
                  className="obs-board__card is-bad"
                  onClick={() => onView('dependencies', '4-2')}
                  data-tip="See the evidence"
                  data-tip-note="Opens the figure behind this card"
                >
                  <span className="obs-board__name">
                    <Icon name={CHAINS.telecom.glyph} /> {CHAINS.telecom.name} loses ground
                  </span>
                  <span className="obs-board__figures">
                    <b>
                      {ratio(telecom(FIRST))} → {ratio(telecom(LAST))}
                    </b>
                    <small>
                      coverage ratio, {FIRST} → {LAST}
                    </small>
                    <Spark values={telecomSeries} tone="bad" />
                  </span>
                </button>
                <button
                  type="button"
                  className="obs-board__card is-bad"
                  onClick={() => onView('instrumentalisation', '6-2')}
                  data-tip="See the evidence"
                  data-tip-note="Opens the figure behind this card"
                >
                  <span className="obs-board__name">
                    <Icon name="mask" /> Diversification only apparent
                  </span>
                  <span className="obs-board__figures">
                    <b>
                      {apparent} of {CHAIN_KEYS.length}
                    </b>
                    <small>chains: only apparent</small>
                  </span>
                </button>
                <button
                  type="button"
                  className="obs-board__card is-bad"
                  onClick={() => onView('instrumentalisation', '6-3')}
                  data-tip="See the evidence"
                  data-tip-note="Opens the figure behind this card"
                >
                  <span className="obs-board__name">
                    <Icon name="globe" /> Two states across many systems
                  </span>
                  <span className="obs-board__figures">
                    <b>{footprint('CN')}</b>
                    <small>footprint of China</small>
                    <b>{footprint('US')}</b>
                    <small>footprint of the United States</small>
                  </span>
                </button>
              </div>
            </section>

            {/* ------------------------------------------------ levers */}
            <section className="obs-board__group">
              <HudLabel icon="lever" tone="cyan">
                Europe’s own effort
              </HudLabel>
              <div className="obs-board__cards" data-n={ict.length > 1 ? 3 : 2}>
                <button
                  type="button"
                  className="obs-board__card is-bad"
                  onClick={() => onView('levers', '7-1')}
                  data-tip="See the evidence"
                  data-tip-note="Opens the figure behind this card"
                >
                  <span className="obs-board__name">
                    <Icon name="flask" /> Defence research below its 2% target
                  </span>
                  <span className="obs-board__figures">
                    <b>{share(rt.pct_of_target, 0)}</b>
                    <small>of target</small>
                    <b>{amount(rt.gap_meur * 1e6, 'eur')}</b>
                    <small>short a year</small>
                    <Spark values={rtSeries} tone={last(rtSeries) > rtSeries[0] ? 'good' : 'bad'} />
                  </span>
                  <span className="obs-board__gauge" aria-hidden="true">
                    <i style={{ width: `${Math.min(100, rt.pct_of_target * 100)}%` }} />
                  </span>
                </button>
                {ict.length > 1 && (
                  <button
                    type="button"
                    className="obs-board__card is-bad"
                    onClick={() => onView('levers', '7-3')}
                    data-tip="See the evidence"
                    data-tip-note="Opens the figure behind this card"
                  >
                    <span className="obs-board__name">
                      <Icon name="chip" /> ICT hardware research slips
                    </span>
                    <span className="obs-board__figures">
                      <b>
                        {share(ict[0], 0)} → {share(last(ict), 0)}
                      </b>
                      <small>EU share of the world’s top 2,000</small>
                      <Spark values={ict} tone="bad" />
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  className="obs-board__card is-good"
                  onClick={() => onView('levers', '7-2-map')}
                  data-tip="See the evidence"
                  data-tip-note="Opens the figure behind this card"
                >
                  <span className="obs-board__name">
                    <Icon name="shield" /> Defence investment is broad
                  </span>
                  <span className="obs-board__figures">
                    <b>
                      {invMet} of {inv.member_states.length}
                    </b>
                    <small>member states ≥ 20%</small>
                    <b>{share(inv.eu27.share, 0)}</b>
                    <small>EU27</small>
                  </span>
                </button>
              </div>
            </section>

            {/* ------------------------------------------------ limits */}
            <section className="obs-board__group obs-board__group--limits">
              <HudLabel icon="warning" tone="dim">
                Limits
              </HudLabel>
              <ul className="obs-board__limits">
                {(
                  [
                    [
                      'search',
                      'Exposure, not vulnerability',
                      'Trade shows exposure; it does not prove vulnerability, intent or damage.',
                    ],
                    [
                      'factory',
                      'Trade balance, not production',
                      'The coverage ratio is Europe’s own trade (re-exports included), not measured production.',
                    ],
                    [
                      'eyeOff',
                      'Components inside equipment unseen',
                      'Parts inside imported equipment do not appear; product codes mix civil and military uses.',
                    ],
                    [
                      'ruler',
                      'Thresholds are our choice',
                      'The thresholds 0.8, 1.2 and 25%, and the production mark rule, are our choice.',
                    ],
                  ] as [IconName, string, string][]
                ).map(([icon, label, detail]) => (
                  <li key={label} data-tip={label} data-tip-note={detail}>
                    <Icon name={icon} /> {label}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <p className="obs-board__legend">
            <span className="obs-line">
              <span style={{ color: SITUATIONS['🔴 Dependency'].colour }}>■</span> act
            </span>
            <span className="obs-line">
              <span style={{ color: SITUATIONS['🟢 Strength'].colour }}>■</span> protect
            </span>
            <span className="obs-line">Tap a card for its evidence</span>
          </p>
        </div>
      ) : (
        /* ------------------------------------------------ Decision Support / Recommendations (DEC-122), its own view */
        <section key="support" className="obs-board__page obs-support" aria-label={PAGES[1].heading}>
          <p
            className="obs-support__answer"
            data-tip="The answer of this edition"
            data-tip-note={`It answers: “${DECISION_SUPPORT.question}”`}
          >
            <Icon name="trendDown" />
            <span>{DECISION_SUPPORT.answer}</span>
          </p>
          <div className="obs-support__grid">
            <SupportGroup
              kind="insights"
              label="3 key insights"
              icon="trendDown"
              tone="red"
              items={DECISION_SUPPORT.insights}
              onView={onView}
              onItem={onItem}
            />
            <SupportGroup
              kind="recommendations"
              label="2 recommendations"
              icon="lever"
              tone="gold"
              items={DECISION_SUPPORT.recommendations}
              onView={onView}
              onItem={onItem}
            />
            <SupportGroup
              kind="limitation"
              label="1 limitation"
              icon="warning"
              tone="orange"
              items={[DECISION_SUPPORT.limitation]}
              onView={onView}
              onItem={onItem}
            />
          </div>
        </section>
      )}
    </section>
  );
}
