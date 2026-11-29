// Block 5, What if (DEC-113): the cartography as one graph, and what a cut reaches through it. The nodes and links come
// from the cartography and the edition only: the value chains, their stages in order and the systems they serve
// (value-chains/edition.json), the supplier states' shares of Europe's imports (the same file, and the raw materials'
// file of Block 3), the systems → functions table (kit/backbone.ts) and the member states' own trade (members.json,
// built by scripts/build-what-if-data.mjs). It traces dependencies; it never forecasts a loss.
import OBS from '../value-chains/edition.json';
import PROD from '../independence-test/products.json';
import MEMBERS from './members.json';
import { N2, N3, N23 } from '../kit/backbone';

export type Kind = 'state' | 'member' | 'material' | 'stage' | 'chain' | 'system' | 'function';

export interface WNode {
  id: string;
  kind: Kind;
  /** The code of the thing itself: a state's ISO code, a product code, a stage, chain, system or function id. */
  key: string;
  name: string;
  /** A short name for the canvas, where the full one would collide (the systems); the full name is in the bubble. */
  short?: string;
  /** Its chain, for a stage or a material that is a step of a chain. */
  chain?: string;
  /** Its place in its chain, from the raw materials to the system. */
  order?: number;
  /** A step of a chain: Europe's imports of it, the last year, by value (Block 2's edition). */
  imports?: number;
}

export type LinkKind = 'supplies' | 'feeds' | 'next' | 'in' | 'serves' | 'enables';

export interface WLink {
  source: string;
  target: string;
  kind: LinkKind;
  /** The supplier state's share of Europe's imports, first and last year (a `supplies` link). */
  share?: { first: number; last: number };
  /** A function a system serves directly, or through other systems or uses (a `enables` link). */
  direct?: boolean;
  /** From the systemic cartography's own table of critical systems → strategic functions (◆, Stéphane's work). */
  own?: boolean;
  note: string;
}

/** Impact of a node a cut reaches: 1 high, 2 medium, 3 low (drawn in the range colours, red to yellow). */
export interface Hit {
  depth: number;
  level: 1 | 2 | 3;
  reason: string;
  /** The node it came from. Every link carries the shock on to the strategic functions (Stéphane, 28 Nov: "we
   *  should always demonstrate impact until the end"). */
  via: string | null;
}

export const FIRST = String(OBS.years[0]);
export const LAST = String(OBS.data_to);
/** From 25% one state's share counts as concentrated (the Observatory's rule); from 50% it holds the stage. */
export const CONCENTRATED = 0.25;
const HOLDS = 0.5;
/** The impact level a share gives: high from 50%, medium from 25%, low under it (one rule for the model and the page). */
export const levelOfShare = (share: number): 1 | 2 | 3 =>
  share >= HOLDS ? 1 : share >= CONCENTRATED ? 2 : 3;
/** A supplier state is drawn when it holds at least 5% of a stage or a raw material. */
const DRAWN = 0.05;

const SHORT: Record<string, string> = {
  KR: 'South Korea',
  RU: 'Russia',
  VN: 'Vietnam',
  TR: 'Türkiye',
  CD: 'DR Congo',
};
export const stateName = (code: string) =>
  SHORT[code] ?? (OBS.partners as Record<string, string>)[code] ?? code;

/** The 27 member states, by their ISO code. */
export const MEMBER_NAMES: Record<string, string> = {
  AT: 'Austria',
  BE: 'Belgium',
  BG: 'Bulgaria',
  HR: 'Croatia',
  CY: 'Cyprus',
  CZ: 'Czechia',
  DK: 'Denmark',
  EE: 'Estonia',
  FI: 'Finland',
  FR: 'France',
  DE: 'Germany',
  GR: 'Greece',
  HU: 'Hungary',
  IE: 'Ireland',
  IT: 'Italy',
  LV: 'Latvia',
  LT: 'Lithuania',
  LU: 'Luxembourg',
  MT: 'Malta',
  NL: 'Netherlands',
  PL: 'Poland',
  PT: 'Portugal',
  RO: 'Romania',
  SK: 'Slovakia',
  SI: 'Slovenia',
  ES: 'Spain',
  SE: 'Sweden',
};

type Series = Record<string, number[]>;
interface Stage {
  id: string;
  name: string;
  codes?: string[];
  eur: { series: Series };
  parts?: { code: string; name: string; eur: { top: [string, number] } }[];
}
interface Chain {
  name: string;
  group: string;
  systems: string[];
  stages: Stage[];
}
const CHAINS = OBS.chains as unknown as Record<string, Chain>;
const YEARS = OBS.years.map(String);
const HIDDEN = new Set(['Others', 'Undisclosed']);

/** Each state's share of Europe's imports in a year, from a full series. */
function sharesOf(series: Series, year: string) {
  const i = YEARS.indexOf(year);
  return Object.fromEntries(
    Object.entries(series)
      .filter(([k]) => !HIDDEN.has(k))
      .map(([k, v]) => [k, v[i] ?? 0]),
  );
}

