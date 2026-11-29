// The image of a stage or a raw material (DEC-071): a stage as its object (a wafer, a router, a launcher…) drawn in its
// chain's colour, a raw material as its tile in the periodic table. HTML for lists and panels, SVG for figures.
import { CHAINS, STAGE_GLYPH, stageChain } from '../constants';
import { Icon, SvgIcon } from './Icon';
import { ElementTile, SvgElement } from './Element';

export type ItemKind = 'stage' | 'raw material';

export function ItemImage({ kind, code }: { kind: ItemKind | string; code: string }) {
  if (kind === 'stage') {
    const glyph = STAGE_GLYPH[code];
    return glyph ? (
      <span className="obs-stage-glyph" style={{ color: CHAINS[stageChain(code)].colour }}>
        <Icon name={glyph} />
      </span>
    ) : null;
  }
  return <ElementTile code={code} />;
}

export function SvgItemImage({
  kind,
  code,
  x,
  y,
  size = 22,
}: {
  kind: ItemKind | string;
  code: string;
  x: number;
  y: number;
  size?: number;
}) {
  if (kind === 'stage') {
    const glyph = STAGE_GLYPH[code];
    return glyph ? (
      <SvgIcon name={glyph} x={x} y={y} size={size} colour={CHAINS[stageChain(code)].colour} />
    ) : null;
  }
  return <SvgElement code={code} x={x} y={y} size={size} />;
}
