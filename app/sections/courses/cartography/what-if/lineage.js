// Block 5 of the cartography, What if (DEC-113, redesigned 26 Nov as a lineage, left to right): the cartography as a
// true lineage. The supplier states start the flow at the left, the strategic functions Europe must keep running end it
// at the right; every element is a circle in the column where it falls in the flow, so stages and raw materials mix,
// each chain's circuit in its own colour. Cut one element or several: the shock runs to the right through the
// cartography's own links, column by column, each element it reaches says why, and the angles under the lineage read
// the impact. It traces dependencies; it never forecasts a loss. Plain JavaScript, as the other blocks' engines.

/* global URLSearchParams, document, history, location, matchMedia, ResizeObserver, window, Event, clearTimeout */

import { euContext, euMembers } from '../../../../drawings/data/geography-eu';
import { LEVELS, levelColour } from '../../sovereignty-observatory/utils/levels';
import { N2, N3 } from '../kit/backbone';
import { factsHtml } from '../kit/facts';
import { flagHtml } from '../kit/flags';
import { ICON_PATHS } from '../kit/icons';
import { elementHtml, elementOf, stageHtml } from '../kit/images';
import {
  buildModel,
  CONCENTRATED,
  euro,
  FIRST,
  LAST,
  levelOfShare,
  MEMBER_NAMES,
  nodeOf,
  propagate,
  replacements,
  stateName,
} from './model';
import MEMBERS from './members.json';
import { esc, PW } from '../kit/html';

/* the chains, in the order that seeds the columns' order: the semiconductors and telecommunications share their raw
   materials, the rare earths feed telecommunications, cobalt and space stand on their own */
const LANES = ['semis', 'telecom', 'ree', 'co', 'space'];
/* the chains' colours, as on Block 2: each chain's circuit drawn in its colour */
const CHAIN_COL = { semis: '#62a8ff', telecom: '#7fe0b0', space: '#b39ddb', ree: '#f0a868', co: '#9fc3d0' };
/* the levels' colours, as on Block 1's rings */
const RING = {
  state: '#c9dde2',
  material: '#bdb4f0',
  system: '#97e0e8',
  function: '#e8b77e',
  member: '#6f9cf2',
};
/* the sections of the flow, left to right: a name on screen and how to read it, as a dashboard chart's key */
const GROUP_TEXT = {
  state: {
    name: 'Sellers',
    read: 'Pick an element: the states that sell it to Europe, ranked by euros sold; under them, the possible sources inside the EU · blue = inside the EU',
  },
  material: { name: 'Raw materials', read: 'Where each chain starts' },
  step: { name: 'Steps of the chains', read: 'One colour per chain · each step feeds the next' },
  chain: { name: 'Value chains', read: 'Each gathers its steps' },
  system: { name: 'Critical systems', read: 'What each chain serves' },
  function: { name: 'Strategic functions', read: 'What Europe must keep running' },
};
const KIND_NAME = {
  state: 'Supplier state',
  material: 'Raw material',
  stage: 'Stage',
  chain: 'Value chain',
  system: 'Critical system',
  function: 'Strategic function',
  member: 'Member state',
};
/* the lineage reads left to right from this width of the stage; under it, its columns stack top to bottom */
const FLOW_MIN = 1100;
/* the impact of a cut, three levels in vivid red, orange and yellow: a filled circle with its level written under its
   name, apart from the gold ring of what is pointed at (Stéphane, 26 Nov: "Range of color impact not clear enough") */
const IMPACT = { 1: '#ff5a4a', 2: '#ff9b3d', 3: '#ffe14d' };
const IMPACT_WORD = { 1: 'High', 2: 'Medium', 3: 'Low' };
const IMPACT_BAND = { 1: '≥ 50%', 2: '25–50%', 3: '< 25%' };
/** A level in words. */
const levelLabel = (l) => `${IMPACT_WORD[l]} impact`;
const IMPACT_NOTE = {
  1: 'Reached through a link the cut holds at 50% or more, or through what is cut',
  2: 'Reached through a link the cut holds at 25% to 50%, or a strategic function served through other systems by a high one',
  3: 'Reached through a link the cut holds under 25%, carried on to the end, or one more step removed',
};
/* Stéphane's own work, as on Block 1: the critical systems, the strategic functions and the links between them */
const OWN = '◆ My systemic cartography';
const OWN_NOTE =
  'My own work: the critical systems, the strategic functions and the links between them, from my cartography’s tables';
const GREEN = LEVELS[5].colour;
const STEP_MS = 480;
/* the quick cuts beside the Cut button: a raw material, a supplier state, a stage */
const TRY = ['rm:81129289', 'st:CN', 'sg:semis_equip'];
const SCISSORS =
  'M6 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 15.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8.2 7.2 20 17.5M8.2 16.8 20 6.5';
/* the objects of the chains, the systems and the functions: the cartography map's own drawings (map/engine.js), one per
   element, on a 36-unit grid centred on 0 */
