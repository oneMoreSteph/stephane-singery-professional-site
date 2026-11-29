// Decision support as a board (DEC-054): what to act on first, what to protect, what to watch, how Europe's own
// effort moves, and the limits, as cards with their figure, their trend and a link to the evidence. Every figure is
// computed from the edition file, by value (€): the lever follows the situation by value (DEC-046). The notebook's
// synthesis (its section 9) stays in the notebook: the board is its visual telling (DEC-077).
import { edition, FIRST, LAST, tradeIn, type MatrixRow } from '../edition';
import { CHAINS, CHAIN_KEYS, SITUATIONS, stateName } from '../constants';
import { amount, ratio, share } from '../utils/format';
import { Icon, Lines, MarkGlyph, type IconName } from '../components/Icon';
import { HudLabel } from '../components/HudBox';
import { RANKED, itemChains, itemName } from './items';
import type { LensId } from './model';
import { ConceptChips } from './concepts';
import { Flag } from '../components/Flag';
import { ItemImage } from '../components/ItemImage';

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

  return (
    <section className="obs-board" aria-label="Decision support">
      <header className="obs-board__head">
        <div>
          <HudLabel icon="flag" tone="gold">
            Decision support · edition {edition.edition} · by value (€)
          </HudLabel>
          <h2>Where Europe must act, and with which lever</h2>
          <ConceptChips ids={['situation', 'lever', 'mark', 'coverage', 'topShare']} />
        </div>
        <button
          type="button"
          className="obs-icon-btn"
          onClick={onClose}
          aria-label="Close the decision support"
          data-tip="Close the decision support"
        >
          <Icon name="close" />
        </button>
      </header>

      <div className="obs-board__grid">
        {/* ------------------------------------------------ act first */}
        <section className="obs-board__group obs-board__group--act">
          <HudLabel icon="alert" tone="red">
            Act first · {act.length} dependencies
          </HudLabel>
          {act.map((r) => (
            <button
              key={r.key}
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
          ))}
        </section>

        {/* ------------------------------------------------ protect */}
        <section className="obs-board__group obs-board__group--protect">
          <HudLabel icon="shield" tone="green">
            Protect · {protect.length} strengths
          </HudLabel>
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
          <p className="obs-board__note">
            <Icon name="takeaway" /> Protect them, use them as leverage
          </p>
        </section>

        {/* ------------------------------------------------ watch */}
        <section className="obs-board__group">
          <HudLabel icon="eye" tone="gold">
            Signals
          </HudLabel>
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
        </section>

        {/* ------------------------------------------------ levers */}
        <section className="obs-board__group">
          <HudLabel icon="lever" tone="cyan">
            Europe’s own effort
          </HudLabel>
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
    </section>
  );
}
