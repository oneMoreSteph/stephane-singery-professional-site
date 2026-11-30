// The other panels of the cockpit: the reading of the view on the stage, the evidence of a tapped element, a member
// state's drill-down, and the decision support. Every reading is the one Stéphane validated (DEC-050).
import { Link } from 'react-router';
import { edition, LAST, texts, tradeIn, type Unit } from '../edition';
import { PAGES, ROOT } from '../../cartography/blocks';
import { CHAINS, stageLabel, stateName } from '../constants';
import { amount, ratio, share, UNIT_NAME } from '../utils/format';
import { RichText, type LinkResolver } from '../components/RichText';
import { Glyphs, Icon, Lines } from '../components/Icon';
import { HudBox, HudLabel } from '../components/HudBox';
import type { Evidence, Step } from '../story/types';
import { BenchmarkTable } from './blocks';
import { VIEW_CARDS, VIEW_PURPOSE, toneOfReading } from './viewFacts';
import { investmentOf, memberName, rowOf } from './items';
import { FactTiles } from './chrome';
import type { Lens } from './model';
import { ConceptChips } from './concepts';
import { FormulaBox } from './Formula';
import { motiveOf } from './motives';
import { ReadingParts } from './parts';
import { Flag } from '../components/Flag';
import { ItemImage } from '../components/ItemImage';
import { levelColour } from '../utils/levels';
import { useCockpit } from './context';

/* ================================================================================================= reading */
/** The cartography block each watch reads (DEC-015): its way back to the proof (audit M3). Priorities reads them all. */
const READS: Record<string, { to: string; name: string }> = Object.fromEntries([
  ...PAGES.filter((p) => p.block && p.block <= 4 && p.watch).map((p) => [
    p.watch!.lens,
    { to: p.path, name: `Block ${p.block} · ${p.name}` },
  ]),
  ['priorities', { to: ROOT, name: 'all blocks' }],
]);

export function ReadingPanel({ lens, step, resolve }: { lens: Lens; step: Step; resolve: LinkResolver }) {
  const reading = step.text ? texts[step.text] : undefined;
  const conclusion = lens.conclusion ? texts[lens.conclusion] : undefined;
  const takeawayTone = toneOfReading(step.text);
  const foundTone = toneOfReading(lens.conclusion);
  const { member, selectMember } = useCockpit();
  // The validated readings describe the EU27 (DEC-084): with a member state chosen they step aside, words untouched.
  const eu = !member;
  return (
    <article className="obs-reading" aria-label={`Reading of ${step.title}`}>
      {/* The head sits high, one tight group (DEC-159). */}
      <header className="obs-reading__head">
        <HudLabel icon={lens.glyph} tone="gold">
          {lens.name} · the analysis
        </HudLabel>
        <h3>
          <Glyphs text={step.title} />
        </h3>
        {READS[lens.id] && (
          <Link
            className="obs-reads"
            to={READS[lens.id].to}
            prefetch="intent"
            viewTransition
            data-tip="The cartography behind this watch"
            data-tip-note={`The systemic cartography sets what the ${lens.name} watch measures: it reads ${READS[lens.id].name}`}
          >
            <Icon name="map" /> Reads {READS[lens.id].name} <span aria-hidden="true">→</span>
          </Link>
        )}
      </header>
      <HudBox icon="question" label="The question">
        <p>
          <Glyphs text={VIEW_CARDS[step.id]?.ask ?? step.question} />
        </p>
      </HudBox>
      {VIEW_PURPOSE[step.id] && (
        <>
          <HudBox icon="eye" label="What it shows">
            <p>{VIEW_PURPOSE[step.id].shows}</p>
          </HudBox>
          <HudBox icon="key" label="Why it matters">
            <p>{VIEW_PURPOSE[step.id].why}</p>
          </HudBox>
        </>
      )}
      {member && (reading || conclusion) && (
        <HudBox icon="eu" label="The readings describe the EU27">
          <p>
            The takeaway and the analysis were written for the EU27. The figure shows {memberName(member)}’s
            own data: read it from the chart and its bubbles.
          </p>
          <button type="button" className="obs-pill obs-pill--small" onClick={() => selectMember(null)}>
            <Flag code="EU" /> Back to EU27
          </button>
        </HudBox>
      )}
      {eu && reading?.takeaway && (
        <HudBox
          icon="takeaway"
          label={takeawayTone.words ? `Takeaway · ${takeawayTone.words}` : 'Takeaway'}
          tone={takeawayTone.colour}
        >
          <ReadingParts text={reading.takeaway} resolve={resolve} actions={lens.id === 'priorities'} />
        </HudBox>
      )}
      {step.formula && <FormulaBox formula={step.formula} />}
      {eu && (reading?.read ?? reading?.found) && (
        <details className="obs-hud-box obs-tone--cyan obs-hud-details">
          <summary>
            <HudLabel icon="bulb">The full analysis</HudLabel>
          </summary>
          <div className="obs-hud-box__body">
            <RichText source={reading?.read ?? reading?.found ?? ''} resolve={resolve} />
          </div>
        </details>
      )}
      {eu && conclusion?.found && (
        <details className={`obs-hud-box obs-tone--${foundTone.colour} obs-hud-details`}>
          <summary>
            <HudLabel icon="flag" tone={foundTone.colour}>
              What the {lens.name} watch found{foundTone.words ? ` · ${foundTone.words}` : ''}
            </HudLabel>
          </summary>
          <div className="obs-hud-box__body">
            <RichText source={conclusion.found} resolve={resolve} />
          </div>
        </details>
      )}
      <p className="obs-card__hint">
        Tap any element of the figure to read its evidence. Pinch or scroll to zoom.
      </p>
    </article>
  );
}

