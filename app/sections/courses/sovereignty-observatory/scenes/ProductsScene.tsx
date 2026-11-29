// Scene · 1.4: every product code of the three chains, stage by stage; a code that serves two chains is marked.
import { edition } from '../edition';
import { CHAINS, CHAIN_KEYS, productName, stageName } from '../constants';
import type { Evidence, Scene, SceneProps } from '../story/types';
import { tappable, wrapLines } from './kit';
import { SvgItemImage } from '../components/ItemImage';

const CHIP_W = 172;
/** Characters per line of a product name: fits the box even when labels grow by 1.25× on zoom-out. */
const NAME_CHARS = 19;
/** Height a name line needs at the largest label size, in scene units. */
const LINE = 18;
const GAP = 14;
const SHOWN = 5;
const chipHeight = (code: string) => 46 + (wrapLines(productName(code), NAME_CHARS).length - 1) * LINE;

/** Codes that appear in two chains (gallium, germanium, chips): our choice puts them in both. */
const SHARED = new Set(
  Object.keys(edition.labels.products_short).filter(
    (code) =>
      CHAIN_KEYS.filter((c) =>
        edition.chains[c].stages.some((s) => edition.trade.stages[s].codes.includes(code)),
      ).length > 1,
  ),
);
/** Each stage's row, as tall as its tallest box, stacked one under the other. */
const ROWS = (() => {
  let y = 70;
  return CHAIN_KEYS.flatMap((chain) =>
    edition.chains[chain].stages.map((stage) => {
      const height = Math.max(...edition.trade.stages[stage].codes.slice(0, SHOWN).map(chipHeight));
      const row = { chain, stage, y, height };
      y += height + GAP;
      return row;
    }),
  );
})();
const BOTTOM = ROWS[ROWS.length - 1].y + ROWS[ROWS.length - 1].height + 20;

function Products({ inspected, inspect }: SceneProps) {
  return (
    <g role="group" aria-label="Every product code of the three chains, stage by stage">
      <text className="obs-note" x={300} y={46}>
        ◇ = CODE SHARED BY TWO CHAINS
      </text>
      {ROWS.map(({ chain, stage, y }) => {
        const codes = edition.trade.stages[stage].codes;
        return (
          <g key={stage}>
            <SvgItemImage kind="stage" code={stage} x={262} y={y + 10} size={24} />
            <text className="obs-row-label" x={252} y={y + 26} textAnchor="end">
              {stageName(stage)}
            </text>
            {codes.slice(0, SHOWN).map((code, k) => {
              const x = 300 + k * (CHIP_W + 8);
              const shared = SHARED.has(code);
              const evidence: Evidence = {
                id: `${stage}-${code}`,
                kicker: `${CHAINS[chain].icon} ${CHAINS[chain].name} · ${stageName(stage)}`,
                title: `${productName(code)} (${code})`,
                rows: [
                  ['Code', code],
                  ['Short name', productName(code)],
                ],
                note: `${shared ? 'This code serves two chains. ' : ''}Each stage is a set of product codes, our choice (chains.py), each checked against its official Eurostat label.`,
                box: { x: x - 200, y: y - 80, w: 560, h: 220 },
              };
              return (
                <g
                  key={code}
                  {...tappable(evidence, inspected, inspect, `${productName(code)}, code ${code}`)}
                >
                  <rect
                    className="obs-glass"
                    x={x}
                    y={y + 6}
                    width={CHIP_W}
                    height={chipHeight(code)}
                    rx={10}
                    stroke={shared ? '#f6d77a' : CHAINS[chain].colour}
                  />
                  <text className="obs-chip-code" x={x + 12} y={y + 22}>
                    {shared ? '◇ ' : ''}
                    {code}
                  </text>
                  <text className="obs-chip-name" x={x + 12} y={y + 40}>
                    {wrapLines(productName(code), NAME_CHARS).map((line, l) => (
                      <tspan key={line} x={x + 12} dy={l ? '1.3em' : 0}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}
            {codes.length > SHOWN && (
              <text className="obs-note" x={300 + SHOWN * (CHIP_W + 8)} y={y + 31}>
                +{codes.length - SHOWN} MORE
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

export const productsScene: Scene = {
  world: { x: 0, y: 0, w: 300 + SHOWN * (CHIP_W + 8) + 90, h: BOTTOM },
  Component: Products,
  legend: [{ shape: 'diamond', colour: '#f6d77a', label: 'Code shared by two chains' }],
};
