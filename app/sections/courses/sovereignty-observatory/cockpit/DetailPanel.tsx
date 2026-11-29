// The detail of one stage or raw material: why it ranks where it does, how it compares with its benchmarks, its path
// over the years, who supplies it, what Europe produces itself, which member states import it, and the lever.
import { Link } from 'react-router';
import { edition, FIRST, LAST, type MatrixRow, type Unit } from '../edition';
import { SITUATIONS, THRESHOLDS, stateName } from '../constants';
import { ratio, share, UNIT_NAME } from '../utils/format';
import { BenchmarkTable, MembersBlock, PathBlock, SuppliersBlock, type BenchRow } from './blocks';
import { RANKED, itemKicker, itemName, rankOf, suppliersOf, suppliersView } from './items';
import { Icon, Lines, MarkGlyph } from '../components/Icon';
import { FactTiles } from './chrome';
import { HudLabel } from '../components/HudBox';
import type { LensId } from './model';
import { ConceptChips } from './concepts';
import { ItemImage } from '../components/ItemImage';

interface Props {
  row: MatrixRow;
  unit: Unit;
  onClose: () => void;
  onExplore: (lens: LensId, view: string, focus?: string) => void;
  onMember: (code: string) => void;
}

const points = (v: number) => `${v > 0 ? '+' : ''}${(v * 100).toFixed(1)} pts`;