/* ================================================================================================= evidence */
/** A yearly series of the evidence (rows labelled 2015 … 2025) as a small line with its first and last values. */
function YearLine({ rows }: { rows: [string, string][] }) {
  const values = rows.map(([, v]) => parseFloat(v.replace(/[^\d.-]/g, '')) || 0);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pts = values.map((v, i) => [
    4 + (i / (values.length - 1)) * 272,
    52 - ((v - lo) / (hi - lo || 1)) * 44,
  ]);
  const [first, last] = [rows[0], rows[rows.length - 1]];
  return (
    <figure className="obs-evidence__line">
      <svg viewBox="0 0 280 60" aria-hidden="true">
        <path d={`M${pts.map((p) => p.join(',')).join(' L')}`} />
        {pts.map(([x, y], i) => (
          <circle key={rows[i][0]} cx={x} cy={y} r={i === 0 || i === pts.length - 1 ? 3.5 : 2} />
        ))}
      </svg>
      <figcaption>
        <span>
          {first[0]} <b>{first[1]}</b>
        </span>
        <span>
          {last[0]} <b>{last[1]}</b>
        </span>
      </figcaption>
    </figure>
  );
}

/** The evidence of a tapped element: its figures, its line when it is a series, one plain line, its full detail. */
export function EvidencePanel({
  evidence,
  onClose,
  onOpen,
}: {
  evidence: Evidence;
  onClose: () => void;
  onOpen: (key: string) => void;
}) {
  const rows = evidence.rows ?? [];
  const series = rows.length > 3 && rows.every(([k]) => /^\d{4}$/.test(k));
  const item = rowOf(evidence.id);
  return (
    <article className="obs-evidence" aria-live="polite">
      {/* The head sits high, one tight group (DEC-159). */}
      <header className="obs-evidence__head">
        <button type="button" className="obs-link" onClick={onClose}>
          ← Back
        </button>
        {evidence.kicker && (
          <p className="obs-evidence__kicker">
            <Lines text={evidence.kicker} />
          </p>
        )}
        <h3 className={item ? 'obs-evidence__title' : undefined}>
          {item && <ItemImage kind={item.kind} code={item.key} />}
          <span>
            <Lines text={evidence.title} />
          </span>
        </h3>
      </header>
      {evidence.verdict && <Verdict {...evidence.verdict} />}
      {series ? (
        <YearLine rows={rows} />
      ) : (
        rows.length > 0 && (
          <FactTiles
            illustrated
            facts={rows.map(([label, value]) => ({ value, label, range: evidence.ranges?.[label] }))}
          />
        )
      )}
      <MotiveBlock code={evidence.member} />
      {evidence.note && (
        <p className="obs-evidence__note">
          <Icon name="takeaway" /> <Lines text={evidence.note} />
        </p>
      )}
      {item && (
        <button
          type="button"
          className="obs-pill obs-pill--gold"
          onClick={() => onOpen(item.key)}
          data-tip="Open its full detail"
          data-tip-note="Benchmark, path since 2015, suppliers, production, lever"
        >
          <Icon name="target" /> Open its full detail
        </button>
      )}
    </article>
  );
}

