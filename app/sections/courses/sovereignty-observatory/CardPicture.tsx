// The picture of the Observatory on the Courses page (DEC-083): the EU27 on its map, and its real dependencies of the
// edition arriving from their first state supplier, each with that state's share of Europe's imports (by value, last
// year). The data comes from the edition itself (only the parts it needs), so the picture follows each new edition.
import { createElement } from 'react';
import { CN, JP, KR, MY, TW, US } from 'country-flag-icons/react/3x2';
import {
  data_to as LAST,
  labels,
  priorities_matrix as matrix,
  trade,
} from '../../../../projects/sovereignty-observatory/data/editions/edition_2026.json';
import { euContext, euMembers, euPoint } from '../../../drawings/data/geography-eu';
import { CardFrame } from '../CardFrame';

/** The map scaled into the picture (460 × 560): Europe on the left, the suppliers on the right and below. */
const K = 0.68;
const TX = -17.4;
const TY = -47.9;
const at = (lon: number, lat: number): [number, number] => {
  const [x, y] = euPoint(lon, lat);
  return [x * K + TX, y * K + TY];
};

const FLAGS: Record<string, typeof CN> = { CN, JP, KR, MY, TW, US };
const RED = '#f07a68';

interface Dependency {
  key: string;
  name: string;
  state: string;
  share: number;
}

/** The dependencies of the edition (by value): one state supplies at least 25% and Europe buys more than it sells. */
const DEPENDENCIES: Dependency[] = matrix
  .filter((r) => r.eur.situation === '🔴 Dependency' && r.eur.first_state)
  .map((r) => ({
    key: r.key,
    name:
      r.kind === 'stage'
        ? (trade.stages as Record<string, { name: string }>)[r.key].name
        : (labels.products_short as Record<string, string>)[r.key],
    state: r.eur.first_state as string,
    share: r.eur.share ?? 0,
  }))
  .sort((a, b) => b.share - a.share);

const stateName = (code: string) => (labels.partners as Record<string, string>)[code] ?? code;

/** Suppliers to the west of Europe arrive from below the Atlantic coast; all others from the east. */
const WEST = new Set(['US', 'CA', 'BR']);
/** Where the arrows from the east enter Europe, top to bottom: Finland, Poland, Romania, Greece. */
const EAST_DOORS = [at(29, 62.4), at(23.6, 51.6), at(27.6, 46), at(25.5, 41.2)];
/** Where an arrow from the west reaches the coast: Portugal. */
const WEST_DOOR = at(-9.6, 39.4);

function Flag({ code, x, y }: { code: string; x: number; y: number }) {
  const svg = FLAGS[code];
  return svg ? createElement(svg, { x, y, width: 18, height: 12 }) : null;
}

/** One dependency: the share large, the item under it (one fact per line). */
function Entry({ d, x, y }: { d: Dependency; x: number; y: number }) {
  return (
    <g>
      <text x={x} y={y} className="course-pic__share">
        {Math.round(d.share * 100)}%
      </text>
      <text x={x} y={y + 22} className="course-pic__item">
        {d.name}
      </text>
    </g>
  );
}

export function ObservatoryCardPicture() {
  const east = DEPENDENCIES.filter((d) => !WEST.has(d.state));
  const west = DEPENDENCIES.filter((d) => WEST.has(d.state));
  const eastStates = [...new Set(east.map((d) => d.state))];
  const westStates = [...new Set(west.map((d) => d.state))];
  // The east column: each state's name, then its dependencies, one block each.
  let y = 96;
  const eastBlocks = eastStates.flatMap((s) => {
    const head = { kind: 'head' as const, state: s, y };
    y += 40;
    const rows = east
      .filter((d) => d.state === s)
      .map((d) => {
        const row = { kind: 'row' as const, d, y };
        y += 64;
        return row;
      });
    return [head, ...rows];
  });
  const eastRows = eastBlocks.filter((b) => b.kind === 'row');
  return (
    <CardFrame
      // The map with its graticule, the suppliers to its right and, below it, the one from the west.
      bounds={{ x: 0, y: 14, w: 460, h: 510 }}
      caption="DEPENDENCIES OF EUROPE"
      lines={[`First state supplier’s share, ${LAST}`]}
      defs={
        <defs>
          <marker
            id="course-pic-head"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M0 0L10 5L0 10z" fill={RED} />
          </marker>
        </defs>
      }
    >
      {/* The graticule: meridians every 10°, parallels every 5°. */}
      {[-10, 0, 10, 20, 30].map((lon) => {
        const [x] = at(lon, 50);
        return <path key={`m${lon}`} d={`M${x} 20V430`} className="course-pic__grid" />;
      })}
      {[40, 45, 50, 55, 60, 65, 70].map((lat) => {
        const [, gy] = at(0, lat);
        return <path key={`p${lat}`} d={`M0 ${gy}H300`} className="course-pic__grid" />;
      })}
      <g transform={`translate(${TX} ${TY}) scale(${K})`}>
        {euContext.map((c) => (
          <path key={c.name} d={c.d} className="course-pic__context" />
        ))}
        {euMembers.map((m) => (
          <path key={m.name} d={m.d} className="course-pic__member" />
        ))}
      </g>
      <text x={at(9, 50.6)[0]} y={at(9, 50.6)[1]} className="course-pic__eu" textAnchor="middle">
        EU27
      </text>

      {/* From the east: one arrow per dependency, into Europe's eastern border. */}
      {eastRows.map((b, i) => {
        if (b.kind !== 'row') return null;
        const [dx, dy] = EAST_DOORS[Math.min(i, EAST_DOORS.length - 1)];
        const sx = 312;
        const sy = b.y - 6;
        return (
          <path
            key={`a-${b.d.key}`}
            d={`M${sx} ${sy} C${sx - 22} ${sy}, ${dx + 26} ${dy}, ${dx + 4} ${dy}`}
            className="course-pic__flow"
            markerEnd="url(#course-pic-head)"
          />
        );
      })}
      {eastBlocks.map((b) =>
        b.kind === 'head' ? (
          <g key={`h-${b.state}`}>
            <Flag code={b.state} x={322} y={b.y - 11} />
            <text x={346} y={b.y} className="course-pic__state">
              {stateName(b.state).toUpperCase()}
            </text>
          </g>
        ) : (
          <Entry key={b.d.key} d={b.d} x={322} y={b.y} />
        ),
      )}

      {/* From the west: below the Atlantic coast, an arrow up to Portugal. */}
      {westStates.slice(0, 1).map((s) => {
        const rows = west.filter((d) => d.state === s);
        const [dx, dy] = WEST_DOOR;
        return (
          <g key={`w-${s}`}>
            <path
              d={`M${dx - 6} 440 C${dx - 10} 410, ${dx - 10} ${dy + 30}, ${dx - 3} ${dy + 6}`}
              className="course-pic__flow"
              markerEnd="url(#course-pic-head)"
            />
            <Flag code={s} x={14} y={449} />
            <text x={38} y={460} className="course-pic__state">
              {stateName(s).toUpperCase()}
            </text>
            {rows.map((d, i) => (
              <Entry key={d.key} d={d} x={14} y={496 + i * 58} />
            ))}
          </g>
        );
      })}
    </CardFrame>
  );
}
