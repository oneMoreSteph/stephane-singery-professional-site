// The priority list (DEC-051, DEC-052): every stage and raw material, ranked by its situation by value, then by its
// first state supplier's share. Each row says why it ranks there; hovering a row lights its point in the matrix, selecting it
// opens its detail. The list is the dashboard's interactive table: it sorts, filters and exports what it shows.
import { useState } from 'react';
import { edition, FIRST, LAST, type ChainKey, type MatrixRow, type Situation, type Unit } from '../edition';
import { CHAINS, CHAIN_KEYS, SITUATIONS, SITUATION_KEYS, stateName } from '../constants';
import { ratio, share, UNIT_NAME } from '../utils/format';
import { useCockpit } from './context';
import { RANKED, downloadCsv, itemChains, itemName, rankOf } from './items';
import { Icon, Lines } from '../components/Icon';
import { HudLabel } from '../components/HudBox';
import { ConceptChips } from './concepts';
import { Flag } from '../components/Flag';
import { ItemImage } from '../components/ItemImage';
import { listFilters, useListFilters } from './prefs';
import { Fold } from './chrome';

type SortKey = 'rank' | 'share' | 'ratio' | 'change';
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'rank', label: 'Rank' },
  { key: 'share', label: 'Share' },
  { key: 'ratio', label: 'Coverage' },
  { key: 'change', label: `Since ${FIRST}` },
];

const SORT_TIPS: Record<SortKey, string> = {
  rank: 'Situation first (dependency → strength), then the first state supplier’s share: our choice',
  share: 'The first state supplier’s share of Europe’s imports, highest first',
  ratio: 'Exports ÷ imports, lowest first: where Europe buys the most',
  change: `How much the first state supplier’s share grew since ${FIRST}, largest rise first`,
};

/** Change of the first state supplier's share since the first year, in points (up = worse for sovereignty). */
export const shareChange = (r: MatrixRow, unit: Unit) => {
  const path = r[unit].path;
  const a = path.find((p) => p.year === FIRST)?.share;
  const b = path.find((p) => p.year === LAST)?.share;
  return a === null || a === undefined || b === null || b === undefined ? null : b - a;
};

interface Props {
  unit: Unit;
  chain: ChainKey | 'all';
  situations: Situation[];
  onFilter: (change: { chain?: ChainKey | 'all'; situations?: Situation[] }) => void;
}