const OBJ = {
  rocket: 'M-5 12V-6Q0-18 5-6V12Z M-5 5L-10 13H-5Z M5 5L10 13H5Z M-2 15L0 19 2 15',
  satellite: 'M-5-4H5V4H-5Z M-17-3H-8V3H-17Z M8-3H17V3H8Z M-8 0H-5 M5 0H8 M0-4V-8 M-4-10A4 4 0 0 0 4-10',
  tower: 'M-8 13L0-9 8 13 M-5 6H5 M-3-1H3 M-7-14A10 10 0 0 1 7-14 M-4-12A5 5 0 0 1 4-12',
  rack: 'M-8-13H8V13H-8Z M-5-7H3 M-5-1H3 M-5 5H3',
  ai: 'M-9-9H9V9H-9Z M-5-9V-12 M0-9V-12 M5-9V-12 M-5 9V12 M0 9V12 M5 9V12 M-9-4H-12 M-9 4H-12 M9-4H12 M9 4H12 M-3-2L3-3 0 4Z',
  jet: 'M0-14L2-7V-2L12 4V6L2 3 1.5 9 5 12V13.5L0 12-5 13.5V12L-1.5 9-2 3-12 6V4L-2-2V-7Z',
  shield: 'M0-11L9-7V0C9 6 4 10 0 11-4 10-9 6-9 0V-7Z M-4 0L-1 3 4-3',
  deter: 'M0-11L9-7V0C9 6 4 10 0 11-4 10-9 6-9 0V-7Z M0-4V3 M0 6V6.5',
  radio: 'M0 11V-1 M-4 11H4 M-6-6A8 8 0 0 0 6-6 M-9.5-9A13 13 0 0 0 9.5-9',
  econ: 'M-10 10H10 M-7 10V3 M-2 10V-3 M3 10V0 M8 10V-8',
  bulb: 'M-4 4C-8 1-8-9 0-10 8-9 8 1 4 4V7H-4Z M-3 10H3',
  scale: 'M0-10V10 M-6 10H6 M-9-6H9 M-9-6L-12 2H-6Z M9-6L6 2H12Z',
  chip: 'M-7-7H7V7H-7Z M-3-7V-11 M3-7V-11 M-3 7V11 M3 7V11 M-7-3H-11 M-7 3H-11 M7-3H11 M7 3H11',
  cable: 'M-12 2C-6-6-2 8 4 0S10-4 12-2 M-12 7C-6-1-2 13 4 5S10 1 12 3 M-9-9H9',
  // the space chain: a planet and its orbit; the rare earths: a magnet; cobalt: a battery
  orbit: 'M0-7A7 7 0 1 1 0 7A7 7 0 1 1 0-7 M-15 5A16 5.5 -20 1 0 15-5A16 5.5 -20 1 0-15 5',
  magnet: 'M-9-11H-3V1A3 3 0 0 0 3 1V-11H9V1A9 9 0 0 1-9 1Z M-9-6H-3 M3-6H9',
  battery: 'M-11-6H8V6H-11Z M8-2.5H11V2.5H8 M-7-3V3 M-3-3V3 M1-3V3',
};
/* each chain's object */
const CHAIN_OBJ = { semis: 'chip', telecom: 'cable', space: 'orbit', ree: 'magnet', co: 'battery' };
const icon = (d, cls = 'wi-ico') =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function mountLineage(root, life) {
  const model = buildModel();
  const stage = root.querySelector('#wi-stage'),
    lin = root.querySelector('#lineage'),
    bar = root.querySelector('#wi-bar'),
    anglesEl = root.querySelector('#wi-angles'),
    view = root.querySelector('#wi-view'),
    pan = root.querySelector('#wi-pan');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pct = (x) => `${Math.round(x * 100)}%`;
  const plural = (x, one, many) => `${x} ${x === 1 ? one : many}`;
  const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const andList = (list) =>
    list.length < 2 ? (list[0] ?? '') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
  const node = (id) => model.byId.get(id);
  const chainName = (ck) => node(`ch:${ck}`)?.name ?? ck;
  // a stage's title names its chain: three chains each have their "Raw materials"
  const title = (n) => (n.kind === 'stage' ? `${n.name} · ${chainName(n.chain)}` : n.name);
  const isStep = (n) => n.kind === 'stage' || n.kind === 'material';
  const laneOf = (n) => (n.kind === 'chain' ? n.key : n.chain);

  /* ---------- the links ---------- */
  const outOf = new Map(),
    intoOf = new Map();
  model.links.forEach((l) => {
    outOf.set(l.source, [...(outOf.get(l.source) ?? []), l]);
    intoOf.set(l.target, [...(intoOf.get(l.target) ?? []), l]);
  });
  // Europe's own possible sources (DEC-163): a member state's link to an element is drawn when it has a surplus of it,
  // what it sells outside the EU beyond its own imports from there (the member files' production, the last year)
  const EU_SIDE = MEMBERS.europe.production;
  const elementOfKey = (key) => node(`sg:${key}`) ?? node(`rm:${key}`);
  /** A member state's share of Europe's exports of an element (its key: a stage id or a product code). */
  const euShare = (code, key) => {
    const p = MEMBERS.members[code]?.production?.[key],
      all = EU_SIDE[key]?.exports;
    return p && all ? p.exports / all : 0;
  };
  /** What a seller sells of an element, in euros, the last year: a supplier state, to Europe (its share of Europe's
   *  imports); a member state, outside the EU (its exports). null: a share without Europe's total to weigh it. */
  const sold = (s, key) => {
    if (s.kind === 'member') return MEMBERS.members[s.key]?.production?.[key]?.exports ?? 0;
    const id = elementOfKey(key)?.id;
    const sh = id ? (model.suppliers.get(id)?.last?.[s.key] ?? 0) : 0;
    const all = EU_SIDE[key]?.imports;
    return sh && all ? sh * all : sh ? null : 0;
  };
  /** A member state's surplus of an element: what it sells to the world outside the EU beyond its own imports from
   *  there (the last year, by value); null without its figures. */
  const surplusOf = (code, key) => {
    const p = MEMBERS.members[code]?.production?.[key];
    return p ? (p.exports ?? 0) - (p.imports ?? 0) : null;
  };
  /** What the member states' surpluses could cover of a cut (DEC-162): all their surpluses of the cut elements
   *  together ÷ Europe's imports of them from outside the EU (the last year, by value); null without those imports. */
  const memberCover = (keys) => {
    const imports = keys.reduce((t, k) => t + (EU_SIDE[k]?.imports ?? 0), 0);
    if (!imports) return null;
    const surplus = keys.reduce(
      (t, k) =>
        t + Object.keys(MEMBERS.members).reduce((s, code) => s + Math.max(0, surplusOf(code, k) ?? 0), 0),
      0,
    );
    return { surplus, imports, share: surplus / imports };
  };
  // a share too small for whole percents keeps its first digits (0.17%, never 0%); a cut covered several times over
  // reads 100%, its multiple in the bubble
  const finePct = (x) =>
    x >= 1
      ? '100%'
      : x === 0 || x >= 0.1
        ? pct(x)
        : x < 0.0001
          ? '< 0.01%'
          : `${(x * 100).toFixed(x < 0.01 ? 2 : 1)}%`;
  const coverNote = (c) =>
    `All member states’ surpluses together, ${c.surplus > 0 ? euro(c.surplus) : 'none'}, against ${euro(c.imports)} of Europe’s imports from outside the EU (${LAST})${c.share >= 1.05 ? `: ${c.share >= 10 ? Math.round(c.share) : c.share.toFixed(1)} times the cut` : ''}. A surplus is what a member state sells outside the EU beyond its own imports from there. Colour thresholds: our choice.`;
  // the member states' surpluses together under their heading, the share in its five-level colour (DEC-064)
  const coverLine = (c, of) =>
    `<span data-tip="Member surpluses together" data-tip-kicker="${esc(`${finePct(c.share)} ${of}`)}" data-tip-note="${esc(coverNote(c))}" data-tip-scale="cutCovered" data-tip-value="${c.share}">Together ${c.surplus > 0 ? `+${euro(c.surplus)}` : 'no surplus'} · <b style="color:${levelColour(c.share, 'cutCovered')}">${finePct(c.share)}</b> ${esc(of)}</span>`;
  // the layout keeps its own links (DEC-163): the member states that sell 5% or more of Europe's exports of an element,
  // as before the lines showed the surpluses, so every circle keeps its place
  const layoutOut = new Map(outOf),
    layoutInto = new Map(intoOf);
  Object.entries(MEMBERS.members).forEach(([code, m]) =>
    Object.keys(m.production ?? {}).forEach((key) => {
      const n = elementOfKey(key);
      if (!n || euShare(code, key) < 0.05) return;
      const l = { source: `mb:${code}`, target: n.id };
      layoutOut.set(l.source, [...(layoutOut.get(l.source) ?? []), l]);
      layoutInto.set(l.target, [...(layoutInto.get(l.target) ?? []), l]);
    }),
  );
  const SELLS = [];
  Object.entries(MEMBERS.members).forEach(([code, m]) =>
    Object.keys(m.production ?? {}).forEach((key) => {
      const n = elementOfKey(key),
        surplus = surplusOf(code, key) ?? 0;
      if (n && surplus > 0) SELLS.push({ source: `mb:${code}`, target: n.id, kind: 'sells', surplus });
    }),
  );
  SELLS.forEach((l) => {
    outOf.set(l.source, [...(outOf.get(l.source) ?? []), l]);
    intoOf.set(l.target, [...(intoOf.get(l.target) ?? []), l]);
  });
  // each element's first possible source: the largest surplus
  const firstSell = new Set();
  model.nodes.filter(isStep).forEach((n) => {
    const top = (intoOf.get(n.id) ?? [])
      .filter((l) => l.kind === 'sells')
      .sort((a, b) => b.surplus - a.surplus)[0];
    if (top) firstSell.add(`${top.source}>${n.id}`);
  });
  // each element's first state supplier: its supply link stays drawn at rest, so nothing hangs without a source
  const firstSupply = new Set();
  model.nodes.filter(isStep).forEach((n) => {
    const top = (intoOf.get(n.id) ?? [])
      .filter((l) => l.kind === 'supplies')
      .sort((a, b) => b.share.last - a.share.last)[0];
    if (top) firstSupply.add(`${top.source}>${n.id}`);
  });
  // drawn: a chain's steps in order, the raw materials into the stages they feed, each chain's last step into the
  // chain, the chains into the systems, the systems into the functions (◆ my cartography's own table), the supplies
  const DRAWN = [];
  model.links.forEach((l) => {
    if (l.kind === 'in') return;
    const t = node(l.target),
      s = node(l.source);
    DRAWN.push({
      s: l.source,
      t: l.target,
      kind: l.kind,
      own: !!l.own,
      first: l.kind === 'supplies' && firstSupply.has(`${l.source}>${l.target}`),
      lane: l.kind === 'supplies' || l.kind === 'enables' ? undefined : (laneOf(t) ?? laneOf(s)),
    });
  });
  LANES.forEach((ck) => {
    const list = model.nodes.filter((n) => isStep(n) && n.chain === ck).sort((a, b) => a.order - b.order);
    const last = list[list.length - 1];
    if (last) DRAWN.push({ s: last.id, t: `ch:${ck}`, kind: 'in', own: false, lane: ck });
  });
  SELLS.forEach((l) =>
    DRAWN.push({
      s: l.source,
      t: l.target,
      kind: 'sells',
      own: false,
      first: firstSell.has(`${l.source}>${l.target}`),
    }),
  );

  /* ---------- where each element sits: its column, by its place in the flow ---------- */
  // the supplier states start the flow; a stage or a raw material sits right after what feeds it (so every chain's
  // first step sits in the raw materials column); the chains, the systems and the functions end the flow at the right
  const LINEAGE = model.nodes;
  const isSeller = (n) => n.kind === 'state' || n.kind === 'member';
  const memo = (next) => {
    const seen = new Map();
    const f = (id) => {
      if (seen.has(id)) return seen.get(id);
      const ids = next(id);
      const v = ids.length ? 1 + Math.max(...ids.map(f)) : 0;
      seen.set(id, v);
      return v;
    };
    return f;
  };
  const depth = memo((id) => (layoutInto.get(id) ?? []).map((l) => l.source));
  const tail = memo((id) => (layoutOut.get(id) ?? []).map((l) => l.target));
  const LASTCOL = Math.max(...LINEAGE.map((n) => tail(n.id)));
  const COL = new Map(
    LINEAGE.map((n) => [n.id, isSeller(n) ? 0 : isStep(n) ? depth(n.id) : LASTCOL - tail(n.id)]),
  );
  const colOf = (n) => COL.get(n.id);
  // the seeds of each column's order: the supplier states, the one that supplies the most first; the systems and the
  // functions in the order of their links; the steps by chain
  const weight = new Map();
  model.links
    .filter((l) => l.kind === 'supplies')
    .forEach((l) => weight.set(l.source, (weight.get(l.source) ?? 0) + (l.share?.last ?? 0)));
  // the member states keep their order: by their shares of Europe's exports, from 5% of an element's
  Object.entries(MEMBERS.members).forEach(([code, m]) =>
    Object.keys(m.production ?? {}).forEach((key) => {
      const share = euShare(code, key);
      if (elementOfKey(key) && share >= 0.05)
        weight.set(`mb:${code}`, (weight.get(`mb:${code}`) ?? 0) + share);
    }),
  );
  const STATES = model.nodes
    .filter((n) => n.kind === 'state')
    .sort((a, b) => (weight.get(b.id) ?? 0) - (weight.get(a.id) ?? 0));
  const SEED = [
    'sy:I',
    'sy:D',
    'sy:T',
    'sy:M',
    'sy:A',
    'sy:S',
    'fn:dec',
    'fn:com',
    'fn:def',
    'fn:det',
    'fn:eco',
    'fn:inn',
  ];
  const seedOf = (n) =>
    isSeller(n)
      ? -(weight.get(n.id) ?? 0)
      : SEED.includes(n.id)
        ? SEED.indexOf(n.id)
        : (LANES.indexOf(laneOf(n)) + 1) * 10 + (n.order ?? 0);
  const COLUMNS = Array.from({ length: LASTCOL + 1 }, (_, c) =>
    LINEAGE.filter((n) => COL.get(n.id) === c).sort((a, b) => seedOf(a) - seedOf(b)),
  );
  // the order in each column: a few sweeps that set each element beside the ones it links to, so links cross less
  const pos = new Map();
  const place = (list) => list.forEach((n, i) => pos.set(n.id, (i + 0.5) / list.length));
  COLUMNS.forEach(place);
  const mean = (id, links, end) => {
    const xs = links.map((l) => pos.get(l[end])).filter((v) => v !== undefined);
    return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : pos.get(id);
  };
  for (let sweep = 0; sweep < 8; sweep++) {
    const forward = sweep % 2 === 0;
    (forward ? COLUMNS.slice(1) : COLUMNS.slice(0, -1).reverse()).forEach((list) => {
      const key = new Map(
        list.map((n) => [
          n.id,
          forward
            ? mean(n.id, layoutInto.get(n.id) ?? [], 'source')
            : mean(n.id, layoutOut.get(n.id) ?? [], 'target'),
        ]),
      );
      list.sort((a, b) => key.get(a.id) - key.get(b.id));
      place(list);
    });
  }
  // the sellers: the supplier states outside the EU first, then Europe's own, each in the order the sweeps found
  COLUMNS[0] = [
    ...COLUMNS[0].filter((n) => n.kind === 'state'),
    ...COLUMNS[0].filter((n) => n.kind === 'member'),
  ];
  // the sections of the flow: the states, the raw materials where every chain starts, the steps, then the chains, the
  // systems and the functions; the same names side by side gathered
  const groupOf = (list, c) => {
    if (c === 0) return 'state';
    if (c === 1) return 'material';
    const kinds = new Set(list.map((n) => n.kind));
    const only = kinds.size === 1 ? [...kinds][0] : null;
    return only === 'chain' || only === 'system' || only === 'function' ? only : 'step';
  };
  const GROUPS = [];
  COLUMNS.forEach((list, c) => {
    const id = groupOf(list, c);
    const last = GROUPS[GROUPS.length - 1];
    if (last && last.id === id) last.to = c;
    else GROUPS.push({ id, from: c, to: c });
  });
  const groupAt = (c) => GROUPS.find((g) => c >= g.from && c <= g.to)?.id;

  /** An element's lineage: everything it depends on at its left, everything that depends on it at its right. */
  function lineageOf(id) {
    const seen = new Set([id]);
    const walk = (from, next) => {
      const queue = [from];
      while (queue.length) {
        const at = queue.shift();
        next(at).forEach((x) => {
          if (seen.has(x)) return;
          seen.add(x);
          queue.push(x);
        });
      }
    };
    walk(id, (at) =>
      (outOf.get(at) ?? []).filter((l) => at === id || l.kind !== 'supplies').map((l) => l.target),
    );
    walk(id, (at) => (intoOf.get(at) ?? []).map((l) => l.source));
    return seen;
  }

  /* ---------- the descriptions in the bubbles ---------- */
  const supplierLine = (id) => {
    const sh = model.suppliers.get(id);
    if (!sh) return '';
    const top = Object.entries(sh.last).sort((a, b) => b[1] - a[1])[0];
    return top
      ? `first state supplier: ${node(`st:${top[0]}`)?.name ?? top[0]} ${pct(top[1])} (${LAST})`
      : '';
  };
  /* Europe's coverage ratio (exports ÷ imports) of each stage and raw material, the last year, as on the Observatory */
  const EUROPE = MEMBERS.europe.production;
  const T = MEMBERS.europe.thresholds;
  const reading = (r) =>
    r == null
      ? ''
      : r >= T.sells_more
        ? 'sells more than it buys'
        : r < T.buys_more
          ? 'buys more than it sells'
          : 'balanced';
  const ratioText = (r) => (r == null ? '—' : r >= 100 ? '>100' : r.toFixed(2));
  const europeLine = (key) => {
    const e = EUROPE[key];
    return e?.ratio != null ? ` · Europe’s coverage ratio ${ratioText(e.ratio)}: ${reading(e.ratio)}` : '';
  };
  // an element named inside a sentence: a stage with its chain in brackets, so the bubble's " · " keeps its meaning
  const inline = (n) => (n.kind === 'stage' ? `${lower(n.name)} (${chainName(n.chain)})` : lower(n.name));
  function restNote(n) {
    if (n.kind === 'member') {
      const out = SELLS.filter((l) => l.source === n.id).sort((a, b) => b.surplus - a.surplus);
      return out.length
        ? `Sells more than it buys outside the EU: ${out
            .slice(0, 3)
            .map((l) => `${inline(node(l.target))} +${euro(l.surplus)}`)
            .join(', ')} (${LAST})`
        : 'Buys more than it sells outside the EU of every element of the lineage';
    }
    if (n.kind === 'state') {
      const out = (outOf.get(n.id) ?? []).filter((l) => l.kind === 'supplies');
      const top = [...out].sort((a, b) => b.share.last - a.share.last).slice(0, 3);
      return `Supplies ${plural(out.length, 'element', 'elements')} of the lineage · ${top.map((l) => `${node(l.target).name} ${pct(l.share.last)}`).join(', ')} (${LAST})`;
    }
    if (isStep(n)) {
      const where = n.chain
        ? `${n.kind === 'stage' ? 'A stage' : 'A step'} of ${chainName(n.chain)}`
        : 'A raw material';
      const s = supplierLine(n.id);
      return `${s ? `${where} · ${s}` : where}${europeLine(n.key)}`;
    }
    if (n.kind === 'chain') {
      const c = MEMBERS.europe.chains[n.key];
      const cover = c ? ` · Europe’s coverage ratio ${ratioText(c.ratio)}: ${reading(c.ratio)}` : '';
      return `${plural(model.nodes.filter((m) => isStep(m) && m.chain === n.key).length, 'step', 'steps')} · serves ${(outOf.get(n.id) ?? []).map((l) => node(l.target).name).join(', ')}${cover}`;
    }
    if (n.kind === 'system')
      return `Served by ${(intoOf.get(n.id) ?? []).map((l) => node(l.source).name).join(', ') || 'no chain of the lineage'} · ${OWN}`;
    const by = (intoOf.get(n.id) ?? []).map((l) => node(l.source).name);
    // a function: its definition first (DEC-123), as on the map
    const text = N3.find((x) => x.id === n.key)?.text;
    return `${text ? `${text} · ` : ''}${
      by.length
        ? `Served by ${by.join(', ')} · ${OWN}`
        : `No critical system of the lineage serves it in my cartography’s table · ${OWN}`
    }`;
  }

  /* ---------- the drawing: one circle per element, laid out for the stage's width ---------- */
  const chips = new Map(),
    discs = new Map();
  const svgNS = 'http://www.w3.org/2000/svg';
  const linkLayer = document.createElementNS(svgNS, 'svg');
  linkLayer.setAttribute('class', 'wi-links');
  linkLayer.setAttribute('aria-hidden', 'true');
  const paths = DRAWN.map((d) => {
    const g = document.createElementNS(svgNS, 'g');
    g.setAttribute('class', `wi-l wi-l--${d.kind}${d.own ? ' is-own' : ''}${d.first ? ' is-first' : ''}`);
    if (d.lane) g.style.setProperty('--lane', CHAIN_COL[d.lane]);
    const base = document.createElementNS(svgNS, 'path');
    base.setAttribute('class', 'wi-l__base');
    const flow = document.createElementNS(svgNS, 'path');
    flow.setAttribute('class', 'wi-l__flow');
    g.append(base, flow);
    linkLayer.append(g);
    return { ...d, g, base, flow };
  });
  let mode = '';
  // a wide stage reads the lineage left to right; a narrower one stacks its columns top to bottom, nothing sideways
  const modeNow = () =>
    matchMedia('(max-width: 700px)').matches ? 'phone' : stage.clientWidth >= FLOW_MIN ? 'flow' : 'steps';

  const mark = (name) =>
    `<svg class="wi-n__mark" viewBox="-18 -18 36 36" aria-hidden="true"><path d="${OBJ[name] ?? OBJ.chip}"/></svg>`;
  function chipIcon(n) {
    if (n.kind === 'state') return flagHtml(n.key, 'carto-flag wi-n__flag');
    if (n.kind === 'material' && elementOf(n.key)) return elementHtml(n.key);
    if (n.kind === 'material' && elementOf(n.name)) return elementHtml(n.name);
    if (n.kind === 'member') return flagHtml(n.key, 'carto-flag wi-n__flag');
    if (isStep(n)) return stageHtml(n.key, CHAIN_COL[n.chain] ?? '#97e0e8') || mark('chip');
    // each chain, system and function its own object, as on the cartography's map
    if (n.kind === 'chain') return mark(CHAIN_OBJ[n.key]);
    if (n.kind === 'system') return mark(N2.find((x) => x.id === n.key)?.ob);
    return mark(N3.find((x) => x.id === n.key)?.ic);
  }
  // the critical systems and the strategic functions: Stéphane's own work (◆)
  const isOwn = (n) => n.kind === 'system' || n.kind === 'function';
  const ringOf = (n) => (laneOf(n) ? CHAIN_COL[laneOf(n)] : (RING[n.kind] ?? RING.material));
  function chip(n, c) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `wi-n wi-n--${n.kind}`;
    b.dataset.id = n.id;
    b.style.setProperty('--ring', ringOf(n));
    // the blue arc: what Europe sells of it against what it buys (its coverage ratio), full from 1: where an alternative
    // inside the EU exists, at each scale, a raw material, a stage, a whole chain
    const cover = isStep(n)
      ? EU_SIDE[n.key]?.ratio
      : n.kind === 'chain'
        ? MEMBERS.europe.chains[n.key]?.ratio
        : null;
    if (cover != null) {
      b.classList.add('has-eu');
      b.style.setProperty('--eu', String(Math.min(1, Math.max(0.02, cover))));
    }
    // the circles come in column by column
    b.style.setProperty('--i', String(c));
    b.dataset.tip = title(n);
    // a member state's bubble names no kind: its EU27 circle says it (Stéphane, 28 Nov)
    if (n.kind !== 'member') b.dataset.tipKicker = isOwn(n) ? `${KIND_NAME[n.kind]} · ◆` : KIND_NAME[n.kind];
    // a country: its flag in its bubble; any other element: its own picture in its ring, as on the lineage
    if (isSeller(n)) {
      b.dataset.tipFlag = n.key;
      // a member state: the EU27 circle at the top right of its bubble
      if (n.kind === 'member') b.dataset.tipBadge = 'EU';
    } else {
      b.dataset.tipPic = chipIcon(n);
      b.dataset.tipRing = ringOf(n);
    }
    // a system shows its short name, its full name in the bubble (the cartography's own short names)
    b.innerHTML =
      `<span class="wi-n__disc">${chipIcon(n)}${icon(SCISSORS, 'wi-n__cut')}${isOwn(n) ? '<span class="wi-n__own" aria-hidden="true">◆</span>' : ''}</span>` +
      `<span class="wi-n__name">${esc(n.short ?? n.name)}</span><span class="wi-n__val"></span>`;
    chips.set(n.id, b);
    discs.set(n.id, b.querySelector('.wi-n__disc'));
    return b;
  }
  const div = (cls, html = '') => {
    const d = document.createElement('div');
    d.className = cls;
    d.innerHTML = html;
    return d;
  };
  // the sellers' tabs: all of them by default, Europe's own only, or the others only, on the same lineage
  const SHOWN = [
    ['all', 'All sellers', 'The states that sell it to Europe, then the possible sources inside the EU'],
    [
      'eu',
      'EU only',
      'The possible sources inside the EU: what each sells to the world beyond its own imports',
    ],
    ['others', 'Others only', 'The states outside the EU that sell it to Europe'],
  ];
  const shows = (kind) => state.shown === 'all' || (state.shown === 'eu') === (kind === 'member');
  const sellersSwitch = () =>
    `<span class="wi-seg" role="group" aria-label="Sellers shown">${SHOWN.map(
      ([id, name, note]) =>
        `<button type="button" data-sellers="${id}" aria-pressed="${state.shown === id}" data-tip="${name}" data-tip-note="${note}">${name}</button>`,
    ).join('')}</span>`;
  const header = (g) =>
    div(
      `wi-sec wi-sec--${g.id}`,
      `<b>${esc(GROUP_TEXT[g.id].name)}</b><span>${esc(GROUP_TEXT[g.id].read)}</span>${g.id === 'state' ? sellersSwitch() : ''}`,
    );
  // the sellers column: the supplier states outside the EU, then the member states; the tabs show one side only
  // the element the sellers are ranked for: the one picked, or the first cut raw material or stage
  const mixKey = () => {
    const n = state.sel && node(state.sel);
    if (n && isStep(n)) return n.key;
    return state.cuts.map(node).find(isStep)?.key ?? null;
  };
  let sellersEl = null,
    mixedFor = null,
    sellersHeld = 0;
  // the sellers' column keeps the tallest height it has had: ranked or grouped, it never makes the lineage move
  const holdSellers = () => {
    if (!sellersEl) return;
    sellersEl.style.minHeight = '';
    // in the lineage's own units: the zoom never counts
    sellersHeld = Math.max(sellersHeld, sellersEl.offsetHeight);
    sellersEl.style.minHeight = `${Math.ceil(sellersHeld)}px`;
  };
  function sellers(into) {
    sellersEl = into;
    const key = mixKey();
    mixedFor = key;
    if (key) {
      // picked: the states outside the EU ranked by what they sell to Europe; the member states apart, never in that
      // ranking: what they sell goes to the world outside the EU, not to Europe (Stéphane, 28 Nov)
      const n = elementOfKey(key);
      const name = esc(lower(n ? n.name : key));
      if (state.shown !== 'eu') {
        const share = (x) => model.suppliers.get(n?.id)?.last?.[x.key] ?? 0;
        const val = (x) => sold(x, key) ?? share(x);
        into.append(
          div(
            'wi-col__k wi-col__k--mixed',
            `Sellers of ${name} to Europe · ranked by euros sold · % = their share of Europe’s imports`,
          ),
        );
        const grid = div('wi-sellers wi-sellers--mixed');
        COLUMNS[0]
          .filter((x) => x.kind === 'state')
          .sort((a, b) => val(b) - val(a))
          .forEach((x) => grid.append(chip(x, 0)));
        into.append(grid);
      }
      if (state.shown !== 'others') {
        const sur = (x) => surplusOf(x.key, key) ?? -Infinity;
        const exp = (x) => MEMBERS.members[x.key]?.production?.[key]?.exports ?? 0;
        into.append(
          div(
            'wi-col__k wi-col__k--member',
            'Possible sources inside the EU · what each sells to the world beyond its own imports',
          ),
        );
        const cover = memberCover([key]);
        if (cover) {
          // its own cut when several are cut: the column ranks the sellers of one element
          const what = lower(n ? n.name : key);
          const of = !state.cuts.includes(n?.id)
            ? `of Europe’s imports of ${what}`
            : state.cuts.length > 1
              ? `of the cut of ${what}`
              : 'of the cut';
          into.append(div('wi-col__cover', coverLine(cover, of)));
        }
        const grid = div('wi-sellers wi-sellers--member');
        COLUMNS[0]
          .filter((x) => x.kind === 'member')
          .sort((a, b) => sur(b) - sur(a) || exp(b) - exp(a))
          .forEach((x) => grid.append(chip(x, 0)));
        into.append(grid);
      }
      return;
    }
    [
      ['state', 'Supplier states · outside the EU'],
      ['member', 'Possible sources inside the EU'],
    ].forEach(([kind, label]) => {
      if (!shows(kind)) return;
      into.append(div(`wi-col__k wi-col__k--${kind}`, esc(label)));
      const grid = div(`wi-sellers wi-sellers--${kind}`);
      COLUMNS[0].filter((n) => n.kind === kind).forEach((n) => grid.append(chip(n, 0)));
      into.append(grid);
    });
  }
  let entered = false;
  function render() {
    mode = modeNow();
    sellersHeld = 0;
    lin.dataset.mode = mode;
    chips.clear();
    discs.clear();
    lin.replaceChildren(linkLayer);
    const put = (el, row, col) => {
      el.style.gridRow = row;
      el.style.gridColumn = col;
      lin.append(el);
    };
    let r = 1;
    if (mode === 'flow') {
      // one column per step of the flow; the states, many, in three short columns of their own
      // the chains' names are the longest: their column a little wider
      const share = (c) =>
        c === 0
          ? stage.clientWidth < 1300
            ? 2.8
            : 3.2
          : groupAt(c) === 'chain'
            ? 1.35
            : groupAt(c) === 'step' || c === 1
              ? 1
              : 1.1;
      lin.style.gridTemplateColumns = COLUMNS.map((_, c) => `minmax(0, ${share(c)}fr)`).join(' ');
      GROUPS.forEach((g, i) => {
        put(header(g), '1', `${g.from + 1} / ${g.to + 2}`);
        put(div(`wi-band${i === 0 ? ' is-first' : ''}`), '1 / 3', `${g.from + 1} / ${g.to + 2}`);
      });
      COLUMNS.forEach((list, c) => {
        const col = div(`wi-col${c === 0 ? ' wi-col--state' : ''}`);
        if (c === 0) sellers(col);
        else list.forEach((n) => col.append(chip(n, c)));
        put(col, '2', String(c + 1));
      });
      r = 3;
    } else {
      // the columns stacked: each section's name and key, then its columns one under the other
      lin.style.gridTemplateColumns = 'minmax(0, 1fr)';
      GROUPS.forEach((g, i) => {
        const start = r;
        put(header(g), String(r++), '1');
        for (let c = g.from; c <= g.to; c++) {
          const row = div(`wi-row wi-row--${g.id}`);
          if (c === 0) sellers(row);
          else COLUMNS[c].forEach((n) => row.append(chip(n, c)));
          put(row, String(r++), '1');
        }
        put(div(`wi-band${i === 0 ? ' is-first' : ''}`), `${start} / ${r}`, '1');
      });
    }
    put(
      div(
        'wi-key',
        `<span data-tip="Impact" data-tip-note="The strongest link on the way from the cut: what the cut holds of the first element it reaches (2025, by value), carried down the lineage; each circle’s bubble names that link and its own measured share">Impact · the strongest link from the cut</span>${[1, 2, 3].map((l) => `<span data-tip="${IMPACT_WORD[l]} impact" data-tip-note="${esc(IMPACT_NOTE[l])}"><i class="wi-key__imp" style="--imp:${IMPACT[l]}"></i>${IMPACT_WORD[l]} · ${IMPACT_BAND[l]}</span>`).join('')}` +
          `<span>Chains</span>${LANES.map((ck) => `<span><i class="wi-key__line" style="border-color:${CHAIN_COL[ck]}"></i>${esc(chainName(ck))}</span>`).join('')}` +
          `<span data-tip="${OWN}" data-tip-note="${esc(OWN_NOTE)}"><i class="wi-key__own">◆</i>My systemic cartography</span>` +
          '<span><i class="wi-key__gold"></i>The lineage of what you point at</span>' +
          '<span><i class="wi-key__eu"></i>Blue arc: what Europe sells of it against what it buys · full from 1</span>' +
          '<span><i class="wi-key__member"></i>Inside the EU</span>',
      ),
      String(r),
      '1 / -1',
    );
    // the first time, the circles come in column by column, then the links
    if (!entered && !reduced) {
      entered = true;
      lin.classList.add('is-entering');
      life.later(() => lin.classList.remove('is-entering'), 1600);
    }
    paint();
    holdSellers();
    drawLinks();
    // a new layout: the frame chooses the lineage's width again
    z.frame = '';
    layoutView();
  }

  /* the links follow the circles: measured from their places, redrawn whenever the lineage changes size */
  function drawLinks() {
    const box = lin.getBoundingClientRect();
    // the zoom scales the lineage: every measure goes back to its own size, the layer drawn in the lineage's units
    const k = lin.offsetWidth ? box.width / lin.offsetWidth : 1;
    // the layer as large as the lineage itself (its own size never counts: it is drawn over the lineage)
    linkLayer.setAttribute('width', String(Math.round(lin.offsetWidth)));
    linkLayer.setAttribute('height', String(Math.round(lin.offsetHeight)));
    const rect = (el) => {
      const r = el.getBoundingClientRect();
      return {
        l: (r.left - box.left) / k,
        r: (r.right - box.left) / k,
        t: (r.top - box.top) / k,
        b: (r.bottom - box.top) / k,
        cx: ((r.left + r.right) / 2 - box.left) / k,
        cy: ((r.top + r.bottom) / 2 - box.top) / k,
      };
    };
    const round = (v) => Math.round(v * 10) / 10;
    const anchor = mode === 'flow' ? discs : chips;
    paths.forEach((p) => {
      const a = anchor.get(p.s),
        b = anchor.get(p.t);
      if (!a || !b) return p.g.setAttribute('display', 'none');
      p.g.removeAttribute('display');
      const A = rect(a),
        B = rect(b);
      let d;
      if (mode === 'flow' && B.l >= A.r - 2) {
        // left to right: out of the circle's right side, into the next one's left side
        const k = Math.max(16, (B.l - A.r) / 2);
        d = `M${round(A.r)} ${round(A.cy)}C${round(A.r + k)} ${round(A.cy)},${round(B.l - k)} ${round(B.cy)},${round(B.l)} ${round(B.cy)}`;
      } else if (B.t >= A.b - 2) {
        const k = Math.max(10, (B.t - A.b) / 2);
        d = `M${round(A.cx)} ${round(A.b)}C${round(A.cx)} ${round(A.b + k)},${round(B.cx)} ${round(B.t - k)},${round(B.cx)} ${round(B.t)}`;
      } else if (A.t >= B.b - 2) {
        const k = Math.max(10, (A.t - B.b) / 2);
        d = `M${round(A.cx)} ${round(A.t)}C${round(A.cx)} ${round(A.t - k)},${round(B.cx)} ${round(B.b + k)},${round(B.cx)} ${round(B.b)}`;
      } else {
        const x1 = B.cx < A.cx ? A.l : A.r,
          x2 = B.cx < A.cx ? B.r : B.l,
          m = (x1 + x2) / 2;
        d = `M${round(x1)} ${round(A.cy)}C${round(m)} ${round(A.cy)},${round(m)} ${round(B.cy)},${round(x2)} ${round(B.cy)}`;
      }
      p.base.setAttribute('d', d);
      p.flow.setAttribute('d', d);
    });
  }
  let queued = false;
  const redraw = () => {
    if (queued) return;
    queued = true;
    life.frame(() => {
      queued = false;
      if (life.alive) drawLinks();
    });
  };
  // the stage changes width (the window, the card's fold): the lineage reads left to right or stacks, then redraws
  // the sellers' column is narrower on a laptop: the stage crossing 1,300 px lays the columns out again
  let wideSellers = stage.clientWidth >= 1300;
  const ro = new ResizeObserver(() => {
    const wide = stage.clientWidth >= 1300;
    if (modeNow() !== mode || wide !== wideSellers) {
      wideSellers = wide;
      render();
    } else {
      redraw();
      // while the stage slides (the bar folds, the card folds), the lineage only re-fits; its layout width is chosen
      // again once the stage has settled
      layoutView(false);
      settle();
    }
  });
  let settling = 0;
  const settle = () => {
    clearTimeout(settling);
    settling = life.later(() => layoutView(true), 220);
  };
  ro.observe(lin);
  ro.observe(stage);
  // the Cut bar grows with its cuts and its line: the frame measures it again, so the lineage starts under it
  const barRo = new ResizeObserver(() => {
    // on a phone the bar sits at the bottom of the screen: the lineage keeps room under it to scroll above it
    root.style.setProperty('--wi-bar-h', `${bar.offsetHeight}px`);
    window.dispatchEvent(new Event('carto:reframe'));
  });
  barRo.observe(bar);
  life.add(() => barRo.disconnect());
  life.add(() => ro.disconnect());
  document.fonts?.ready.then(() => life.alive && drawLinks());

  /* ---------- the frame: left to right, the lineage fits it whole, then zooms as Block 1's map (Stéphane, 28 Nov: "on
     a 13 inch screen we cannot see the map clearly as it is cropped … make the map zoomable as it is for 1 The map").
     The buttons zoom and fit; a pinch or Ctrl + scroll zooms at the pointer; zoomed in, a drag or a scroll moves it; a
     double click or Escape brings the whole lineage back. Stacked (tablet, phone), the page scrolls as before. ---------- */
  const z = { k: 1, x: 0, y: 0, fit: 1, atFit: true, frame: '' };
  const viewSize = () => ({ w: view.clientWidth, h: view.clientHeight });
  // the lineage moves freely, as Block 1's map: some of it always stays in the frame
  function clampView() {
    const { w, h } = viewSize();
    const cw = lin.offsetWidth * z.k,
      ch = lin.offsetHeight * z.k;
    const mx = Math.min(cw, 160),
      my = Math.min(ch, 120);
    z.x = Math.min(w - mx, Math.max(mx - cw, z.x));
    z.y = Math.min(h - my, Math.max(my - ch, z.y));
  }
  // the whole lineage, centred in the frame
  function centerView() {
    const { w, h } = viewSize();
    z.x = (w - lin.offsetWidth * z.k) / 2;
    z.y = (h - lin.offsetHeight * z.k) / 2;
  }
  function applyView(animate) {
    pan.style.transition = animate && !reduced ? 'transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none';
    pan.style.transform = `translate(${z.x}px, ${z.y}px) scale(${z.k})`;
    view.classList.toggle('is-zoomed', !z.atFit);
    view.classList.toggle('is-moved', !z.atFit);
  }
  function layoutView(search = true) {
    if (!view || !pan) return;
    if (mode !== 'flow') {
      view.dataset.zoom = 'off';
      view.style.height = '';
      lin.style.width = '';
      pan.style.transform = '';
      Object.assign(z, { k: 1, x: 0, y: 0, fit: 1, atFit: true, frame: '' });
      view.classList.remove('is-zoomed');
      return;
    }
    view.dataset.zoom = 'on';
    // the frame: the stage's visible height; the angles stay under it, a scroll away
    view.style.height = `${Math.max(320, stage.clientHeight - 6)}px`;
    const { w, h } = viewSize();
    // the lineage laid out at the width that shows it largest in the frame: wider, the sellers take more columns and
    // fewer rows, so the whole lineage is less tall; chosen again only when the frame changes size, so a pick or a cut
    // never moves it
    const frame = `${w}x${h}`;
    if (search && (frame !== z.frame || !lin.style.width)) {
      z.frame = frame;
      const was = lin.style.width;
      if (sellersEl) sellersEl.style.minHeight = '';
      sellersHeld = 0;
      let best = { W: w, k: 0 };
      for (let W = w, i = 0; i < 8; i++, W = Math.round(W * 1.12)) {
        lin.style.width = `${W}px`;
        const k = Math.min(1, w / W, h / (lin.offsetHeight || 1));
        if (k > best.k + 0.004) best = { W, k };
      }
      lin.style.width = `${best.W}px`;
      holdSellers();
      if (lin.style.width !== was) drawLinks();
    }
    z.fit = Math.min(1, h / (lin.offsetHeight || 1), w / (lin.offsetWidth || 1));
    if (z.atFit || z.k < z.fit) {
      z.k = z.fit;
      centerView();
    } else clampView();
    applyView(false);
  }
  const maxK = () => Math.max(2.5, z.fit * 3);
  function zoomTo(k, cx, cy, animate) {
    if (mode !== 'flow') return;
    const next = Math.min(maxK(), Math.max(z.fit, k));
    z.x = cx - ((cx - z.x) * next) / z.k;
    z.y = cy - ((cy - z.y) * next) / z.k;
    z.k = next;
    z.atFit = next - z.fit < 0.001;
    clampView();
    applyView(animate);
  }
  function fitAll(animate) {
    z.atFit = true;
    z.k = z.fit;
    centerView();
    applyView(animate);
  }
  root.querySelector('.wi-zoom')?.addEventListener('click', (e) => {
    const a = e.target.closest('[data-zoom]')?.dataset.zoom;
    const { w, h } = viewSize();
    if (a === 'in') zoomTo(z.k * 1.5, w / 2, h / 2, true);
    if (a === 'out') zoomTo(z.k / 1.5, w / 2, h / 2, true);
    if (a === 'fit') fitAll(true);
    if (a === 'full') {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else (root.requestFullscreen ?? root.webkitRequestFullscreen)?.call(root);
    }
  });
  // a pinch (Ctrl + scroll for a mouse) zooms at the pointer; zoomed in, a scroll moves the lineage
  life.on(
    view,
    'wheel',
    (e) => {
      if (mode !== 'flow') return;
      const r = view.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomTo(
          z.k * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0025)),
          e.clientX - r.left,
          e.clientY - r.top,
          false,
        );
        return;
      }
      if (z.atFit) return;
      e.preventDefault();
      z.x -= e.deltaX;
      z.y -= e.deltaY;
      clampView();
      applyView(false);
    },
    { passive: false },
  );
  // zoomed in, a drag moves the lineage; a drag is never read as a tap on a circle
  let drag = null,
    dragged = false;
  life.on(view, 'pointerdown', (e) => {
    if (mode !== 'flow' || e.button !== 0 || (e.pointerType === 'touch' && z.atFit)) return;
    if (e.target.closest('.wi-zoom, [data-sellers]')) return;
    drag = { x: e.clientX, y: e.clientY, ox: z.x, oy: z.y };
    dragged = false;
  });
  life.on(window, 'pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    dragged = true;
    view.classList.add('is-dragging');
    z.x = drag.ox + dx;
    z.y = drag.oy + dy;
    // moved, it is no longer the whole view: Fit, Escape or a double click brings it back
    z.atFit = false;
    clampView();
    applyView(false);
  });
  life.on(window, 'pointerup', () => {
    drag = null;
    view.classList.remove('is-dragging');
  });
  life.on(
    view,
    'click',
    (e) => {
      if (!dragged) return;
      dragged = false;
      e.stopPropagation();
      e.preventDefault();
    },
    true,
  );
  life.on(view, 'dblclick', (e) => {
    if (mode === 'flow' && !e.target.closest('.wi-n, .wi-zoom, button')) fitAll(true);
  });
  life.on(document, 'fullscreenchange', () => life.later(() => layoutView(), 60));

  /* ---------- the state: the element picked, the one pointed at, the cuts and how far the shock has run ---------- */
  const state = {
    sel: null,
    hover: null,
    cuts: [],
    hits: new Map(),
    at: -1,
    run: 0,
    expo: [],
    shown: 'all',
  };
  const isCut = (id) => state.cuts.includes(id);
  // a measured fact, no assumption: the share of Europe's imports of an element that the cut supplier states sold it
  // (2025, by value), the shares of several cut states added (Stéphane, 28 Nov: "78% cut" instead of only "HIGH")
  const cutShare = (id) => {
    const sh = model.suppliers.get(id)?.last;
    if (!sh) return 0;
    return state.cuts
      .map(node)
      .filter((c) => c?.kind === 'state')
      .reduce((a, c) => a + (sh[c.key] ?? 0), 0);
  };
  const hitShown = (id) => {
    const h = state.hits.get(id);
    return h && colOf(node(id)) <= state.at ? h : null;
  };

  function paint() {
    const cutting = state.cuts.length > 0;
    const focus = cutting ? null : (state.hover ?? state.sel);
    const lineage = focus ? lineageOf(focus) : null;
    const fNode = focus && node(focus);
    // the supplier states' share of the element pointed at, or of the first cut raw material or stage
    // the element the sellers are read for: the raw material or stage pointed at, else the one picked (pointing at a
    // seller keeps it), else the first one cut
    const about = (() => {
      if (fNode && isStep(fNode)) return fNode;
      const picked = state.sel && node(state.sel);
      if (picked && isStep(picked)) return picked;
      return state.cuts.map(node).find(isStep) ?? null;
    })();
    const shareOf = about ? model.suppliers.get(about.id)?.last : null;
    // the member states' share of Europe's exports of the same element
    const euKey = about?.key ?? null;
    const euName = euKey && lower(title(elementOfKey(euKey) ?? { name: '' }));
    const sellerRank = new Map(
      euKey
        ? COLUMNS[0]
            .filter((x) => x.kind === 'state')
            .map((x) => ({ id: x.id, v: sold(x, euKey) ?? 0 }))
            .filter((x) => x.v > 0)
            .sort((a, b) => b.v - a.v)
            .map((x, i) => [x.id, i + 1])
        : [],
    );
    chips.forEach((b, id) => {
      const n = node(id),
        h = hitShown(id),
        cutHere = isCut(id);
      // a seller with a share of the element pointed at belongs to its lineage, even under 5%
      const share =
        n.kind === 'state' && shareOf
          ? (shareOf[n.key] ?? 0)
          : n.kind === 'member' && euKey
            ? euShare(n.key, euKey)
            : 0;
      const inLineage = !!lineage && (lineage.has(id) || share >= 0.005);
      b.classList.toggle('is-picked', id === state.sel);
      b.classList.toggle('is-focus', id === focus);
      b.classList.toggle('is-lin', inLineage && id !== focus);
      b.classList.toggle('is-far', !!lineage && !inLineage);
      b.classList.toggle('is-cut', cutHere);
      b.classList.toggle('is-hit', !!h && !cutHere);
      // the supplier states of a cut raw material or stage stay in view: their flows are the ones that break
      b.classList.toggle('is-off', cutting && !state.hits.has(id) && share < 0.005);
      if (h && !cutHere) b.style.setProperty('--imp', IMPACT[h.level]);
      else b.style.removeProperty('--imp');
      const own = n.kind === 'member' && euKey ? MEMBERS.members[n.key]?.production?.[euKey] : null;
      const euros = (n.kind === 'state' || n.kind === 'member') && euKey ? sold(n, euKey) : 0;
      // a seller of the element pointed at: all its figures in its bubble (Stéphane, 28 Nov)
      if (isSeller(n) && euKey && (n.kind === 'member' ? !!own : share >= 0.005) && !(h && !cutHere)) {
        const rows = [];
        if (n.kind === 'state') {
          const was = model.suppliers.get(elementOfKey(euKey)?.id)?.first?.[n.key] ?? 0;
          const d = Math.round(share * 100) - Math.round(was * 100);
          rows.push(['Share of Europe’s imports', pct(share)]);
          if (euros) rows.push(['Sold to Europe', euro(euros)]);
          rows.push([`Share in ${FIRST}`, pct(was)], ['Change', `${d > 0 ? '+' : ''}${d} pts`]);
        } else {
          const surplus = (own.exports ?? 0) - (own.imports ?? 0);
          rows.push(['Sold to the world, outside the EU', euro(own.exports ?? 0)]);
          rows.push(['Its own imports from outside the EU', euro(own.imports ?? 0)]);
          rows.push(['Surplus', surplus > 0 ? euro(surplus) : 'none']);
          if (share >= 0.005) rows.push(['Share of the EU’s exports of it', pct(share)]);
        }
        const rank = sellerRank.get(id);
        if (rank) rows.push(['Rank by euros sold', `${rank} of ${sellerRank.size}`]);
        b.dataset.tipRows = JSON.stringify(rows);
      } else delete b.dataset.tipRows;
      b.dataset.tipNote =
        h && !cutHere
          ? `${levelNote(id)}${h.reason}`
          : cutHere
            ? 'Cut: everything at its right that depends on it is reached'
            : own && share >= 0.005
              ? `A possible source inside the EU, not a supply to Europe · Trade between member states is not in the edition (${euName}, ${LAST}, by value)`
              : n.kind === 'state' && share >= 0.005
                ? `Its sales of ${euName} to Europe (${LAST}, by value)`
                : restNote(n);
      const val = b.querySelector('.wi-n__val');
      // what each seller sells of it, in euros (a share when Europe's total is missing); a reached element, its impact
      val.textContent =
        h && !cutHere && !isSeller(n)
          ? IMPACT_WORD[h.level]
          : cutHere && !isSeller(n)
            ? 'Cut'
            : n.kind === 'member'
              ? own
                ? own.exports - own.imports > 0
                  ? `+${euro(own.exports - own.imports)}`
                  : 'no surplus'
                : ''
              : share < 0.005
                ? ''
                : pct(share);
      val.classList.toggle('is-none', n.kind === 'member' && !!own && own.exports - own.imports <= 0);
      val.classList.toggle('is-imp', !isSeller(n) && (!!h || cutHere));
    });
    paths.forEach((p) => {
      const sup = p.kind === 'supplies' || p.kind === 'sells';
      // the supplies and Europe's own sales show for what is pointed at or cut; at rest, each element's first seller of
      // the sellers shown
      const shownSupply =
        sup && ((focus && (p.s === focus || p.t === focus)) || (cutting && (isCut(p.s) || isCut(p.t))));
      const first = p.first && (p.kind === 'sells') === (state.shown === 'eu');
      const lit = !!lineage && lineage.has(p.s) && lineage.has(p.t) && (!sup || shownSupply || first);
      const hs = state.hits.get(p.s),
        ht = hitShown(p.t);
      const broken = cutting && p.kind === 'supplies' && isCut(p.t) && state.at >= colOf(node(p.t));
      const hit = !broken && !!ht && !!hs && !isCut(p.t) && (!sup || isCut(p.s));
      // Europe's own sales of a cut element stay in view: who in Europe still sells it
      const euStays = cutting && p.kind === 'sells' && shownSupply;
      p.g.classList.toggle('is-shown', !sup || shownSupply || first);
      p.g.classList.toggle('is-lin', lit && !cutting);
      p.g.classList.toggle('is-far', !!lineage && !lit);
      p.g.classList.toggle('is-hit', hit);
      p.g.classList.toggle('is-broken', broken);
      p.g.classList.toggle('is-off', cutting && !hit && !broken && !euStays);
      if (hit) p.g.style.setProperty('--imp', IMPACT[ht.level]);
      else p.g.style.removeProperty('--imp');
    });
    stage.classList.toggle('is-focused', !!lineage);
    stage.classList.toggle('is-cut', cutting);
  }

  /* ---------- the Cut bar: never leaves; what you can do, the element picked, Cut, the cuts, Replay, Restore ---------- */
  const DO = ['Pick an element', 'Cut it, add more', 'Follow the shock', 'Read it by angle'];
  // the quick cuts: beside Cut on a wide screen; on a phone under it, so the pinned bar stays short
  const tryHtml = (cls) =>
    `<span class="wi-try ${cls}"><span>Try</span>${TRY.filter(node)
      .map(
        (id) =>
          `<button type="button" class="wi-try__b" data-try="${id}" data-tip="Cut ${esc(title(node(id)))}" data-tip-note="${esc(KIND_NAME[node(id).kind])} · added to the cuts">${esc(node(id).name)}</button>`,
      )
      .join('')}</span>`;
  // the four numbered steps always in view; under them, folded by default as the question card, the element picked,
  // Cut, the quick cuts and the story line (Stéphane, 28 Nov: "I want the numbers steps to stay, and the content below to
  // collapse"); a pick or a cut opens it, so Cut is in reach when it is needed
  bar.innerHTML =
    '<button type="button" class="carto-card__toggle wi-bar__toggle" aria-expanded="false" aria-label="Show Cut and the story" data-tip="Show Cut and the story" data-tip-note="The element picked, Cut, the quick cuts and the story line · a pick opens it too"><span class="carto-card__chevron" aria-hidden="true"></span></button>' +
    `<ol class="wi-do" aria-label="What you can do">${DO.map((t, i) => `<li data-do="${i + 1}"><b>${i + 1}</b>${t}</li>`).join('')}</ol>` +
    '<div class="wi-bar__fold"><div class="wi-bar__body">' +
    '<div class="wi-bar__main">' +
    '<div class="wi-pick" id="wi-pick"></div>' +
    `<button type="button" class="wi-btn wi-btn--cut" data-act="cut" data-tip="Cut it" data-tip-note="The shock runs through the lineage, column by column; cut more to add them">${icon(SCISSORS)}<span class="wi-btn__t">Cut</span></button>` +
    '<span class="wi-cuts" id="wi-cuts"></span>' +
    `<button type="button" class="wi-btn" data-act="skip" hidden data-tip="Skip" data-tip-note="Straight to the end">Skip</button>` +
    `<button type="button" class="wi-btn" data-act="replay" hidden aria-label="Replay" data-tip="Replay" data-tip-note="The shock runs again from the cuts">${icon(ICON_PATHS.play)}<span class="wi-btn__t">Replay</span></button>` +
    `<button type="button" class="wi-btn" data-act="restore" hidden aria-label="Restore all" data-tip="Restore all" data-tip-note="Back to the lineage at rest">${icon(ICON_PATHS.reset)}<span class="wi-btn__t">Restore all</span></button>` +
    `<button type="button" class="wi-btn wi-btn--angles" data-act="angles" hidden data-tip="Impact by angle" data-tip-note="Under the lineage: geography, function, chain, time">Impact by angle ↓</button>` +
    tryHtml('wi-try--in') +
    '</div>' +
    tryHtml('wi-try--out') +
    '<p class="wi-say" id="wi-say" aria-live="polite"></p>' +
    '</div></div>';
  // the box's fold: the arrow, a pick or a cut opens it; the arrow folds it back to its four steps
  function openBar(open) {
    if (bar.classList.contains('is-open') === open) return;
    bar.classList.toggle('is-open', open);
    const t = bar.querySelector('.wi-bar__toggle');
    const label = open ? 'Fold to the steps' : 'Show Cut and the story';
    t.setAttribute('aria-expanded', String(open));
    t.setAttribute('aria-label', label);
    t.dataset.tip = label;
    t.dataset.tipNote = open
      ? 'The four steps stay; the rest folds, the lineage takes the room'
      : 'The element picked, Cut, the quick cuts and the story line · a pick opens it too';
    bar.querySelector('.wi-bar__fold > div').inert = !open;
  }
  const pickEl = bar.querySelector('#wi-pick'),
    cutsEl = bar.querySelector('#wi-cuts'),
    sayEl = bar.querySelector('#wi-say'),
    btn = (a) => bar.querySelector(`[data-act="${a}"]`);
  let playing = false;
  function syncBar() {
    const n = state.sel && node(state.sel);
    const cutting = state.cuts.length > 0;
    pickEl.innerHTML = n
      ? `<span class="wi-pick__disc" style="--ring:${ringOf(n)}">${chipIcon(n)}</span><span><b>${esc(n.name)}</b><small>${esc(KIND_NAME[n.kind])}${n.kind === 'stage' ? ` · ${esc(chainName(n.chain))}` : ''}</small></span>`
      : `<span class="wi-pick__hint">${cutting ? 'Pick another element to add a cut' : 'Pick an element in the lineage'}</span>`;
    pickEl.classList.toggle('is-empty', !n);
    // cutting, the bar's row holds the cuts and their buttons: on a phone it wraps again
    bar.classList.toggle('is-cutting', cutting);
    const cutBtn = btn('cut');
    cutBtn.classList.toggle('is-ready', !!n && n.kind !== 'member' && !isCut(state.sel));
    cutBtn.querySelector('.wi-btn__t').textContent = cutting ? 'Add cut' : 'Cut';
    cutsEl.innerHTML = state.cuts
      .map((id) => {
        const c = node(id);
        return `<span class="wi-cutag">${icon(SCISSORS)}<b>${esc(c.name)}</b><button type="button" data-uncut="${id}" aria-label="Restore ${esc(c.name)}" data-tip="Restore ${esc(title(c))}" data-tip-note="Remove this cut; the others stay">${icon(ICON_PATHS.close)}</button></span>`;
      })
      .join('');
    btn('skip').hidden = !playing;
    btn('replay').hidden = !cutting || playing;
    btn('restore').hidden = !cutting;
    btn('angles').hidden = !cutting || playing;
    const now = cutting ? (playing ? 3 : 4) : n ? 2 : 1;
    bar.querySelectorAll('[data-do]').forEach((li) => {
      const k = Number(li.dataset.do);
      li.classList.toggle('is-done', k < now);
      if (k === now) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
  }
  const AT_REST =
    'Point at any element: its lineage lights up, what it depends on at its left, what depends on it at its right.';
  const say = (text) => {
    sayEl.textContent = text || AT_REST;
    sayEl.dataset.tip = 'What happens';
    sayEl.dataset.tipNote = text || AT_REST;
    sayEl.classList.toggle('is-on', !!text);
  };
  bar.addEventListener('click', (e) => {
    if (e.target.closest('.wi-bar__toggle')) return openBar(!bar.classList.contains('is-open'));
    const un = e.target.closest('[data-uncut]');
    if (un) return removeCut(un.dataset.uncut);
    const t = e.target.closest('[data-try]');
    if (t) return addCut(t.dataset.try);
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'cut') {
      if (state.sel && node(state.sel).kind === 'member')
        say(
          'A member state is Europe’s own side: it shows who in Europe sells. Cut a supplier state, a raw material, a stage or a chain.',
        );
      else if (state.sel && !isCut(state.sel)) addCut(state.sel);
      else if (!state.sel)
        say('Pick an element in the lineage first: a supplier state, a raw material, a stage, a chain.');
    }
    if (a === 'skip') finish();
    if (a === 'replay' && state.cuts.length) play();
    if (a === 'restore') restore();
    if (a === 'angles' && state.cuts.length) showAngles(true);
  });

  /* ---------- pointing, picking ---------- */
  function pick(id) {
    state.sel = id;
    if (id) openBar(true);
    syncBar();
    paint();
    rerank();
  }
  /* the sellers re-ranked for the element picked or cut: each circle glides from its old place to its new one */
  function rerank() {
    if (!sellersEl || mixKey() === mixedFor) return;
    const before = new Map(
      [...sellersEl.querySelectorAll('.wi-n')].map((b) => [b.dataset.id, b.getBoundingClientRect()]),
    );
    sellersEl.querySelectorAll('.wi-n').forEach((b) => {
      chips.delete(b.dataset.id);
      discs.delete(b.dataset.id);
    });
    sellersEl.replaceChildren();
    sellers(sellersEl);
    paint();
    holdSellers();
    linkLayer.classList.add('is-moving');
    const moved = [...sellersEl.querySelectorAll('.wi-n')];
    const k = lin.offsetWidth ? lin.getBoundingClientRect().width / lin.offsetWidth : 1;
    if (!reduced)
      moved.forEach((b) => {
        const was = before.get(b.dataset.id);
        if (!was) return;
        const now = b.getBoundingClientRect();
        b.style.transition = 'none';
        b.style.transform = `translate(${(was.left - now.left) / k}px, ${(was.top - now.top) / k}px)`;
      });
    life.frame(() =>
      life.frame(() =>
        moved.forEach((b) => {
          b.style.transition = 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)';
          b.style.transform = '';
        }),
      ),
    );
    life.later(
      () => {
        moved.forEach((b) => (b.style.transition = ''));
        linkLayer.classList.remove('is-moving');
        drawLinks();
      },
      reduced ? 0 : 650,
    );
  }
  lin.addEventListener('click', (e) => {
    const sw = e.target.closest('[data-sellers]');
    if (sw) {
      if (state.shown === sw.dataset.sellers) return;
      state.shown = sw.dataset.sellers;
      lin.classList.add('is-entering');
      render();
      life.later(() => lin.classList.remove('is-entering'), 900);
      return;
    }
    const b = e.target.closest('.wi-n');
    // a tap on the empty lineage keeps the element picked: the Cut button stays in reach
    if (!b) return;
    const id = b.dataset.id;
    // a circle the cut reaches opens its detail from the right
    if (state.cuts.length && state.hits.has(id) && state.at === Infinity) {
      if (detailFor === id) closeDetail();
      else openDetail(id);
    }
    pick(state.sel === id ? null : id);
  });
  lin.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const b = e.target.closest('.wi-n');
    const id = b?.dataset.id ?? null;
    if (id === state.hover) return;
    state.hover = id;
    if (!state.cuts.length) paint();
  });
  lin.addEventListener('pointerleave', () => {
    state.hover = null;
    if (!state.cuts.length) paint();
  });
  life.on(document, 'keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (detailFor) closeDetail();
    else if (state.sel) pick(null);
    else if (!z.atFit) fitAll(true);
  });

  /* ---------- the measured shares, read in the bubbles and the panel (Stéphane, 28 Nov: back to high, medium, low on
     the circles, the level set by the strongest link from the cut) ---------- */
  const IMPACT_RULE = {
    state: 'the cut state’s share of Europe’s imports of it',
    cut: 'all of it is cut',
    chainMeasured: 'the share of its stages’ imports, in euros, that the cut takes away',
  };
  // Europe's imports of an element, the last year, by value: the production totals, else Block 2's own figure
  const importsOf = (n) => EU_SIDE[n.key]?.imports ?? n.imports ?? 0;
  /** The measured share of a circle, the only figure on screen (Stéphane, 28 Nov: measured only on the circles): all of
   *  a cut raw material or stage, or the cut states' share of Europe's imports of it; null where nothing is measured. */
  const measuredStep = (id) => {
    if (isCut(id)) return 1;
    const v = cutShare(id);
    return v > 0 ? v : 0;
  };
  // a value chain: the share of its stages' imports (2025, €) the cuts take away; a cut raw material counts all of its
  // imports inside the stage it feeds
  const chainMeasured = (n) => {
    const steps = model.nodes.filter((m) => isStep(m) && m.chain === n.key);
    const all = steps.reduce((a, s) => a + importsOf(s), 0);
    if (!all) return null;
    let cut = steps.reduce((a, s) => a + importsOf(s) * measuredStep(s.id), 0);
    state.cuts
      .map(node)
      .filter((c) => c?.kind === 'material' && !c.chain)
      .forEach((c) => {
        const feedsHere = (outOf.get(c.id) ?? []).some(
          (l) => l.kind === 'feeds' && node(l.target)?.chain === n.key,
        );
        if (feedsHere) cut += importsOf(c);
      });
    const v = Math.min(1, cut / all);
    return v > 0 ? v : null;
  };
  const measuredShare = (id) => {
    const n = node(id);
    if (!n) return null;
    if (n.kind === 'chain') return isCut(id) ? 1 : chainMeasured(n);
    if (!isStep(n)) return null;
    const v = measuredStep(id);
    return v > 0 ? v : null;
  };
  /** A measured share on screen: a whole percent, "<1%" under it. */
  const shareText = (v) => (v < 0.005 ? '<1%' : pct(v));
  /** The link that sets a reached circle's level: the first element after a cut state on its path, and the share the
   *  state holds of it; or the element cut itself. */
  function decidingLink(id) {
    const path = pathTo(id);
    const cut = path[0]?.n,
      first = path[1]?.n;
    if (!cut) return { text: '', first: null };
    if (cut.kind === 'state' && first) {
      const v = model.suppliers.get(first.id)?.last?.[cut.key] ?? 0;
      return {
        text: `Through ${lower(title(first))}: ${cut.name} holds ${pct(v)} of Europe’s imports of it`,
        first,
      };
    }
    return { text: `Through ${lower(title(cut))}, which is cut`, first: cut };
  }
  /** A reached circle's bubble: its level, the link that sets it, then its own measured share when it has one. */
  function levelNote(id) {
    const h = state.hits.get(id);
    if (!h) return '';
    const link = decidingLink(id);
    const m = measuredShare(id),
      n = node(id);
    const own =
      m != null && link.first?.id !== id
        ? ` · Its own share cut: ${shareText(m)} (${n.kind === 'chain' ? IMPACT_RULE.chainMeasured : IMPACT_RULE.state}, ${LAST})`
        : '';
    return `${IMPACT_WORD[h.level]} impact${link.text ? ` · ${link.text}` : ''}${own} · `;
  }

  /* ---------- the cuts: one or several; the shock plays to the right, column by column ---------- */
  // what several cuts reach together: each element at its strongest impact, by its shortest path
  function propagateAll(ids) {
    const all = new Map();
    ids.forEach((id) =>
      propagate(model, id).forEach((h, k) => {
        const was = all.get(k);
        if (!was || h.level < was.level || (h.level === was.level && h.depth < was.depth)) all.set(k, h);
      }),
    );
    return all;
  }
  // the member states' own exposure to the cuts together: the euros cut, over the member's own imports of the same
  // products (a cut state: the stages it reaches, its share of each; a cut raw material, stage or chain: all of it)
  function exposureAll(ids) {
    return (
      Object.entries(MEMBERS.members)
        .map(([code, m]) => {
          const cut = new Map(),
            imp = new Map();
          const add = (key, whole, part) => {
            if (!whole) return;
            imp.set(key, whole);
            cut.set(key, Math.min(whole, (cut.get(key) ?? 0) + part));
          };
          const whats = [];
          ids.forEach((id) => {
            const c = node(id);
            if (c.kind === 'state') {
              const reach = propagate(model, id);
              model.nodes
                .filter((n) => n.kind === 'stage' && reach.has(n.id))
                .forEach((n) => {
                  const whole = m.stages[n.key]?.imports?.[LAST] ?? 0;
                  add(n.key, whole, (m.stages[n.key]?.[LAST]?.[c.key] ?? 0) * whole);
                });
              whats.push(`what ${c.name} supplies`);
            } else {
              const items =
                c.kind === 'chain' ? model.nodes.filter((n) => isStep(n) && n.chain === c.key) : [c];
              items.forEach((n) => {
                const whole =
                  n.kind === 'stage'
                    ? (m.stages[n.key]?.imports?.[LAST] ?? 0)
                    : (m.materials[n.key]?.[LAST]?.imports ?? 0);
                add(n.key, whole, whole);
              });
              whats.push(lower(c.name));
            }
          });
          const value = [...cut.values()].reduce((a, b) => a + b, 0);
          const base = [...imp.values()].reduce((a, b) => a + b, 0);
          return { code, name: MEMBER_NAMES[code] ?? code, value, base, what: andList(whats) };
        })
        .filter((x) => x.value > 0)
        // ranked by ratio, the share of its own imports cut; the euros break a tie (Stéphane, 29 Nov)
        .sort((a, b) => b.value / b.base - a.value / a.base || b.value - a.value)
    );
  }
  function listNames(ids) {
    const by = new Map();
    ids.forEach((id) => {
      const n = node(id);
      by.set(n.name, [...(by.get(n.name) ?? []), n]);
    });
    return [...by]
      .map(([name, list]) =>
        list.length > 1
          ? `${name} (${list.length} chains)`
          : list[0].kind === 'function'
            ? `${name} (${IMPACT_WORD[state.hits.get(list[0].id).level].toLowerCase()})`
            : name,
      )
      .join(', ');
  }
  function lineFor(c, ids) {
    const here = state.cuts.filter((id) => colOf(node(id)) === c).map(node);
    const names = listNames(ids);
    if (here.length) {
      let line;
      if (here.length > 1) line = `${andList(here.map((n) => n.name))} are cut.`;
      else if (here[0].kind === 'state') line = `${here[0].name} is cut: its supplies to Europe stop.`;
      else {
        const sh = model.suppliers.get(here[0].id);
        const top = sh && Object.entries(sh.last).sort((a, b) => b[1] - a[1])[0];
        line = top
          ? `${here[0].name} is cut. ${node(`st:${top[0]}`)?.name ?? top[0]} supplied ${pct(top[1])} of Europe’s imports of it (${LAST}).`
          : `${here[0].name} is cut.`;
      }
      return ids.length ? `${line} Also reached: ${names}.` : line;
    }
    const group = groupAt(c);
    if (group === 'material') return `Raw materials reached: ${names}.`;
    if (group === 'step') return `Next in the flow: ${names}.`;
    if (group === 'chain') return `${plural(ids.length, 'value chain', 'value chains')} reached: ${names}.`;
    if (group === 'system')
      return `${plural(ids.length, 'critical system', 'critical systems')} reached: ${names}.`;
    return `${plural(ids.length, 'strategic function', 'strategic functions')} hit: ${names}.`;
  }
  // the end of a cut, in one sentence: how much of each level it reaches, out of how many, and the functions by name
  function summary() {
    const of = (test, one, many) => {
      const all = model.nodes.filter((n) => !isCut(n.id) && test(n));
      const hit = all.filter((n) => state.hits.has(n.id));
      return { text: `${hit.length} of ${all.length} ${all.length === 1 ? one : many}`, hit };
    };
    const steps = of(isStep, 'stage or raw material', 'stages and raw materials');
    const chains = of((n) => n.kind === 'chain', 'value chain', 'value chains');
    const systems = of((n) => n.kind === 'system', 'critical system', 'critical systems');
    const fns = of((n) => n.kind === 'function', 'strategic function', 'strategic functions');
    const names = state.cuts.map((id) => node(id).name);
    const who = `${andList(names)} ${names.length > 1 ? 'are' : 'is'} missing`;
    const hitFns = fns.hit.length ? `: ${listNames(fns.hit.map((n) => n.id))}` : '';
    // the measured facts first: a cut state, its largest shares of Europe's imports; a cut raw material or stage, all
    // of Europe's imports of it, in euros
    const cuts = state.cuts.map(node);
    const facts = [];
    if (cuts.some((c) => c.kind === 'state')) {
      const top = model.nodes
        .filter((n) => isStep(n) && !isCut(n.id))
        .map((n) => ({ n, v: cutShare(n.id) }))
        .filter((x) => x.v >= 0.005)
        .sort((a, b) => b.v - a.v)
        .slice(0, 3);
      if (top.length)
        facts.push(
          `Measured, ${LAST}: ${top.map((x) => `${pct(x.v)} of Europe’s imports of ${inline(x.n)}`).join(', ')} cut.`,
        );
    }
    cuts.filter(isStep).forEach((c) => {
      if (EU_SIDE[c.key]?.imports)
        facts.push(`All of Europe’s imports of ${inline(c)}: ${euro(EU_SIDE[c.key].imports)} (${LAST}).`);
    });
    return `${who}. ${facts.length ? `${facts.join(' ')} ` : ''}It reaches ${steps.text}, ${chains.text}, ${systems.text} and ${fns.text}${hitFns}.`;
  }
  function addCut(id) {
    if (!node(id) || isCut(id)) return;
    openBar(true);
    state.cuts = [...state.cuts, id];
    play();
  }
  function removeCut(id) {
    state.cuts = state.cuts.filter((x) => x !== id);
    if (state.cuts.length) play(true);
    else restore();
  }
  function play(instant = false) {
    const run = ++state.run;
    state.sel = null;
    rerank();
    // each reached circle: high, medium or low, the strongest link on its way from the cut
    state.hits = propagateAll(state.cuts);
    state.expo = exposureAll(state.cuts);
    showAngles(false);
    const byCol = new Map();
    state.hits.forEach((h, hid) => {
      const k = colOf(node(hid));
      byCol.set(k, [...(byCol.get(k) ?? []), hid]);
    });
    const start = Math.min(...state.cuts.map((id) => colOf(node(id))));
    const cols = [...byCol.keys()].filter((k) => k >= start).sort((a, b) => a - b);
    const q = new URLSearchParams(location.search);
    q.set('cut', state.cuts.map((id) => node(id).key).join(','));
    history.replaceState(history.state, '', `${location.pathname}?${q}`);
    playing = true;
    if (instant || reduced) return finish();
    state.at = start - 1;
    syncBar();
    paint();
    // the shock runs to the right, one column at a time
    cols.forEach((k, i) =>
      life.later(() => {
        if (run !== state.run) return;
        state.at = k;
        say(
          lineFor(
            k,
            byCol.get(k).filter((x) => !isCut(x)),
          ),
        );
        paint();
        // stacked, the page follows the shock; left to right, the whole lineage is in its frame
        const first = chips.get(byCol.get(k)[0]);
        if (first && mode !== 'flow')
          first.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      }, i * STEP_MS),
    );
    life.later(
      () => {
        if (run === state.run) finish();
      },
      cols.length * STEP_MS + 500,
    );
  }
  function finish() {
    if (!state.cuts.length || !playing) return;
    state.run++;
    playing = false;
    state.at = Infinity;
    say(summary());
    paint();
    syncBar();
    refreshDetail();
    // the angles appear under the lineage; the reader goes down to them with "Impact by angle"
    openAngles('geo');
  }
  function restore() {
    state.run++;
    playing = false;
    state.cuts = [];
    rerank();
    state.hits = new Map();
    state.at = -1;
    state.expo = [];
    const q = new URLSearchParams(location.search);
    q.delete('cut');
    const rest = q.toString();
    history.replaceState(history.state, '', `${location.pathname}${rest ? `?${rest}` : ''}`);
    showAngles(false);
    closeDetail();
    say('');
    syncBar();
    paint();
  }

  /* ---------- the detail of a reached element: a panel from the right, in the dashboard's look (its kicker, title,
     coloured figures and dashed boxes): why the cut reaches it, its figures, who supplies it, who in Europe sells it,
     who buys it, what it reaches next, and where to read more ---------- */
  const detail = root.querySelector('#wi-detail');
  let detailFor = null;
  const box = (ico, label, body) =>
    `<section class="wi-box"><span class="wi-box__k">${icon(ico)}${esc(label)}</span>${body}</section>`;
  const dot = (h) =>
    h
      ? `<i class="wi-dot" style="--imp:${IMPACT[h.level]}" title="${levelLabel(h.level)}"></i>`
      : '<i class="wi-dot"></i>';
  const barRow = (flag, name, share, right, note) =>
    `<div class="wi-brow"${note ? ` data-tip="${esc(name)}" data-tip-note="${esc(note)}"${flag ? ` data-tip-flag="${esc(flag)}"` : ''}` : ''}>${flag ? flagHtml(flag) : ''}<span class="wi-brow__n">${esc(name)}</span><span class="wi-brow__bar"><i style="width:${Math.max(2, Math.min(100, share * 100))}%"></i></span><b>${right}</b></div>`;
  /** The path of the shock, from the cut to the element: each step and why it is reached. */
  function pathTo(id) {
    const out = [];
    for (let at = id, guard = 0; at && guard < 24; guard++) {
      const h = state.hits.get(at);
      out.unshift({ n: node(at), h });
      at = h?.via ?? null;
    }
    return out;
  }
  function detailHtml(id) {
    const n = node(id),
      h = state.hits.get(id),
      cut = isCut(id);
    const kicker = [KIND_NAME[n.kind], n.kind === 'stage' ? chainName(n.chain) : null]
      .filter(Boolean)
      .join(' · ');
    const pills =
      (cut
        ? `<span class="wi-pill" style="--imp:${IMPACT[1]}">${icon(SCISSORS)}Cut</span>`
        : h
          ? `<span class="wi-pill" style="--imp:${IMPACT[h.level]}" data-tip="${levelLabel(h.level)}" data-tip-note="${esc(decidingLink(id).text || IMPACT_NOTE[h.level])}"><i class="wi-dot" style="--imp:${IMPACT[h.level]}"></i>${levelLabel(h.level)}</span>`
          : '') +
      (isOwn(n)
        ? `<span class="wi-pill wi-pill--own" data-tip="${OWN}" data-tip-note="${esc(OWN_NOTE)}">${OWN}</span>`
        : `<span class="wi-pill wi-pill--data">Eurostat Comext · ${LAST}</span>`);
    let html = `<h3 class="wi-detail__title"><span class="wi-detail__disc" style="--ring:${ringOf(n)}">${chipIcon(n)}</span><span>${esc(title(n))}</span></h3><p class="wi-detail__pills">${pills}</p>`;

    // the figures, each in its coloured box, as the dashboard's tiles; the share cut first
    const facts = [];
    const cutM = measuredShare(id);
    if (cutM != null)
      facts.push({
        value: shareText(cutM),
        label: 'its own share cut · measured',
        colour: IMPACT[levelOfShare(cutM)],
        note: `${isCut(id) ? IMPACT_RULE.cut : n.kind === 'chain' ? IMPACT_RULE.chainMeasured : IMPACT_RULE.state} (${LAST}, by value)`,
      });
    const e = isStep(n) ? EU_SIDE[n.key] : n.kind === 'chain' ? MEMBERS.europe.chains[n.key] : null;
    const sh = model.suppliers.get(id);
    const top = sh && Object.entries(sh.last).sort((a, b) => b[1] - a[1])[0];
    if (top)
      facts.push({
        value: pct(top[1]),
        label: `${stateName(top[0])} · first state supplier`,
        flag: top[0],
        range: { value: top[1], scale: 'topShare' },
        note: `Its share of Europe’s imports of it, by value (${LAST})`,
      });
    if (e?.ratio != null)
      facts.push({
        value: ratioText(e.ratio),
        label: `coverage ratio · ${reading(e.ratio)}`,
        range: { value: e.ratio, scale: 'coverage' },
        note: `What Europe sells of it outside the EU against what it buys (exports ÷ imports, ${LAST})`,
      });
    if (e?.imports)
      facts.push({
        value: euro(e.imports),
        label: `Europe’s imports · ${LAST}`,
        note: 'From outside the EU, by value',
      });
    if (n.kind === 'system' || n.kind === 'function') {
      const ins = intoOf.get(id) ?? [];
      const reached = ins.filter((l) => state.hits.has(l.source));
      facts.push({
        value: `${reached.length} of ${ins.length}`,
        label:
          n.kind === 'system' ? 'value chains feeding it · reached' : 'critical systems serving it · reached',
        tone: reached.length ? 'bad' : 'good',
      });
      if (n.kind === 'system') {
        const fns = (outOf.get(id) ?? []).filter((l) => state.hits.has(l.target));
        facts.push({
          value: String(fns.length),
          label: 'strategic functions it serves · hit',
          tone: fns.length ? 'bad' : 'good',
        });
      }
    }
    if (n.kind === 'state') {
      const out = (outOf.get(id) ?? []).filter((l) => l.kind === 'supplies');
      facts.push({ value: String(out.length), label: 'elements of the lineage · it supplies', tone: 'warn' });
    }
    if (facts.length) html += `<div class="carto-facts wi-detail__facts">${factsHtml(facts)}</div>`;

    // why the cut reaches it: the shock's path, step by step
    if (h && !cut) {
      const path = pathTo(id);
      html += box(
        ICON_PATHS.warning ?? SCISSORS,
        'Why the cut reaches it',
        `<ol class="wi-path">${path
          .map(
            (x, i) =>
              `<li style="--imp:${x.h ? IMPACT[x.h.level] : IMPACT[1]}"><b>${esc(title(x.n))}</b><small>${esc(i === 0 ? 'Cut' : (x.h?.reason ?? ''))}</small></li>`,
          )
          .join('')}</ol>`,
      );
    }

    // a system: what it does; a function or a system: what feeds it and what it serves
    if (n.kind === 'system') {
      const cap = N2.find((x) => x.id === n.key)?.cap;
      if (cap) html += box(ICON_PATHS.info, 'What it does', `<p>${esc(cap)}</p>`);
    }
    // a function: its definition (DEC-123), the same as on the map
    if (n.kind === 'function') {
      const text = N3.find((x) => x.id === n.key)?.text;
      if (text) html += box(ICON_PATHS.info, 'What it is', `<p>${esc(text)}</p>`);
    }
    if (n.kind === 'system' || n.kind === 'function' || n.kind === 'chain') {
      const ins = (intoOf.get(id) ?? []).filter((l) => n.kind !== 'chain' || isStep(node(l.source)));
      if (ins.length)
        html += box(
          ICON_PATHS.closer ?? ICON_PATHS.eye,
          n.kind === 'chain' ? 'Its steps' : n.kind === 'system' ? 'Fed by' : 'Served by',
          ins
            .map((l) => {
              const s = node(l.source);
              const why =
                l.kind === 'enables' ? (l.direct ? 'directly' : 'through other systems or uses') : '';
              return `<div class="wi-li"${l.note ? ` data-tip="${esc(s.name)}" data-tip-note="${esc(l.note)}"` : ''}>${dot(state.hits.get(s.id))}<span>${esc(title(s))}${why ? `<small>${esc(why)}${l.own ? ' · ◆' : ''}</small>` : ''}</span></div>`;
            })
            .join(''),
        );
    }

    // a raw material or a stage: who supplies Europe, who in Europe sells it, who buys it
    if (isStep(n) && sh) {
      const rows = Object.entries(sh.last)
        .filter(([code]) => code !== 'Others')
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);
      html += box(
        ICON_PATHS.europe,
        'Who supplies Europe',
        rows
          .map(([code, v]) => {
            const was = sh.first[code] ?? 0;
            const d = Math.round(v * 100) - Math.round(was * 100);
            return barRow(
              code,
              stateName(code),
              v,
              `${pct(v)}${EU_SIDE[n.key]?.imports ? `<small>${euro(v * EU_SIDE[n.key].imports)}</small>` : ''}`,
              `${pct(was)} in ${FIRST} → ${pct(v)} in ${LAST} (${d > 0 ? '+' : ''}${d} pts)`,
            );
          })
          .join('') + `<p class="wi-box__note">Share of Europe’s imports of it, by value, ${LAST}</p>`,
      );
    }
    if (isStep(n)) {
      // the possible sources inside the EU: what each sells to the world beyond its own imports; never a supply to Europe
      const sources = Object.keys(MEMBERS.members)
        .map((code) => ({
          code,
          share: euShare(code, n.key),
          v: MEMBERS.members[code]?.production?.[n.key]?.exports ?? 0,
          s: surplusOf(code, n.key) ?? 0,
        }))
        .filter((x) => x.share >= 0.01)
        .sort((a, b) => b.s - a.s || b.v - a.v)
        .slice(0, 5);
      html += box(
        ICON_PATHS.europe,
        'Possible sources inside the EU',
        sources.length
          ? sources
              .map((x) =>
                barRow(
                  x.code,
                  MEMBER_NAMES[x.code] ?? x.code,
                  x.share,
                  `${x.s > 0 ? `+${euro(x.s)}` : 'no surplus'}<small>sells ${euro(x.v)}</small>`,
                ),
              )
              .join('') +
              `<p class="wi-box__note">What each sells to the world outside the EU, and its surplus beyond its own imports from there (${LAST}); trade between member states is not in the edition</p>`
          : '<p class="wi-box__note">No member state sells 1% or more of the EU’s exports of it.</p>',
      );
      const buyers = Object.entries(MEMBERS.members)
        .map(([code, m]) => ({
          code,
          v:
            n.kind === 'stage'
              ? (m.stages[n.key]?.imports?.[LAST] ?? 0)
              : (m.materials[n.key]?.[LAST]?.imports ?? 0),
        }))
        .filter((x) => x.v > 0)
        .sort((a, b) => b.v - a.v)
        .slice(0, 5);
      const all = EU_SIDE[n.key]?.imports;
      if (buyers.length && all)
        html += box(
          ICON_PATHS.target ?? ICON_PATHS.europe,
          'Member states that buy it most',
          buyers
            .map((x) =>
              barRow(
                x.code,
                MEMBER_NAMES[x.code] ?? x.code,
                x.v / all,
                `${euro(x.v)}<small>${pct(x.v / all)}</small>`,
              ),
            )
            .join('') +
            `<p class="wi-box__note">Their imports from outside the EU, ${LAST}: the first exposed if it is missing</p>`,
        );
    }
    if (n.kind === 'state') {
      const out = (outOf.get(id) ?? [])
        .filter((l) => l.kind === 'supplies')
        .sort((a, b) => b.share.last - a.share.last)
        .slice(0, 6);
      html += box(
        ICON_PATHS.europe,
        'What it supplies to Europe',
        out
          .map((l) =>
            barRow(
              null,
              title(node(l.target)),
              l.share.last,
              pct(l.share.last),
              `${pct(l.share.first)} in ${FIRST} → ${pct(l.share.last)} in ${LAST}`,
            ),
          )
          .join('') + `<p class="wi-box__note">Its share of Europe’s imports of each, by value, ${LAST}</p>`,
      );
    }

    // what it reaches next
    const next = (outOf.get(id) ?? [])
      .filter((l) => l.kind !== 'supplies' && l.kind !== 'sells')
      .map((l) => node(l.target))
      .filter((m, i, a) => m && a.indexOf(m) === i);
    if (next.length)
      html += box(
        ICON_PATHS.further ?? ICON_PATHS.eye,
        'What it reaches next',
        next
          .map(
            (m) =>
              `<div class="wi-li">${dot(state.hits.get(m.id))}<span>${esc(title(m))}<small>${esc(KIND_NAME[m.kind])}${isOwn(m) ? ' · ◆' : ''}</small></span></div>`,
          )
          .join(''),
      );

    // where to read more
    const links = [];
    if (isStep(n))
      links.push(
        `<a class="wi-go" href="/courses/sovereignty-observatory?lens=priorities&amp;item=${encodeURIComponent(n.key)}" data-tip="Open it in the Observatory" data-tip-note="Its rank, its lever, its path since ${FIRST} and its evidence">Observatory · its detail <span aria-hidden="true">→</span></a>`,
        `<a class="wi-go" href="/courses/cartography/value-chains" data-tip="Block 2 · Value chains" data-tip-note="Who holds each step of its chain, year by year">Block 2 · Value chains <span aria-hidden="true">→</span></a>`,
      );
    if (isOwn(n))
      links.push(
        `<a class="wi-go" href="/courses/cartography" data-tip="Block 1 · The map" data-tip-note="My cartography: every need, system and function, and the EU texts behind them">Block 1 · The map <span aria-hidden="true">→</span></a>`,
      );
    if (links.length) html += `<p class="wi-detail__links">${links.join('')}</p>`;
    html += `<p class="wi-detail__pw">${PW}<small>Trade: Eurostat Comext, by value, ${FIRST}–${LAST}${isOwn(n) ? ' · systems and functions: my systemic cartography' : ''}</small></p>`;
    return { kicker, html };
  }
  function openDetail(id) {
    if (!detail || !node(id)) return;
    detailFor = id;
    const { kicker, html } = detailHtml(id);
    detail.querySelector('.wi-detail__k').textContent = kicker;
    const body = detail.querySelector('.wi-detail__body');
    body.innerHTML = html;
    body.scrollTop = 0;
    detail.classList.add('is-open');
    detail.inert = false;
    detail.setAttribute('aria-hidden', 'false');
  }
  function closeDetail() {
    if (!detail || !detailFor) return;
    detailFor = null;
    detail.classList.remove('is-open');
    detail.inert = true;
    detail.setAttribute('aria-hidden', 'true');
  }
  // after a new cut or a restored one: the panel follows, or steps aside when its element is no longer reached
  const refreshDetail = () => {
    if (!detailFor) return;
    if (state.hits.has(detailFor)) openDetail(detailFor);
    else closeDetail();
  };
  detail?.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeDetail();
  });

  /* ---------- the angles, under the lineage: the impact read by geography, function, chain and time, each with its
     question and its key, as a dashboard chart ---------- */
  function showAngles(go) {
    if (go === false) {
      anglesEl.hidden = true;
      anglesEl.innerHTML = '';
      return;
    }
    anglesEl.hidden = false;
    if (go) anglesEl.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
  }
  const ask = (q, read) =>
    `<p class="wi-ask">${esc(q)}</p><p class="wi-read">${icon(ICON_PATHS.eye)}${esc(read)}</p>`;
  // a member state's colour follows its ratio, with the impact levels' thresholds: high from 50%, medium from 25%
  const levelOf = (x) => levelOfShare(x.value / x.base);
  const CODE_OF = Object.fromEntries(Object.entries(MEMBER_NAMES).map(([code, name]) => [name, code]));
  // a member state's exposure in two figures: the euros cut, and its share of its own imports of the same products
  const ownShare = (x) =>
    x.value / x.base >= 0.995
      ? `all of its own imports of ${x.what}`
      : `${pct(x.value / x.base)} of its own imports of ${x.what}`;
  const exposed = (x) => `${euro(x.value)} cut · ${ownShare(x)}`;
  function europe() {
    const lit = new Map(state.expo.map((x) => [x.code, x]));
    return (
      '<svg class="wi-eu" viewBox="40 120 445 570" role="img" aria-label="The 27 member states, lit by their exposure">' +
      euContext
        .filter((c) => c.d)
        .map((c) => `<path class="wi-eu__ctx" d="${c.d}"/>`)
        .join('') +
      euMembers
        .map((m) => {
          const code = CODE_OF[m.name],
            x = code && lit.get(code);
          return `<path class="wi-eu__m${x ? ' is-lit' : ''}" d="${m.d}"${x ? ` style="fill:${IMPACT[levelOf(x)]}"` : ''} data-tip="${esc(m.name)}"${code ? ` data-tip-flag="${code}" data-tip-badge="EU"` : ''} data-tip-note="${esc(x ? exposed(x) : 'No imports of what is cut')}"/>`;
        })
        .join('') +
      '</svg>'
    );
  }
  function openAngles(angle) {
    const cuts = state.cuts.map(node);
    if (!cuts.length) return;
    const hits = [...state.hits].filter(([id]) => !isCut(id)).map(([id, h]) => ({ n: node(id), h }));
    const count = (k) => hits.filter((x) => (k === 'step' ? isStep(x.n) : x.n.kind === k)).length;
    const tab = (id, name) =>
      `<button type="button" role="tab" data-angle="${id}" aria-selected="${angle === id}">${name}</button>`;
    const kinds = [...new Set(cuts.map((c) => KIND_NAME[c.kind]))];
    // the member states' surpluses against the cut raw materials and stages (a cut state has no such figure)
    const cover = memberCover(cuts.filter(isStep).map((c) => c.key));
    let h = `<p class="wi-angles__k">Impact by angle</p><h2>If ${esc(andList(cuts.map(title)))} ${cuts.length > 1 ? 'are' : 'is'} missing</h2><div class="tags">${kinds.map((k) => `<span class="tag">${esc(k)}</span>`).join('')}<span class="tag fin">traces dependencies</span></div>`;
    h += `<div class="carto-facts">${factsHtml([
      {
        value: String(count('step')),
        label: 'stages and raw materials reached',
        tone: count('step') ? 'bad' : '',
      },
      {
        value: String(count('system')),
        label: 'critical systems reached',
        tone: count('system') ? 'bad' : '',
      },
      {
        value: String(count('function')),
        label: 'strategic functions hit',
        tone: count('function') ? 'bad' : '',
      },
      ...(cover
        ? [
            {
              value: finePct(cover.share),
              label: 'of the cut covered · by member surpluses',
              range: { value: cover.share, scale: 'cutCovered' },
              note: coverNote(cover),
            },
          ]
        : []),
    ])}</div>`;
    h += `<div class="wi-tabs" role="tablist">${tab('geo', 'Geography')}${tab('fn', 'Function')}${tab('chain', 'Chain')}${tab('time', 'Time')}</div>`;
    if (angle === 'geo') {
      h += ask(
        'Which member states are most exposed?',
        'Ranked by ratio = its share of its own imports of it · value = the euros cut · colour: red from 50%, orange from 25%, yellow below',
      );
      // the 27 at the left; who is most exposed and who else supplies it at the right
      h += `<div class="wi-geo"><div class="wi-geo__map">${europe()}</div><div>`;
      h += '<h3>Most exposed</h3>';
      h += state.expo.length
        ? state.expo
            .slice(0, 6)
            .map(
              (x, i) =>
                `<div class="wi-row-li"><b class="wi-rank" style="color:${IMPACT[levelOf(x)]}">${i + 1}</b>${flagHtml(x.code)}<span><em>${esc(x.name)}</em><small><b class="wi-fig">${euro(x.value)}</b> cut · ${x.value / x.base >= 0.995 ? `all of its own imports of ${esc(x.what)}` : `<b class="wi-fig">${pct(x.value / x.base)}</b> of its own imports of ${esc(x.what)}`}</small></span></div>`,
            )
            .join('')
        : '<p class="note">The member states’ files have no data for it.</p>';
      // who else supplies it: the other supplier states of a cut raw material or stage, or of what a cut state reaches
      const alts = new Map();
      const cutStates = new Set(cuts.filter((c) => c.kind === 'state').map((c) => c.key));
      cuts.forEach((c) => {
        if (c.kind === 'state')
          [...propagate(model, c.id)]
            .filter(([id, x]) => x.depth === 1 && model.suppliers.has(id))
            .forEach(([id]) =>
              replacements(model, c.id, id).forEach((r) =>
                alts.set(r.code, Math.max(alts.get(r.code) ?? 0, r.share)),
              ),
            );
        else if (model.suppliers.has(c.id))
          Object.entries(model.suppliers.get(c.id).last)
            .sort((a, b) => b[1] - a[1])
            .slice(1)
            .filter(([, v]) => v >= 0.02)
            .forEach(([code, v]) => alts.set(code, Math.max(alts.get(code) ?? 0, v)));
      });
      cutStates.forEach((code) => alts.delete(code));
      const one = cuts.length === 1 ? cuts[0] : null;
      h += `<h3>${one?.kind === 'state' ? 'Who could replace it' : 'Who else supplies it'}</h3>`;
      h += alts.size
        ? [...alts]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(
              ([code, share]) =>
                `<div class="wi-row-li"><b class="wi-rank" style="color:${GREEN}">↺</b>${flagHtml(code)}<span><em>${esc(node(`st:${code}`)?.name ?? code)}</em><small><b class="wi-fig">${pct(share)}</b> of Europe’s ${one && one.kind !== 'state' ? esc(lower(one.name)) : 'imports of what is cut'} today (${LAST})</small></span></div>`,
            )
            .join('')
        : '<p class="note">No other supplier state holds 2% or more of it.</p>';
      // the possible sources inside the EU: what each sells to the world beyond its own imports, for each cut raw material
      // or stage; never a supply to Europe (trade between member states is not in the edition)
      const own = cuts.filter(isStep).flatMap((c) =>
        Object.keys(MEMBERS.members)
          .map((code) => ({
            code,
            c,
            share: euShare(code, c.key),
            s: surplusOf(code, c.key) ?? 0,
            v: MEMBERS.members[code]?.production?.[c.key]?.exports ?? 0,
          }))
          .filter((x) => x.share >= 0.02),
      );
      if (cuts.some(isStep)) {
        h += '<h3>Possible sources inside the EU</h3>';
        h += own.length
          ? own
              .sort((a, b) => b.s - a.s || b.v - a.v)
              .slice(0, 4)
              .map(
                (x) =>
                  `<div class="wi-row-li"><b class="wi-rank" style="color:${RING.member}">€</b>${flagHtml(x.code)}<span><em>${esc(MEMBER_NAMES[x.code] ?? x.code)}</em><small><b class="wi-fig">${x.s > 0 ? `+${euro(x.s)} surplus` : 'no surplus'}</b> · sells ${euro(x.v)} of ${esc(lower(x.c.name))} to the world (${LAST})</small></span></div>`,
              )
              .join('')
          : '<p class="note">No member state sells 2% or more of the EU’s exports of it.</p>';
      }
      h += '</div></div>';
    } else if (angle === 'fn') {
      h += ask(
        'Which strategic functions are hit, and through which system?',
        `Red high · orange medium · yellow low: the strongest link from the cut · ${OWN}`,
      );
      const fns = hits.filter((x) => x.n.kind === 'function').sort((a, b) => a.h.level - b.h.level);
      h += fns.length
        ? fns
            .map(
              (x) =>
                `<div class="wi-row-li"><b class="wi-rank" style="color:${IMPACT[x.h.level]}">●</b><span><em>${esc(x.n.name)}</em><small>Through ${esc(node(x.h.via)?.name)} · ${esc(levelLabel(x.h.level).toLowerCase())}</small></span></div>`,
            )
            .join('') +
          `<p class="note">${OWN}: the links from the critical systems to the strategic functions are my cartography’s own table.</p>`
        : '<p class="note">No strategic function is reached.</p>';
    } else if (angle === 'chain') {
      h += ask(
        'Where does each chain break, and what comes after?',
        'Red = the break · amber = every step after it',
      );
      const lanes = LANES.filter(
        (ck) =>
          hits.some((x) => isStep(x.n) && x.n.chain === ck) ||
          cuts.some((c) => (c.kind === 'chain' && c.key === ck) || (isStep(c) && c.chain === ck)),
      );
      h += lanes.length
        ? lanes
            .map((ck) => {
              const list = model.nodes
                .filter((m) => isStep(m) && m.chain === ck)
                .sort((a, b) => a.order - b.order);
              const reached = list.filter((m) => state.hits.has(m.id));
              const first = Math.min(...reached.map((m) => m.order));
              return `<div class="wi-chain"><b style="color:${CHAIN_COL[ck]}">${esc(chainName(ck))}</b><ol>${list
                .map(
                  (s) =>
                    `<li class="${s.order === first ? 'break' : s.order > first ? 'after' : ''}">${esc(s.name)}</li>`,
                )
                .join('')}</ol></div>`;
            })
            .join('') +
          '<p class="note">The first step reached is where the chain breaks; every step after it depends on it.</p>'
        : '<p class="note">No chain step is reached.</p>';
    } else {
      h += ask(
        `Has this dependence grown since ${FIRST}?`,
        `Share of Europe’s imports, ${FIRST} → ${LAST} · ▲ grew · ▼ shrank`,
      );
      const rowsT = [];
      const line = (label, a, b, flag) => {
        // the change from the two rounded shares, so the figures on screen add up
        const d = Math.round(b * 100) - Math.round(a * 100);
        const arrow = d > 0 ? '▲' : d < 0 ? '▼' : '=';
        return `<div class="wi-row-li wi-time"><b class="wi-rank" style="color:${d > 0 ? IMPACT[1] : d < 0 ? GREEN : '#9fbec6'}">${arrow}</b>${flag ? flagHtml(flag) : ''}<span><em>${esc(label)}</em><small>${pct(a)} → ${pct(b)} (${d > 0 ? '+' : ''}${d} pts)</small></span></div>`;
      };
      cuts.forEach((c) => {
        if (c.kind === 'state')
          [...propagate(model, c.id)]
            .filter(([id, x]) => x.depth === 1 && model.suppliers.has(id))
            .map(([id]) => node(id))
            .sort(
              (a, b) =>
                (model.suppliers.get(b.id).last[c.key] ?? 0) - (model.suppliers.get(a.id).last[c.key] ?? 0),
            )
            .slice(0, 6)
            .forEach((n) => {
              const sh = model.suppliers.get(n.id);
              rowsT.push(line(`${c.name} · ${title(n)}`, sh.first[c.key] ?? 0, sh.last[c.key] ?? 0, c.key));
            });
        else {
          const ids =
            c.kind === 'chain'
              ? model.nodes.filter((m) => isStep(m) && m.chain === c.key).map((m) => m.id)
              : [c.id];
          ids.forEach((id) => {
            const sh = model.suppliers.get(id);
            if (!sh) return;
            const top = Object.entries(sh.last).sort((a, b) => b[1] - a[1])[0];
            if (top)
              rowsT.push(
                line(
                  `${node(`st:${top[0]}`)?.name ?? top[0]} · ${title(node(id))}`,
                  sh.first[top[0]] ?? 0,
                  top[1],
                  top[0],
                ),
              );
          });
        }
      });
      h += rowsT.length ? rowsT.join('') : `<p class="note">No series from ${FIRST} for it.</p>`;
    }
    h += `<h3>Source</h3><p class="ref">Eurostat Comext, Europe’s imports from outside the EU, ${FIRST}–${LAST} (the Observatory’s edition); the member states’ own files; the cartography’s tables.</p>`;
    h += `<div class="pw" role="note"><b>${PW}</b>It traces dependencies through the cartography’s links and the edition’s trade data; it never forecasts a loss. A supplier state reaches a stage from ${pct(CONCENTRATED)} of Europe’s imports. Several cuts add up: each element keeps its strongest impact. The impact levels are the Observatory’s reading.</div>`;
    anglesEl.innerHTML = h;
    showAngles();
  }
  anglesEl.addEventListener('click', (e) => {
    const t = e.target.closest('[data-angle]');
    if (t && state.cuts.length) openAngles(t.dataset.angle);
  });

  /* ---------- the key figures above the lineage: what the reader can cut ---------- */
  const facts = document.getElementById('facts');
  if (facts)
    facts.innerHTML = factsHtml([
      { value: String(STATES.length), label: 'supplier states', colour: '#e4f2f5' },
      {
        value: String(model.nodes.filter(isStep).length),
        label: 'raw materials and stages',
        colour: '#97e0e8',
      },
      {
        value: String(model.nodes.filter((n) => n.kind === 'function').length),
        label: 'strategic functions at the end',
        colour: '#e8b77e',
      },
    ]);

  /* ---------- start ---------- */
  render();
  syncBar();
  say('');
  // folded at first: what it hides is out of the keyboard's reach until it opens
  bar.querySelector('.wi-bar__fold > div').inert = !bar.classList.contains('is-open');
  root.classList.add('is-drawn');
  // the address names one cut or several (the Observatory's "What if it is missing?" names one)
  const asked = (new URLSearchParams(location.search).get('cut') ?? '')
    .split(',')
    .map((k) => k && nodeOf(model, k.trim()))
    .filter(Boolean);
  if (asked.length) {
    state.cuts = [...new Set(asked)];
    play();
  }
}
