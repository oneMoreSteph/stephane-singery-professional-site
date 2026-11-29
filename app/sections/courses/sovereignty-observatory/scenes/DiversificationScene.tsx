// Scene · 6.2: is the diversification real? For each chain: its state suppliers ≥ 1% and its concentration, in 2015 and in
// the last year (what makes it look diversified), then the state first at its raw materials in both
// years, with its share (DEC-045: real only when a new first state supplier holds less).
import { FIRST, LAST, tradeIn } from '../edition';
import { CHAINS, CHAIN_KEYS, stateName } from '../constants';
import { share } from '../utils/format';
import { LEVELS, SCALE_NAMES, levelColour, scaleLegend } from '../utils/levels';
import { tipProps } from '../cockpit/tooltip';
import { toneNote } from '../cockpit/glossary';
import type { Evidence, Scene, SceneProps } from '../story/types';
import { SvgFlag } from '../components/Flag';
import { IconText, tappable } from './kit';

/** One card per chain: wide enough for its largest labels (they grow by 1.25× on zoom-out), so no text leaves it. */
const COL = 360;

/** A concentration value says why it has its colour: the band it falls in, and the five bands. */
const hhiTip = (v: number, year: number) =>
  tipProps({
    kicker: `Concentration (HHI) · ${year}`,
    title: v.toFixed(3),
    scale: { id: 'hhi', value: v },
  });
const CARD_W = COL - 24;

/** A count of state suppliers ≥ 1% says what it counts, in its year, and that its floor is our choice. */
const countTip = (n: number, year: number) =>
  tipProps({
    kicker: `State suppliers ≥ 1% · ${year}`,
    title: String(n),
    note: 'The non-EU states that each supply at least 1% of Europe’s imports of the chain. The 1% floor is our choice: below it, a state cannot replace the first one.',
  });

/** The arrow between the two years: which way a figure moved, green when that is good for Europe, red when it is
 *  bad, grey when unchanged; its bubble says it in words. */
function moveArrow(name: string, first: number, last: number, better: 'higher' | 'lower') {
  const arrow = last > first ? '↑' : last < first ? '↓' : '=';
  const tone = last === first ? 'flat' : last > first === (better === 'higher') ? 'good' : 'bad';
  const fill = tone === 'good' ? LEVELS[5].colour : tone === 'bad' ? LEVELS[1].colour : '#9fbec6';
  return {
    text: ` ${arrow} `,
    props: {
      fill,
      ...tipProps({
        kicker: `${name} · ${FIRST} → ${LAST}`,
        title: last > first ? 'Up' : last < first ? 'Down' : 'Unchanged',
        note: toneNote(tone) ?? 'No change for Europe’s sovereignty',
      }),
    },
  };
}

