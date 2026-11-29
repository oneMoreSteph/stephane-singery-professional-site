// Scene · 4.4: each stage's coverage ratio in 2015 (open dot) and in the last year (filled dot), on a log scale,
// against the reading band (our thresholds). Stéphane's first version of this figure, redrawn in the scene language.
import { edition, FIRST, LAST, tradeIn } from '../edition';
import { CHAINS, CHAIN_KEYS, THRESHOLDS, stageChain, stageName } from '../constants';
import { amount, ratio, UNIT_NAME } from '../utils/format';
import { log } from '../utils/scales';
import type { Scene, SceneProps } from '../story/types';
import { BalanceLine, Band, GridX, ZONE_ROW, ZoneRow, tappable } from './kit';
import { SvgItemImage } from '../components/ItemImage';

const W = 1000;
const X0 = 330;
const X1 = 940;
/** The top of the rows: the zone row takes its room above them (DEC-131). */
const TOP = 110 + ZONE_ROW.room;
const ROW = 46;
const TICKS = [0.1, 0.2, 0.5, 0.8, 1, 1.2, 2, 5, 10];

/** Every stage Europe imports, in chain order (spacecraft are hardly imported: their ratio is in the evidence only). */
const STAGES = CHAIN_KEYS.flatMap((c) => edition.chains[c].stages).filter((k) => k !== 'space_sys');
const H = TOP + STAGES.length * ROW + 70;

function StageBalance({ unit, inspected, inspect }: SceneProps) {
  const stages = tradeIn(unit).production.stages;
  const x = log([0.1, 10], [X0, X1]);
  const yOf = (i: number) => TOP + i * ROW + ROW / 2;
  return (
    <g role="group" aria-label={`Each stage's coverage ratio, ${FIRST} and ${LAST}, ${UNIT_NAME[unit]}`}>
      <Band
        x={x(THRESHOLDS.buysMore)}
        y={TOP - 8}
        w={x(THRESHOLDS.sellsMore) - x(THRESHOLDS.buysMore)}
        h={STAGES.length * ROW + 16}
        colour="rgba(154, 174, 182, 0.12)"
        axis="x"
      />
      <BalanceLine x1={x(1)} x2={x(1)} y1={TOP - 6} y2={TOP + STAGES.length * ROW + 6} label="BALANCE" />
      <GridX values={TICKS} x={x} y0={TOP - 4} y1={TOP + STAGES.length * ROW} format={(v) => String(v)} />
      <ZoneRow above x={x} from={0.1} to={10} y={TOP - ZONE_ROW.room} />
      {STAGES.map((key, i) => {
        const s = stages[key];
        if (!s) return null; // a member state that imports nothing at this stage (DEC-084)
        const chain = stageChain(key);
        const colour = CHAINS[chain].colour;
        const before = s.ratio_first ?? s.ratio;
        const evidence = {
          id: key,
          kicker: `${CHAINS[chain].icon} ${CHAINS[chain].name}`,
          title: stageName(key),
          rows: [
            [`Ratio ${FIRST}`, ratio(before)],
            [`Ratio ${LAST}`, ratio(s.ratio)],
            [`Exports ${LAST}`, amount(s.exports, unit)],
            [`Imports ${LAST}`, amount(s.imports, unit)],
          ] as [string, string][],
          note: `Europe ${s.reading} (${LAST}, ${UNIT_NAME[unit]}).`,
          box: { x: X0 - 260, y: yOf(i) - 80, w: X1 - X0 + 300, h: 160 },
        };
        return (
          <g
            key={key}
            {...tappable(
              evidence,
              inspected,
              inspect,
              `${stageName(key)}: ${ratio(before)} in ${FIRST}, ${ratio(s.ratio)} in ${LAST}`,
            )}
          >
            <rect x={20} y={yOf(i) - ROW / 2} width={X1 - 10} height={ROW} fill="transparent" />
            <SvgItemImage kind="stage" code={key} x={X0 - 36} y={yOf(i) - 12} size={24} />
            <text className="obs-row-label" x={X0 - 46} y={yOf(i) + 4} textAnchor="end">
              {stageName(key)}
            </text>
            <line
              x1={x(before)}
              x2={x(s.ratio)}
              y1={yOf(i)}
              y2={yOf(i)}
              stroke={colour}
              strokeWidth={2.5}
              opacity={0.7}
            />
            <circle cx={x(before)} cy={yOf(i)} r={6} fill="#061018" stroke={colour} strokeWidth={2} />
            <circle cx={x(s.ratio)} cy={yOf(i)} r={7.5} fill={colour} />
            <text
              className="obs-value"
              x={x(s.ratio) + (s.ratio >= before ? 14 : -14)}
              y={yOf(i) + 4}
              textAnchor={s.ratio >= before ? 'start' : 'end'}
            >
              {ratio(s.ratio)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export const stageBalanceScene: Scene = {
  world: { x: 0, y: 0, w: W, h: H },
  Component: StageBalance,
  direction: {
    arrow: '→',
    what: 'higher coverage ratio',
    note: 'Right of 1, the stage sells more than it buys.',
  },
  legend: [
    { shape: 'ring', label: `${FIRST}` },
    { shape: 'dot', colour: '#eaf3f4', label: `${LAST}` },
  ],
};