/** A critical system's id (N2) from the name a chain gives it. */
function systemOf(name: string) {
  const n = name.toLowerCase();
  return N2.find((s) => s.full.toLowerCase() === n || s.full.toLowerCase().startsWith(n))?.id;
}

export interface Model {
  nodes: WNode[];
  links: WLink[];
  byId: Map<string, WNode>;
  out: Map<string, WLink[]>;
  /** Each supplied node's supplier shares, first and last year. */
  suppliers: Map<string, { first: Record<string, number>; last: Record<string, number> }>;
}

/**
 * The node an address names (`?cut=`, the Observatory's "What if it is missing?" link): a supplier state's code, a
 * raw material's product code, a stage or a chain id; a product code that makes up a whole stage on its own
 * (titanium, the space chain's raw materials) names that stage.
 */
export function nodeOf(model: Model, key: string): string | undefined {
  const direct = ['st:', 'rm:', 'sg:', 'ch:'].map((p) => p + key).find((id) => model.byId.has(id));
  if (direct) return direct;
  for (const c of Object.values(CHAINS))
    for (const s of c.stages)
      if (s.codes?.length === 1 && s.codes[0] === key && model.byId.has(`sg:${s.id}`)) return `sg:${s.id}`;
  return undefined;
}

export function buildModel(): Model {
  const nodes: WNode[] = [];
  const links: WLink[] = [];
  const byId = new Map<string, WNode>();
  const suppliers = new Map<string, { first: Record<string, number>; last: Record<string, number> }>();
  const add = (n: WNode) => {
    const known = byId.get(n.id);
    if (!known) {
      byId.set(n.id, n);
      nodes.push(n);
      return n;
    }
    // a raw material met first as a part of a stage takes its place in its own chain when the chain comes
    if (n.chain && !known.chain) Object.assign(known, { chain: n.chain, order: n.order });
    return known;
  };
  const link = (l: WLink) => links.push(l);

  // chains, their steps in order, the raw materials that feed them, the systems they serve
  for (const [ck, c] of Object.entries(CHAINS)) {
    add({ id: `ch:${ck}`, kind: 'chain', key: ck, name: c.name });
    const materials = c.group === 'materials';
    c.stages.forEach((s, i) => {
      // in a materials chain each step is a product (rare-earth compounds, magnets, cobalt oxides…)
      const id = materials ? `rm:${s.id}` : `sg:${s.id}`;
      add({
        id,
        kind: materials ? 'material' : 'stage',
        key: s.id,
        name: s.name,
        chain: ck,
        order: i,
        imports: (s.eur as { imports?: Record<string, number> }).imports?.[LAST],
      });
      suppliers.set(id, { first: sharesOf(s.eur.series, FIRST), last: sharesOf(s.eur.series, LAST) });
      link({ source: id, target: `ch:${ck}`, kind: 'in', note: `A step of ${c.name}` });
      if (i > 0) {
        const prev = materials ? `rm:${c.stages[i - 1].id}` : `sg:${c.stages[i - 1].id}`;
        link({ source: prev, target: id, kind: 'next', note: `The next step of ${c.name}` });
      }
      (s.parts ?? []).forEach((p) => {
        const mid = `rm:${p.code}`;
        add({ id: mid, kind: 'material', key: p.code, name: p.name });
        link({
          source: mid,
          target: id,
          kind: 'feeds',
          note: `${p.name} is one of the raw materials of ${s.name}`,
        });
        if (!suppliers.has(mid)) {
          // a raw material with a full series in Block 3's file; otherwise its first state supplier only
          const prod = (PROD as Record<string, { y: Record<string, { sh: Record<string, number> }> }>)[
            p.code
          ];
          suppliers.set(
            mid,
            prod
              ? { first: prod.y[FIRST]?.sh ?? {}, last: prod.y[LAST]?.sh ?? {} }
              : { first: {}, last: { [p.eur.top[0]]: p.eur.top[1] } },
          );
        }
      });
    });
    c.systems.forEach((name) => {
      const sid = systemOf(name);
      if (sid)
        link({ source: `ch:${ck}`, target: `sy:${sid}`, kind: 'serves', note: `${c.name} serves ${name}` });
    });
  }

  // the critical systems and the strategic functions they serve: my cartography's own N2 → N3 table (◆)
  N2.forEach((s) =>
    add({
      id: `sy:${s.id}`,
      kind: 'system',
      key: s.id,
      name: s.full,
      short: s.l === 'AI' ? 'AI' : s.l.charAt(0) + s.l.slice(1).toLowerCase(),
    }),
  );
  N3.forEach((f) => add({ id: `fn:${f.id}`, kind: 'function', key: f.id, name: f.full }));
  N23.forEach((row) => {
    const [s, f, k, note] = row as [string, string, string, string];
    link({
      source: `sy:${s}`,
      target: `fn:${f}`,
      kind: 'enables',
      direct: k === 'D',
      own: true,
      note,
    });
  });

  // the supplier states: each one that holds at least 5% of a stage or a raw material
  for (const [id, sh] of suppliers) {
    for (const [code, last] of Object.entries(sh.last)) {
      if (HIDDEN.has(code) || last < DRAWN) continue;
      add({ id: `st:${code}`, kind: 'state', key: code, name: stateName(code) });
      link({
        source: `st:${code}`,
        target: id,
        kind: 'supplies',
        share: { first: sh.first[code] ?? 0, last },
        note: `${stateName(code)} supplies ${Math.round(last * 100)}% of Europe's imports of ${byId.get(id)?.name} (${LAST}, by value)`,
      });
    }
  }

  // the 27 member states
  Object.keys(MEMBERS.members).forEach((code) =>
    add({ id: `mb:${code}`, kind: 'member', key: code, name: MEMBER_NAMES[code] ?? code }),
  );

  const out = new Map<string, WLink[]>();
  links.forEach((l) => out.set(l.source, [...(out.get(l.source) ?? []), l]));
  return { nodes, links, byId, out, suppliers };
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
/** Euros, read at a glance: in billions, millions or thousands; a figure that rounds up moves to the next unit
 *  (€999,700 reads €1.0 m, never €1000 k). */
export const euro = (v: number) =>
  v >= 9.995e8
    ? `€${(v / 1e9).toFixed(1)} bn`
    : v >= 9.995e5
      ? `€${(v / 1e6).toFixed(1)} m`
      : `€${Math.max(1, Math.round(v / 1e3))} k`;

/**
 * What a cut reaches, level by level: a supplier state reaches every stage and raw material it supplies, from 25% of
 * Europe's imports (high from 50%); a raw material, a stage or a chain reaches the steps after it, their chain, the
 * systems the chain serves and the functions those serve (a function served through other systems or uses, one level
 * lower). Every hit says which link brought it.
 */
export function propagate(model: Model, cutId: string): Map<string, Hit> {
  const hits = new Map<string, Hit>();
  const cut = model.byId.get(cutId);
  if (!cut) return hits;
  hits.set(cutId, { depth: 0, level: 1, reason: `${cut.name} is cut`, via: null });
  const queue: string[] = [];
  const reach = (id: string, h: Hit) => {
    const was = hits.get(id);
    if (was && (was.level < h.level || (was.level === h.level && was.depth <= h.depth))) return;
    hits.set(id, h);
    queue.push(id);
  };
  if (cut.kind === 'state') {
    (model.out.get(cutId) ?? []).forEach((l) => {
      const share = l.share?.last ?? 0;
      reach(l.target, {
        depth: 1,
        level: levelOfShare(share),
        reason: `${cut.name} supplies ${pct(share)} of Europe's imports (${LAST})`,
        via: cutId,
      });
    });
  } else if (cut.kind === 'chain') {
    model.links
      .filter((l) => l.kind === 'in' && l.target === cutId)
      .forEach((l) =>
        reach(l.source, { depth: 1, level: 1, reason: `A step of ${cut.name}, which is cut`, via: cutId }),
      );
    queue.push(cutId);
  } else queue.push(cutId);

  while (queue.length) {
    const id = queue.shift() as string;
    const from = hits.get(id) as Hit;
    const node = model.byId.get(id) as WNode;
    (model.out.get(id) ?? []).forEach((l) => {
      if (l.kind === 'supplies') return;
      const level = (l.kind === 'enables' && !l.direct ? Math.min(3, from.level + 1) : from.level) as
        1 | 2 | 3;
      const target = model.byId.get(l.target) as WNode;
      const reason =
        l.kind === 'feeds'
          ? `${node.name} is one of its raw materials`
          : l.kind === 'next'
            ? `It comes after ${node.name} in the chain`
            : l.kind === 'in'
              ? `${node.name}, one of its steps, is reached`
              : l.kind === 'serves'
                ? `${node.name} serves it`
                : `${node.name} serves it${l.direct ? '' : ', through other systems or uses'} · ◆ my systemic cartography`;
      if (target) reach(l.target, { depth: from.depth + 1, level, reason, via: id });
    });
  }
  return hits;
}

/** Who could replace a cut state at a stage it reaches: the other supplier states and their share today. */
export function replacements(model: Model, cutId: string, stageId: string) {
  const sh = model.suppliers.get(stageId);
  const cut = model.byId.get(cutId);
  if (!sh || !cut) return [];
  return Object.entries(sh.last)
    .filter(([code, v]) => code !== cut.key && !HIDDEN.has(code) && v >= 0.02)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([code, share]) => ({ code, name: stateName(code), share }));
}
