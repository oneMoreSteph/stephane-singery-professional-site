// Scene · the system: the three value chains drawn as lanes of stages, from the raw materials Europe imports to the
// systems it relies on. Each stage, and each raw material, is a node: its colour is its situation in the exposure ×
// coverage matrix, its size its imports, its outer arc its first state supplier's share. Tapping a node opens its evidence.
import { useMemo, type KeyboardEvent } from 'react';
import { edition, LAST, matrixRows, tradeIn, type ChainKey, type MatrixRow, type Unit } from '../edition';
import {
  CHAINS,
  CHAIN_KEYS,
  RAW_CHAINS,
  SITUATIONS,
  isRawStage,
  productName,
  stageName,
  stateName,
} from '../constants';
import { amount, ratio, share } from '../utils/format';
import type { Evidence, Scene, SceneProps } from '../story/types';
import { IconText } from './kit';

const W = 1000;
const H = 650;
/** One lane per chain. */
const LANE_Y: Record<ChainKey, number> = { semis: 160, telecom: 345, space: 505 };
/** One column per step of Block 2 (extraction → transformation → supply → delivery). */
const STEP_X: Record<string, number> = {
  'Extraction and transformation': 300,
  Transformation: 450,
  'Transformation (equipment)': 585,
  Supply: 725,
  Delivery: 870,
};
const RAW_X = 105;

interface NodeLayout {
  key: string;
  kind: 'stage' | 'raw material' | 'hub';
  chain?: ChainKey;
  x: number;
  y: number;
  r: number;
  label: string;
  /** Raw materials and the lower of two delivery stages carry their label underneath, clear of their neighbours. */
  below?: boolean;
  row?: MatrixRow;
}

/** A long name on two lines: before its bracket, or at the space nearest its middle. */
function wrap(name: string): string[] {
  const bracket = name.indexOf(' (');
  if (bracket > 0) return [name.slice(0, bracket), name.slice(bracket + 1)];
  if (name.length <= 16) return [name];
  const spaces = [...name.matchAll(/ /g)].map((m) => m.index ?? 0);
  const cut = spaces.reduce((best, i) =>
    Math.abs(i - name.length / 2) < Math.abs(best - name.length / 2) ? i : best,
  );
  return [name.slice(0, cut), name.slice(cut + 1)];
}

/** Radius from imports: the area grows with the flow; the smallest stays clickable. */
const radius = (imports: number, max: number, min = 9, span = 22) =>
  min + span * Math.sqrt(Math.max(imports, 0) / max);

function layout(unit: Unit): NodeLayout[] {
  const trade = tradeIn(unit);
  const rows = new Map(matrixRows().map((r) => [r.key, r]));
  const stageImports = Object.entries(trade.production.stages).map(([, s]) => s.imports);
  const maxStage = Math.max(...stageImports);
  const nodes: NodeLayout[] = [];
  for (const chain of CHAIN_KEYS) {
    const keys = edition.chains[chain].stages;
    const deliveries = keys.filter((k) => trade.stages[k].block2 === 'Delivery');
    for (const key of keys) {
      const step = trade.stages[key].block2;
      const spread = deliveries.length > 1 ? (deliveries.indexOf(key) - (deliveries.length - 1) / 2) * 72 : 0;
      const y = LANE_Y[chain] + (step === 'Delivery' ? spread : 0);
      if (isRawStage(key)) {
        nodes.push({ key, kind: 'hub', chain, x: STEP_X[step], y, r: 7, label: 'Raw materials' });
        continue;
      }
      nodes.push({
        key,
        kind: 'stage',
        chain,
        x: STEP_X[step],
        y,
        // A member state may import nothing at a stage (DEC-084): its smallest circle.
        r: radius(trade.production.stages[key]?.imports ?? 0, maxStage),
        label: stageName(key),
        below: deliveries.indexOf(key) > 0,
        row: rows.get(key),
      });
    }
  }
  const raws = Object.keys(trade.production.raw_materials);
  const maxRaw = Math.max(...raws.map((c) => trade.production.raw_materials[c].imports));
  raws.forEach((code, i) => {
    nodes.push({
      key: code,
      kind: 'raw material',
      x: RAW_X,
      y: 78 + i * 98,
      r: radius(trade.production.raw_materials[code].imports, maxRaw, 7, 9),
      label: productName(code),
      below: true,
      row: rows.get(code),
    });
  });
  return nodes;
}

/** The first state supplier of a stage or raw material, in one unit. */
function firstState(n: NodeLayout, unit: Unit): string {
  const trade = tradeIn(unit);
  const last =
    n.kind === 'stage'
      ? trade.stage_concentration[n.key]?.[String(LAST)]
      : trade.product_suppliers[n.key]?.by_year[String(LAST)];
  return last ? `${stateName(last.top_state)} ${share(last.top_share)}` : 'hardly imported';
}

