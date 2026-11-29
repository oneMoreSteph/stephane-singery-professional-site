// Scene · 4.2: the coverage ratio of each chain, year by year, against the reading bands (our thresholds).
import { tradeIn, YEARS, type ChainKey, type Unit } from '../edition';
import { CHAINS, CHAIN_KEYS, SITUATIONS, THRESHOLDS } from '../constants';
import { amount, ratio, UNIT_NAME } from '../utils/format';
import { linear, ticks } from '../utils/scales';
import type { Scene, SceneProps } from '../story/types';
import { BalanceLine, Band, GridY, IconText, YearAxis, tappable } from './kit';

const W = 1000;
const H = 600;
const X0 = 110;
const X1 = 900;
const Y0 = 90;
const Y1 = 520;

function domain(unit: Unit): [number, number] {
  const values = CHAIN_KEYS.flatMap((c) => YEARS.map((y) => tradeIn(unit).coverage[c][String(y)].coverage));
  return [Math.min(0.3, Math.min(...values) - 0.05), Math.max(1.4, Math.max(...values) + 0.05)];
}

function ChainCoverage({ unit, inspected, inspect }: SceneProps) {
  const coverage = tradeIn(unit).coverage;
  const [d0, d1] = domain(unit);
  const x = linear([YEARS[0], YEARS[YEARS.length - 1]], [X0, X1]);
  const y = linear([d0, d1], [Y1, Y0]);
  const point = (c: ChainKey, year: number) => coverage[c][String(year)];
  return (
    <g role="group" aria-label={`Coverage ratio of each chain, ${UNIT_NAME[unit]}, every year`}>
      <Band
        x={X0}
        y={y(THRESHOLDS.sellsMore)}
        w={X1 - X0}
        h={y(THRESHOLDS.buysMore) - y(THRESHOLDS.sellsMore)}
        colour="rgba(154, 174, 182, 0.1)"
        label="BALANCED 0.8–1.2"
        note="Exports and imports within 0.8 to 1.2 of each other: our choice."
        axis="y"
      />
      <GridY values={ticks([d0, d1], 6)} y={y} x0={X0} x1={X1} format={(v) => v.toFixed(1)} />
      <BalanceLine x1={X0} x2={X1} y1={y(1)} y2={y(1)} label="BALANCE" />
      <YearAxis years={YEARS} x={x} y={Y1 + 28} />
      {CHAIN_KEYS.map((c) => {
        const path = YEARS.map((year, i) => `${i ? 'L' : 'M'}${x(year)},${y(point(c, year).coverage)}`).join(
          ' ',
        );
        const last = YEARS[YEARS.length - 1];
        return (
          <g key={c}>
            <path d={path} className="obs-series" stroke={CHAINS[c].colour} />
            {YEARS.map((year) => {
              const p = point(c, year);
              const evidence = {
                id: `${c}-${year}`,
                kicker: `${CHAINS[c].icon} ${CHAINS[c].name}`,
                title: `${year}: ${ratio(p.coverage)}`,
                rows: [
                  ['Exports', amount(p.exports, unit)],
                  ['Imports', amount(p.imports, unit)],
                  ['Coverage ratio', ratio(p.coverage)],
                ] as [string, string][],
                ranges: { 'Coverage ratio': { value: p.coverage, scale: 'coverage' as const } },
                note:
                  p.coverage >= THRESHOLDS.sellsMore
                    ? 'Europe sells more than it buys.'
                    : p.coverage >= THRESHOLDS.buysMore
                      ? 'Balanced (0.8–1.2, our choice).'
                      : 'Europe buys more than it sells.',
                box: { x: x(year) - 160, y: y(p.coverage) - 110, w: 320, h: 220 },
              };
              return (
                <circle
                  key={year}
                  cx={x(year)}
                  cy={y(p.coverage)}
                  r={5}
                  fill={inspected === evidence.id ? CHAINS[c].colour : '#0b1f2b'}
                  stroke={CHAINS[c].colour}
                  strokeWidth={2}
                  {...tappable(
                    evidence,
                    inspected,
                    inspect,
                    `${CHAINS[c].name}, ${year}: ${ratio(p.coverage)}`,
                  )}
                />
              );
            })}
            <IconText
              className="obs-end-label"
              x={X1 + 14}
              y={y(point(c, last).coverage) + 4}
              fill={CHAINS[c].colour}
              text={`${CHAINS[c].icon} ${ratio(point(c, last).coverage)}`}
            />
          </g>
        );
      })}
    </g>
  );
}

export const chainCoverageScene: Scene = {
  world: { x: 0, y: 0, w: W, h: H },
  Component: ChainCoverage,
  direction: { arrow: '↑', what: 'higher coverage ratio', note: 'Above 1, Europe sells more than it buys.' },
  legend: [
    ...CHAIN_KEYS.map((c) => ({
      shape: 'line' as const,
      colour: CHAINS[c].colour,
      label: `${CHAINS[c].icon} ${CHAINS[c].name}`,
    })),
    { shape: 'square', colour: SITUATIONS['⚪ Balanced'].colour, label: 'Balanced 0.8–1.2' },
  ],
};
