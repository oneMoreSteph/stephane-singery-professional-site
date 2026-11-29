// Scenes · chapter 3, building the indicators: each one drawn with this edition's figures before it is used.
// Coverage ratio (exports against imports), first state supplier’s share (one slice of the imports), HHI (squares of the shares).
import { LAST, tradeIn } from '../edition';
import { tipProps } from '../cockpit/tooltip';
import { SCALES, levelColour } from '../utils/levels';
import { CHAINS, productName, stateColour, supplierName } from '../constants';
import { amount, ratio, share } from '../utils/format';
import { linear } from '../utils/scales';
import type { Evidence, Scene, SceneProps } from '../story/types';
import { IconText, Sub, Sup, Sym, tappable } from './kit';

/* ---------------------------------------------------------------- coverage ratio: 📡 Telecommunications */
function Coverage({ unit, inspected, inspect }: SceneProps) {
  const c = tradeIn(unit).coverage.telecom[String(LAST)];
  const max = Math.max(c.exports, c.imports);
  const len = (v: number) => (v / max) * 640;
  const gauge = linear([0, 2], [180, 820]);
  const bars = [
    { id: 'X', label: 'exports (X)', value: c.exports, colour: '#7fe0b0' },
    { id: 'M', label: 'imports (M)', value: c.imports, colour: '#f07a68' },
  ];
  return (
    <g role="group" aria-label="The coverage ratio, built on Telecommunications">
      <IconText
        className="obs-card-title"
        x={180}
        y={50}
        fill={CHAINS.telecom.colour}
        text={`${CHAINS.telecom.icon} ${CHAINS.telecom.name.toUpperCase()} IN ${LAST}`}
        size={16}
      />
      {bars.map((b, i) => {
        const evidence: Evidence = {
          id: b.id,
          kicker: `${CHAINS.telecom.icon} ${CHAINS.telecom.name} · ${LAST}`,
          title: b.label,
          rows: [[b.id === 'X' ? 'Extra-EU exports' : 'Extra-EU imports', amount(b.value, unit)]],
          box: { x: 100, y: 40, w: 840, h: 260 },
        };
        return (
          <g key={b.id} {...tappable(evidence, inspected, inspect, `${b.label}: ${amount(b.value, unit)}`)}>
            <text className="obs-row-label" x={164} y={110 + i * 70} textAnchor="end">
              {b.label}
            </text>
            <rect
              x={180}
              y={90 + i * 70}
              width={len(b.value)}
              height={34}
              rx={4}
              fill={b.colour}
              opacity={0.85}
            />
            <text className="obs-value" x={190 + len(b.value)} y={112 + i * 70}>
              {amount(b.value, unit)}
            </text>
          </g>
        );
      })}
      <text className="obs-formula" x={500} y={290} textAnchor="middle">
        <Sym k="C">C</Sym> = <Sym k="X">X</Sym> / <Sym k="M">M</Sym> = {ratio(c.coverage)}
      </text>
      {/* The reading gauge: where the ratio falls among the five colours of the coverage ratio (DEC-064) */}
      {[0, ...SCALES.coverage.cuts].map((from, i, cuts) => {
        const to = cuts[i + 1] ?? 2;
        return (
          <rect
            key={from}
            x={gauge(from)}
            y={340}
            width={gauge(to) - gauge(from)}
            height={14}
            fill={levelColour((from + to) / 2, 'coverage')}
            opacity={0.45}
          />
        );
      })}
      {[0, ...SCALES.coverage.cuts, 2].map((v) => (
        <text key={v} className="obs-note" x={gauge(v)} y={378} textAnchor="middle">
          {v}
        </text>
      ))}
      <text className="obs-note" x={gauge(0.4)} y={332} textAnchor="middle" fill="#f07a68">
        BUYS MORE
      </text>
      <text className="obs-note" x={gauge(1)} y={332} textAnchor="middle">
        BALANCED
      </text>
      <text className="obs-note" x={gauge(1.6)} y={332} textAnchor="middle" fill="#7fe0b0">
        SELLS MORE
      </text>
      <path d={`M${gauge(c.coverage)},336 l-8,-14 h16 z`} fill="#f6d77a" />
      <line
        x1={gauge(c.coverage)}
        x2={gauge(c.coverage)}
        y1={336}
        y2={358}
        stroke="#f6d77a"
        strokeWidth={3}
      />
    </g>
  );
}