/** The evidence of a node: its figures in both units, its situation, Europe's own production and the lever. */
function evidenceOf(n: NodeLayout): Evidence {
  const box = { x: n.x - 150, y: n.y - 110, w: 300, h: 220 };
  if (n.kind === 'hub' || !n.row) {
    return {
      id: n.key,
      kicker: n.chain ? `${CHAINS[n.chain].icon} ${CHAINS[n.chain].name}` : undefined,
      title: 'Raw materials',
      note: 'Read product by product: tap a raw material.',
      box,
    };
  }
  const row = n.row;
  const facts = edition.production_facts;
  const fact = facts.facts[row.key];
  const source = facts.sources[fact.source];
  const balance = (u: Unit) =>
    (n.kind === 'stage'
      ? tradeIn(u).production.stages[n.key]
      : tradeIn(u).production.raw_materials[n.key]) ?? {
      imports: 0,
      exports: 0,
      ratio: 0,
    };
  const both = (f: (u: Unit) => string) => `${f('eur')} · ${f('t')}`;
  return {
    id: n.key,
    kicker: n.chain
      ? `${CHAINS[n.chain].icon} ${CHAINS[n.chain].name} · stage`
      : `Raw material · ${RAW_CHAINS[n.key].map((c) => CHAINS[c].icon).join(' ')}`,
    title: n.kind === 'raw material' ? `${n.label} (${n.key})` : n.label,
    rows: [
      ['Situation, by value', row.eur.situation],
      ['Situation, by weight', row.t.situation],
      [`Imports ${LAST}, € · t`, both((u) => amount(balance(u).imports, u))],
      [`Exports ${LAST}, € · t`, both((u) => amount(balance(u).exports, u))],
      ['Coverage ratio, € · t', both((u) => ratio(balance(u).ratio))],
      ['First state supplier, € · t', both((u) => firstState(n, u))],
      ['Europe’s own production', `${row.mark} ${facts.marks[row.mark]}`],
      ['Suggested lever', row.lever],
    ],
    note: `${fact.fact}${fact.partial ? ` Not covered: ${fact.partial}.` : ''} “${fact.quote}” — ${source.title}, ${source.publisher}, ${source.date}, ${fact.where}.`,
    box,
  };
}

