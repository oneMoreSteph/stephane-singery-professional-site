// Scene · 2.1 and 2.3: the quality checks the Trade source passes, and the six traps fixed in the code.
import { edition, FIRST, LAST } from '../edition';
import { integer } from '../utils/format';
import type { Evidence, Scene, SceneProps } from '../story/types';
import { GlassCard } from './kit';

const q = edition.quality as {
  rows: number;
  reporters: string[];
  missing_values: number;
  duplicates: number;
  non_positive_values: number;
  extra_eu_sum_check: { min: number; max: number };
};

const CHECKS: { id: string; title: string; lines: string[]; note: string }[] = [
  {
    id: 'missing',
    title: '✅ No missing value',
    lines: [`${q.missing_values} of ${integer(q.rows)} values, in €`, `0 of ${integer(q.rows)} in tonnes`],
    note: 'Every Trade value is present, by value and by weight: nothing has to be imputed.',
  },
  {
    id: 'duplicates',
    title: '✅ No duplicated row',
    lines: [`${q.duplicates} duplicates`, 'reporter × partner × product × flow × year'],
    note: 'Each value appears once: no sum is counted twice.',
  },
  {
    id: 'years',
    title: '✅ Every year present',
    lines: [`${FIRST}–${LAST}, ${q.reporters.length} reporters`, 'the EU and its 27 member states'],
    note: 'Every year present for the EU and each member state.',
  },
  {
    id: 'sum',
    title: '✅ Partners add up',
    lines: [
      `to Eurostat’s extra-EU total: ${q.extra_eu_sum_check.min.toFixed(4)}`,
      'for every product, flow and year',
    ],
    note: 'Partners add up exactly to Eurostat’s own extra-EU total.',
  },
];

const TRAPS: { id: string; title: string; lines: string[]; note: string }[] = [
  {
    id: 'namibia',
    title: '🪤 “NA” is Namibia',
    lines: ['read as “missing” by default', 'fix: keep “NA” as a code'],
    note: '“NA” read as missing would drop 209 rows; it is kept as Namibia.',
  },
  {
    id: 'totals',
    title: '🪤 Totals in the partners',
    lines: ['WORLD, EXT_EA… are not states', 'fix: any code not two letters'],
    note: 'Totals counted as partners would make sums five times too large.',
  },
  {
    id: 'hs2022',
    title: '🪤 The 2022 code change',
    lines: ['854150 → 854151 and 854159', 'fix: both codes listed'],
    note: 'Without the new codes, semiconductor imports would fall falsely in 2022.',
  },
  {
    id: 'metals',
    title: '🪤 One code, several metals',
    lines: ['811292 is 75% niobium', 'fix: 8-digit gallium, germanium'],
    note: 'Without 8-digit codes, Brazil’s niobium would look like gallium.',
  },
  {
    id: 'oxides',
    title: '🪤 Mixed oxides',
    lines: ['germanium + zirconium oxides', 'fix: dropped, no clean code'],
    note: 'Mixed with zirconium oxide, with no clean code: dropped.',
  },
  {
    id: 'solar',
    title: '🪤 Solar cells',
    lines: ['China’s solar panels in 8541', 'fix: LEDs and solar cells out'],
    note: 'Solar cells would swamp the code; they are left out.',
  },
];

function board(items: typeof CHECKS, accent: string, kicker: string, columns: number) {
  function Board({ inspected, inspect }: SceneProps) {
    return (
      <g role="group" aria-label={kicker}>
        {items.map((item, i) => {
          const x = 30 + (i % columns) * (940 / columns);
          const y = 40 + Math.floor(i / columns) * 160;
          const w = 940 / columns - 20;
          const evidence: Evidence = {
            id: item.id,
            kicker,
            title: item.title,
            rows: item.lines.map((l, k) => [k === 0 ? 'What' : 'How', l]),
            note: item.note,
            box: { x: x - 40, y: y - 40, w: w + 80, h: 220 },
          };
          return (
            <GlassCard
              key={item.id}
              x={x}
              y={y}
              w={w}
              h={130}
              title={item.title}
              lines={item.lines}
              accent={accent}
              evidence={evidence}
              inspected={inspected}
              inspect={inspect}
            />
          );
        })}
      </g>
    );
  }
  return Board;
}

export const checksScene: Scene = {
  world: { x: 0, y: 0, w: 1000, h: 360 },
  Component: board(CHECKS, '#7fe0b0', 'Quality check of the Trade source', 2),
};

export const trapsScene: Scene = {
  world: { x: 0, y: 0, w: 1000, h: 360 },
  Component: board(TRAPS, '#e8b77e', 'A trap found and fixed in the code', 3),
};