export const coverageExplainer: Scene = { world: { x: 60, y: 20, w: 900, h: 380 }, Component: Coverage };

/* ---------------------------------------------------------------- first state supplier’s share and HHI: rare-earth metals */
const PRODUCT = '280530';

/** The suppliers of rare-earth metals in the last year, largest first; the grouped series last. */
function suppliers(unit: Parameters<typeof tradeIn>[0]) {
  const s = tradeIn(unit).product_suppliers[PRODUCT].series;
  const i = s.years.indexOf(LAST);
  return Object.entries(s.series)
    .map(([code, values]) => ({ code, share: values[i] ?? 0 }))
    .filter((d) => d.share > 0)
    .sort((a, b) => {
      const grouped = (k: string) => (k === 'Others' || k === 'Undisclosed' ? 1 : 0);
      return grouped(a.code) - grouped(b.code) || b.share - a.share;
    });
}

/** Width of one character of a value label at its largest size (labels grow 1.25× on zoom-out), scene units. */
const CHAR_W = 10.5;

function TopShare({ unit, inspected, inspect }: SceneProps) {
  const list = suppliers(unit);
  // Where each slice starts: the shares before it, laid end to end on 800 units.
  const starts = list.map((_, k) => 100 + list.slice(0, k).reduce((sum, d) => sum + d.share * 800, 0));
  return (
    <g role="group" aria-label={`Rare-earth metals, ${LAST}: each supplier's slice of Europe's imports`}>
      <text
        className="obs-card-title obs-has-tip"
        x={100}
        y={60}
        fill="#f6d77a"
        {...tipProps({
          title: `${productName(PRODUCT)} · code ${PRODUCT}`,
          note: `The whole bar is Europe’s extra-EU imports of the product in ${LAST}; each slice is one supplier state.`,
        })}
      >
        <tspan x={100}>{productName(PRODUCT).toUpperCase()}</tspan>
        <tspan x={100} dy="1.3em">{`IMPORTS ${LAST} = 100%`}</tspan>
      </text>
      {list.map((d, k) => {
        const w = d.share * 800;
        const x0 = starts[k];
        const first = k === 0;
        const evidence: Evidence = {
          id: d.code,
          kicker: `${productName(PRODUCT)} · ${LAST}`,
          title: supplierName(d.code),
          rows: [['Share of Europe’s extra-EU imports', share(d.share)]],
          note: first
            ? 'The first state supplier: its share is the first state supplier’s share, S_top.'
            : undefined,
          box: { x: 60, y: 30, w: 900, h: 300 },
        };
        return (
          <g
            key={d.code}
            {...tappable(evidence, inspected, inspect, `${supplierName(d.code)}: ${share(d.share)}`)}
          >
            <rect
              x={x0}
              y={100}
              width={Math.max(1, w - 2)}
              height={70}
              rx={4}
              fill={first ? '#f6d77a' : stateColour(d.code)}
              opacity={first ? 0.95 : 0.55}
            />
            {(() => {
              // A label stays inside its slice: one line, two lines, or under the bar when the slice is too narrow.
              const name = supplierName(d.code);
              const value = share(d.share);
              const fits = (chars: number) => chars * CHAR_W + 20 <= w;
              const ink = first ? '#061018' : '#fff';
              if (fits(name.length + value.length + 1))
                return (
                  <text className="obs-value" x={x0 + 10} y={142} fill={ink}>
                    {`${name} ${value}`}
                  </text>
                );
              if (fits(Math.max(name.length, value.length)))
                return (
                  <text className="obs-value" x={x0 + 10} y={130} fill={ink}>
                    <tspan x={x0 + 10}>{name}</tspan>
                    <tspan x={x0 + 10} dy="1.3em">
                      {value}
                    </tspan>
                  </text>
                );
              return w > 50 ? (
                <text className="obs-note" x={x0 + w / 2} y={194} textAnchor="middle">
                  {`${name.toUpperCase()} ${value}`}
                </text>
              ) : null;
            })()}
          </g>
        );
      })}
      <text className="obs-formula" x={100} y={240}>
        <Sym k="Stop">
          S<Sub>top</Sub>
        </Sym>{' '}
        ={' '}
        <Sym k="Mk">
          M<Sub>{supplierName(list[0]?.code ?? '')}</Sub>
        </Sym>{' '}
        / <Sym k="M">M</Sym> = {share(list[0]?.share)}
      </text>
      <text className="obs-note" x={100} y={272}>
        HIDDEN PARTNERS STAY IN THE TOTAL
      </text>
    </g>
  );
}

