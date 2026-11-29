// Block 2 of the cartography, Value chains: who supplies Europe at each step of its three value chains
// (source: evaluation/project/cartography/BLOCK2.html; its data: edition.json).
// Phase 1 port (22 Nov 2026): the standalone page's own script, run inside the site with its content unchanged. It
// is scoped to its page (`root`), and every listener, timer and frame it leaves outside its elements goes through
// `life`, so leaving the page stops it. Plain JavaScript, as on the page; d3 comes from `libraries.ts`.
import OBS from './edition.json';

// The browser and library globals this script reads (ESLint lints plain JavaScript without browser globals).
/* global URLSearchParams, clearInterval, clearTimeout, d3, document, innerHeight, innerWidth, location, window */

import { levelColour, scaleLegend } from '../../sovereignty-observatory/utils/levels';
import { cardBottom } from '../frame';
import { easeInto } from '../kit/flip';
import { factsHtml } from '../kit/facts';
import { flagHref, flagHtml } from '../kit/flags';
import { SAY, measuredHtml } from '../kit/formula';
import { drawElement, drawStage, elementHtml, stageHtml } from '../kit/images';
import { iconSvg } from '../kit/icons';
import { esc, pw, PW } from '../kit/html';
import { PERSONAL } from '../../origin';

export function mountValueChains(root, life) {
  /* ---------- view 1 · who supplies Europe: the Observatory's own data ----------
   Extracted unchanged from the Observatory edition file (projects/sovereignty-observatory/data/editions/edition_2026.json):
   Eurostat Comext DS-045409 (dataset F), share of Europe's imports from outside the EU by supplier country, per stage,
   in euros and in tonnes, 2015–2025, and Europe's own exports ÷ imports per stage. */
  const OBS_SRC = [
    'Eurostat, EU trade since 1988 by HS2-4-6 and CN8 (Comext DS-045409)',
    'https://data.europa.eu/data/datasets/vt5w0kors8bqhl2kizqga',
  ];
  const ICONS = {
    chip: 'M-7-7H7V7H-7Z M-3-7V-11 M3-7V-11 M-3 7V11 M3 7V11 M-7-3H-11 M-7 3H-11 M7-3H11 M7 3H11',
    tower: 'M-8 12L0-8 8 12 M-5 6H5 M-3-1H3 M-7-12A10 10 0 0 1 7-12',
    satellite: 'M-4-4H4V4H-4Z M-12-3H-7V3H-12Z M7-3H12V3H7Z M-7 0H-4 M4 0H7 M0-4V-8',
    magnet: 'M-8-9V1A8 8 0 0 0 8 1V-9H3V1A3 3 0 0 1-3 1V-9Z',
    battery: 'M-10-5H7V5H-10Z M7-2H10V2H7 M-6-2V2 M-2-2V2',
  };
  const icon = (name) =>
    `<svg class="ico" viewBox="-13 -13 26 26" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
  const CHAIN_LOOK = {
    semis: ['chip', '#62a8ff'],
    telecom: ['tower', '#7fe0b0'],
    space: ['satellite', '#b39ddb'],
    ree: ['magnet', '#f0a868'],
    co: ['battery', '#9fc3d0'],
  };
  const CCOL = {
    US: '#e8b77e',
    CN: '#f07a68',
    JP: '#bdb4f0',
    KR: '#7fe0b0',
    TW: '#97e0e8',
    MY: '#d98fb0',
    VN: '#c9b458',
    MX: '#8fbf6a',
    NO: '#8fa8d8',
    GB: '#b08fd8',
    IN: '#e0a060',
    IL: '#6fc3c9',
    PH: '#a8d08d',
    CH: '#d4a5a5',
    SG: '#9fd3c7',
    TH: '#c7a76c',
    RU: '#b0706a',
    TR: '#d6936b',
    ZA: '#8c7a55',
    AU: '#7aa6c2',
    KZ: '#a3a36b',
    MA: '#c48f6a',
    IS: '#9bb8cc',
  };
  const HATCH = new Set(['Others', 'Undisclosed']);
  const SHORT = { KR: 'South Korea', RU: 'Russia', VN: 'Vietnam', TR: 'Turkey' };
  const cname = (k) =>
    k === 'Others'
      ? 'Other countries'
      : k === 'Undisclosed'
        ? 'Undisclosed (kept confidential)'
        : SHORT[k] || OBS.partners[k] || k;
  const fmtRatio = (r) => (r >= 10 ? `×${Math.round(r)}` : r.toFixed(2));
  const balance = (r) =>
    r >= OBS.thresholds.sells_more
      ? ['sells more', 'Europe sells more than it buys']
      : r < OBS.thresholds.buys_more
        ? ['buys more', 'Europe buys more than it sells']
        : ['balanced', 'balanced'];
  /* the cartography's three stages (Stéphane, 21 Nov 2026: "Cartography's three"); the edition's own labels map onto them */
  const STAGE3 = (lab) =>
    /^extraction/i.test(lab) ? 'Extraction' : /^transformation/i.test(lab) ? 'Transformation' : 'Supply';
  const state = { view: 'supply', chain: 'semis', year: OBS.data_to, unit: 'eur' };

  /* the picture of one chain, whatever the view: bands (keys), one column per step, Europe's label per step */
  function supplyModel() {
    const c = OBS.chains[state.chain],
      yi = OBS.years.indexOf(state.year),
      u = state.unit;
    const at = (ser, k) => (ser[k] ? ser[k][yi] || 0 : 0);
    // countries named in the picture: any that supplies at least 5% of a step this year; the rest join "other countries"
    const tot = {};
    c.stages.forEach((s) =>
      Object.keys(s[u].series).forEach((k) => {
        if (!HATCH.has(k)) tot[k] = (tot[k] || 0) + at(s[u].series, k);
      }),
    );
    const named = Object.keys(tot)
      .filter((k) => c.stages.some((s) => at(s[u].series, k) >= 0.05))
      .sort((a, b) => tot[b] - tot[a]);
    const keys = [...named, 'Others', 'Undisclosed'];
    const vals = c.stages.map((s) => {
      const v = {};
      let rest = 0;
      Object.keys(s[u].series).forEach((k) => {
        const x = at(s[u].series, k);
        if (named.includes(k)) v[k] = x;
        else if (k === 'Undisclosed') v.Undisclosed = x;
        else rest += x;
      });
      v.Others = rest;
      return v;
    });
    return {
      keys: keys.filter((k) => vals.some((v) => v[k] > 0)),
      vals,
      color: (k) => CCOL[k] || '#7f9aa4',
      name: cname,
      steps: c.stages.map((s) => s.name),
      ids: c.stages.map((s) => s.id),
      stages: c.stages.map((s) => STAGE3(s.stage)),
      // a step that groups several raw materials gets one label per material: their total would let the largest
      // (high-purity silicon, exported far more than imported) hide the others (gallium, rare-earth metals)
      europe: (i) => {
        const s = c.stages[i],
          one = (name, r) => ({ name, r, text: `${name} ${fmtRatio(r)}` });
        if (!s.parts) return [one('EU', s[u].ratio[state.year])];
        return s.parts.map((p) => one(p.name, p[u].ratio[state.year]));
      },
      flowKeys: [named[0]],
      // one focal message (DEC-108): the first state supplier of each step is lit, every other band recedes
      leaders: new Set(
        vals
          .map(
            (v) =>
              Object.keys(v)
                .filter((k) => !HATCH.has(k) && k !== 'EU' && v[k] > 0)
                .sort((a, b) => v[b] - v[a])[0],
          )
          .filter(Boolean),
      ),
      // name on screen, description in the bubble (DEC-062): the caption names the figure and its source, one per line
      caption: `Share of Europe’s imports from outside the EU, ${state.year}, by ${u === 'eur' ? 'value (€)' : 'weight (tonnes)'} · Eurostat Comext, ${c.group === 'materials' ? `cartography pull of ${OBS.materials_downloaded}` : `Observatory edition ${OBS.edition}`}`,
    };
  }
  /* ---------- drawing ---------- */
  const svg = d3.select('#chart'),
    tip = document.getElementById('tip');
  const panel = document.getElementById('panel'),
    pk = document.getElementById('pk'),
    pbody = document.getElementById('pbody');
  const W = () => innerWidth,
    H = () => innerHeight,
    portrait = () => W() < H() * 0.9,
    small = () => W() <= 700;
  const STG_CH = 7.6; // width of one step-name character (11.5 px mono, letter-spacing .06em)
  const nameLines = (name, gap) => {
    if ([...name].length * STG_CH <= gap - 16 || !name.includes(' ')) return [name];
    const at = name.includes(' (')
      ? name.indexOf(' (')
      : [...name.matchAll(/ /g)]
          .map((x) => x.index)
          .reduce((a, b) => (Math.abs(b - name.length / 2) < Math.abs(a - name.length / 2) ? b : a));
    return [name.slice(0, at), name.slice(at + 1)];
  };
  const prevD = new Map(); // band paths of the last frame, so a new year morphs instead of jumping
  let model;

  function draw(animate = false) {
    model = supplyModel();
    renderFacts();
    const m = model,
      P = portrait(),
      n = m.steps.length;
    const stack = m.steps.map((_, i) => m.europe(i).length),
      extra = 24 * (d3.max(stack) - 1),
      LH = 24;
    // the legend first: the chart stops above it. It shows what the view draws (DEC-108): the lit countries, one calm
    // swatch for the other states (each named in its band's bubble), the hatched share when it is drawn, then the
    // coverage-ratio scale on its own line, apart from the country colours.
    const calm = m.keys.filter((k) => !m.leaders.has(k) && !HATCH.has(k)),
      hatched = m.keys.filter((k) => HATCH.has(k));
    document.getElementById('legend').innerHTML =
      `<span class="lg-row">` +
      [...m.leaders]
        .map(
          (k) =>
            `<span data-tip="${esc(m.name(k))}" data-tip-flag="${esc(k)}" data-tip-note="First state supplier at a step: its band is lit"><i style="background:${m.color(k)}"></i>${flagHtml(k)}${esc(m.name(k))}</span>`,
        )
        .join('') +
      (calm.length
        ? `<span class="lg-calm" data-tip="Other states" data-tip-note="${esc(calm.map(m.name).join(' · '))}"><i></i>Other states</span>`
        : '') +
      (hatched.length
        ? `<span data-tip="Not broken down" data-tip-note="Other countries, and what the source keeps confidential"><i class="lg-hatch"></i>Not broken down</span>`
        : '') +
      `</span>` +
      (state.view === 'supply'
        ? `<span class="lg-scale" data-tip="Colour = coverage ratio" data-tip-note="Europe’s exports divided by its imports at the step" data-tip-scale="coverage">Coverage ratio${scaleLegend(
            'coverage',
          )
            .map((x) => `<i style="background:${x.colour}"></i>${esc(x.label)}`)
            .join('')}</span>`
        : '');
    const series = d3
      .stack()
      .keys(m.keys)
      .value((d, k) => d[k] || 0)(m.vals);
    const right = !small() && !panel.classList.contains('closed') ? 412 : 44;
    // desktop: a contained chart, centred in the free space under the header, never wider than 1100 px or taller than 500 px
    let box,
      wrap = 0;
    // the caption names the figure, then its source, one per line (DEC-070)
    // the caption names the figure on one line; its source goes to its bubble (DEC-108)
    const capTwo = false;
    // the figure starts under the question card and the controls, inside the cell
    const head = Math.max(cardBottom(root), root.querySelector('.ctrl').getBoundingClientRect().bottom);
    if (P) box = { x0: 26, x1: W() - 26, y0: head + 40, y1: H() - 28 };
    else {
      // room under the chart: the label stack, a second line for long step names, a second line for the caption
      const w = Math.min(1240, W() - right - 170),
        cx = (W() - right) / 2,
        gap = n > 1 ? (w - 120) / (n - 1) : Infinity;
      wrap = m.steps.some((nm) => nameLines(nm, gap).length > 1) ? 14 : 0;
      const legTop = document.getElementById('legend').getBoundingClientRect().top;
      const top = head + 58,
        bottom = legTop - 114 - extra - wrap - (capTwo ? 14 : 0),
        // the bands stay readable from 180 px; below that the figure would need to scroll (proposal V15)
        h = Math.max(180, Math.min(560, bottom - top));
      const cy = top + Math.max(0, (bottom - top - h) / 2);
      box = { x0: cx - w / 2, x1: cx + w / 2, y0: cy, y1: cy + h };
    }
    // portrait: a row with several labels gets the extra height its stack needs above it
    let u;
    if (P) {
      const need = stack.map((k) => (k > 1 ? LH * k : 0)),
        y0 = box.y0 + 60 + need[0],
        gap = (box.y1 - 30 - y0 - d3.sum(need.slice(1))) / Math.max(1, n - 1);
      const pos = stack.map((_, i) => y0 + gap * i + d3.sum(need.slice(1, i + 1)));
      u = (i) => pos[i];
    } else
      u = d3
        .scalePoint()
        .domain(d3.range(n))
        .range([box.x0 + 60, box.x1 - 60]);
    const v = d3
      .scaleLinear()
      .domain([0, 1])
      .range(P ? [box.x0, box.x1] : [box.y1, box.y0]);
    svg.selectAll('*').remove();
    const defs = svg.append('defs');
    const g = svg.append('g');
    const area = P
      ? d3
          .area()
          .y((d, i) => u(i))
          .x0((d) => v(d[0]))
          .x1((d) => v(d[1]))
          .curve(d3.curveMonotoneY)
      : d3
          .area()
          .x((d, i) => u(i))
          .y0((d) => v(d[0]))
          .y1((d) => v(d[1]))
          .curve(d3.curveMonotoneX);
    const mid = P
      ? d3
          .line()
          .y((d, i) => u(i))
          .x((d) => v((d[0] + d[1]) / 2))
          .curve(d3.curveMonotoneY)
      : d3
          .line()
          .x((d, i) => u(i))
          .y((d) => v((d[0] + d[1]) / 2))
          .curve(d3.curveMonotoneX);
    series.forEach((s) => {
      const k = s.key,
        strong = k === 'EU' || m.leaders.has(k);
      const grad = defs
        .append('linearGradient')
        .attr('id', `gr-${k}`)
        .attr('x1', 0)
        .attr('x2', P ? 0 : 1)
        .attr('y1', 0)
        .attr('y2', P ? 1 : 0);
      grad
        .append('stop')
        .attr('offset', 0)
        .attr('stop-color', m.color(k))
        .attr('stop-opacity', strong ? 0.92 : 0.3);
      grad
        .append('stop')
        .attr('offset', 1)
        .attr('stop-color', m.color(k))
        .attr('stop-opacity', strong ? 0.78 : 0.22);
    });
    // what the source does not break down, or keeps confidential: hatched and named, never empty space
    const hatch = defs
      .append('pattern')
      .attr('id', 'hatch')
      .attr('width', 9)
      .attr('height', 9)
      .attr('patternUnits', 'userSpaceOnUse')
      .attr('patternTransform', 'rotate(45)');
    hatch.append('rect').attr('width', 9).attr('height', 9).attr('fill', 'rgba(70,98,112,.16)');
    hatch.append('line').attr('y2', 9).attr('stroke', 'rgba(185,215,224,.14)').attr('stroke-width', 1.5);
    const paths = g
      .selectAll('path.layer')
      .data(series)
      .join('path')
      .attr('class', 'layer')
      .attr('fill', (s) => (HATCH.has(s.key) ? 'url(#hatch)' : `url(#gr-${s.key})`))
      .attr('stroke', (s) =>
        s.key === 'EU' ? '#b9cdfb' : HATCH.has(s.key) ? 'rgba(185,215,224,.18)' : 'rgba(4,12,19,.45)',
      )
      .attr('stroke-width', (s) => (s.key === 'EU' ? 1.6 : 1))
      .on('mouseenter', (e, s) => {
        svg.classed('dimmed', true);
        d3.select(e.currentTarget).classed('on', true);
        showTip(e, s);
      })
      .on('mousemove', (e, s) => showTip(e, s))
      .on('mouseleave', (e) => {
        svg.classed('dimmed', false);
        d3.select(e.currentTarget).classed('on', false);
        tip.style.opacity = 0;
      });
    paths.each(function (s) {
      const d = area(s),
        el = d3.select(this),
        was = prevD.get(s.key);
      if (animate && was) el.attr('d', was).transition().duration(650).ease(d3.easeCubicInOut).attr('d', d);
      else el.attr('d', d);
      prevD.set(s.key, d);
    });
    // life: a flow along the band that leads the chain (and along Europe in the world view)
    series
      .filter((s) => m.flowKeys.includes(s.key))
      .forEach((s) => {
        if (d3.max(s, (d) => d[1] - d[0]) > 0.02)
          g.append('path')
            .attr('class', 'flow')
            .attr('d', mid(s))
            .attr('stroke', s.key === 'EU' ? '#e2ebff' : '#fff1e0');
      });
    // one column per step: name, the leading supplier, Europe's label
    m.steps.forEach((name, i) => {
      const at = u(i),
        d = m.vals[i],
        lead = m.keys.filter((k) => !HATCH.has(k) && k !== 'EU').sort((a, b) => (d[b] || 0) - (d[a] || 0))[0];
      const col = g.append('g');
      if (P) {
        col
          .append('line')
          .attr('class', 'col')
          .attr('x1', box.x0)
          .attr('x2', box.x1)
          .attr('y1', at)
          .attr('y2', at);
        col
          .append('rect')
          .attr('class', 'col-hit')
          .attr('x', box.x0)
          .attr('width', box.x1 - box.x0)
          .attr('y', at - 22)
          .attr('height', 44);
        col
          .append('rect')
          .attr('class', 'col-glow')
          .attr('x', box.x0 - 4)
          .attr('width', box.x1 - box.x0 + 8)
          .attr('y', at - 18)
          .attr('height', 36)
          .attr('rx', 8);
        // the name shares its line with a single label: it goes onto two lines (upwards) when both do not fit
        const lab = m.europe(i),
          pillW = lab.length > 1 ? 0 : 18 + [...lab[0].text].length * 7.2 + 12;
        const t = col
            .append('text')
            .attr('class', 'stg')
            .attr('y', at - 26),
          ls = nameLines(name, box.x1 - box.x0 - pillW + 16);
        ls.forEach((l, k) =>
          t
            .append('tspan')
            .attr('x', box.x0)
            .attr('dy', k ? 14 : -(ls.length - 1) * 14)
            .text(l),
        );
      } else {
        col
          .append('line')
          .attr('class', 'col')
          .attr('x1', at)
          .attr('x2', at)
          .attr('y1', box.y0 - 6)
          .attr('y2', box.y1 + 6);
        col
          .append('rect')
          .attr('class', 'col-hit')
          .attr('x', at - 34)
          .attr('width', 68)
          .attr('y', box.y0 - 40)
          .attr('height', box.y1 - box.y0 + 90);
        col
          .append('rect')
          .attr('class', 'col-glow')
          .attr('x', at - 30)
          .attr('width', 60)
          .attr('y', box.y0 - 8)
          .attr('height', box.y1 - box.y0 + 16)
          .attr('rx', 10);
        const t = col
          .append('text')
          .attr('class', 'stg')
          .attr('y', box.y1 + 26)
          .attr('text-anchor', 'middle');
        nameLines(name, n > 1 ? u(1) - u(0) : Infinity).forEach((l, k) =>
          t
            .append('tspan')
            .attr('x', at)
            .attr('dy', k ? 14 : 0)
            .text(l),
        );
        // the step's image before its name (DEC-071): its object in the chain's colour, or its element's tile
        const firstLine = t.select('tspan').node();
        if (firstLine) {
          const gx = at - firstLine.getComputedTextLength() / 2 - 24,
            gy = box.y1 + 26 - 14;
          if (!drawStage(col.node(), m.ids[i], gx, gy, 18, CHAIN_LOOK[state.chain][1]))
            drawElement(col.node(), m.ids[i], gx, gy - 1, 19);
        }
      }
      col.select('.col-hit').on('click', () => {
        g.selectAll('.col-glow').classed('on', false);
        col.select('.col-glow').classed('on', true);
        openStage(i);
      });
      // Europe's label, under the step (Europe does not supply its own imports); several materials stack, one per line
      // (below the chart in landscape, upwards above the row in portrait, clear of the step's name)
      const labels = m.europe(i);
      labels.forEach(({ name, r, text: label }, j) => {
        const w = 18 + [...label].length * 7.2;
        const [px, py] = P
          ? [box.x1 - w / 2, labels.length > 1 ? at - 30 - LH * (labels.length - j) : at - 30]
          : [at, box.y1 + 50 + wrap + LH * j];
        const pill = g
          .append('g')
          .attr('class', 'pill')
          .attr('transform', `translate(${px},${py})`)
          .style('--lvl', levelColour(r, 'coverage'))
          .attr('data-tip', `${name} · coverage ratio ${fmtRatio(r)}`)
          .attr('data-tip-note', `${balance(r)[1]} · Europe’s exports divided by its imports`)
          // its bubble draws the colour key, its own range lit (DEC-097)
          .attr('data-tip-scale', 'coverage')
          .attr('data-tip-value', r);
        if (name !== 'EU') drawElement(pill.node(), name, -w / 2 - 25, -11, 21);
        pill
          .append('rect')
          .attr('x', -w / 2)
          .attr('y', -11)
          .attr('width', w)
          .attr('height', 22)
          .attr('rx', 11);
        pill.append('text').attr('text-anchor', 'middle').attr('y', 4).text(label);
      });
      if (lead && (d[lead] || 0) >= 0.2) {
        const s = series.find((x) => x.key === lead)[i],
          pos = v((s[0] + s[1]) / 2);
        const topLabel = g
          .append('text')
          .attr('class', 'top-l')
          .style('fill', m.color(lead))
          .attr('text-anchor', 'middle')
          .attr('x', P ? pos : at)
          .attr('y', P ? at + 4 : pos + 4)
          .text(`${m.name(lead)} ${Math.round(d[lead] * 100)}%`)
          .style('paint-order', 'stroke')
          .style('stroke', '#040c13')
          .style('stroke-width', '4px');
        const href = flagHref(lead);
        if (href && !P) {
          const tw = topLabel.node().getComputedTextLength();
          g.append('image')
            .attr('class', 'top-flag')
            .attr('href', href)
            .attr('width', 16)
            .attr('height', 11)
            .attr('x', at - tw / 2 - 21)
            .attr('y', pos - 5.5);
        }
      }
    });
    // name the hatched band where it is widest
    series
      .filter((s) => HATCH.has(s.key))
      .forEach((ot) => {
        if (d3.max(ot, (d) => d[1] - d[0]) <= 0.25) return;
        const iw = d3.maxIndex(ot, (d) => d[1] - d[0]),
          pos = v((ot[iw][0] + ot[iw][1]) / 2),
          at = u(iw);
        const edge = P ? 'middle' : iw === 0 ? 'start' : iw === n - 1 ? 'end' : 'middle',
          nudge = edge === 'start' ? 14 : edge === 'end' ? -14 : 0;
        g.append('text')
          .attr('class', 'ot-l')
          .attr('text-anchor', edge)
          .attr('x', P ? pos : at + nudge)
          .attr('y', P ? at + 22 : pos)
          .text(`${m.name(ot.key)} · ${Math.round((ot[iw][1] - ot[iw][0]) * 100)}%`);
      });
    // the cartography's stages (◆), bracketed over the steps they group
    let start = 0;
    m.stages.forEach((lab, i) => {
      if (i < n - 1 && m.stages[i + 1] === lab) return;
      const a = u(start) - 34,
        b = u(i) + 34;
      if (P)
        g.append('path')
          .attr('class', 'bracket')
          .attr('d', `M${box.x1 + 2} ${a}H${box.x1 + 8}V${b}H${box.x1 + 2}`);
      else {
        g.append('path')
          .attr('class', 'bracket')
          .attr('d', `M${a} ${box.y0 - 18}V${box.y0 - 26}H${b}V${box.y0 - 18}`);
        // first and last labels hang inward so a long stage name never leaves the screen
        const anc = start === 0 ? 'start' : i === n - 1 ? 'end' : 'middle',
          lx = anc === 'start' ? a : anc === 'end' ? b : (a + b) / 2;
        g.append('text')
          .attr('class', 'blab')
          .attr('x', lx)
          .attr('y', box.y0 - 34)
          .attr('text-anchor', anc)
          .attr('data-tip', `${lab} · stage of the cartography`)
          .attr('data-tip-note', 'The cartography’s three stages: extraction, transformation, supply')
          .text(`◆ ${lab}`);
      }
      start = i + 1;
    });
    const cap = g
        .append('text')
        .attr('class', 'cap')
        .attr('y', P ? box.y0 - 2 : box.y1 + 82 + extra + wrap),
      cx0 = P ? box.x0 : box.x0 + 60;
    const [capName, capSource] = m.caption.split(' · ');
    cap
      .attr('data-tip', capName)
      .attr('data-tip-note', capSource)
      .append('tspan')
      .attr('x', cx0)
      .text(capName);
  }
  /* the three key figures above the chart: the largest single-country share, then the blue labels where Europe buys
   more and where it sells more: one per step, one per material where a step groups several (thresholds 0.8 and 1.2;
   25% = concentrated, the Observatory's rule) */
  function renderFacts() {
    const c = OBS.chains[state.chain],
      u = state.unit,
      yi = OBS.years.indexOf(state.year);
    let top = { v: 0, k: '', st: '' };
    c.stages.forEach((st) =>
      Object.entries(st[u].series).forEach(([k, a]) => {
        if (!HATCH.has(k) && (a[yi] || 0) > top.v) top = { v: a[yi], k, st: st.name };
      }),
    );
    const rs = c.stages.flatMap((st) => (st.parts || [st]).map((x) => x[u].ratio[state.year])),
      n = rs.length;
    const what = c.stages.some((st) => st.parts) ? 'steps & materials' : 'steps';
    const buy = rs.filter((r) => r < OBS.thresholds.buys_more).length,
      sell = rs.filter((r) => r >= OBS.thresholds.sells_more).length;
    $('facts').innerHTML = factsHtml([
      {
        value: `${Math.round(top.v * 100)}%`,
        label: `${cname(top.k)} · ${top.st}`,
        flag: top.k,
        range: { value: top.v, scale: 'topShare' },
        note: `First state supplier’s share: the largest share one state holds in a step, ${state.year}`,
      },
      {
        value: `${buy} of ${n}`,
        label: `${what} · buys more`,
        tone: buy ? 'bad' : 'good',
        note: 'Coverage ratio under 0.8: Europe buys more than it sells',
      },
      {
        value: `${sell} of ${n}`,
        label: `${what} · sells more`,
        tone: sell ? 'good' : 'flat',
        note: 'Coverage ratio from 1.2: Europe sells more than it buys',
      },
    ]);
  }
  function showTip(e, s) {
    const m = model;
    tip.innerHTML =
      `<b style="color:${HATCH.has(s.key) ? '#cfe1e6' : m.color(s.key)}">${flagHtml(s.key)}${esc(m.name(s.key))}</b>${state.view === 'supply' ? ` · ${state.year}` : ''}<br>` +
      m.steps.map((n, i) => `${esc(n)}: ${Math.round((m.vals[i][s.key] || 0) * 100)}%`).join('<br>');
    tip.style.left = `${Math.min(e.clientX + 14, W() - 240)}px`;
    tip.style.top = `${e.clientY + 14}px`;
    tip.style.opacity = 1;
  }

  /* ---------- panel ---------- */
  const RULE = pw(
    'ADDITIONAL RULE SUGGESTED',
    'Securing extraction does not secure supply: each step can hold its own dependency.',
    PERSONAL,
  );
  const bars = (rows, col, name) =>
    rows
      .map(
        ([k, x]) =>
          `<div class="bar"><span style="color:${HATCH.has(k) ? '#cfe1e6' : col(k)}">${esc(name(k))}</span><i style="width:${Math.max(1, x)}%;background:${HATCH.has(k) ? '#6b8c98' : col(k)}"></i><b>${x}%</b></div>`,
      )
      .join('');
  /* a step that groups several raw materials: each material's own exports ÷ imports, and why the step shows no total */
  function partsBox(s, u) {
    const y = String(state.year),
      money = (x) =>
        u === 'eur'
          ? `€${x >= 1e8 ? Math.round(x / 1e6) : (x / 1e6).toFixed(1)} m`
          : `${Math.round(x).toLocaleString('en')} t`;
    const rows = s.parts.map((p) => {
      const r = p[u].ratio[y],
        im = p[u].imports[y];
      return { p, r, im, trade: im * (1 + r) };
    });
    const all = d3.sum(rows, (x) => x.trade),
      big = rows.reduce((a, b) => (b.trade > a.trade ? b : a));
    const hidden = rows
      .filter((x) => x !== big && x.r < OBS.thresholds.buys_more)
      .map((x) => x.p.name.toLowerCase());
    let h = `<div class="box eu"><b>EUROPE’S OWN TRADE · MATERIAL BY MATERIAL · ${state.year}</b>`;
    h += rows
      .map(
        ({ p, r, im }) =>
          `<span class="mat"><em>${esc(p.name)}</em> coverage ratio ${fmtRatio(r)} · <strong class="${r < OBS.thresholds.buys_more ? 'bad' : r >= OBS.thresholds.sells_more ? 'good' : ''}">${balance(r)[0]}</strong> · imports ${money(im)} · first state supplier ${flagHtml(p[u].top[0])}${esc(cname(p[u].top[0]))} ${Math.round(p[u].top[1] * 100)}% (${OBS.data_to})</span>`,
      )
      .join('');
    h += `<span class="why">No single total here: ${Math.round((big.trade / all) * 100)}% of the step’s trade is ${esc(big.p.name.toLowerCase())}, so a total would ${hidden.length ? `hide ${esc(hidden.join(' and '))}, where Europe buys more` : `mostly show ${esc(big.p.name.toLowerCase())}`}.</span></div>`;
    return h;
  }
  function openStage(i) {
    let h;
    {
      const c = OBS.chains[state.chain],
        s = c.stages[i],
        u = state.unit,
        yi = OBS.years.indexOf(state.year),
        ser = s[u].series;
      const rows = Object.entries(ser)
        .map(([k, a]) => [k, Math.round((a[yi] || 0) * 100)])
        .filter(([, x]) => x > 0)
        .sort((a, b) => HATCH.has(a[0]) - HATCH.has(b[0]) || b[1] - a[1]);
      const first = (yy) => {
        const j = OBS.years.indexOf(yy);
        return Object.entries(ser)
          .filter(([k]) => !HATCH.has(k))
          .map(([k, a]) => [k, a[j] || 0])
          .sort((a, b) => b[1] - a[1])[0];
      };
      const [k0, x0] = first(OBS.years[0]),
        [k1, x1] = first(state.year);
      const r = s[u].ratio[state.year],
        [, rd] = balance(r),
        imp = s[u].imports[state.year];
      h = `<h2>${stageHtml(s.id, CHAIN_LOOK[state.chain][1]) || elementHtml(s.id)}${esc(s.name)}</h2><p><b style="color:${CHAIN_LOOK[state.chain][1]}">${icon(CHAIN_LOOK[state.chain][0])} ${esc(c.name)}</b> · <b style="color:#f6d77a">◆ stage of the cartography: ${STAGE3(s.stage).toLowerCase()}</b></p>`;
      h += `<p class="note" style="margin-top:0">What is counted: ${esc(s.why)} Product codes: ${s.codes.join(', ')}.</p>`;
      h +=
        `<h3>Who supplies Europe · ${state.year} · ${u === 'eur' ? 'by value' : 'by weight'}</h3>` +
        bars(rows, (k) => CCOL[k] || '#7f9aa4', cname);
      h += `<p class="note">First state supplier: ${flagHtml(k0)}${esc(cname(k0))} ${Math.round(x0 * 100)}% in ${OBS.years[0]} → ${flagHtml(k1)}${esc(cname(k1))} ${Math.round(x1 * 100)}% in ${state.year}.</p>`;
      const money = (x) =>
        u === 'eur'
          ? x >= 1e9
            ? `€${(x / 1e9).toFixed(1)} bn`
            : `€${Math.round(x / 1e6)} m`
          : `${Math.round(x).toLocaleString('en')} t`;
      if (s.parts) h += partsBox(s, u);
      else
        h += `<div class="box eu"><b>EUROPE’S OWN TRADE AT THIS STEP · ${state.year}</b><span>Coverage ratio: ${fmtRatio(r)}, ${rd}. Imports from outside the EU: ${money(imp)}.</span></div>`;
      h += measuredHtml([
        ['topShare', SAY.topShare],
        ['coverage', SAY.coverage],
      ]);
      if (s.id === 'space_sys')
        h += `<p class="note">Europe mostly sells here: its exports are far larger than its imports, so the import shares rest on small amounts.</p>`;
      h += RULE;
      h += `<h3>Source</h3><p class="ref">${esc(OBS_SRC[0])} · via data.europa.eu · <a href="${OBS_SRC[1]}" target="_blank" rel="noopener">open ↗</a></p><p class="note">${c.group === 'materials' ? `Product codes added for the cartography; pulled from the Eurostat API on ${OBS.materials_downloaded} (cartography/data/fetch_cartography_data.py).` : `Observatory edition ${OBS.edition}, data to ${OBS.data_to}, downloaded ${OBS.downloaded}.`}</p>`;
      h += pw(
        PW,
        `The trade figures are official Eurostat data. The product codes of each step, the grouping into the cartography’s three stages (the edition names them ${esc(s.stage.toLowerCase())}), the shares and the sells more / buys more reading (sells more from 1.2, buys more below 0.8) are the Observatory’s own work. Imports show whom Europe buys from, not who produces in the world. A small flow can still be critical: value is not criticality.`,
      );
    }
    pk.textContent = 'Step · who supplies Europe';
    pbody.innerHTML = h;
    panel.classList.remove('closed');
    draw();
  }

  /* ---------- controls ---------- */
  const $ = (id) => document.getElementById(id);
  function renderChains() {
    $('chains').innerHTML = Object.entries(OBS.chains)
      .filter(([, c]) => c.group === state.view)
      .map(
        ([k, c]) =>
          `<button type="button" data-c="${k}" aria-pressed="${k === state.chain}"><span style="color:${CHAIN_LOOK[k][1]}">${icon(CHAIN_LOOK[k][0])}</span> ${esc(c.name)}</button>`,
      )
      .join('');
    root
      .querySelectorAll('[data-v]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === state.view)));
    root
      .querySelectorAll('[data-u]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.u === state.unit)));
    $('ylab').textContent = state.year;
    $('year').value = state.year;
    // the same chains as a menu, shown when their tabs do not fit on the line (DEC-102, DEC-108)
    $('chainMenu').innerHTML = Object.entries(OBS.chains)
      .filter(([, c]) => c.group === state.view)
      .map(([k, c]) => `<option value="${k}"${k === state.chain ? ' selected' : ''}>${esc(c.name)}</option>`)
      .join('');
    fitChains();
  }
  /* the chain tabs stay tabs while they fit beside the view tabs on one line; otherwise the menu takes their place */
  function fitChains() {
    const row = root.querySelector('.row2'),
      tabs = $('chains');
    row.classList.remove('as-menu');
    const views = $('views').getBoundingClientRect(),
      t = tabs.getBoundingClientRect();
    if (Math.abs(t.top - views.top) > 2 || tabs.scrollWidth > tabs.clientWidth + 1)
      row.classList.add('as-menu');
  }
  $('views').addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    state.view = b.dataset.v;
    state.chain = Object.keys(OBS.chains).find((k) => OBS.chains[k].group === state.view);
    stopPlay();
    prevD.clear();
    panel.classList.add('closed');
    renderChains();
    draw();
  });
  $('chains').addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    state.chain = b.dataset.c;
    prevD.clear();
    panel.classList.add('closed');
    renderChains();
    draw();
  });
  $('chainMenu').addEventListener('change', (e) => {
    state.chain = e.target.value;
    prevD.clear();
    panel.classList.add('closed');
    renderChains();
    draw();
  });
  $('year').addEventListener('input', (e) => {
    state.year = +e.target.value;
    $('ylab').textContent = state.year;
    panel.classList.add('closed');
    draw(true);
  });
  root.querySelectorAll('[data-u]').forEach((b) => {
    b.onclick = () => {
      state.unit = b.dataset.u;
      panel.classList.add('closed');
      renderChains();
      draw(true);
    };
  });
  let playT = null;
  function stopPlay() {
    clearInterval(playT);
    playT = null;
    $('play').innerHTML = iconSvg('play');
  }
  $('play').onclick = () => {
    if (playT) return stopPlay();
    if (state.year >= OBS.data_to) state.year = OBS.years[0];
    $('play').innerHTML = iconSvg('pause');
    renderChains();
    draw(true);
    playT = life.every(() => {
      if (state.year >= OBS.data_to) return stopPlay();
      state.year += 1;
      renderChains();
      draw(true);
    }, 900);
  };
  $('pclose').onclick = () => {
    panel.classList.add('closed');
    draw();
  };
  // the question card folds or unfolds: the chart is drawn for its new room and eases into it with the card (DEC-108)
  life.on(window, 'carto:reframe', () => {
    const before = svg.select(':scope > g').node()?.getBBox() ?? null;
    draw();
    const g = svg.select(':scope > g');
    easeInto(g, before, g.node()?.getBBox() ?? null);
  });
  let rt;
  life.on(window, 'resize', () => {
    clearTimeout(rt);
    rt = life.later(() => {
      prevD.clear();
      fitChains();
      draw();
    }, 150);
  });
  const hp = new URLSearchParams(location.hash.slice(1));
  if (OBS.chains[hp.get('chain')]) {
    state.chain = hp.get('chain');
    state.view = OBS.chains[state.chain].group;
  }
  renderChains();
  draw();
}