function SystemView({ unit, inspected, inspect }: SceneProps) {
  const selected = inspected;
  const nodes = useMemo(() => layout(unit), [unit]);
  const byKey = useMemo(() => new Map(nodes.map((n) => [n.key, n])), [nodes]);

  // Links: each chain's stages in order, and each raw material to the raw-material stage of the chains that use it.
  const links = useMemo(() => {
    const list: { from: string; to: string; chain: ChainKey; raw: boolean }[] = [];
    for (const chain of CHAIN_KEYS) {
      const keys = edition.chains[chain].stages;
      const hub = keys[0];
      const deliveries = keys.filter((k) => edition.trade.stages[k].block2 === 'Delivery');
      keys.forEach((key, i) => {
        if (i === 0) return;
        const from = deliveries.includes(key) && deliveries.indexOf(key) > 0 ? keys[i - 2] : keys[i - 1];
        list.push({ from: from ?? hub, to: key, chain, raw: false });
      });
    }
    for (const [code, chains] of Object.entries(RAW_CHAINS))
      for (const chain of chains)
        list.push({ from: code, to: edition.chains[chain].stages[0], chain, raw: true });
    return list;
  }, []);

  // Focus: the selected node, its links and its neighbours stay lit; the rest dims.
  const lit = useMemo(() => {
    if (!selected) return null;
    const set = new Set([selected]);
    for (const l of links) {
      if (l.from === selected) set.add(l.to);
      if (l.to === selected) set.add(l.from);
    }
    return set;
  }, [selected, links]);

  const select = (n: NodeLayout) => inspect(selected === n.key ? null : evidenceOf(n));
  const key = (event: KeyboardEvent, n: NodeLayout) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select(n);
    }
    if (event.key === 'Escape') inspect(null);
  };

  return (
    <g
      className="obs-map"
      role="group"
      aria-label="System view: the three value chains, stage by stage, with their raw materials. Tap a node to read its evidence."
    >
      {/* Column headers: the steps of Block 2 */}
      <g className="obs-map__columns" aria-hidden="true">
        <text x={RAW_X} y={42}>
          RAW MATERIALS
        </text>
        <text x={STEP_X['Extraction and transformation']} y={42}>
          EXTRACTION
        </text>
        <text x={(STEP_X.Transformation + STEP_X['Transformation (equipment)']) / 2} y={42}>
          TRANSFORMATION
        </text>
        <text x={STEP_X.Supply} y={42}>
          SUPPLY
        </text>
        <text x={STEP_X.Delivery} y={42}>
          DELIVERY
        </text>
        <line x1={190} x2={190} y1={60} y2={H - 30} />
      </g>

      {/* Lane names */}
      {CHAIN_KEYS.map((chain) => (
        <IconText
          key={chain}
          className="obs-map__lane"
          x={STEP_X['Extraction and transformation'] - 42}
          y={LANE_Y[chain] - (chain === 'telecom' ? 58 : 46)}
          fill={CHAINS[chain].colour}
          text={`${CHAINS[chain].icon} ${CHAINS[chain].name.toUpperCase()}`}
        />
      ))}

      {/* Links, with particles moving along the chains: goods flow from raw materials to systems */}
      {links.map((l) => {
        const a = byKey.get(l.from);
        const b = byKey.get(l.to);
        if (!a || !b) return null;
        const dim = lit && !(lit.has(l.from) && lit.has(l.to));
        const path = l.raw
          ? `M${a.x},${a.y} C${(a.x + b.x) / 2},${a.y} ${(a.x + b.x) / 2},${b.y} ${b.x},${b.y}`
          : `M${a.x},${a.y} L${b.x},${b.y}`;
        return (
          <g key={`${l.from}-${l.to}`} className={dim ? 'is-dim' : undefined}>
            <path
              d={path}
              className={l.raw ? 'obs-map__link obs-map__link--raw' : 'obs-map__link'}
              stroke={CHAINS[l.chain].colour}
            />
            {!l.raw && <path d={path} className="obs-map__flow" stroke={CHAINS[l.chain].colour} />}
          </g>
        );
      })}

      {/* Nodes */}
      {nodes.map((n) => {
        const view = n.row ? n.row[unit] : null;
        const colour = view
          ? SITUATIONS[view.situation].colour
          : n.chain
            ? CHAINS[n.chain].colour
            : '#9aaeb6';
        const dim = lit && !lit.has(n.key);
        const ring = view?.share ?? 0;
        const circumference = 2 * Math.PI * (n.r + 5);
        const name =
          n.kind === 'hub'
            ? `${n.chain ? CHAINS[n.chain].name : ''} · Raw materials`
            : `${n.label}${view ? `: ${view.situation.slice(2).trim()}, first state supplier ${stateName(view.first_state)} ${share(view.share, 0)}` : ''}`;
        return (
          <g
            key={n.key}
            className={[
              'obs-map__node',
              `obs-map__node--${n.kind.replace(' ', '-')}`,
              dim && 'is-dim',
              selected === n.key && 'is-selected',
            ]
              .filter(Boolean)
              .join(' ')}
            transform={`translate(${n.x},${n.y})`}
            role="button"
            tabIndex={0}
            aria-pressed={selected === n.key}
            aria-label={name}
            onClick={() => select(n)}
            onKeyDown={(e) => key(e, n)}
          >
            <circle r={n.r + 12} fill="transparent" />
            {n.kind === 'raw material' ? (
              <rect
                x={-n.r}
                y={-n.r}
                width={n.r * 2}
                height={n.r * 2}
                transform="rotate(45)"
                className="obs-map__shape"
                stroke={colour}
              />
            ) : (
              <circle r={n.r} className="obs-map__shape" stroke={colour} />
            )}
            {n.kind !== 'hub' && ring > 0 && (
              <circle
                r={n.r + 5}
                className="obs-map__share"
                strokeDasharray={`${ring * circumference} ${circumference}`}
                transform="rotate(-90)"
              />
            )}
            {(() => {
              const lines = wrap(n.label.toUpperCase());
              const value =
                n.kind === 'hub'
                  ? null
                  : view?.first_state
                    ? `${stateName(view.first_state)} ${share(view.share, 0)}`
                    : view
                      ? 'exported'
                      : null;
              // a diamond reaches √2 × its half-side below its centre
              const reach = n.kind === 'raw material' ? n.r * Math.SQRT2 : n.r;
              const top = n.below ? reach + 16 : -n.r - 12 - (lines.length - 1) * 12;
              return (
                <>
                  <text className="obs-map__label" y={top} textAnchor="middle">
                    {lines.map((line, i) => (
                      <tspan key={line} x={0} dy={i === 0 ? 0 : 12}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                  {value && (
                    <text
                      className="obs-map__value"
                      y={n.below ? top + lines.length * 12 + 2 : n.r + 19}
                      textAnchor="middle"
                    >
                      {value}
                    </text>
                  )}
                </>
              );
            })()}
          </g>
        );
      })}
    </g>
  );
}

export const systemScene: Scene = {
  world: { x: 0, y: 0, w: W, h: H },
  Component: SystemView,
  legend: [
    { shape: 'dot', colour: SITUATIONS['🔴 Dependency'].colour, label: 'Dependency' },
    { shape: 'dot', colour: SITUATIONS['🟠 Watch'].colour, label: 'Watch' },
    { shape: 'dot', colour: SITUATIONS['⚪ Balanced'].colour, label: 'Balanced' },
    { shape: 'dot', colour: SITUATIONS['🟢 Strength'].colour, label: 'Strength' },
    { shape: 'ring', colour: '#f6d77a', label: 'First state supplier’s share' },
    { shape: 'diamond', label: 'Raw material' },
  ],
};
