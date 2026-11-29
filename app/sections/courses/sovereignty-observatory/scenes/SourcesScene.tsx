// Scene · 1.1: the three sources of the edition and the five watches each one feeds.
import { edition, FIRST, LAST } from '../edition';
import { WATCHES } from '../constants';
import { integer } from '../utils/format';
import type { Evidence, Scene, SceneProps } from '../story/types';
import { GlassCard } from './kit';

const SOURCES = [
  {
    id: 'trade',
    icon: '🚢',
    title: 'Trade',
    accent: '#97e0e8',
    lines: [
      'Eurostat · Comext DS-045409',
      `EU + 27 member states · ${FIRST}–${LAST}`,
      `${integer(edition.quality.rows as number)} values, € and tonnes`,
    ],
    feeds: ['dependencies', 'chokepoints', 'instrumentalisation', 'priorities'],
    note: 'Imports and exports of the EU and each member state, by partner and product, in € and tonnes.',
  },
  {
    id: 'defence',
    icon: '🛡️',
    title: 'Defence',
    accent: '#b9a4f5',
    lines: ['European Defence Agency', 'Defence Data 2025 · 2018–2025', 'EU27 + member states 2025'],
    feeds: ['levers'],
    note: 'EU27 defence spending, R&T included, and investment per member state in 2025.',
  },
  {
    id: 'rd',
    icon: '🔬',
    title: 'R&D',
    accent: '#7fe0b0',
    lines: [
      'Joint Research Centre · R&D Scoreboard',
      'company panel · 2011–2024',
      'the world’s top 2,000 R&D investors',
    ],
    feeds: ['levers'],
    note: 'The EU Industrial R&D Investment Scoreboard of the Joint Research Centre (JRC), the European Commission’s science and knowledge service: R&D of the world’s 2,000 biggest R&D spenders, by head-office country.',
  },
];

function Sources({ inspected, inspect }: SceneProps) {
  const watchY = (i: number) => 70 + i * 104;
  return (
    <g role="group" aria-label="The three sources of the edition and the watches they feed">
      {SOURCES.map((s, i) => {
        const y = 90 + i * 170;
        const evidence: Evidence = {
          id: s.id,
          kicker: 'Source',
          title: `${s.icon} ${s.title}`,
          rows: s.lines.map((l, k) => [['Publisher', 'Scope', 'Content'][k], l]),
          note: s.note,
          box: { x: 0, y: y - 60, w: 1000, h: 260 },
        };
        return (
          <g key={s.id}>
            {s.feeds.map((w) => {
              const j = WATCHES.findIndex((watch) => watch.id === w);
              return (
                <path
                  key={w}
                  d={`M380,${y + 60} C520,${y + 60} 560,${watchY(j) + 40} 690,${watchY(j) + 40}`}
                  className="obs-map__flow"
                  stroke={s.accent}
                />
              );
            })}
            <GlassCard
              x={40}
              y={y}
              w={340}
              h={120}
              icon={s.icon}
              title={s.title}
              lines={s.lines}
              accent={s.accent}
              evidence={evidence}
              inspected={inspected}
              inspect={inspect}
            />
          </g>
        );
      })}
      {WATCHES.map((w, j) => (
        <GlassCard
          key={w.id}
          x={690}
          y={watchY(j)}
          w={290}
          h={80}
          icon={w.icon}
          glyph={w.glyph}
          title={w.name}
          lines={[w.block]}
          accent="#f6d77a"
        />
      ))}
    </g>
  );
}

export const sourcesScene: Scene = {
  world: { x: 0, y: 0, w: 1000, h: 620 },
  Component: Sources,
  legend: [
    { shape: 'line', colour: '#97e0e8', label: 'Trade feeds four watches' },
    { shape: 'line', colour: '#b9a4f5', label: 'Defence and R&D feed the levers' },
  ],
};