function Diversification({ unit, inspected, inspect }: SceneProps) {
  const tests = tradeIn(unit).apparent_diversification;
  return (
    <g
      role="group"
      aria-label="Is the diversification real? Each chain, its state suppliers ≥ 1%, its concentration and its first state supplier upstream"
    >
      {CHAIN_KEYS.map((c, i) => {
        const t = tests[c];
        if (!t) return null; // a member state with no imports at the chain's raw materials in the first or last year
        const x = 40 + i * COL;
        const real = !t.flag;
        const countMove = moveArrow('State suppliers ≥ 1%', t.suppliers_first, t.suppliers_last, 'higher');
        const hhiMove = moveArrow('Concentration (HHI)', t.hhi_first, t.hhi_last, 'lower');
        const evidence: Evidence = {
          id: c,
          kicker: `${CHAINS[c].icon} ${CHAINS[c].name}`,
          title: real ? '✅ Real diversification' : '⚠️ Only apparent',
          rows: [
            [`State suppliers ≥ 1% ${FIRST}`, String(t.suppliers_first)],
            [`State suppliers ≥ 1% ${LAST}`, String(t.suppliers_last)],
            [`Concentration (HHI) ${FIRST}`, t.hhi_first.toFixed(3)],
            [`Concentration (HHI) ${LAST}`, t.hhi_last.toFixed(3)],
            [
              `First state supplier upstream ${FIRST}`,
              `${stateName(t.upstream_top_first)} ${share(t.upstream_share_first)}`,
            ],
            [
              `First state supplier upstream ${LAST}`,
              `${stateName(t.upstream_top_last)} ${share(t.upstream_share_last)}`,
            ],
          ],
          note:
            t.upstream_top_first === t.upstream_top_last
              ? 'The same state stays first at the raw materials: it keeps its leverage.'
              : t.upstream_share_last >= t.upstream_share_first
                ? 'The first state supplier changed, but the new one holds more than the old one.'
                : 'The first state supplier changed, and the new one holds less: the diversification is real.',
          box: { x: x - 30, y: 40, w: COL + 40, h: 644 },
        };
        const bubble = (s: number) => 16 + 46 * Math.sqrt(s);
        return (
          <g key={c} {...tappable(evidence, inspected, inspect, `${CHAINS[c].name}: ${evidence.title}`)}>
            <rect
              className="obs-glass"
              x={x}
              y={70}
              width={CARD_W}
              height={584}
              rx={16}
              stroke={CHAINS[c].colour}
            />
            <IconText
              className="obs-card-title"
              x={x + 20}
              y={104}
              fill={CHAINS[c].colour}
              text={`${CHAINS[c].icon} ${CHAINS[c].name.toUpperCase()}`}
              size={16}
            />
            <text className="obs-note" x={x + 20} y={142}>
              STATE SUPPLIERS ≥ 1%
            </text>
            {/* A count has no range: white. The arrow says which way it moved, in green or red for Europe. */}
            <text className="obs-big obs-big--pair" x={x + 20} y={182}>
              <tspan {...countTip(t.suppliers_first, FIRST)}>{t.suppliers_first}</tspan>
              <tspan {...countMove.props}>{countMove.text}</tspan>
              <tspan {...countTip(t.suppliers_last, LAST)}>{t.suppliers_last}</tspan>
            </text>
            <text className="obs-note" x={x + 20} y={226}>
              CONCENTRATION (HHI)
            </text>
            {/* Each value in its range's colour (DEC-064); the arrow, in green or red for Europe, which way it moved. */}
            <text className="obs-big obs-big--pair" x={x + 20} y={266}>
              <tspan fill={levelColour(t.hhi_first, 'hhi')} {...hhiTip(t.hhi_first, FIRST)}>
                {t.hhi_first.toFixed(3)}
              </tspan>
              <tspan {...hhiMove.props}>{hhiMove.text}</tspan>
              <tspan fill={levelColour(t.hhi_last, 'hhi')} {...hhiTip(t.hhi_last, LAST)}>
                {t.hhi_last.toFixed(3)}
              </tspan>
            </text>
            <text className="obs-note" x={x + 20} y={310}>
              <tspan x={x + 20}>FIRST STATE SUPPLIER</tspan>
              <tspan x={x + 20} dy="1.35em">
                AT THE RAW MATERIALS
              </tspan>
            </text>
            {[
              [FIRST, t.upstream_top_first, t.upstream_share_first],
              [LAST, t.upstream_top_last, t.upstream_share_last],
            ].map(([year, state, s], k) => {
              const cx = x + 90 + k * 156;
              return (
                <g key={String(year)}>
                  <circle
                    cx={cx}
                    cy={404}
                    r={bubble(s as number)}
                    fill={levelColour(s as number, 'topShare')}
                    opacity={0.8}
                  />
                  <text className="obs-value" x={cx} y={409} textAnchor="middle" fill="#061018">
                    {share(s as number, 0)}
                  </text>
                  <SvgFlag code={state as string} x={cx - 10.5} y={474} />
                  <text className="obs-row-label" x={cx} y={512} textAnchor="middle">
                    {stateName(state as string)}
                  </text>
                  <text className="obs-note" x={cx} y={532} textAnchor="middle">
                    {String(year)}
                  </text>
                </g>
              );
            })}
            <text className="obs-big" x={x + 168} y={409} textAnchor="middle" fill="#9fbec6">
              →
            </text>
            <rect
              x={x + 20}
              y={574}
              width={CARD_W - 40}
              height={46}
              rx={10}
              fill={real ? 'rgba(127,224,176,.12)' : 'rgba(240,122,104,.12)'}
              stroke={real ? '#7fe0b0' : '#f07a68'}
            />
            <text
              className="obs-card-title"
              x={x + 20 + (CARD_W - 40) / 2}
              y={602}
              textAnchor="middle"
              fill={real ? '#7fe0b0' : '#f07a68'}
            >
              {real ? 'REAL' : 'ONLY APPARENT'}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export const diversificationScene: Scene = {
  world: { x: 20, y: 10, w: 40 + 3 * COL, h: 664 },
  Component: Diversification,
  direction: {
    arrow: '↓',
    // the cards' two main figures (DEC-133, Stéphane: "add HHI smaller, because now there are two main figures")
    what: 'smaller first state supplier’s share at the raw materials · smaller concentration (HHI)',
    note: 'Diversification is real only when a new first state supplier holds less than the old one; a smaller concentration (HHI) means imports spread more evenly across states.',
  },
  legend: [
    { shape: 'none', colour: 'transparent', label: SCALE_NAMES.hhi },
    ...scaleLegend('hhi').map((l) => ({ shape: 'square' as const, ...l })),
    { shape: 'none', colour: 'transparent', label: SCALE_NAMES.topShare },
    ...scaleLegend('topShare').map((l) => ({ shape: 'dot' as const, ...l })),
  ],
};