export function DetailPanel({ row, unit, onClose, onExplore, onMember }: Props) {
  const v = row[unit];
  const first = v.path.find((p) => p.year === FIRST);
  const fact = edition.production_facts.facts[row.key];
  const source = fact ? edition.production_facts.sources[fact.source] : undefined;
  const series = suppliersOf(row, unit);

  const bench: BenchRow[] = [];
  if (v.share !== null) {
    bench.push({
      measure: 'First state supplier’s share',
      actual: share(v.share),
      benchmark: `${share(THRESHOLDS.concentrated, 0)} concentrated (our choice)`,
      difference: points(v.share - THRESHOLDS.concentrated),
      change: first?.share === null || first?.share === undefined ? '—' : points(v.share - first.share),
      met: v.share < THRESHOLDS.concentrated,
    });
    if (row.kind === 'raw material')
      bench.push({
        measure: 'First state supplier’s share',
        actual: share(v.share),
        benchmark: '65% EU cap (CRMA, Art. 5)',
        difference: points(v.share - 0.65),
        change: '—',
        met: v.share <= 0.65,
      });
  }
  bench.push({
    measure: 'Coverage ratio',
    actual: ratio(v.ratio),
    benchmark: '1.00 balanced trade',
    difference: v.ratio > 100 ? '—' : `${v.ratio - 1 > 0 ? '+' : ''}${(v.ratio - 1).toFixed(2)}`,
    change:
      !first || v.ratio > 100 || first.ratio > 100
        ? '—'
        : `${v.ratio - first.ratio > 0 ? '+' : ''}${(v.ratio - first.ratio).toFixed(2)}`,
    met: v.ratio >= 1,
  });

  return (
    <article className="obs-detail" aria-label={`Detail of ${itemName(row)}`}>
      <header className="obs-detail__head">
        <button type="button" className="obs-link" onClick={onClose} data-tip="Back to the priority list">
          ← Priority list
        </button>
        <p className="obs-micro">
          <span className="obs-line">
            <Lines text={itemKicker(row)} />
          </span>
          <span className="obs-line">
            Rank {rankOf(row.key)} of {RANKED.length}
          </span>
        </p>
        <h3 className="obs-flagged">
          <ItemImage kind={row.kind} code={row.key} /> {itemName(row)}
        </h3>
        <p className="obs-detail__pills">
          {(['eur', 't'] as const).map((u) => (
            <span
              key={u}
              className={`obs-sit${u === unit ? ' is-current' : ''}`}
              style={{ ['--sit' as string]: SITUATIONS[row[u].situation].colour }}
              data-tip={`${SITUATIONS[row[u].situation].short} ${u === 'eur' ? 'by value (€)' : 'by weight (tonnes)'}`}
              data-tip-note={SITUATIONS[row[u].situation].meaning}
            >
              <i className="obs-dot" style={{ background: SITUATIONS[row[u].situation].colour }} />
              {SITUATIONS[row[u].situation].short}
              <small>{u === 'eur' ? 'by value' : 'by weight'}</small>
            </span>
          ))}
          <span
            className="obs-sit"
            data-tip="Europe’s own production"
            data-tip-note={edition.production_facts.rule[row.mark]}
          >
            <MarkGlyph token={row.mark} /> <small>{edition.production_facts.marks[row.mark]}</small>
          </span>
        </p>
        <ConceptChips ids={['situation', 'topShare', 'coverage', 'mark', 'lever']} />
      </header>

      <FactTiles
        facts={[
          v.share === null
            ? { value: 'Hardly imported', label: 'Europe sells far more', tone: 'good' }
            : {
                value: share(v.share, 0),
                label: `${stateName(v.first_state)} · first state supplier`,
                flag: v.first_state,
                range: { value: v.share, scale: 'topShare' },
              },
          {
            value: ratio(v.ratio),
            label: `coverage ratio, ${LAST}`,
            range: { value: v.ratio, scale: 'coverage' },
          },
        ]}
      />

      {/* Its loss, simulated in the cartography (DEC-113): the What if block opens already cut on this item. Above the
          lever (Stéphane, 29 Nov 2026): what its loss would do comes before what to do about it. */}
      <Link
        className="obs-whatif"
        to={`/courses/cartography/what-if?cut=${encodeURIComponent(row.key)}`}
        prefetch="intent"
        viewTransition
        data-tip="What if it is missing?"
        data-tip-note={`The cartography’s What if block opens with ${itemName(row)} cut: where the shock travels, which member states are exposed, which functions are hit.`}
      >
        <Icon name="warning" /> What if it is missing? <span aria-hidden="true">→</span>
      </Link>

      <section
        className="obs-lever"
        data-tip="Recommended lever"
        data-tip-note="It follows the situation by value and Europe’s own production. The analyst recommends; others decide."
      >
        <HudLabel icon="takeaway" tone="gold">
          Recommended lever
        </HudLabel>
        <div className="obs-lever__text">
          {row.lever.split(' + ').map((l) => (
            <p key={l} className="obs-lever__one">
              <Lines text={l.replace(/^lever /, 'Lever ')} />
            </p>
          ))}
        </div>
      </section>

      {/* The answer, then the fact that sets it, then the proof; the matrix exit comes last (audit M9). */}
      {fact && (
        <section className="obs-sub obs-prod" aria-label="Europe’s own production">
          {/* One level per line: what it is → the verdict → the fact → the official words → where they come from. */}
          <h4 className="obs-sub__title">Europe&apos;s own production</h4>
          <p
            className="obs-prod__mark"
            data-tip="Production mark"
            data-tip-note={edition.production_facts.rule[row.mark]}
          >
            <MarkGlyph token={row.mark} /> {edition.production_facts.marks[row.mark]}
          </p>
          <p className="obs-prod__fact">{fact.fact}</p>
          <blockquote className="obs-prod__quote">“{fact.quote}”</blockquote>
          {source && (
            <p className="obs-prod__source">
              <span className="obs-prod__source-label">
                <Icon name="link" /> Source
              </span>
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                data-tip="Open the official source"
                data-tip-note={`In a new tab · ${fact.where}`}
              >
                {source.title}
              </a>
              <small>{source.publisher}</small>
              <small>{source.date}</small>
            </p>
          )}
        </section>
      )}

      <BenchmarkTable rows={bench} caption={`Actual against benchmark, ${UNIT_NAME[unit]}, ${LAST}`} />

      <PathBlock row={row} unit={unit} />

      {series && (
        <SuppliersBlock
          row={row}
          series={series}
          unit={unit}
          onExplore={() => onExplore('chokepoints', suppliersView(row), row.key)}
        />
      )}

      {row.kind === 'stage' && <MembersBlock row={row} unit={unit} onPick={onMember} />}

      <button
        type="button"
        className="obs-pill"
        onClick={() => onExplore('priorities', '8-2')}
        data-tip="Show it on the matrix"
        data-tip-note="Its place among all items, and its path since 2015"
      >
        <Icon name="target" /> Show it on the matrix
      </button>
    </article>
  );
}
