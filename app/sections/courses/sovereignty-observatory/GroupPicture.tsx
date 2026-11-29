// The picture of the European Technology Sovereignty group on the Courses page (DEC-103): the EU27, its twelve stars
// inside a shield (its sovereignty), and around it the three technologies the Observatory follows, one per value
// chain, each drawn with the chain's own icon and colour. One technology is lit at a time, every 2 s, its link to the
// EU27 in gold (courses.css, .course-group-pic).
import { CHAINS, CHAIN_KEYS } from './constants';
import { SvgIcon } from './components/Icon';
import { CardFrame } from '../CardFrame';

const CX = 230;
const CY = 178;
/** The orbit the three technologies sit on: one at the top, two below, evenly spaced. */
const ORBIT = 134;
const ANGLES = [-90, 150, 30];
const BADGE = 25;

/** Coordinates rounded to 0.01: the page drawn on the server and in the browser match to the digit. */
const round = (v: number) => Math.round(v * 100) / 100;
const polar = (r: number, deg: number): [number, number] => [
  round(CX + r * Math.cos((deg * Math.PI) / 180)),
  round(CY + r * Math.sin((deg * Math.PI) / 180)),
];

/** A five-pointed star centred on (x, y). */
function star(x: number, y: number, outer = 4.6, inner = 1.9) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(x + r * Math.cos(a)).toFixed(2)},${(y + r * Math.sin(a)).toFixed(2)}`;
  });
  return `M${points.join('L')}Z`;
}

/** The shield around the stars: a flat top, straight sides, a soft point below. */
const SHIELD = `M${CX - 58} ${CY - 62} Q${CX} ${CY - 76} ${CX + 58} ${CY - 62} L${CX + 58} ${CY + 4} C${CX + 58} ${CY + 42} ${CX + 30} ${CY + 62} ${CX} ${CY + 76} C${CX - 30} ${CY + 62} ${CX - 58} ${CY + 42} ${CX - 58} ${CY + 4} Z`;

export function SovereigntyGroupPicture() {
  return (
    <CardFrame
      className="course-group-pic"
      // The orbit and its three badges, the shield at the centre.
      // Framed with air around it, so its weight matches the other two pictures (scale 1.3).
      bounds={{ x: 65, y: 4, w: 330, h: 324 }}
      caption="THREE VALUE CHAINS"
      lines={['Mapped, then measured every edition.']}
    >
      <circle cx={CX} cy={CY} r={ORBIT} className="course-group-pic__orbit" />
      {CHAIN_KEYS.map((chain, i) => {
        const [x, y] = polar(ORBIT, ANGLES[i]);
        const dx = CX - x;
        const dy = CY - y;
        const d = Math.hypot(dx, dy);
        const [ux, uy] = [dx / d, dy / d];
        return (
          <g key={chain} className="course-group-pic__tech" style={{ color: CHAINS[chain].colour }}>
            <title>{CHAINS[chain].name}</title>
            <line
              x1={round(x + ux * (BADGE + 8))}
              y1={round(y + uy * (BADGE + 8))}
              x2={round(CX - ux * 82)}
              y2={round(CY - uy * 82)}
              className="course-group-pic__link"
            />
            <circle cx={x} cy={y} r={BADGE} className="course-group-pic__badge" />
            <SvgIcon
              name={CHAINS[chain].glyph}
              x={round(x - 13)}
              y={round(y - 13)}
              size={26}
              colour={CHAINS[chain].colour}
            />
          </g>
        );
      })}
      <g className="course-group-pic__eu">
        <title>The EU27 and its sovereignty</title>
        <path d={SHIELD} className="course-group-pic__shield" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * 2 * Math.PI;
          return (
            <path
              key={i}
              d={star(round(CX + 31 * Math.sin(a)), round(CY - 8 - 31 * Math.cos(a)))}
              className="course-group-pic__star"
            />
          );
        })}
        <text x={CX} y={CY + 44} textAnchor="middle" className="course-group-pic__eu-name">
          EU27
        </text>
      </g>
    </CardFrame>
  );
}