export const topShareExplainer: Scene = { world: { x: 60, y: 20, w: 900, h: 290 }, Component: TopShare };

function Hhi({ unit, inspected, inspect }: SceneProps) {
  const states = suppliers(unit).filter((d) => d.code !== 'Others' && d.code !== 'Undisclosed');
  const side = (s: number) => Math.max(8, s * 300);
  // Where each square starts: the squares before it, side by side with a 28-unit gap.
  const starts = states.map(
    (_, k) => 100 + states.slice(0, k).reduce((sum, d) => sum + Math.max(side(d.share), 104) + 24, 0),
  );
  const hhi = states.reduce((sum, d) => sum + d.share * d.share, 0);
  return (
    <g role="group" aria-label="The HHI of rare-earth metals: each supplier's share squared">
      <text className="obs-card-title" x={100} y={50} fill="#f6d77a">
        <tspan x={100}>{`EACH STATE'S SHARE, SQUARED`}</tspan>
        <tspan x={100} dy="1.3em">{`${productName(PRODUCT).toUpperCase()}, ${LAST}`}</tspan>
      </text>
      {states.map((d, k) => {
        const s = side(d.share);
        const x0 = starts[k];
        const evidence: Evidence = {
          id: d.code,
          kicker: `${productName(PRODUCT)} · ${LAST}`,
          title: supplierName(d.code),
          rows: [
            ['Share', share(d.share)],
            ['Share squared', (d.share * d.share).toFixed(3)],
          ],
          box: { x: 60, y: 20, w: 900, h: 460 },
        };
        return (
          <g
            key={d.code}
            {...tappable(
              evidence,
              inspected,
              inspect,
              `${supplierName(d.code)}: ${share(d.share)}, squared ${(d.share * d.share).toFixed(3)}`,
            )}
          >
            <rect x={x0} y={380 - s} width={s} height={s} rx={3} fill={stateColour(d.code)} opacity={0.8} />
            <text className="obs-value" x={x0} y={402}>
              {supplierName(d.code)}
            </text>
            <text className="obs-note" x={x0} y={420}>
              {(d.share * d.share).toFixed(3)}
            </text>
          </g>
        );
      })}
      <text className="obs-formula" x={100} y={470}>
        <Sym k="HHI" up>
          HHI
        </Sym>{' '}
        ={' '}
        <Sym k="sum" up>
          Σ
        </Sym>
        <Sub>k</Sub>{' '}
        <Sym k="sk">
          s<Sub>k</Sub>
          <Sup>2</Sup>
        </Sym>{' '}
        ≈ {hhi.toFixed(3)}
      </text>
      <text
        className="obs-note obs-has-tip"
        x={100}
        y={504}
        {...tipProps({ title: 'Highly concentrated', note: 'The European Commission’s bands for the HHI.' })}
      >
        ABOVE 0.20 = HIGHLY CONCENTRATED
      </text>
    </g>
  );
}

export const hhiExplainer: Scene = { world: { x: 60, y: 20, w: 900, h: 510 }, Component: Hhi };