/* ================================================================================================= member state */
export function MemberPanel({ code, unit, onClose }: { code: string; unit: Unit; onClose: () => void }) {
  const trade = tradeIn(unit);
  const investment = investmentOf(code);
  const { benchmark, eu27, year } = edition.defence_investment_2025;
  const coverage = trade.member_states.coverage.filter((c) => c.reporter === code);
  const stages = trade.member_states.stages
    .filter((s) => s.reporter === code)
    .sort((a, b) => b.top_share - a.top_share);
  return (
    <article className="obs-detail" aria-label={`Member state: ${memberName(code)}`}>
      <header className="obs-detail__head">
        <button type="button" className="obs-link" onClick={onClose}>
          ← Back
        </button>
        <p className="obs-micro">
          <span className="obs-line">Member state</span>
          <span className="obs-line">Drill-down</span>
        </p>
        <h3 className="obs-flagged">
          <Flag code={code} /> {memberName(code)}
        </h3>
        <ConceptChips ids={['investment', 'coverage']} />
      </header>

      {investment && (
        <Verdict
          met={investment.share >= benchmark}
          text={investment.share >= benchmark ? '20% benchmark reached' : 'Below the 20% benchmark'}
        />
      )}
      {investment && (
        <BenchmarkTable
          caption={`Defence investment share, ${year} · EU27 ${share(eu27.share)}`}
          captionNote={`Source: European Defence Agency.${investment.estimated ? ' * Estimated by the source.' : ''}`}
          rows={[
            {
              measure: 'Defence investment share',
              actual: `${share(investment.share)}${investment.estimated ? '*' : ''}`,
              benchmark: `${share(benchmark, 0)} EDA benchmark`,
              difference: `${investment.share - benchmark > 0 ? '+' : ''}${((investment.share - benchmark) * 100).toFixed(1)} pts`,
              change: '—',
              met: investment.share >= benchmark,
            },
          ]}
        />
      )}
      <MotiveBlock code={code} />

      <section className="obs-block">
        <h4>
          <span className="obs-line">Trade balance by chain, {LAST}</span>
          <span className="obs-line">{UNIT_NAME[unit]}</span>
        </h4>
        <p
          className="obs-block__hint"
          data-tip="Coverage ratio"
          data-tip-note="Exports ÷ imports. Above 1, Europe sells more than it buys."
        >
          <span className="obs-line">Coverage ratio</span>
          <span className="obs-line">Above 1 = sells more</span>
        </p>
        <ul className="obs-mlist">
          {coverage.map((c) => (
            <li key={c.chain}>
              <span>
                <Icon name={CHAINS[c.chain].glyph} /> {CHAINS[c.chain].name}
              </span>
              <strong style={{ color: levelColour(c.coverage, 'coverage') }}>{ratio(c.coverage)}</strong>
              <small>imports {amount(c.imports, unit)}</small>
            </li>
          ))}
        </ul>
      </section>

      <section className="obs-block">
        <h4>Who supplies it, stage by stage, {LAST}</h4>
        <p className="obs-block__hint">First state supplier per stage</p>
        <ul className="obs-mlist">
          {stages.map((s) => (
            <li key={s.stage}>
              <span>
                <Lines text={stageLabel(s.stage)} />
              </span>
              <strong>
                <Flag code={s.top_state} /> {stateName(s.top_state)} {share(s.top_share, 0)}
              </strong>
              <small>imports {amount(s.imports, unit)}</small>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

/** A benchmark or target met or missed, said first and plainly, in its colour (DEC-072). */
export function Verdict({ met, text }: { met: boolean; text: string }) {
  return (
    <p className={`obs-verdict ${met ? 'is-met' : 'is-missed'}`}>
      <Icon name={met ? 'check' : 'cross'} />
      <strong>{text}</strong>
    </p>
  );
}

/** Why a member state invests the share it does: the context from the news, then its sources (DEC-073). */
export function MotiveBlock({ code }: { code: string | null | undefined }) {
  const motive = motiveOf(code);
  if (!motive) return null;
  return (
    <section className="obs-sub obs-motive" aria-label="Why this level">
      <h4 className="obs-sub__title">Why this level</h4>
      <p className="obs-prod__fact">{motive.why}</p>
      <div className="obs-prod__source">
        <span className="obs-prod__source-label">
          <Icon name="link" /> {motive.sources.length > 1 ? 'Sources' : 'Source'}
        </span>
        {motive.sources.map((src) => (
          <span key={src.url} className="obs-motive__source">
            <a
              href={src.url}
              target="_blank"
              rel="noreferrer"
              data-tip="Open the source"
              data-tip-note="In a new tab"
            >
              {src.title}
            </a>
            <small>{src.publisher}</small>
            {src.date && <small>{src.date}</small>}
          </span>
        ))}
      </div>
    </section>
  );
}
