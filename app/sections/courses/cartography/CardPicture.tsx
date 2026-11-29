// The cartography's picture on the Courses page (phase 1, to validate): the rings of Block 1 in miniature, from the
// outside in, 7 technology needs, 6 critical systems, 6 strategic functions, and sovereignty at the centre (DEC-002).
// The colours are the map's own (its legend: --n1, --n2, --n3, --fin). Under it, a caption and one plain fact per
// line, in the type of the Observatory's card (course-pic__caption, course-pic__sub in courses.css).

import { CardFrame } from '../CardFrame';

const RINGS = [
  { count: 7, r: 176, colour: '#bdb4f0', turn: -90 },
  { count: 6, r: 122, colour: '#97e0e8', turn: -60 },
  { count: 6, r: 70, colour: '#e8b77e', turn: -90 },
];
const CX = 230;
const CY = 200;

/** Rounded to 0.01, so the picture drawn on the server and in the browser match to the digit (DEC-106). */
const at = (r: number, deg: number): [number, number] => [
  Math.round((CX + r * Math.cos((deg * Math.PI) / 180)) * 100) / 100,
  Math.round((CY + r * Math.sin((deg * Math.PI) / 180)) * 100) / 100,
];

const nodes = RINGS.map((ring) =>
  Array.from({ length: ring.count }, (_, i) => at(ring.r, ring.turn + (360 / ring.count) * i)),
);

/** Each node joins the nearest node of the next ring inwards: the direction of the map, needs to sovereignty. */
function spokes() {
  const lines: [number, number, number, number][] = [];
  nodes.forEach((ring, k) => {
    const inner = nodes[k + 1];
    ring.forEach(([x, y]) => {
      if (!inner) {
        lines.push([x, y, CX, CY]);
        return;
      }
      const [nx, ny] = inner.reduce((best, p) =>
        Math.hypot(p[0] - x, p[1] - y) < Math.hypot(best[0] - x, best[1] - y) ? p : best,
      );
      lines.push([x, y, nx, ny]);
    });
  });
  return lines;
}

export function CartographyCardPicture() {
  return (
    <CardFrame
      // The three rings and their nodes, sovereignty at the centre.
      // Drawn at its own size (scale 1), so its weight matches the other two pictures.
      bounds={{ x: 16, y: -10, w: 428, h: 420 }}
      caption="FROM NEEDS TO SOVEREIGNTY"
      lines={['Needs feed critical systems.', 'Systems carry Europe’s strategic functions.']}
    >
      {RINGS.map((ring) => (
        <circle
          key={ring.r}
          cx={CX}
          cy={CY}
          r={ring.r}
          fill="none"
          stroke={ring.colour}
          strokeOpacity=".22"
          strokeDasharray="2 6"
        />
      ))}
      {spokes().map(([x1, y1, x2, y2]) => (
        <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#a9e7f1" strokeOpacity=".16" />
      ))}
      {nodes.map((ring, k) =>
        ring.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={7 - k} fill={RINGS[k].colour} />),
      )}
      <circle cx={CX} cy={CY} r="20" fill="none" stroke="#f6d77a" strokeWidth="1.5" />
      <circle cx={CX} cy={CY} r="9" fill="#f6d77a" />
    </CardFrame>
  );
}