export function PriorityList({ unit, chain, situations, onFilter }: Props) {
  const { item, select, hover, setHover } = useCockpit();
  const [sort, setSort] = useState<SortKey>('rank');
  const rows = RANKED.filter(
    (r) =>
      (chain === 'all' || itemChains(r).includes(chain)) &&
      (situations.length === 0 || situations.includes(r[unit].situation)),
  );
  const value = (r: MatrixRow): number =>
    sort === 'share'
      ? -(r[unit].share ?? -1)
      : sort === 'ratio'
        ? r[unit].ratio
        : sort === 'change'
          ? -(shareChange(r, unit) ?? -1)
          : rankOf(r.key);
  const sorted = [...rows].sort((a, b) => value(a) - value(b));
  const toggle = (s: Situation) =>
    onFilter({ situations: situations.includes(s) ? situations.filter((x) => x !== s) : [...situations, s] });

  const exportCsv = () =>
    downloadCsv(
      `priority-list_${unit === 'eur' ? 'value-eur' : 'weight-tonnes'}`,
      [
        'rank (by value)',
        'item',
        'kind',
        'chains',
        `situation ${UNIT_NAME[unit]}`,
        `first state supplier ${LAST}`,
        `first state supplier's share ${LAST}`,
        `coverage ratio ${LAST}`,
        `share change since ${FIRST} (points)`,
        'production mark',
        'lever',
      ],
      sorted.map((r) => {
        const change = shareChange(r, unit);
        return [
          rankOf(r.key),
          itemName(r),
          r.kind,
          itemChains(r)
            .map((c) => CHAINS[c].name)
            .join(' + '),
          SITUATIONS[r[unit].situation].short,
          stateName(r[unit].first_state),
          r[unit].share === null ? null : (r[unit].share * 100).toFixed(1),
          r[unit].ratio > 100 ? 'hardly imported' : r[unit].ratio.toFixed(2),
          change === null ? null : (change * 100).toFixed(1),
          edition.production_facts.marks[r.mark],
          r.lever,
        ];
      }),
    );

  const filtersOpen = useListFilters();
  const active = situations.length + (chain === 'all' ? 0 : 1);

  return (
    <section className="obs-plist" aria-label="Priority list">
      <header className="obs-plist__head">
        {/* The title on the left, what the list shows on the right, then the fold of every filter (DEC-085). */}
        <div className="obs-plist__top">
          <p
            className="obs-plist__title"
            data-tip="How the list is ranked"
            data-tip-note="Situation first (dependency → strength), then the first state supplier’s share: our choice"
          >
            <HudLabel icon="traffic" tone="gold">
              Priority list
            </HudLabel>
          </p>
          <p className="obs-plist__count">
            <b>
              {sorted.length} of {RANKED.length}
            </b>
            <span>{UNIT_NAME[unit]}</span>
          </p>
        </div>
        {/* The Filters button and its fold make one block: folded, the filters leave no gap (DEC-096). */}
        <div className="obs-plist__filterbox">
          <button
            type="button"
            className={`obs-plist__fold${active ? ' is-active' : ''}`}
            aria-expanded={filtersOpen}
            aria-controls="obs-plist-filters"
            onClick={() => listFilters.set(!filtersOpen)}
            data-tip={filtersOpen ? 'Hide the filters' : 'Show the filters'}
            data-tip-note={
              active
                ? `${active} filter${active > 1 ? 's' : ''} on: the list shows ${sorted.length} of ${RANKED.length}`
                : 'Concepts, situations, chains, sort and CSV'
            }
          >
            <Icon name="funnel" /> Filters
            {active > 0 && <span className="obs-plist__badge">{active}</span>}
            <span className="obs-vcard__chevron" aria-hidden="true" />
          </button>
          <Fold open={filtersOpen}>
            <div id="obs-plist-filters" className="obs-plist__filters">
              <ConceptChips ids={['situation', 'topShare', 'coverage']} />
              <div className="obs-filters" role="group" aria-label="Filter by situation">
                {SITUATION_KEYS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="obs-chip-btn"
                    aria-pressed={situations.includes(s)}
                    onClick={() => toggle(s)}
                    style={{ ['--chip' as string]: SITUATIONS[s].colour }}
                    data-tip={`Show only: ${SITUATIONS[s].short}`}
                    data-tip-note={`${SITUATIONS[s].short}: ${SITUATIONS[s].meaning}. Tap again to remove the filter.`}
                  >
                    <i className="obs-dot" style={{ background: SITUATIONS[s].colour }} />
                    {SITUATIONS[s].short}
                  </button>
                ))}
              </div>
              <div className="obs-filters" role="group" aria-label="Filter by chain">
                <button
                  type="button"
                  className="obs-chip-btn"
                  aria-pressed={chain === 'all'}
                  onClick={() => onFilter({ chain: 'all' })}
                  data-tip="All chains"
                  data-tip-note="Show the stages and raw materials of the three chains"
                >
                  All chains
                </button>
                {CHAIN_KEYS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="obs-chip-btn"
                    aria-pressed={chain === c}
                    onClick={() => onFilter({ chain: chain === c ? 'all' : c })}
                    data-tip={`Show only: ${CHAINS[c].name}`}
                    data-tip-note="Its stages, and the raw materials it uses. Tap again to show every chain."
                  >
                    <Icon name={CHAINS[c].glyph} /> {CHAINS[c].name}
                  </button>
                ))}
              </div>
              <div className="obs-plist__tools">
                <div className="obs-seg obs-seg--small" role="group" aria-label="Sort the list">
                  {SORTS.map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      aria-pressed={sort === s.key}
                      onClick={() => setSort(s.key)}
                      data-tip={`Sort by ${s.label.toLowerCase()}`}
                      data-tip-note={SORT_TIPS[s.key]}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="obs-pill obs-pill--small"
                  onClick={exportCsv}
                  data-tip="Download the list as CSV"
                  data-tip-note="Exactly the rows shown, with the unit and the edition in the file name"
                >
                  <Icon name="download" /> CSV
                </button>
              </div>
            </div>
          </Fold>
        </div>
      </header>

      <ol className="obs-plist__rows">
        {sorted.map((r) => {
          const v = r[unit];
          const change = shareChange(r, unit);
          const colour = SITUATIONS[v.situation].colour;
          return (
            <li key={r.key}>
              <button
                type="button"
                className={[
                  'obs-prow',
                  item === r.key && 'is-selected',
                  hover === r.key && item !== r.key && 'is-hover',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-pressed={item === r.key}
                onClick={() => select(item === r.key ? null : r.key)}
                onPointerEnter={() => setHover(r.key)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(r.key)}
                onBlur={() => setHover(null)}
                data-tip={SITUATIONS[v.situation].meaning}
                data-tip-note={`Coverage ratio ${ratio(v.ratio)} · Production: ${edition.production_facts.marks[r.mark]} · Lever: ${r.lever}`}
              >
                <span className="obs-prow__rank">{rankOf(r.key)}</span>
                <i className="obs-dot obs-dot--ring" style={{ borderColor: colour, color: colour }} />
                {/* The name on its own line, across the row; under it, one line: the situation, the first state
                    supplier and its share, each on its own line, the bar and the change beside them, in the same columns
                    on every row (DEC-142, DEC-154). */}
                <strong className="obs-prow__name">
                  <ItemImage kind={r.kind} code={r.key} />{' '}
                  {itemChains(r).map((c) => (
                    <Icon key={c} name={CHAINS[c].glyph} className="obs-ico--chain" />
                  ))}{' '}
                  {itemName(r)}
                </strong>
                <small className="obs-prow__sit">{SITUATIONS[v.situation].short}</small>
                <small className="obs-prow__state">
                  {v.share === null ? (
                    'hardly imported'
                  ) : (
                    <>
                      <Flag code={v.first_state} /> {stateName(v.first_state)} {share(v.share, 0)}
                    </>
                  )}
                </small>
                <span className="obs-prow__bar" aria-hidden="true">
                  <i style={{ width: `${(v.share ?? 0) * 100}%`, background: colour }} />
                  <b style={{ left: '25%' }} />
                  <b style={{ left: '65%' }} className="is-cap" />
                </span>
                <span
                  className={`obs-prow__change ${change === null ? '' : change > 0.005 ? 'is-bad' : change < -0.005 ? 'is-good' : ''}`}
                >
                  {change === null
                    ? '—'
                    : `${change > 0 ? '▲' : change < 0 ? '▼' : '='} ${Math.abs(change * 100).toFixed(0)} pts`}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="obs-plist__foot">
        <Lines text="Bar = first state supplier’s share · ticks 25% / 65% · ▲ grew = worse" />
      </p>
    </section>
  );
}
