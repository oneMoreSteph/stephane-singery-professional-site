// Block 4 of the cartography, Levers: how far each lever of resilience is from its EU target (its content first came
// from evaluation/project/cartography/BLOCK4.html). Since 28 Nov a scorecard in HTML (option A, DEC-116): the answer,
// then one row per indicator under its lever; a row opens the indicator, a lever's head opens the lever. Plain
// JavaScript scoped to its page (`root`); its listeners sit on the page's own elements, so leaving the page stops it.

// The browser and library globals this script reads (ESLint lints plain JavaScript without browser globals).
/* global URLSearchParams, document, location */

import { factsHtml } from '../kit/facts';
import { LEVELS } from '../../sovereignty-observatory/utils/levels';
import { SAY, measuredHtml } from '../kit/formula';
import { elementHtml, elementOf } from '../kit/images';
import { esc, pw, PW } from '../kit/html';
import { PERSONAL } from '../../origin';

export function mountLevers(root) {
  const SRC = {
    S2: [
      'Critical Raw Materials Act, Reg. (EU) 2024/1252',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32024R1252',
    ],
    S4: [
      'European Chips Act, Reg. (EU) 2023/1781',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023R1781',
    ],
    S5: [
      'Strategic dependencies and capacities, SWD(2021) 352',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52021SC0352',
    ],
    S6: [
      'Draghi report, Part A',
      'https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en',
    ],
    S8: [
      'Strategic dependencies, second in-depth reviews, SWD(2022) 41',
      'https://data.consilium.europa.eu/doc/document/ST-6506-2022-INIT/en/pdf',
    ],
    S9: [
      'A Strategic Compass for Security and Defence',
      'https://data.consilium.europa.eu/doc/document/ST-7371-2022-INIT/en/pdf',
    ],
    S12: [
      'European Defence Industrial Strategy, JOIN(2024) 10',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52024JC0010',
    ],
    S13: [
      'Anti-Coercion Instrument, Reg. (EU) 2023/2675',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023R2675',
    ],
    EDA: [
      'EDA Defence Data 2025, European Defence Agency (Observatory source P, edition 2026)',
      'https://eda.europa.eu/publications-and-data/defence-data',
    ],
    COMEXT: [
      'Eurostat Comext DS-045409, Europe’s trade with the rest of the world (Observatory source F)',
      'https://data.europa.eu/data/datasets/vt5w0kors8bqhl2kizqga',
    ],
    SRM: [
      'Eurostat cei_srm010, end-of-life recycling input rates (EOL-RIR)',
      'https://ec.europa.eu/eurostat/databrowser/view/cei_srm010/default/table',
    ],
    S17: [
      'Digital Decade Policy Programme 2030, Decision (EU) 2022/2481',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32022D2481',
    ],
  };
  /* yearly series behind each lane: the Observatory edition 2026 (chips, defence) and the cartography pull of
   21 Nov 2026 (Eurostat Comext: the largest one-country share of Europe's imports from outside the EU, by value;
   Eurostat cei_srm010: neodymium's end-of-life recycling input rate) */
  const SERIES = {
    chips: {
      2015: 0.721,
      2016: 0.918,
      2017: 0.809,
      2018: 0.735,
      2019: 0.785,
      2020: 0.784,
      2021: 0.726,
      2022: 0.65,
      2023: 0.597,
      2024: 0.717,
      2025: 0.721,
    },
    defence: { 2025: 32.2 },
    rt: { 2018: 0.84, 2019: 0.9, 2020: 1.25, 2021: 1.64, 2022: 1.48, 2023: 1.45, 2024: 1.55, 2025: 1.57 },
    magnets: {
      2015: 79.4,
      2016: 79.5,
      2017: 78.5,
      2018: 80.4,
      2019: 83.0,
      2020: 84.4,
      2021: 85.5,
      2022: 91.5,
      2023: 88.9,
      2024: 90.1,
      2025: 88.2,
    },
    remetals: {
      2015: 54.1,
      2016: 52.9,
      2017: 48.1,
      2018: 82.1,
      2019: 63.8,
      2020: 72.2,
      2021: 75.7,
      2022: 77.8,
      2023: 75.5,
      2024: 69.9,
      2025: 78.4,
    },
    gallium: {
      2015: 60.2,
      2016: 47.6,
      2017: 54.0,
      2018: 50.2,
      2019: 82.7,
      2020: 86.2,
      2021: 84.5,
      2022: 96.8,
      2023: 85.0,
      2024: 67.9,
      2025: 76.8,
    },
    cobox: {
      2015: 50.7,
      2016: 44.1,
      2017: 56.3,
      2018: 35.3,
      2019: 73.4,
      2020: 74.6,
      2021: 87.0,
      2022: 87.9,
      2023: 65.7,
      2024: 62.3,
      2025: 71.1,
    },
    ndrec: { 2016: 1.3, 2019: 1.3, 2022: 1 },
  };
  /* the five levers of the cartography (backbone wording, ◆), each with the measures that show whether Europe moves
   towards its target. A measure: s = its series, target and its label (tl), kind 'up' (more is better) or 'cap' (a
   ceiling on one country's share: the lane's axis is flipped, so up always means closer), dated = the deadline year
   when the target has one, ours = a benchmark of the Observatory rather than of the EU. */
  const pct = (d) => (v) => `${v.toFixed(v >= 10 || Number.isInteger(v) ? 0 : d)}%`;
  const LEVERS = [
    {
      id: 'l1',
      n: 1,
      full: 'Internal production',
      nm: 'Internal production',
      col: '#97e0e8',
      gauges: [
        {
          l: 'Chips',
          sub: 'coverage ratio',
          s: 'chips',
          target: 1,
          tl: 'Target: balance, 1.0',
          scale: 'coverage',
          tl2: 'the Observatory’s benchmark',
          kind: 'up',
          ours: true,
          fmt: (v) => v.toFixed(2),
          src: [
            [
              'COMEXT',
              'Chips (integrated circuits, 8542): Europe exported €0.72 for every €1 it imported from outside the EU in 2025, as in 2015',
              'Observatory edition 2026',
            ],
          ],
          note: 'The Observatory’s coverage ratio for chips, against balance (1.0). The EU target of 20% of world production of cutting-edge chips by 2030 (Digital Decade) is in force, but no EU dataset measures Europe’s share of world production: a stated limit.',
        },
        {
          l: 'Defence',
          sub: 'investment share',
          s: 'defence',
          target: 20,
          tl: 'Target: 20%',
          tl2: 'EDA collective benchmark',
          kind: 'up',
          fmt: pct(0),
          src: [
            [
              'EDA',
              'Defence investment (equipment procurement and R&D): €134.3 bn of €417.6 bn total defence expenditure, EU27, 2025',
              'sheet Member States 2025',
            ],
          ],
          note: 'The share of defence spending that goes to investment, EU27, 2025 (EDA Defence Data), against the EDA collective benchmark of 20%. The edition holds 2025 only. Below 20%: Estonia, Ireland, Belgium, Malta. It measures investment, not where the equipment is bought.',
        },
        {
          l: 'Defence R&T',
          sub: 'share of spending',
          s: 'rt',
          target: 2,
          tl: 'Target: 2%',
          tl2: 'EDA collective benchmark',
          kind: 'up',
          fmt: pct(1),
          src: [
            [
              'EDA',
              'Defence R&T: €6.5 bn of €417.6 bn total defence expenditure, EU27, 2025 (0.8% in 2018)',
              'sheet Billions',
            ],
          ],
          note: 'Defence research and technology as a share of total defence spending, EU27, 2018–2025 (EDA Defence Data), against the EDA collective benchmark of 2%.',
        },
      ],
      inst: ['S17', 'S12', 'S4'],
      why: 'Producing in Europe.',
    },
    {
      id: 'l2',
      n: 2,
      full: 'Independent alternatives to internal production',
      nm: 'Alternatives to internal production',
      fwd: true,
      gauges: [],
      inst: [],
      empty: 'No EU lever yet: the cartography looks ahead',
      why: 'A second European source that does not share the first one’s weak points.',
      src: [['S5', 'can result in vulnerabilities even if these companies are based in the EU', '§1.1']],
    },
    {
      id: 'l3',
      n: 3,
      full: 'Independent alternatives to external production',
      nm: 'Alternatives to external production',
      col: '#f07a68',
      gauges: [
        {
          l: 'Magnets',
          sub: 'first state supplier’s share',
          s: 'magnets',
          target: 65,
          tl: 'Ceiling: 65%',
          tl2: 'EU, by 2030',
          kind: 'cap',
          dated: 2030,
          fmt: pct(0),
          src: [
            [
              'COMEXT',
              'Permanent magnets of metal (850511), Europe’s imports from outside the EU: China 88% by value in 2025 (79% in 2015)',
              'Observatory dataset F, cartography pull of 21 Nov 2026',
            ],
          ],
          note: 'The first state supplier’s share of the magnets Europe imports from outside the EU (China, every year), against the EU ceiling of 65% from one third country by 2030 (CRMA, Art. 5(1)(b)). The ceiling counts total EU consumption; the data counts imports: close, not identical.',
        },
        {
          l: 'Rare-earth metals',
          sub: 'first state supplier’s share',
          s: 'remetals',
          target: 65,
          tl: 'Ceiling: 65%',
          tl2: 'EU, by 2030',
          kind: 'cap',
          dated: 2030,
          fmt: pct(0),
          src: [
            [
              'COMEXT',
              'Rare-earth metals (280530), Europe’s imports from outside the EU: China 78% by value in 2025 (54% in 2015)',
              'Observatory dataset F, cartography pull of 21 Nov 2026',
            ],
          ],
          note: 'The first state supplier’s share of the rare-earth metals Europe imports (China, every year), against the EU ceiling of 65% by 2030 (CRMA, Art. 5(1)(b)). Imports, not total consumption: close, not identical.',
        },
        {
          l: 'Gallium',
          sub: 'first state supplier’s share',
          s: 'gallium',
          target: 65,
          tl: 'Ceiling: 65%',
          tl2: 'EU, by 2030',
          kind: 'cap',
          dated: 2030,
          fmt: pct(0),
          src: [
            [
              'COMEXT',
              'Unwrought gallium (81129289), Europe’s imports from outside the EU: China 77% by value in 2025 (60% in 2015)',
              'Observatory dataset F, cartography pull of 21 Nov 2026',
            ],
          ],
          note: 'The first state supplier’s share of the gallium Europe imports (China, except the United Kingdom in 2016), against the EU ceiling of 65% by 2030 (CRMA, Art. 5(1)(b)). China put gallium under export controls on 1 August 2023.',
        },
        {
          l: 'Cobalt oxides',
          sub: 'first state supplier’s share',
          s: 'cobox',
          target: 65,
          tl: 'Ceiling: 65%',
          tl2: 'EU, by 2030',
          kind: 'cap',
          dated: 2030,
          fmt: pct(0),
          src: [
            [
              'COMEXT',
              'Cobalt oxides and hydroxides (2822), Europe’s imports from outside the EU: China 71% by value in 2025 (51% in 2015)',
              'Observatory dataset F, cartography pull of 21 Nov 2026',
            ],
          ],
          note: 'The first state supplier’s share of the cobalt oxides and hydroxides Europe imports (China, except the United Kingdom in 2016), against the EU ceiling of 65% by 2030 (CRMA, Art. 5(1)(b)).',
        },
      ],
      inst: ['S2'],
      why: 'Partner producers that do not share the same weak points. The EU lever is diversification; the cartography asks for independence.',
      dv: 'The EU asks to diversify ("imports from several third countries"); diversification is not independence.',
    },
    {
      id: 'l4',
      n: 4,
      full: 'Secured access to and exploitation of primary resources',
      nm: 'Secured primary resources',
      col: '#7fe0b0',
      gauges: [
        {
          l: 'Rare earths',
          sub: 'mined in the EU',
          s: null,
          target: 10,
          tl: 'Aim: 10%',
          tl2: 'EU, by 2030',
          kind: 'up',
          dated: 2030,
          src: [
            [
              'S2',
              'extract the raw materials needed to produce at least 10% of the Union’s consumption of strategic raw materials',
              'recital 11',
            ],
          ],
          note: 'No EU dataset measures how much of its rare earths the EU mines: a stated limit. The lane stays empty rather than show a figure from a report.',
        },
      ],
      inst: ['S2', 'S6'],
      why: 'Mines abroad and at home, secured by agreements and investment.',
    },
    {
      id: 'l5',
      n: 5,
      full: 'Secured external supply chains, above all when European production is not possible',
      nm: 'Secured external supply',
      gauges: [],
      inst: ['S2', 'S4', 'S9'],
      empty: 'No EU target to measure',
      why: 'Secured imports, above all when European production is not possible.',
      src: [
        [
          'S9',
          'technological sovereignty in some critical technology areas, mitigating strategic dependencies in others',
          'PDF p. 30',
        ],
      ],
    },
  ];
  const ADDS = [
    {
      id: 'x1',
      inst: ['S2'],
      full: 'Recycling',
      nm: 'Recycling',
      col: '#6f9cf2',
      gauges: [
        {
          l: 'Neodymium',
          sub: 'share from recycling',
          s: 'ndrec',
          target: 25,
          tl: 'Aim: 25%',
          tl2: 'EU, by 2030',
          kind: 'up',
          dated: 2030,
          fmt: pct(1),
          src: [
            [
              'SRM',
              'End-of-life recycling input rate, EU: neodymium 1.3% in 2016 and 2019, 1% in 2022 (praseodymium 10%, dysprosium 0%, gallium 0%, cobalt 22%)',
              'cei_srm010, updated August 2025',
            ],
          ],
          note: 'Neodymium, the main rare earth in magnets: the share of EU demand met by recycling (Eurostat, every three years, latest 2022), against the CRMA benchmark of 25% for strategic raw materials by 2030. The benchmark counts recycling capacity; the data counts recycled input: close, not identical.',
        },
      ],
      why: 'An EU benchmark; it sits close to levers 1 and 4.',
      after: 'l4',
    },
    {
      id: 'x2',
      inst: ['S6'],
      full: 'Strategic stockpiles',
      short: 'Stockpiles',
      gauges: [],
      why: 'Secured supply in a crisis, close to lever 5.',
      after: 'l5',
      src: [['S6', 'build up stockpiles in selected critical areas', 'Foreword, PDF p. 9']],
    },
    {
      id: 'x3',
      inst: ['S2'],
      full: 'Substitution and less demand',
      short: 'Less demand',
      gauges: [],
      why: 'The EU counts substitution and lower demand among the ways to cut a supply risk.',
      after: 'l5',
      src: [['S2', 'substitute materials or mitigate demand', 'Art. 20(1)(d)']],
    },
    {
      id: 'x4',
      inst: ['S13'],
      full: 'Protective tools: screening, export controls, anti-coercion',
      short: 'Protection',
      gauges: [],
      why: 'They guard against instrumentalisation rather than build resilience.',
      after: 'l5',
      src: [
        [
          'S13',
          'interfering in the legitimate sovereign choices of the Union or a Member State',
          'Art. 2(1)',
        ],
      ],
    },
  ];
  const state = { onlyOwn: false, sel: null };
  // Option A (Stéphane, 28 Nov: "redo everything, option A"): a scorecard in HTML; the answer on top, one row per
  // indicator under its lever, each with its line since the first year, its target, its distance to it and a verdict
  const board = root.querySelector('#lvBoard'),
    panel = document.getElementById('panel'),
    pk = document.getElementById('pk'),
    pbody = document.getElementById('pbody');
  const NOW = 2025;

  /* ---------- reading a measure ---------- */
  const pts = (g) =>
    g.s
      ? Object.entries(SERIES[g.s])
          .map(([y, v]) => [+y, v])
          .sort((a, b) => a[0] - b[0])
      : [];
  const gap = (g, v) => (g.kind === 'cap' ? v - g.target : g.target - v); // above 0: still to go
  const met = (g, v) => gap(g, v) <= 0;
  function trend(g) {
    const p = pts(g);
    if (p.length < 2) return { k: 'one', t: p.length ? `${p[0][0]} only` : 'no data' };
    const a = gap(g, p[0][1]),
      b = gap(g, p[p.length - 1][1]);
    if (g.fmt(p[0][1]) === g.fmt(p[p.length - 1][1])) return { k: 'same', t: `as in ${p[0][0]}` };
    return b < a
      ? { k: 'closer', t: `closer than in ${p[0][0]}` }
      : { k: 'further', t: `further than in ${p[0][0]}` };
  }
  const measured = () => LEVERS.concat(ADDS).flatMap((c) => c.gauges.filter((g) => g.s));
  /* the verdict of a measure, in words (28 Nov: the block answers its own question): at its target today, or closer,
     further or where it was since its first year */
  const VERDICT = {
    met: { w: 'On target', c: LEVELS[5].colour },
    closer: { w: 'Getting closer', c: LEVELS[4].colour },
    same: { w: 'No progress', c: '#b9c8cd' },
    further: { w: 'Moving away', c: LEVELS[1].colour },
    one: { w: 'One year only', c: '#b9c8cd' },
  };
  const verdictOf = (g) => {
    const p = pts(g);
    if (!p.length) return null;
    if (met(g, p.at(-1)[1])) return 'met';
    return trend(g).k;
  };
  const counted = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  /* the three key figures: measures at their target, measures moving away, levers and tools with nothing to measure */
  function renderFacts() {
    const ms = measured(),
      atT = ms.filter((g) => met(g, pts(g).at(-1)[1])).length;
    const moving = ms.filter((g) => pts(g).length > 1),
      away = moving.filter((g) => trend(g).k === 'further').length;
    const groups = LEVERS.concat(ADDS),
      none = groups.filter((c) => !c.gauges.some((g) => g.s)).length;
    document.getElementById('facts').innerHTML = factsHtml([
      {
        value: `${atT} of ${ms.length}`,
        label: 'measures at their target',
        range: { value: ms.length ? atT / ms.length : 0, scale: 'ofTarget' },
        note: 'Measures where Europe has reached its own target or benchmark',
      },
      {
        value: `${away} of ${moving.length}`,
        label: 'further from it than at the start',
        tone: away ? 'bad' : 'good',
        note: 'Measures that moved away from their target since their first year',
      },
      {
        value: `${none} of ${groups.length}`,
        label: 'levers and EU tools with nothing to measure',
        tone: none ? 'warn' : 'good',
        note: 'No EU dataset measures them yet: a stated limit',
      },
    ]);
  }

  /* ---------- the rows: each lever, its measures, then the EU tools placed next to it ---------- */
  function rows() {
    const out = [],
      measuredTools = [];
    LEVERS.forEach((c) => {
      const tools = state.onlyOwn ? [] : ADDS.filter((a) => a.after === c.id);
      const grp = { c, own: true, items: [] };
      c.gauges.forEach((g) => grp.items.push({ g }));
      if (!c.gauges.length) grp.items.push({ empty: true, chips: tools.filter((t) => !t.gauges.length) });
      out.push(grp);
      measuredTools.push(...tools.filter((t) => t.gauges.length));
    });
    // the EU tools with a measure come after the five levers, as their own band (28 Nov: under lever 4 they read as
    // part of it)
    measuredTools.forEach((t, i) =>
      out.push({
        c: t,
        own: false,
        first: i === 0,
        items: t.gauges.map((g) => ({ g })),
      }),
    );
    return out;
  }

  /* ---------- the scorecard ---------- */
  const isPct = (g) => g.scale !== 'coverage';
  const gapAmount = (g, d) =>
    isPct(g)
      ? `${Math.abs(d) >= 10 ? Math.round(Math.abs(d)) : Math.abs(d).toFixed(1)} pts`
      : Math.abs(d).toFixed(2);
  /** Today's distance to the target, in words. */
  const gapNow = (g, v) => {
    const d = gap(g, v);
    if (d <= 0) return g.kind === 'cap' ? 'Within the ceiling' : 'Target reached';
    return g.kind === 'cap' ? `${gapAmount(g, d)} over the ceiling` : `${gapAmount(g, d)} short of it`;
  };
  /** The first year's distance, short. */
  const gapThen = (g, v) => {
    const d = gap(g, v);
    if (d <= 0) return g.kind === 'cap' ? 'within it' : 'reached';
    return g.kind === 'cap' ? `${gapAmount(g, d)} over` : `${gapAmount(g, d)} short`;
  };
  /** The indicator since its first year: its line, its target in gold, today's point in the verdict's colour. */
  function spark(g, col, vcol) {
    const p = pts(g);
    const W = 136,
      H = 36,
      px = 5,
      py = 6;
    const ys = p.map((d) => d[1]).concat(g.target);
    const lo = Math.min(...ys),
      hi = Math.max(...ys),
      span = hi - lo || 1;
    const X = (yr) => px + ((yr - 2015) / (NOW - 2015)) * (W - 2 * px);
    const Y = (v) => H - py - ((v - lo) / span) * (H - 2 * py);
    const ty = Y(g.target).toFixed(1);
    let out = `<svg class="lv-spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><line class="lv-spark__t" x1="${px}" x2="${W - px}" y1="${ty}" y2="${ty}"/>`;
    if (p.length > 1) {
      out += `<polyline class="lv-spark__l" style="stroke:${col}" points="${p.map((d) => `${X(d[0]).toFixed(1)},${Y(d[1]).toFixed(1)}`).join(' ')}"/>`;
      out += `<circle class="lv-spark__s" cx="${X(p[0][0]).toFixed(1)}" cy="${Y(p[0][1]).toFixed(1)}" r="2.6"/>`;
    }
    if (p.length) {
      const l = p.at(-1);
      out += `<circle class="lv-spark__d" cx="${X(l[0]).toFixed(1)}" cy="${Y(l[1]).toFixed(1)}" r="3.6" style="fill:${vcol}"/>`;
    }
    return `${out}</svg>`;
  }
  /** The distance to the target: the target at the right end; the first year (ring) and today (dot) placed by their
   *  distance to it, so a dot moving right comes closer, whatever the unit. */
  function gauge(g, vcol) {
    const p = pts(g);
    const gs = gap(g, p[0][1]),
      gt = gap(g, p.at(-1)[1]);
    const M = Math.max(gs, gt, 0) || 1;
    const pos = (d) => (d <= 0 ? 100 : Math.max(0, 100 - (d / M) * 90));
    const a = pos(gs),
      b = pos(gt),
      one = p.length < 2;
    const run = one
      ? ''
      : `<i class="lv-gauge__run" style="left:${Math.min(a, b)}%;width:${Math.abs(b - a)}%"></i><i class="lv-gauge__start" style="left:${a}%"></i>`;
    return `<span class="lv-gauge" style="--v:${vcol}"><span class="lv-gauge__track"><i class="lv-gauge__goal" data-tip="The target" data-tip-note="${esc(`${g.tl} ${g.tl2 || ''}`)}"></i>${run}<i class="lv-gauge__now" style="left:${b}%"></i></span><small><b>${esc(gapNow(g, p.at(-1)[1]))}</b>${one ? '' : ` · ${esc(gapThen(g, p[0][1]))} in ${p[0][0]}`}</small></span>`;
  }
  function rowHtml(c, g) {
    const p = pts(g),
      key = `${c.id}:${c.gauges.indexOf(g)}`;
    const el = elementOf(g.l) ? elementHtml(g.l) : '';
    const ind = `<span class="lv-ind"><span class="lv-ind__n"><b>${esc(g.l)}</b>${el}</span><small>${esc(g.sub)}</small></span>`;
    const tgt = `<span class="lv-target"><b>${esc(g.tl)}</b><small>${esc(g.tl2 || '')}</small></span>`;
    if (!p.length)
      return `<button type="button" class="lv-row lv-row--none${state.sel === key ? ' is-on' : ''}" data-ind="${key}" data-tip="${esc(g.l)}" data-tip-note="${esc(g.note)}">${ind}<span class="lv-none">No EU dataset measures it</span>${tgt}<span class="lv-verdict lv-verdict--none">Not measured</span></button>`;
    const v = verdictOf(g),
      V = VERDICT[v];
    const f = p[0],
      l = p.at(-1);
    const vals =
      p.length > 1
        ? `<span class="lv-vals"><span><small>${f[0]}</small><b>${esc(g.fmt(f[1]))}</b></span><i aria-hidden="true">→</i><span><small>${l[0]}</small><b style="color:${V.c}">${esc(g.fmt(l[1]))}</b></span></span>`
        : `<span class="lv-vals"><span><small>${l[0]}</small><b style="color:${V.c}">${esc(g.fmt(l[1]))}</b></span></span>`;
    return `<button type="button" class="lv-row${state.sel === key ? ' is-on' : ''}" data-ind="${key}" style="--v:${V.c}" aria-label="${esc(`${g.l}, ${g.sub}: ${V.w}`)}">${ind}${spark(g, c.col || '#97e0e8', V.c)}${vals}${tgt}${gauge(g, V.c)}<span class="lv-verdict"><i></i>${esc(V.w)}</span></button>`;
  }
  /** The answer: one sentence, its detail, and the four verdicts as the dashboard's tiles. */
  function answerHtml() {
    const ms = measured();
    const by = { met: [], closer: [], same: [], further: [], one: [] };
    ms.forEach((g) => by[verdictOf(g)]?.push(g));
    // the first letter only: 'Defence R&T' reads 'defence R&T'
    const low = (s) => (/^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
    const name = (g) => (g.sub ? `${low(g.l)} (${g.sub})` : low(g.l));
    const list = (gs) =>
      gs.length < 2
        ? gs.map(name).join('')
        : `${gs.slice(0, -1).map(name).join(', ')} and ${name(gs.at(-1))}`;
    const line = (g) => {
      const p = pts(g),
        a = p[0],
        b = p.at(-1);
      return p.length > 1
        ? `${g.l}: ${g.fmt(a[1])} in ${a[0]} → ${g.fmt(b[1])} in ${b[0]}, ${low(g.tl)}`
        : `${g.l}: ${g.fmt(b[1])} in ${b[0]}, ${low(g.tl)}`;
    };
    const lead =
      by.further.length > ms.length / 2
        ? `Europe moves away from its own targets on ${by.further.length} of its ${counted(ms.length, 'measured indicator', 'measured indicators')}.`
        : `Europe gets closer to its own targets on ${by.closer.length + by.met.length} of its ${counted(ms.length, 'measured indicator', 'measured indicators')}.`;
    const parts = [
      by.met.length ? `It meets its target on ${list(by.met)}` : null,
      by.closer.length ? `gets closer on ${list(by.closer)}` : null,
      by.same.length ? `stands still on ${list(by.same)}` : null,
    ].filter(Boolean);
    const sub = parts.length
      ? `${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0]}.`
      : '';
    // the four verdicts, as a small key under the answer: the counts, each with its colour; the bubble names the
    // indicators (Stéphane, 28 Nov: "I want it small, this is not the main info")
    const key = (k, label) =>
      `<span class="lv-key__i" style="--v:${VERDICT[k].c}" data-tip="${by[k].length} ${label}" data-tip-note="${esc(by[k].length ? by[k].map(line).join(' · ') : 'None')}"><i aria-hidden="true"></i><b>${by[k].length}</b> ${label}</span>`;
    return (
      `<header class="lv-answer"><p class="lv-k">The answer · ${NOW}</p><h2 class="lv-lead">${esc(lead)}</h2>${sub ? `<p class="lv-sub">${esc(sub)}</p>` : ''}` +
      `<p class="lv-key">${key('met', 'on target')}${key('closer', 'getting closer')}${key('same', 'no progress')}${key('further', 'moving away')}</p></header>`
    );
  }
  function render() {
    renderFacts();
    if (!board) return;
    const R = rows();
    let h = answerHtml();
    h += `<div class="lv-cols" aria-hidden="true"><span>Indicator</span><span>2015 → ${NOW}</span><span>Then → today</span><span>EU target</span><span>Distance to the target</span><span>Verdict</span></div>`;
    R.forEach((r) => {
      const c = r.c;
      if (r.first) h += '<p class="lv-band">EU tools beside the levers</p>';
      const head = r.own
        ? `<span class="lv-badge">${c.n}</span><b>${esc(c.full.replace(/,.*$/, ''))}</b><span class="lv-own" data-tip="◆ My systemic cartography" data-tip-note="A lever of my cartography">◆</span>`
        : `<span class="lv-tool">EU tool</span><b>${esc(c.full)}</b>`;
      h += `<section class="lv-group${r.own ? '' : ' lv-group--tool'}${state.sel === c.id ? ' is-on' : ''}" style="--lev:${c.col || '#8fb3f5'}"><button type="button" class="lv-lever" data-open="${c.id}" data-tip="${esc(c.full)}" data-tip-note="${esc(c.why || '')}">${head}<span class="lv-more">Detail →</span></button>`;
      r.items.forEach((it) => {
        if (it.empty) {
          const chips = (it.chips || [])
            .map(
              (t) =>
                `<button type="button" class="lv-chip" data-open="${t.id}" data-tip="${esc(t.full)}" data-tip-note="${esc(t.why || '')}">${esc(t.short)}</button>`,
            )
            .join('');
          const msg = c.empty || '';
          h += `<div class="lv-row lv-row--empty"><span class="lv-none">${esc(msg)}</span>${chips ? `<span class="lv-chips"><small>EU tools nearby</small>${chips}</span>` : ''}</div>`;
        } else h += rowHtml(c, it.g);
      });
      h += '</section>';
    });
    h +=
      '<p class="lv-foot">◆ The five levers are my systemic cartography’s · the targets come from EU texts and the EDA · data: Eurostat Comext, EDA, Eurostat recycling rates · personal work, not official EU content</p>';
    board.innerHTML = h;
  }
  const byId = (id) => LEVERS.concat(ADDS).find((c) => c.id === id);
  board?.addEventListener('click', (e) => {
    // an indicator opens alone; a lever's head, or an EU tool, opens the whole lever
    const r = e.target.closest('[data-ind]');
    if (r) {
      const [id, i] = r.dataset.ind.split(':');
      if (byId(id)) openIndicator(byId(id), Number(i));
      return;
    }
    const b = e.target.closest('[data-open]');
    if (b && byId(b.dataset.open)) openLever(byId(b.dataset.open));
  });
  // from an indicator's panel, its whole lever
  pbody?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lever]');
    if (b && byId(b.dataset.lever)) openLever(byId(b.dataset.lever));
  });
  function euList(list) {
    return list
      .map(
        ([s, q, w]) =>
          `<p class="q">“${esc(q)}”</p><div class="ref">${esc(SRC[s][0])} · ${esc(w)} · <a href="${SRC[s][1]}" target="_blank" rel="noopener">open ↗</a></div>`,
      )
      .join('');
  }
  /** The indicator's line year by year, larger: its target in gold, every year a dot, the first a ring, today in the
      verdict's colour, the first and last values written. */
  function chartHtml(g, vcol) {
    const p = pts(g);
    const W = 326,
      H = 150,
      L = 8,
      R = 46,
      T = 16,
      B = 22;
    const ys = p.map((d) => d[1]).concat(g.target);
    let lo = Math.min(...ys),
      hi = Math.max(...ys);
    const pad = (hi - lo || Math.abs(hi) || 1) * 0.18;
    lo -= pad;
    hi += pad;
    const x0 = p.length ? p[0][0] : NOW,
      x1 = p.length > 1 ? p.at(-1)[0] : x0 + 1;
    const X = (yr) => L + ((yr - x0) / (x1 - x0 || 1)) * (W - L - R),
      Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const line = p.map(([yr, v]) => `${X(yr).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const yt = Y(g.target).toFixed(1);
    let s = `<svg class="lv-p__chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${g.l}, ${g.sub}, year by year, against ${g.tl}`)}">`;
    s += `<line class="lv-p__t" x1="${L}" x2="${W - R}" y1="${yt}" y2="${yt}"/><text class="lv-p__tl" x="${W - R + 6}" y="${(+yt + 4).toFixed(1)}">${esc(g.fmt(g.target))}</text>`;
    if (p.length > 1) s += `<polyline class="lv-p__l" points="${line}" stroke="${vcol}"/>`;
    p.forEach(([yr, v], k) => {
      const last = k === p.length - 1,
        first = k === 0 && p.length > 1;
      s += `<circle class="${last ? 'lv-p__d' : first ? 'lv-p__s' : 'lv-p__y'}" cx="${X(yr).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${last ? 4.5 : first ? 4 : 2.4}"${last ? ` fill="${vcol}"` : ''}><title>${yr}: ${esc(g.fmt(v))}</title></circle>`;
    });
    if (p.length) {
      const f = p[0],
        l = p.at(-1);
      if (p.length > 1)
        s += `<text class="lv-p__v" x="${X(f[0]).toFixed(1)}" y="${(Y(f[1]) - 9).toFixed(1)}">${esc(g.fmt(f[1]))}</text>`;
      s += `<text class="lv-p__v is-now" x="${X(l[0]).toFixed(1)}" y="${(Y(l[1]) - 9).toFixed(1)}" text-anchor="end" fill="${vcol}">${esc(g.fmt(l[1]))}</text>`;
      s += `<text class="lv-p__yr" x="${X(f[0]).toFixed(1)}" y="${H - 4}">${f[0]}</text>`;
      if (p.length > 1)
        s += `<text class="lv-p__yr" x="${X(l[0]).toFixed(1)}" y="${H - 4}" text-anchor="end">${l[0]}</text>`;
    }
    return `${s}</svg>`;
  }
  /** One indicator alone in the panel (Stéphane, 28 Nov: "information related to it only … with as much details as
      possible"): its verdict, its key figures, its line year by year against its target, every year in a table, what
      it measures, its data and source, and the lever it serves. */
  /** The sources that are datasets (their box names the data); the others are EU texts, quoted. */
  const DATA = ['COMEXT', 'EDA', 'SRM'];
  /** How the measures are read, typeset (DEC-058): a one-country share, a coverage ratio. */
  const howMeasured = (gauges) => {
    const list = [
      ...(gauges.some((g) => g.kind === 'cap') ? [['topShare', SAY.topShare]] : []),
      ...(gauges.some((g) => g.scale === 'coverage') ? [['coverage', SAY.coverage]] : []),
    ];
    return list.length ? measuredHtml(list) : '';
  };
  /** Fills the panel from the right, marks what is open, and redraws the board beside it. */
  function showPanel(kicker, html, sel) {
    pk.textContent = kicker;
    pbody.innerHTML = html;
    pbody.scrollTop = 0;
    state.sel = sel;
    panel.classList.remove('closed');
    root.classList.add('panel-open');
    render();
  }
  function openIndicator(c, i) {
    const g = c.gauges[i],
      p = pts(g),
      v = verdictOf(g),
      V = v ? VERDICT[v] : { w: 'Not measured', c: '#8fa9b2' };
    const el = elementOf(g.l) ? elementHtml(g.l) : '';
    const word = g.kind === 'cap' ? 'ceiling' : 'target';
    let h = `<h2 class="lv-p__h">${esc(g.l)}${el}</h2><p class="lv-p__sub">${esc(g.sub)}</p>`;
    h += `<p class="lv-p__tags"><span class="lv-p__verdict" style="--v:${V.c}"><i></i>${esc(V.w)}</span><span class="lv-p__src">${g.ours ? 'The Observatory’s benchmark' : esc(g.tl2 || 'EU target')}</span></p>`;
    if (p.length) {
      const f = p[0],
        l = p.at(-1),
        d = gap(g, l[1]);
      h += `<p class="lv-p__lead">${
        p.length > 1
          ? `${esc(g.fmt(f[1]))} in ${f[0]}, ${esc(g.fmt(l[1]))} in ${l[0]}`
          : `${esc(g.fmt(l[1]))} in ${l[0]}, the only year measured`
      }, against a ${word} of ${esc(g.fmt(g.target))}: <b style="color:${V.c}">${esc(gapNow(g, l[1]).toLowerCase())}</b>${p.length > 1 ? `, ${esc(gapThen(g, f[1]))} in ${f[0]}` : ''}.${g.dated ? ` The ${word} is set for ${g.dated}: ${g.dated - NOW} years left.` : ''}</p>`;
      const tiles = [
        p.length > 1 ? { value: g.fmt(f[1]), label: `${f[0]} · first year`, colour: '#cfe1e6' } : null,
        { value: g.fmt(l[1]), label: `${l[0]} · today`, colour: V.c },
        { value: g.fmt(g.target), label: `the ${word} · ${g.tl2 || ''}`, colour: '#f6d77a' },
        {
          value: d <= 0 ? '✓' : gapAmount(g, d),
          label:
            d <= 0
              ? g.kind === 'cap'
                ? 'within the ceiling'
                : 'target reached'
              : g.kind === 'cap'
                ? 'over the ceiling'
                : 'short of the target',
          colour: V.c,
        },
      ].filter(Boolean);
      if (p.length > 2) {
        const best = p.reduce((a, b) => (gap(g, b[1]) < gap(g, a[1]) ? b : a)),
          worst = p.reduce((a, b) => (gap(g, b[1]) > gap(g, a[1]) ? b : a));
        tiles.push(
          { value: g.fmt(best[1]), label: `${best[0]} · closest to the ${word}`, tone: 'good' },
          { value: g.fmt(worst[1]), label: `${worst[0]} · furthest from it`, tone: 'bad' },
        );
      }
      h += `<div class="carto-facts lv-p__facts">${factsHtml(tiles)}</div>`;
      h += `<h3>Year by year</h3>${chartHtml(g, V.c)}`;
      h += `<table class="lv-p__table"><thead><tr><th>Year</th><th>Value</th><th>Distance to the ${word}</th></tr></thead><tbody>${p
        .map(([yr, val]) => {
          const dd = gap(g, val);
          return `<tr${yr === l[0] ? ' class="is-now"' : ''}><td>${yr}</td><td>${esc(g.fmt(val))}</td><td class="${dd <= 0 ? 'good' : ''}">${esc(gapThen(g, val))}</td></tr>`;
        })
        .join('')}</tbody></table>`;
    } else
      h += `<p class="lv-p__lead">No EU dataset measures it yet: ${esc(g.tl.charAt(0).toLowerCase() + g.tl.slice(1))}${g.tl2 ? ` (${esc(g.tl2)})` : ''}, with nothing to read it against. A stated limit.</p>`;
    h += `<h3>What it measures</h3><p class="note">${esc(g.note)}</p>`;
    h += howMeasured([g]);
    h += `<h3>Its data</h3>`;
    h +=
      g.src && DATA.includes(g.src[0][0])
        ? `<div class="box eu"><b>${g.src[0][0] === 'SRM' ? 'EUROSTAT' : 'THE OBSERVATORY’S DATA'} · ${esc(SRC[g.src[0][0]][0].toUpperCase())}</b><span>${esc(g.src[0][1])}.</span><small>${esc(g.src[0][2] || '')}</small></div>`
        : g.src
          ? euList(g.src)
          : '';
    h += `<h3>The lever it serves</h3><button type="button" class="lv-p__lever" data-lever="${c.id}" style="--lev:${c.col || '#8fb3f5'}">${c.n ? `<span class="lv-badge">${c.n}</span>` : '<span class="lv-tool">EU tool</span>'}<b>${esc(c.full)}</b><span>All its indicators →</span></button><p class="note">${esc(c.why || '')}</p>`;
    h += pw(
      PW,
      c.n
        ? 'The lever comes from the systemic cartography; placing this indicator and its target under it is the Observatory’s reading. The figures and targets are official.'
        : 'EU texts name this tool; placing it next to the cartography’s levers is the Observatory’s reading. The figures and targets are official.',
    );
    showPanel(c.n ? `Lever ${c.n} · ${c.nm || c.full}` : `EU tool · ${c.full}`, h, `${c.id}:${i}`);
  }
  function openLever(c) {
    let h = `<h2>${esc(c.full)}</h2>${c.n ? '<span class="orig mine">◆ Systemic cartography</span>' : '<span class="orig eu">From EU texts</span>'}<p>${esc(c.why)}</p>`;
    if (c.fwd)
      h += pw(
        'ADDITIONAL LEVER SUGGESTED',
        'No EU lever yet: a forward-looking lever (position of 20 Nov 2026).',
        PERSONAL,
      );
    if (c.dv) h += `<div class="box dv"><b>DIVERGENCE</b><span>${esc(c.dv)}</span></div>`;
    c.gauges.forEach((ga) => {
      const p = pts(ga),
        tr = trend(ga);
      h += `<h3>${esc(ga.l)} · ${esc(ga.sub)}</h3>`;
      if (p.length) {
        const f = p[0],
          l = p.at(-1),
          ok = met(ga, l[1]);
        h += `<div class="path"><span><b>${esc(ga.fmt(f[1]))}</b>${f[0]}</span>${p.length > 1 ? `<i>→</i><span><b>${esc(ga.fmt(l[1]))}</b>${l[0]}</span>` : ''}<i>·</i><span class="gold"><b>${esc(ga.tl)}</b>${esc(ga.tl2)}</span></div>`;
        h += `<p><strong class="${ok ? 'good' : 'bad'}">${ok ? 'At its target' : 'Short of its target'}</strong>${p.length > 1 ? ` · <strong class="${tr.k === 'closer' ? 'good' : tr.k === 'further' ? 'bad' : ''}">${esc(tr.t)}</strong>` : ''}.</p>`;
      } else
        h += `<div class="path"><span><b>no dataset</b>today</span><i>·</i><span class="gold"><b>${esc(ga.tl)}</b>${esc(ga.tl2)}</span></div>`;
      h += `<p class="note">${esc(ga.note)}</p>`;
      h += DATA.includes(ga.src[0][0])
        ? `<div class="box eu"><b>THE OBSERVATORY’S DATA · ${esc(SRC[ga.src[0][0]][0].toUpperCase())}</b><span>${esc(ga.src[0][1])}.</span></div>`
        : euList(ga.src);
    });
    h += howMeasured(c.gauges);
    if (c.src) h += `<h3>Official EU text</h3>${euList(c.src)}`;
    if ((c.inst || []).length)
      h += `<h3>EU instruments behind it</h3><p>${c.inst.map((k) => esc(SRC[k][0])).join('<br>')}</p>`;
    h += c.n
      ? pw(
          PW,
          'This lever and its wording come from the systemic cartography (backbone). Placing each EU target and instrument under it is the Observatory’s reading; the targets and figures quoted above are official.',
        )
      : pw(
          PW,
          'EU texts name this tool; placing it next to the cartography’s levers is the Observatory’s reading.',
        );
    h += `<p class="note">The levers are complementary, not exclusive.</p>`;
    showPanel(c.n ? `Lever ${c.n} of the cartography` : 'EU tool', h, c.id);
  }
  document.getElementById('pclose').onclick = () => {
    panel.classList.add('closed');
    root.classList.remove('panel-open');
    state.sel = null;
    render();
  };
  document.getElementById('ownTog').onclick = (e) => {
    state.onlyOwn = !state.onlyOwn;
    e.currentTarget.setAttribute('aria-pressed', String(state.onlyOwn));
    render();
  };
  render();
  // the address may name a lever to open, as the other blocks' addresses name a case or a chain (DEC-164)
  const asked = byId(new URLSearchParams(location.hash.slice(1)).get('lever'));
  if (asked) openLever(asked);
}
