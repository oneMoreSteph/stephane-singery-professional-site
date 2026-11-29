// Block 1 of the cartography, The map: a live graph of the needs, systems and functions Europe's sovereignty rests on
// (source: evaluation/project/cartography/GRAPH.html).
// Phase 1 port (22 Nov 2026): the standalone page's own script, run inside the site with its content unchanged. It
// is scoped to its page (`root`), and every listener, timer and frame it leaves outside its elements goes through
// `life`, so leaving the page stops it. Plain JavaScript, as on the page; d3 comes from `libraries.ts`.

// The browser and library globals this script reads (ESLint lints plain JavaScript without browser globals).
/* global URLSearchParams, clearTimeout, d3, document, getComputedStyle, location, window */

import { cardBottom } from '../frame';
import { FOLD_MS } from '../kit/flip';
import { EX, FIN, N1, N2, N22, N22NOTE, N23, N23EU, N3 } from '../kit/backbone';
import { factsHtml } from '../kit/facts';
import { iconSvg } from '../kit/icons';
import { esc, pw, PW } from '../kit/html';

export function mountMap(root, life) {
  /* =========================================================================
   DATA · the cartography (backbone wording) and its mapping tables
   ========================================================================= */

  /* EU texts that back the cartography, with the passage for each element */
  const EU = {
    S1: {
      t: 'European Economic Security Strategy',
      ref: 'JOIN(2023) 20 · 20 Jun 2023',
      sh: 'ECONOMIC SECURITY',
      url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52023JC0020',
      b: [
        ['fin', '(4) weaponisation of economic dependencies or economic coercion', '§2, risk 4'],
        ['fin', 'the unavailability or scarcity of critical products, or inputs in the EU', '§2, risk 1'],
      ],
    },
    S3: {
      t: 'Recommendation on critical technology areas',
      ref: 'Recommendation (EU) 2023/2113 · 3 Oct 2023',
      sh: 'CRITICAL TECH LIST',
      url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023H2113',
      b: [
        ['comp', 'Semiconductors, microelectronics and photonics are essential components', 'point 1(a)'],
        ['I', 'AI (software), high-performance computing, cloud and edge computing', 'point 1(b)'],
      ],
    },
    S4: {
      t: 'European Chips Act',
      ref: 'Regulation (EU) 2023/1781 · 13 Sep 2023',
      sh: 'CHIPS ACT',
      url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023R1781',
      b: [
        ['raw', 'availability of raw materials, intermediate products and human capital', 'recital 48'],
        ['equip', 'appropriate manufacturing equipment', 'recital 48'],
        [
          'def',
          "essential to the functioning of today's economy and society as well as defence and security",
          'recital 1',
        ],
        [
          'eco',
          "essential to the functioning of today's economy and society as well as defence and security",
          'recital 1',
        ],
      ],
    },
    S5: {
      t: 'Strategic dependencies and capacities',
      ref: 'SWD(2021) 352 · 5 May 2021',
      sh: 'DEPENDENCIES 2021',
      url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52021SC0352',
      b: N1.map((n) => [
        n.id,
        'supply of goods, services, data, infrastructures, skills and technologies',
        '§1.1, Box 1',
      ]),
    },
    S7: {
      t: 'EU coordinated risk assessment of 5G networks',
      ref: 'NIS Cooperation Group · 9 Oct 2019',
      sh: '5G RISK ASSESSMENT',
      url: 'https://ec.europa.eu/newsroom/dae/redirection/document/62132',
      b: [
        ['T', 'Important vulnerabilities stem from a lack of diversity in equipment', '§2.39'],
        ['T', 'interdependencies between 5G networks and many other systems in critical areas', '§2.54'],
      ],
    },
    S8: {
      t: 'Strategic dependencies, second in-depth reviews',
      ref: 'SWD(2022) 41 · 22 Feb 2022',
      sh: 'DEPENDENCIES 2022',
      url: 'https://data.consilium.europa.eu/doc/document/ST-6506-2022-INIT/en/pdf',
      b: [
        ['soft', 'strategic dependencies also exist in the areas of services and technologies', 'PDF p. 4'],
        ['serv', 'strategic dependencies also exist in the areas of services and technologies', 'PDF p. 4'],
      ],
    },
    S10: {
      t: "The EU's strategy for microchips",
      ref: 'ECA Special Report 12/2025 · 28 Apr 2025',
      sh: 'COURT OF AUDITORS',
      url: 'https://www.eca.europa.eu/ECAPublications/SR-2025-12/SR-2025-12_EN.pdf',
      b: [['skill', 'the semiconductor industry faces a severe shortage of skilled labour', 'PDF p. 45']],
    },
    S11: {
      t: 'EU Space Strategy for Security and Defence',
      ref: 'JOIN(2023) 9 · 10 Mar 2023',
      sh: 'SPACE STRATEGY',
      url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52023JC0009',
      b: [
        ['data', 'increasingly relies on space-related services and data', 'Introduction'],
        [
          'A',
          'EU autonomous access to space is essential for the resilience of space infrastructure',
          '§2.4',
        ],
        ['S', 'including for the replenishment of constellations', '§2.4'],
        ['dec', 'to support decision-making and actions of the EU', 'Introduction'],
      ],
    },
    S2: {
      t: 'Critical Raw Materials Act',
      ref: 'Regulation (EU) 2024/1252 · 11 Apr 2024',
      sh: 'RAW MATERIALS ACT',
      url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32024R1252',
      b: [],
    },
    S6: {
      t: 'The future of European competitiveness, Part A (Draghi report)',
      ref: 'European Commission · 9 Sep 2024',
      sh: 'DRAGHI REPORT',
      url: 'https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en',
      b: [],
    },
    S9: {
      t: 'A Strategic Compass for Security and Defence',
      ref: 'Council 7371/22 · 21 Mar 2022',
      sh: 'STRATEGIC COMPASS',
      url: 'https://data.consilium.europa.eu/doc/document/ST-7371-2022-INIT/en/pdf',
      b: [
        [
          'M',
          'We will boost research, technology development and innovation and reduce our strategic dependencies in critical technologies and value chains',
          'PDF p. 34',
        ],
      ],
    },
    S14: {
      t: 'Critical Entities Resilience Directive',
      ref: 'Directive (EU) 2022/2557 · 14 Dec 2022',
      sh: 'CER DIRECTIVE',
      url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32022L2557',
      b: [
        ['D', 'Providers of data centre services', 'Annex'],
        ['fin', 'vital societal functions, economic activities, public health and safety', 'Art. 2(5)'],
      ],
    },
  };
  /* Needs, systems and functions EU texts name, mixed into the map at their level */
  const EUX = [
    {
      id: 'ea-int',
      lv: 'n1',
      l: 'INTERMEDIATE PRODUCTS',
      full: 'Intermediate products',
      ic: 'ingot',
      src: ['S4', 'availability of raw materials, intermediate products and human capital', 'recital 48'],
      why: 'Between raw materials and components: refined metals, wafers, chemicals. The Chips Act watches them as a need of its own.',
    },
    {
      id: 'ea-ip',
      lv: 'n1',
      l: 'INTELLECTUAL PROPERTY',
      full: 'Intellectual property',
      ic: 'patent',
      src: [
        'S9',
        'reducing strategic dependencies and preserving intellectual property in the EU',
        'PDF p. 35',
      ],
      why: 'Patents, designs, licences: a need the EU wants to keep in Europe while it reduces its dependencies.',
    },
    {
      id: 'ea-q',
      lv: 'n2',
      l: 'QUANTUM',
      full: 'Quantum technologies',
      ic: 'atom',
      src: [
        'S3',
        'Quantum computing — Quantum cryptography — Quantum communications — Quantum sensing and radar',
        'Annex, area 3',
      ],
      why: 'Computing, cryptography and communications: it would change communications and data centres.',
    },
    {
      id: 'ea-sense',
      lv: 'n2',
      l: 'ADVANCED SENSING',
      full: 'Advanced sensing technologies',
      ic: 'radar',
      src: [
        'S3',
        'Electro-optical, radar, chemical, biological, radiation and distributed sensing',
        'Annex, area 6',
      ],
      why: 'Radars and sensors that weapons systems and observation satellites use.',
    },
    {
      id: 'ea-robot',
      lv: 'n2',
      l: 'ROBOTICS & AUTONOMY',
      full: 'Robotics and autonomous systems',
      ic: 'drone',
      src: ['S3', 'Drones and vehicles (air, land, surface and underwater)', 'Annex, area 9'],
      why: 'Drones and AI-enabled systems, between AI and weapons systems.',
    },
    {
      id: 'ea-energy',
      lv: 'n2',
      l: 'ENERGY & POWER',
      full: 'Energy technologies and power generation',
      ic: 'bolt',
      src: [
        'S6',
        'training and running AI models and maintaining data centres is highly energy-intensive',
        'PDF p. 41',
      ],
      why: 'Data centres and AI run on power generation. Also EU critical technology area 8 and critical infrastructure (Economic Security Strategy §2).',
    },
    {
      id: 'ea-cables',
      lv: 'n2',
      l: 'UNDERSEA CABLES',
      full: 'Undersea cables',
      ic: 'cable',
      src: [
        'S1',
        'pipelines, undersea cables, power generation, transportation, electronic communication networks',
        '§2',
      ],
      why: 'The physical links that communications run through between continents.',
    },
    {
      id: 'ea-mat',
      lv: 'n2',
      l: 'ADVANCED MATERIALS',
      full: 'Advanced materials, manufacturing and recycling',
      ic: 'flask',
      src: [
        'S3',
        'Technologies for extraction, processing and recycling of critical raw materials',
        'Annex, area 10',
      ],
      why: 'Processing and recycling technologies for the critical raw materials the systems need.',
    },
    {
      id: 'ea-bio',
      lv: 'n2',
      l: 'BIOTECHNOLOGIES',
      full: 'Biotechnologies',
      ic: 'dna',
      src: ['S3', 'Techniques of genetic modification — New genomic techniques', 'Annex, area 4'],
      why: 'An EU critical technology area; it serves public health.',
    },
    {
      id: 'ea-health',
      lv: 'n3',
      l: 'PUBLIC HEALTH & SAFETY',
      full: 'Public health and safety',
      ic: 'cross',
      text: 'Europe’s capacity to protect the health and the safety of the people who live in it.',
      src: [
        'S14',
        'vital societal functions, economic activities, public health and safety, or the environment',
        'Art. 2(5)',
      ],
      why: 'EU law defines an essential service as one crucial for vital societal functions, economic activities, public health and safety, or the environment.',
    },
    {
      id: 'ea-env',
      lv: 'n3',
      l: 'ENVIRONMENT',
      full: 'Environment',
      ic: 'leaf',
      text: 'Europe’s capacity to preserve the natural environment its population and its economy depend on.',
      src: [
        'S14',
        'vital societal functions, economic activities, public health and safety, or the environment',
        'Art. 2(5)',
      ],
      why: 'EU law defines an essential service as one crucial for vital societal functions, economic activities, public health and safety, or the environment.',
    },
  ];
  /* How those elements link into the map, the Observatory’s reading of their EU text (21 Nov 2026):
   [source, target, type, kind, how] · rel = related element, no direction */
  const XREL = [
    ['ea-int', 'raw', 'rel', '', 'Refined from raw materials.'],
    ['ea-int', 'comp', 'rel', '', 'Turned into electronic components (wafers, chemicals).'],
    ['ea-ip', 'soft', 'rel', '', 'Software is protected and licensed as intellectual property.'],
    ['ea-ip', 'skill', 'rel', '', 'Know-how turned into patents and designs.'],
    [
      'ea-q',
      'T',
      'rel',
      '',
      'Quantum cryptography and communications would change how communications are secured.',
    ],
    ['ea-q', 'D', 'rel', '', 'Quantum computing would change what data centres compute.'],
    ['D', 'ea-energy', 'n22', 'R', 'Data centres run on power generation.'],
    ['I', 'ea-energy', 'n22', 'R', 'Training and running AI models is highly energy-intensive.'],
    ['T', 'ea-cables', 'n22', 'R', 'Communications between continents run through undersea cables.'],
    ['M', 'ea-sense', 'n22', 'C', 'Radars and sensors, depending on the weapons system.'],
    ['S', 'ea-sense', 'n22', 'C', 'Observation satellites carry sensing payloads.'],
    ['ea-robot', 'I', 'n22', 'C', 'Autonomous drones and vehicles use AI.'],
    ['M', 'ea-robot', 'n22', 'C', 'Drones and unmanned vehicles, depending on the system.'],
    [
      'raw',
      'ea-mat',
      'n12',
      '',
      'The critical raw materials that processing and recycling technologies work on.',
    ],
    ['ea-bio', 'ea-health', 'n23', 'O', 'Genomic techniques serve public health.'],
    ['ea-health', 'fin', 'fin', '', ''],
    ['ea-env', 'fin', 'fin', '', ''],
  ];
  /* divergences: where EU texts differ from the cartography */
  const DV = [
    {
      id: 'dv2',
      l: 'LEVELS MIXED',
      full: 'One EU list for components and systems',
      to: ['S3'],
      text: 'The EU list of critical technology areas mixes components and systems in one level. I keep needs, systems and functions apart (kept, 20 Nov).',
    },
  ];

  /* =========================================================================
   GRAPH MODEL
   ========================================================================= */
  const R = { fin: 40, n2: 31, n3: 25, n1: 23, eu: 15, dv: 15 };
  const COLOR = {
    n1: '#bdb4f0',
    n2: '#97e0e8',
    n3: '#e8b77e',
    fin: '#f6d77a',
    eu: '#6f9cf2',
    dv: '#f07a68',
    rel: '#9fbec6',
  };
  const LEVEL = {
    n1: 'Technology need',
    n2: 'Critical system',
    n3: 'Strategic function',
    fin: 'Sovereignty',
    eu: 'Official EU text',
    dv: 'Where an EU text differs',
  };
  /* own: from the systemic cartography (◆) · otherwise named by an EU text; origin drives the Origin filter */
  const nodes = [
    ...N1.map((d) => ({ ...d, lv: 'n1', own: true })),
    ...N2.map((d) => ({ ...d, lv: 'n2', own: true })),
    ...N3.map((d) => ({ ...d, lv: 'n3', own: true })),
    { ...FIN, lv: 'fin', own: true },
    ...EUX.map((d) => ({ ...d, own: false })),
    ...Object.entries(EU).map(([id, e]) => ({ id, l: id, sub: e.sh, full: e.t, lv: 'eu', own: false })),
    ...DV.map((d) => ({ ...d, lv: 'dv', own: true })),
  ];
  nodes.forEach((n) => {
    n.r = R[n.lv];
    n.origin = n.own ? 'mine' : 'eu';
  });
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const LV = (lv) => nodes.filter((n) => n.lv === lv);
  const links = [];
  const addLink = (source, target, ty, own, extra = {}) =>
    links.push({ id: `${source}>${target}`, source, target, ty, own, origin: own ? 'mine' : 'eu', ...extra });
  N1.forEach((a) => N2.forEach((b) => addLink(a.id, b.id, 'n12', true, { note: EX[a.id][b.id] })));
  N22.forEach(([u, p, k]) =>
    addLink(u, p, 'n22', true, { k, note: N22NOTE[`${u}>${p}`] || (u === 'M' ? N22NOTE.M : '') }),
  );
  N23.forEach(([s, f, k, note, ev]) => addLink(s, f, 'n23', true, { k, note, ev }));
  N3.forEach((f) => addLink(f.id, 'fin', 'fin', true));
  N23EU.forEach(([s, f, k, note, ev]) => addLink(s, f, 'n23', false, { k, note, ev }));
  XREL.forEach(([s, t, ty, k, note]) => addLink(s, t, ty, false, { k, note }));
  EUX.forEach((a) => addLink(a.src[0], a.id, 'eu', false));
  Object.entries(EU).forEach(([code, e]) =>
    [...new Set(e.b.map((x) => x[0]))].forEach((t) => addLink(code, t, 'eu', false)),
  );
  DV.forEach((d) => d.to.forEach((t) => addLink(d.id, t, 'dv', true)));
  const linkById = Object.fromEntries(links.map((l) => [l.id, l]));

  /* =========================================================================
   ICONS · the site's line icons and small domain objects
   ========================================================================= */
  const IC = {
    rock: 'M-10 6L-7-5 0-9 8-6 11 3 5 9-6 9Z M-7-5L-1 1 8-6 M-1 1L5 9',
    chip: 'M-7-7H7V7H-7Z M-3-7V-11 M3-7V-11 M-3 7V11 M3 7V11 M-7-3H-11 M-7 3H-11 M7-3H11 M7 3H11',
    gear: 'M0-5.5A5.5 5.5 0 1 1 0 5.5A5.5 5.5 0 1 1 0-5.5 M0-11V-7.5 M0 7.5V11 M-11 0H-7.5 M7.5 0H11 M-7.8-7.8L-5.3-5.3 M5.3 5.3L7.8 7.8 M-7.8 7.8L-5.3 5.3 M5.3-5.3L7.8-7.8',
    code: 'M-11-8H11V8H-11Z M-11-4H11 M-4 0L-7 2.5-4 5 M4 0L7 2.5 4 5',
    headset: 'M-9 4V0A9 9 0 0 1 9 0V4 M-11 2H-7V9H-11Z M7 2H11V9H7Z',
    db: 'M-9-6A9 3.5 0 1 0 9-6A9 3.5 0 1 0-9-6 M-9-6V6A9 3.5 0 0 0 9 6V-6 M-9 0A9 3.5 0 0 0 9 0',
    person: 'M0-9A4 4 0 1 1 0-1A4 4 0 1 1 0-9 M-8 10C-8 2 8 2 8 10',
    shield: 'M0-11L9-7V0C9 6 4 10 0 11-4 10-9 6-9 0V-7Z M-4 0L-1 3 4-3',
    deter: 'M0-11L9-7V0C9 6 4 10 0 11-4 10-9 6-9 0V-7Z M0-4V3 M0 6V6.5',
    radio: 'M0 11V-1 M-4 11H4 M-6-6A8 8 0 0 0 6-6 M-9.5-9A13 13 0 0 0 9.5-9',
    econ: 'M-10 10H10 M-7 10V3 M-2 10V-3 M3 10V0 M8 10V-8',
    bulb: 'M-4 4C-8 1-8-9 0-10 8-9 8 1 4 4V7H-4Z M-3 10H3',
    scale: 'M0-10V10 M-6 10H6 M-9-6H9 M-9-6L-12 2H-6Z M9-6L6 2H12Z',
    rocket: 'M-5 12V-6Q0-18 5-6V12Z M-5 5L-10 13H-5Z M5 5L10 13H5Z M-2 15L0 19 2 15',
    satellite: 'M-5-4H5V4H-5Z M-17-3H-8V3H-17Z M8-3H17V3H8Z M-8 0H-5 M5 0H8 M0-4V-8 M-4-10A4 4 0 0 0 4-10',
    tower: 'M-8 13L0-9 8 13 M-5 6H5 M-3-1H3 M-7-14A10 10 0 0 1 7-14 M-4-12A5 5 0 0 1 4-12',
    rack: 'M-8-13H8V13H-8Z M-5-7H3 M-5-1H3 M-5 5H3',
    ai: 'M-9-9H9V9H-9Z M-5-9V-12 M0-9V-12 M5-9V-12 M-5 9V12 M0 9V12 M5 9V12 M-9-4H-12 M-9 4H-12 M9-4H12 M9 4H12 M-3-2L3-3 0 4Z',
    jet: 'M0-14L2-7V-2L12 4V6L2 3 1.5 9 5 12V13.5L0 12-5 13.5V12L-1.5 9-2 3-12 6V4L-2-2V-7Z',
    target:
      'M0-12A12 12 0 1 1 0 12A12 12 0 1 1 0-12 M0-6A6 6 0 1 1 0 6A6 6 0 1 1 0-6 M0-1.5A1.5 1.5 0 1 1 0 1.5A1.5 1.5 0 1 1 0-1.5',
    warn: 'M0-9L9 7H-9Z M0-3V2 M0 4.5V5',
    plus: 'M0-7V7 M-7 0H7',
    star: 'M0-12L3.5-3.8 12.4-3.8 5.2 1.5 7.9 10 0 4.8-7.9 10-5.2 1.5-12.4-3.8-3.5-3.8Z',
    ingot: 'M-11 6L-7-2H7L11 6Z M-7-2L-4-8H4L7-2 M-4-8V-2 M4-8V-2',
    patent: 'M-7-10H4L8-6V10H-7Z M4-10V-6H8 M-4-4H4 M-4 0H4 M0 5A2.5 2.5 0 1 1 0 5.1',
    atom: 'M-10 0A10 4 0 1 0 10 0A10 4 0 1 0-10 0 M-5-8.7A10 4 60 1 0 5 8.7A10 4 60 1 0-5-8.7 M5-8.7A10 4 120 1 0-5 8.7A10 4 120 1 0 5-8.7 M0-1.2A1.2 1.2 0 1 1 0 1.2A1.2 1.2 0 1 1 0-1.2',
    radar: 'M0 0L9-6 M0-10A10 10 0 1 1-10 0 M0-5A5 5 0 1 1-5 0 M0 0V0.1',
    drone: 'M-4-2H4V2H-4Z M-4-2L-8-6 M4-2L8-6 M-4 2L-8 6 M4 2L8 6 M-11-6H-5 M5-6H11 M-11 6H-5 M5 6H11',
    bolt: 'M2-12L-7 2H0L-2 12 7-2H0Z',
    cable: 'M-12 2C-6-6-2 8 4 0S10-4 12-2 M-12 7C-6-1-2 13 4 5S10 1 12 3 M-9-9H9',
    flask: 'M-3-11H3 M-2-11V-3L-9 9H9L2-3V-11 M-6 4H6',
    dna: 'M-5-11C5-5-5 5 5 11 M5-11C-5-5 5 5-5 11 M-3-7H3 M-3 0H3 M-3 7H3',
    cross: 'M-3-10H3V-3H10V3H3V10H-3V3H-10V-3H-3Z',
    leaf: 'M-9 9C-9-4 0-10 10-10C10 0 4 9-9 9Z M-9 9L3-3',
  };

  /* =========================================================================
   SCENE
   ========================================================================= */
  const svg = d3.select('#graph');
  const defs = svg.append('defs');
  Object.entries(COLOR).forEach(([k, c]) => {
    defs
      .append('marker')
      .attr('id', `ar-${k}`)
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 9)
      .attr('refY', 0)
      .attr('markerWidth', 7)
      .attr('markerHeight', 7)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L9,0L0,4Z')
      .attr('fill', c);
  });
  // No glow behind a mark (DRAWING_SPEC 3b): a blur is cut by its filter region and leaves a square.

  const world = svg.append('g');
  const gBack = world.append('g');
  const gLinks = world.append('g');
  const gNodes = world.append('g');
  const markerFor = { n12: 'n2', n22: 'n2', n23: 'n3', fin: 'fin', eu: 'eu', dv: 'dv', rel: 'rel' };

  const linkSel = gLinks
    .selectAll('g.l')
    .data(links, (d) => d.id)
    .join('g')
    .attr('class', 'l');
  linkSel
    .append('path')
    .attr('class', (d) => `link ${d.ty} ${d.k === 'C' || d.k === 'O' ? (d.ty === 'n22' ? 'c' : 'o') : ''}`)
    .attr('marker-end', (d) => (d.ty === 'rel' ? null : `url(#ar-${markerFor[d.ty]})`));
  linkSel.append('path').attr('class', (d) => `flow ${d.ty}`);
  linkSel
    .append('path')
    .attr('class', 'hit')
    .on('click', (e, d) => {
      e.stopPropagation();
      focusLink(d);
    });

  const nodeSel = gNodes
    .selectAll('g.node')
    .data(nodes, (d) => d.id)
    .join('g')
    .attr('class', (d) => `node ${d.lv}`)
    .attr('tabindex', 0)
    .attr('role', 'button')
    .attr('aria-label', (d) => `${LEVEL[d.lv]}: ${d.full}${d.own ? ', from the systemic cartography' : ''}`);
  nodeSel
    .append('circle')
    .attr('class', 'halo')
    .attr('r', (d) => d.r + 9)
    .attr('fill', (d) => COLOR[d.lv]);
  nodeSel
    .append('circle')
    .attr('class', 'pulse')
    .attr('r', (d) => d.r)
    .attr('stroke', (d) => COLOR[d.lv]);
  nodeSel
    .append('circle')
    .attr('class', 'core')
    .attr('r', (d) => d.r)
    .attr('stroke', (d) => COLOR[d.lv]);
  nodeSel
    .filter((d) => d.lv === 'eu')
    .append('circle')
    .attr('r', 9)
    .attr('fill', 'none')
    .attr('stroke', '#f6d77a')
    .attr('stroke-width', 1.6)
    .attr('stroke-dasharray', '1.2 2.2')
    .attr('opacity', 0.8);
  nodeSel
    .filter((d) => d.lv === 'eu')
    .append('text')
    .attr('class', 'code')
    .attr('y', 3.5)
    .text((d) => d.id);
  nodeSel
    .filter((d) => d.lv !== 'eu')
    .append('path')
    .attr('class', 'ic')
    .attr('d', (d) => IC[d.ic || d.ob || (d.lv === 'fin' ? 'star' : 'warn')])
    .attr(
      'transform',
      (d) => `scale(${d.lv === 'fin' ? 1.5 : d.lv === 'n2' ? 1.25 : d.lv === 'dv' ? 0.8 : 1})`,
    )
    .attr('stroke', (d) => COLOR[d.lv]);
  // ◆ on every element of the systemic cartography
  nodeSel
    .filter((d) => d.own)
    .append('path')
    .attr('class', 'own')
    .attr('d', 'M0-5.5L5.5 0 0 5.5-5.5 0Z')
    .attr('transform', (d) => `translate(${d.r * 0.74},${-d.r * 0.74})${d.r < 20 ? ' scale(.75)' : ''}`);
  // names in sentence case (DEC-108): mono capitals stay for the rings' micro-labels; titles keep their capitals
  const TITLES = {
    AI: 'AI',
    'CHIPS ACT': 'Chips Act',
    'RAW MATERIALS ACT': 'Raw Materials Act',
    'DRAGHI REPORT': 'Draghi report',
    'COURT OF AUDITORS': 'Court of Auditors',
    'STRATEGIC COMPASS': 'Strategic Compass',
    'CER DIRECTIVE': 'CER Directive',
    '5G RISK ASSESSMENT': '5G risk assessment',
  };
  const sentence = (t) => {
    const u = String(t ?? '').trim();
    if (TITLES[u]) return TITLES[u];
    const l = u.toLowerCase();
    return l.charAt(0).toUpperCase() + l.slice(1);
  };
  nodeSel
    .append('text')
    .attr('class', (d) => `lab lv-${d.lv} ${d.lv === 'eu' || d.lv === 'dv' ? 'sm' : ''}`)
    .attr('y', (d) => d.r + 16)
    .attr('fill', (d) => (d.lv === 'dv' ? '#f3a99c' : null))
    .text((d) => sentence(d.lv === 'eu' ? d.sub : d.l));
  nodeSel
    .on('click', (e, d) => {
      e.stopPropagation();
      focusNode(d.id);
    })
    .on('keydown', (e, d) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        focusNode(d.id);
      }
    })
    .on('mouseenter', (e, d) => {
      if (!state.focus) highlight(d.id);
    })
    .on('mouseleave', () => {
      if (!state.focus) highlight(null);
    });

  /* =========================================================================
   LAYOUTS · orbit (force, rings) and funnel (layered columns)
   ========================================================================= */
  const RING = { fin: 0, n3: 210, n2: 400, n1: 590, eu: 860, dv: 860 };
  const FAMILIES = [
    ['n1', 'Needs · N1'],
    ['n2', 'Systems · N2'],
    ['n3', 'Functions · N3'],
    ['fin', 'Sovereignty'],
    ['eu', 'Official EU texts'],
    ['dv', 'Where an EU text differs'],
  ];
  const LINKTYPES = [
    ['n12', 'Needs → systems', 'n1', ''],
    ['n22', 'Systems ↔ systems', 'n2', 'd'],
    ['n23', 'Systems → functions', 'n3', ''],
    ['fin', 'Functions → sovereignty', 'fin', ''],
    ['rel', 'Related (no direction)', 'rel', 'p'],
    ['eu', 'EU text backs an element', 'eu', 'd'],
    ['dv', 'Where an EU text differs', 'dv', 'd'],
  ];
  const ORIGINS = [
    ['mine', '◆ Systemic cartography'],
    ['eu', 'From EU texts'],
  ];
  /* Show-only selection: nothing ticked shows everything; ticked families, elements or link types show only those;
   an origin keeps only what comes from it (plus the ends of its links). */
  const state = {
    view: 'orbit',
    mode: 'orbit',
    sel: { fams: new Set(), nodes: new Set(), links: new Set(), origin: new Set(), withNb: false },
    visN: new Set(),
    visL: new Set(),
    focus: null,
  };
  const sizeW = () => window.innerWidth,
    sizeH = () => window.innerHeight;
  const portrait = () => sizeW() < sizeH() * 0.9;

  /* Orbit homes: each level on its ring; functions sit next to the systems that serve them; the elements EU texts
   name sit on the same ring, between the ones they touch; official texts and divergences on the outer ring, next to
   what they back. Angles in degrees, 0 = east. */
  const ANG = {
    A: -90,
    S: -30,
    T: 30,
    D: 90,
    I: 150,
    M: 210,
    det: -120,
    def: -60,
    com: 0,
    eco: 60,
    dec: 120,
    inn: 180,
  };
  N1.forEach((d, i) => {
    ANG[d.id] = -90 + 360 / 14 + (i * 360) / 7;
  });
  Object.assign(ANG, {
    'ea-int': -38.6,
    'ea-ip': 115.7,
    'ea-mat': -60,
    'ea-cables': 12,
    'ea-q': 60,
    'ea-energy': 120,
    'ea-robot': 170,
    'ea-bio': 190,
    'ea-sense': 240,
    'ea-env': 150,
    'ea-health': 222,
  });
  (function outerAngles() {
    const rad = Math.PI / 180,
      tgt = (id) => links.filter((l) => l.source === id).map((l) => l.target);
    const mean = (ids) => {
      let x = 0,
        y = 0;
      ids.forEach((t) => {
        if (ANG[t] !== undefined) {
          x += Math.cos(ANG[t] * rad);
          y += Math.sin(ANG[t] * rad);
        }
      });
      return Math.hypot(x, y) < 0.3 ? null : Math.atan2(y, x) / rad;
    };
    const outer = nodes
      .filter((n) => n.lv === 'eu')
      .map((n) => ({ n, a: mean(tgt(n.id)) ?? ANG[N1[0].id] - 14 }));
    outer.forEach((o) => {
      ANG[o.n.id] = o.a;
    });
    DV.forEach((d) => {
      const a = mean(d.to);
      outer.push({ n: byId[d.id], a: (a ?? 0) + 8 });
    });
    // keep at least 26° between neighbours on the outer ring
    for (let it = 0; it < 80; it++) {
      outer.sort((p, q) => p.a - q.a);
      outer.forEach((o, i) => {
        const nx = outer[(i + 1) % outer.length];
        let gap = (nx.a - o.a + 360) % 360;
        if (gap < 26) {
          o.a -= (26 - gap) / 2;
          nx.a += (26 - gap) / 2;
        }
      });
    }
    outer.forEach((o) => {
      ANG[o.n.id] = o.a;
    });
  })();
  nodes.forEach((n) => {
    const a = ((ANG[n.id] ?? 0) * Math.PI) / 180,
      r = RING[n.lv];
    n.hx = Math.cos(a) * r;
    n.hy = Math.sin(a) * r;
    n.x = n.hx;
    n.y = n.hy;
  });

  const sim = d3
    .forceSimulation(nodes)
    .force(
      'link',
      d3
        .forceLink(links)
        .id((d) => d.id)
        .distance(160)
        .strength(0.004),
    )
    .force('x', d3.forceX((d) => d.hx).strength(0.2))
    .force('y', d3.forceY((d) => d.hy).strength(0.2))
    .force(
      'collide',
      d3.forceCollide((d) => d.r + 12),
    )
    .alphaDecay(0.06)
    .on('tick', ticked);
  life.add(() => sim.stop());

  /* each level in ring order, so the funnel keeps the orbit's neighbours together */
  const ORDER = { n1: -90, n2: -100, n3: -150 };
  const levelOrder = (lv) =>
    LV(lv).sort((a, b) => ((ANG[a.id] - ORDER[lv] + 360) % 360) - ((ANG[b.id] - ORDER[lv] + 360) % 360));
  function funnelTargets() {
    const P = portrait();
    const cols = { n1: -560, n2: -190, n3: 190, fin: 520 };
    const gap = { n1: 100, n2: 90, n3: 108 };
    const t = {};
    let half = 0;
    ['n1', 'n2', 'n3'].forEach((lv) => {
      const arr = levelOrder(lv);
      half = Math.max(half, ((arr.length - 1) / 2) * gap[lv]);
      arr.forEach((d, i) => {
        t[d.id] = [cols[lv], (i - (arr.length - 1) / 2) * gap[lv]];
      });
    });
    t.fin = [cols.fin, 0];
    // official texts and divergences on a top rail, above the mean position of what they back
    const railY = -(half + 200);
    const eus = nodes
      .filter((n) => n.lv === 'eu')
      .map((n) => ({
        n,
        u: d3.mean(links.filter((l) => l.source.id === n.id).map((l) => (t[l.target.id] || [0])[0])),
      }))
      .sort((a, b) => a.u - b.u);
    const span = 1500,
      nRail = eus.length + DV.length - 1;
    eus.forEach(({ n }, i) => {
      t[n.id] = [-span / 2 + i * (span / nRail), railY];
    });
    DV.forEach((d, i) => {
      t[d.id] = [-span / 2 + (eus.length + i) * (span / nRail), railY];
    });
    if (P)
      Object.keys(t).forEach((k) => {
        const [u, v] = t[k];
        t[k] = [v * 0.82, u * 1.05];
      });
    return t;
  }
  function drawBack() {
    gBack.selectAll('*').remove();
    if (state.mode === 'orbit') {
      [
        ['n3', 'STRATEGIC FUNCTIONS'],
        ['n2', 'CRITICAL SYSTEMS'],
        ['n1', 'TECHNOLOGY NEEDS'],
      ].forEach(([lv, t]) => {
        gBack.append('circle').attr('class', 'ring').attr('r', RING[lv]);
        gBack
          .append('text')
          .attr('class', 'ring-l')
          .attr('y', -RING[lv] - 10)
          .text(t);
      });
      gBack.append('circle').attr('class', 'ring').attr('r', RING.eu).attr('stroke', 'rgba(111,156,242,.16)');
      gBack
        .append('text')
        .attr('class', 'ring-l')
        .attr('y', -RING.eu - 10)
        .attr('fill', 'rgba(185,205,251,.6)')
        .text('OFFICIAL EU TEXTS');
    } else {
      const P = portrait(),
        t = funnelTargets();
      const ext = (arr) => {
        const v = arr.map((d) => t[d.id][P ? 0 : 1]);
        return [d3.min(v) - 60, d3.max(v) + 60];
      };
      const cols = [
        [LV('n1'), `${LV('n1').length} NEEDS`, '#bdb4f0'],
        [LV('n2'), `${LV('n2').length} SYSTEMS`, '#97e0e8'],
        [LV('n3'), `${LV('n3').length} FUNCTIONS`, '#e8b77e'],
        [[FIN], 'SOVEREIGNTY', '#f6d77a'],
      ];
      const pts = cols.map(([arr]) => {
        const u = t[arr[0].id][P ? 1 : 0];
        const [a, b] = arr.length > 1 ? ext(arr) : [-70, 70];
        return [u, a, b];
      });
      const top = pts.map(([u, a]) => (P ? [a, u] : [u, a])),
        bot = pts.map(([u, , b]) => (P ? [b, u] : [u, b])).reverse();
      gBack
        .append('path')
        .attr('class', 'band')
        .attr('d', d3.line().curve(d3.curveMonotoneX)(top.concat(bot).map((p) => p)) + 'Z');
      cols.forEach(([, lbl, c], i) => {
        const [u, a] = pts[i];
        const [x, y] = P ? [a - 70, u + 4] : [u, a - 22];
        gBack
          .append('text')
          .attr('class', 'col-l')
          .attr('x', x)
          .attr('y', y)
          .attr('fill', c)
          .attr('text-anchor', P ? 'end' : 'middle')
          .text(lbl);
      });
      const rail = t.S1;
      gBack
        .append('text')
        .attr('class', 'col-l')
        .attr('fill', '#b9cdfb')
        .attr('x', P ? rail[0] : 0)
        .attr('y', P ? -690 : rail[1] - 48)
        .attr('text-anchor', 'middle')
        .text('OFFICIAL EU TEXTS THAT BACK THE MAP');
    }
  }
  function setMode(m) {
    life.later(() => scaleLabels(d3.zoomTransform(svg.node()).k), 0);
    state.mode = m;
    if (m === 'orbit') {
      nodes.forEach((n) => {
        n.fx = null;
        n.fy = null;
      });
      drawBack();
      placeLabels();
      sim.alpha(0.6).restart();
      life.later(fit, 650);
    } else {
      sim.stop();
      const t = funnelTargets();
      const from = nodes.map((n) => [n.x, n.y]);
      drawBack();
      const tm = d3.timer((el) => {
        const k = d3.easeCubicInOut(Math.min(1, el / 900));
        nodes.forEach((n, i) => {
          const [tx, ty] = t[n.id];
          n.x = from[i][0] + (tx - from[i][0]) * k;
          n.y = from[i][1] + (ty - from[i][1]) * k;
          n.fx = n.x;
          n.fy = n.y;
        });
        ticked();
        if (k >= 1) {
          tm.stop();
          placeLabels();
          fit();
        }
      });
    }
  }

  /* =========================================================================
   DRAW
   ========================================================================= */
  function edgePath(l) {
    const s = l.source,
      t = l.target;
    const dx = t.x - s.x,
      dy = t.y - s.y,
      dist = Math.hypot(dx, dy) || 1,
      ux = dx / dist,
      uy = dy / dist;
    if (state.mode === 'funnel' && (l.ty === 'n12' || l.ty === 'n23' || l.ty === 'fin')) {
      const P = portrait();
      if (P) {
        const y1 = s.y + s.r,
          y2 = t.y - t.r - 8,
          midY = (y1 + y2) / 2;
        return `M${s.x},${y1}C${s.x},${midY} ${t.x},${midY} ${t.x},${y2}`;
      }
      const x1 = s.x + s.r,
        x2 = t.x - t.r - 8,
        mx = (x1 + x2) / 2;
      return `M${x1},${s.y}C${mx},${s.y} ${mx},${t.y} ${x2},${t.y}`;
    }
    if (l.ty === 'n22') {
      const bend = state.mode === 'funnel' ? 0.45 : 0.22;
      const cx = (s.x + t.x) / 2 - uy * dist * bend,
        cy = (s.y + t.y) / 2 + ux * dist * bend;
      const a1 = Math.atan2(cy - s.y, cx - s.x),
        a2 = Math.atan2(t.y - cy, t.x - cx);
      return `M${s.x + Math.cos(a1) * s.r},${s.y + Math.sin(a1) * s.r}Q${cx},${cy} ${t.x - Math.cos(a2) * (t.r + 8)},${t.y - Math.sin(a2) * (t.r + 8)}`;
    }
    return `M${s.x + ux * s.r},${s.y + uy * s.r}L${t.x - ux * (t.r + 8)},${t.y - uy * (t.r + 8)}`;
  }
  let labelF = 1;
  function placeLabels() {
    const P = portrait();
    nodeSel.select('.lab').each(function (d) {
      const fs = (d.lv === 'eu' || d.lv === 'dv' ? 9.5 : 11.5) * labelF,
        el = d3.select(this);
      let x = 0,
        y = d.r + 5 + fs,
        anchor = 'middle';
      if (state.mode === 'orbit' && d.lv !== 'fin') {
        const a = Math.atan2(d.hy, d.hx),
          c = Math.cos(a),
          si = Math.sin(a);
        if (Math.abs(c) > 0.45) {
          anchor = c > 0 ? 'start' : 'end';
          x = (c > 0 ? 1 : -1) * (d.r + 8);
          y = fs * 0.35;
        } else if (si < 0) y = -(d.r + 8);
      } else if (state.mode === 'funnel' && (d.lv === 'eu' || d.lv === 'dv')) {
        const rail = nodes
          .filter((x) => x.lv === 'eu' || x.lv === 'dv')
          .sort((a, b) => (P ? a.fy - b.fy : a.fx - b.fx));
        if (rail.indexOf(d) % 2) y = -(d.r + 8);
      } else if (state.mode === 'funnel' && P && d.lv !== 'fin' && d.lv !== 'eu') {
        const arr = ['n1', 'n2', 'n3'].includes(d.lv) ? levelOrder(d.lv) : null;
        if (arr && arr.findIndex((x2) => x2.id === d.id) % 2) y = -(d.r + 8);
      }
      el.attr('x', x).attr('y', y).style('text-anchor', anchor).style('font-size', `${fs}px`);
    });
  }
  function ticked() {
    linkSel.selectAll('path').attr('d', edgePath);
    nodeSel.attr('transform', (d) => `translate(${d.x},${d.y})`);
  }
  const endId = (x) => (typeof x === 'string' ? x : x.id);
  function selectionVisible() {
    const { fams, nodes: picked, links: types, withNb } = state.sel;
    const visN = new Set(),
      visL = new Set();
    if (!fams.size && !picked.size && !types.size) {
      nodes.forEach((n) => visN.add(n.id));
      links.forEach((l) => visL.add(l.id));
      return [visN, visL];
    }
    const typeOk = (l) => !types.size || types.has(l.ty);
    const S = new Set(picked);
    nodes.forEach((n) => {
      if (fams.has(n.lv)) S.add(n.id);
    });
    if (!S.size) {
      // only link types ticked: those links and their two ends
      links.forEach((l) => {
        if (typeOk(l)) {
          visL.add(l.id);
          S.add(endId(l.source));
          S.add(endId(l.target));
        }
      });
      return [S, visL];
    }
    const base = new Set(S);
    if (withNb)
      links.forEach((l) => {
        if (!typeOk(l)) return;
        const a = endId(l.source),
          b = endId(l.target);
        if (base.has(a)) S.add(b);
        if (base.has(b)) S.add(a);
      });
    // links between ticked elements; with connections, also the links that reach them
    links.forEach((l) => {
      const a = endId(l.source),
        b = endId(l.target);
      if (typeOk(l) && S.has(a) && S.has(b) && (!withNb || base.has(a) || base.has(b))) visL.add(l.id);
    });
    return [S, visL];
  }
  function computeVisible() {
    const [visN, visL] = selectionVisible(),
      { origin } = state.sel;
    if (!origin.size) {
      state.visN = visN;
      state.visL = visL;
      return;
    }
    // origin: keep what comes from it, plus the two ends of its links so they still read
    state.visL = new Set([...visL].filter((id) => origin.has(linkById[id].origin)));
    state.visN = new Set([...visN].filter((id) => origin.has(byId[id].origin)));
    state.visL.forEach((id) => {
      const l = linkById[id];
      state.visN.add(endId(l.source));
      state.visN.add(endId(l.target));
    });
  }
  const nodeVisible = (n) => state.visN.has(n.id);
  const visibleLink = (l) => state.visL.has(l.id);
  function applyLayers() {
    computeVisible();
    nodeSel.classed('hidden', (d) => !nodeVisible(d));
    linkSel.classed('hidden', (l) => !visibleLink(l));
    if (state.focus) refocus();
  }
  const defaultLive = (l) => l.ty === 'n23' || l.ty === 'fin';

  /* =========================================================================
   FOCUS · a node or a link lights its neighbourhood
   ========================================================================= */
  function highlight(id) {
    if (!id) {
      svg.classed('has-focus', false);
      nodeSel.classed('dim', false).classed('focus', false);
      linkSel.select('.link').classed('dim', false).classed('hl', false);
      linkSel.select('.flow').classed('live', defaultLive);
      return;
    }
    const nb = new Set([id]);
    links.forEach((l) => {
      if (!visibleLink(l)) return;
      if (l.source.id === id) nb.add(l.target.id);
      if (l.target.id === id) nb.add(l.source.id);
    });
    svg.classed('has-focus', true);
    nodeSel.classed('dim', (d) => !nb.has(d.id)).classed('focus', (d) => d.id === id);
    const on = (l) => l.source.id === id || l.target.id === id;
    linkSel
      .select('.link')
      .classed('dim', (l) => !on(l))
      .classed('hl', on);
    linkSel.select('.flow').classed('live', on);
  }
  function focusNode(id) {
    state.focus = { node: id };
    highlight(id);
    renderNode(byId[id]);
    zoomTo([id, ...neighbours(id)]);
  }
  function focusLink(l) {
    state.focus = { link: l.id };
    svg.classed('has-focus', true);
    nodeSel
      .classed('dim', (d) => d.id !== l.source.id && d.id !== l.target.id)
      .classed('focus', (d) => d.id === l.source.id || d.id === l.target.id);
    linkSel
      .select('.link')
      .classed('dim', (x) => x.id !== l.id)
      .classed('hl', (x) => x.id === l.id);
    linkSel.select('.flow').classed('live', (x) => x.id === l.id);
    renderLink(l);
    zoomTo([l.source.id, l.target.id]);
  }
  function refocus() {
    if (state.focus?.node) focusNode(state.focus.node);
    else if (state.focus?.link) focusLink(links.find((l) => l.id === state.focus.link));
  }
  function clearFocus() {
    state.focus = null;
    highlight(null);
    closePanel();
  }
  const neighbours = (id) =>
    links
      .filter((l) => visibleLink(l) && (l.source.id === id || l.target.id === id))
      .map((l) => (l.source.id === id ? l.target.id : l.source.id));

  /* =========================================================================
   PANEL
   ========================================================================= */
  const pbody = document.getElementById('pbody'),
    pk = document.getElementById('pk'),
    panel = document.getElementById('panel');
  const item = (id, ds, tag) => {
    const n = byId[id];
    return `<button type="button" class="item" data-go="${n.id}" style="color:${COLOR[n.lv]}"><span class="dot"></span><span class="nm">${esc(n.full)}${n.own ? '<span class="tag mine">◆</span>' : ''}${tag || ''}</span>${ds ? `<span class="ds">${ds}</span>` : ''}</button>`;
  };
  const kindTag = (k, ty) =>
    ty === 'n22'
      ? k === 'R'
        ? '<span class="tag" style="color:#97e0e8">ALWAYS</span>'
        : '<span class="tag" style="color:#8fb0b9">DEPENDS ON THE CASE</span>'
      : k === 'D'
        ? '<span class="tag" style="color:#e8b77e">DIRECT</span>'
        : k === 'O'
          ? '<span class="tag" style="color:#c9a77f">INDIRECT</span>'
          : '';
  const evLine = (ev) => (ev ? `<br><span style="color:#b9cdfb">EU text: “${esc(ev[1])}”</span>` : '');
  /* provenance: an origin chip on every element and link, official passages quoted with their reference,
   and an alert on anything that is not official EU content */
  const originChip = (x) =>
    x.own
      ? '<span class="orig mine">◆ Systemic cartography</span>'
      : '<span class="orig eu">From EU texts</span>';
  const quote = (code, q, where) =>
    `<p class="q">“${esc(q)}”</p><div class="ref">${esc(EU[code].t)} · ${esc(EU[code].ref.split(' · ').pop())} · ${esc(where)} · <a href="${EU[code].url}" target="_blank" rel="noopener">open ↗</a></div>`;
  const READING = 'the Observatory’s reading of the EU passage (21 Nov 2026).';
  const linksOf = (id, ty, dir) =>
    links.filter((l) => l.ty === ty && visibleLink(l) && endId(dir === 'out' ? l.source : l.target) === id);
  const otherEnd = (l, id) => (endId(l.source) === id ? endId(l.target) : endId(l.source));
  function euFor(id) {
    let h = '';
    Object.entries(EU).forEach(([code, e]) =>
      e.b
        .filter((b) => b[0] === id)
        .forEach((b) => {
          h += quote(code, b[1], b[2]);
        }),
    );
    return h;
  }
  function open(k, color, html, silent = false) {
    pk.textContent = k;
    pk.style.color = color;
    pbody.innerHTML = html;
    if (!silent) {
      panel.classList.remove('closed');
      root.classList.add('panel-open');
      if (sizeW() <= 700 && typeof toggleFilters === 'function') toggleFilters(false);
    }
    pbody.scrollTop = 0;
  }
  function closePanel() {
    panel.classList.add('closed');
    root.classList.remove('panel-open');
  }
  /* the links of an element, grouped by kind; each item says how, and quotes its EU passage when there is one */
  function linkSections(n) {
    let h = '';
    const sec = (title, arr, ds) => {
      if (arr.length) h += `<h3><span>${title} · ${arr.length}</span></h3>${arr.map(ds).join('')}`;
    };
    const how = (l) => (l.note ? `<i>${esc(l.note)}</i>` : '') + evLine(l.ev);
    sec('Feeds', linksOf(n.id, 'n12', 'out'), (l) => item(otherEnd(l, n.id), how(l)));
    sec('Needs', linksOf(n.id, 'n12', 'in'), (l) => item(otherEnd(l, n.id), how(l)));
    sec('Depends on', linksOf(n.id, 'n22', 'out'), (l) =>
      item(otherEnd(l, n.id), how(l), kindTag(l.k, 'n22')),
    );
    sec('Used by', linksOf(n.id, 'n22', 'in'), (l) => item(otherEnd(l, n.id), how(l), kindTag(l.k, 'n22')));
    sec('Supports · functions', linksOf(n.id, 'n23', 'out'), (l) =>
      item(otherEnd(l, n.id), how(l), kindTag(l.k, 'n23')),
    );
    sec('Supported by', linksOf(n.id, 'n23', 'in'), (l) =>
      item(otherEnd(l, n.id), how(l), kindTag(l.k, 'n23')),
    );
    sec(
      'Related',
      links.filter(
        (l) => l.ty === 'rel' && visibleLink(l) && (endId(l.source) === n.id || endId(l.target) === n.id),
      ),
      (l) => item(otherEnd(l, n.id), how(l)),
    );
    sec('Serves', linksOf(n.id, 'fin', 'out'), (l) => item(otherEnd(l, n.id)));
    sec('Functions it keeps running', linksOf(n.id, 'fin', 'in'), (l) => item(otherEnd(l, n.id)));
    return h;
  }
  const OPEN_Q = {
    eco: 'almost every technology contributes to the economy',
    inn: 'innovation is a cross-cutting dynamic rather than an operational function',
  };
  function renderNode(n) {
    let h = `<h2>${esc(n.full)}</h2>`;
    if (n.lv === 'eu') {
      const e = EU[n.id];
      const backs = [
        ...e.b.map(([t, q, w]) => item(t, `<i>“${esc(q)}”</i> · ${esc(w)}`)),
        ...links
          .filter((l) => l.ty === 'n23' && l.ev && l.ev[0] === n.id)
          .map((l) =>
            item(
              endId(l.source),
              `→ ${esc(byId[endId(l.target)].full)} · <i>“${esc(l.ev[1])}”</i> · ${esc(l.ev[2])}`,
            ),
          ),
        ...EUX.filter((a) => a.src[0] === n.id).map((a) =>
          item(a.id, `<i>“${esc(a.src[1])}”</i> · ${esc(a.src[2])}`),
        ),
      ];
      h = `<h2>${esc(e.t)}</h2><span class="orig eu">Official EU text</span><p class="fr">${esc(e.ref)}</p><p><a href="${e.url}" target="_blank" rel="noopener" style="color:#b9cdfb">Open the official text ↗</a></p>`;
      h += `<h3><span>In the map · ${backs.length}</span></h3>${backs.join('')}`;
      h += pw(
        PW,
        'The passages are quoted from the official text. Which element or link each one backs is the Observatory’s matching.',
      );
      DV.filter((d) => d.to.includes(n.id)).forEach((d) => {
        h += `<div class="dvbox"><b>DIVERGENCE</b>${esc(d.text)}</div>`;
      });
    } else if (n.lv === 'dv') {
      h += `${originChip(n)}<div class="dvbox"><b>DIVERGENCE</b>${esc(n.text)}</div>${pw(PW, 'Position of the Observatory on where an EU text differs from the cartography.')}<h3><span>Linked to</span></h3>${n.to.map((t) => item(t)).join('')}`;
    } else if (!n.own) {
      // an element an EU text names: the passage first, then how it joins the map
      h += originChip(n) + (n.text ? `<p>${esc(n.text)}</p>` : '') + quote(n.src[0], n.src[1], n.src[2]);
      h +=
        pw(
          PW,
          `${n.text ? 'The definition is the Observatory’s; the passage is the EU’s. ' : ''}${esc(n.why)} Where it sits in the map and how it links: ${READING}`,
        ) + linkSections(n);
    } else {
      h += originChip(n);
      if (n.lv === 'n1') {
        h += `<p>A technology need: what a system needs to run.${n.id === 'data' ? ' Data needed to run a system, not the data it produces (rule of the cartography).' : ''}${n.id === 'comp' ? ' A component is built into equipment: a microprocessor is not a flight computer.' : ''}</p>`;
        h += pw(
          PW,
          'This need and the cells of its links to the systems come from the cartography’s N1 → N2 table (revised version), translated from French. Links to elements EU texts name are the Observatory’s reading of those texts.',
        );
      } else if (n.lv === 'n2') {
        h += `<p><b style="color:#97e0e8">What it does ·</b> <i>${esc(n.cap)}</i></p>`;
        h += pw(
          PW,
          'This system, what it does and its ◆ links come from the cartography’s tables (N1 → N2 revised; systems ↔ systems matrix; N2 → N3 of 9 Nov), translated from French. Links to elements EU texts name are the Observatory’s reading of those texts.',
        );
      } else if (n.lv === 'n3') {
        const ownRel = links.filter((l) => l.ty === 'n23' && l.own && endId(l.target) === n.id);
        h += `<p>${esc(n.text)}</p>`;
        h += pw(
          PW,
          `This function comes from the systemic cartography; its definition is the Observatory’s, worded from the cartography’s tables. The ◆ systems below come from the cartography’s N2 → N3 table of 9 Nov 2026 (09:13).${ownRel.length ? '' : ` No system serves it in that table: the working session of 9 Nov noted that ${OPEN_Q[n.id] || 'the relation was not established'}, and left the question open. The relations below come from EU passages that single them out; each is ${READING}`}`,
        );
      } else if (n.lv === 'fin') {
        h += `<p>${esc(n.text)}</p><h3><span>Finality of the cartography</span></h3><p><i>${esc(n.finality)}</i></p>`;
        h += pw(
          PW,
          'The Observatory’s definition of sovereignty and the finality of its cartography (backbone), not an EU definition.',
        );
      }
      h += linkSections(n);
    }
    const eu = n.lv !== 'eu' && n.lv !== 'dv' ? euFor(n.id) : '';
    if (eu) h += `<h3><span>Official EU texts · back it</span></h3>${eu}`;
    open(LEVEL[n.lv], COLOR[n.lv], h);
  }
  const TYPE_NAME = {
    n12: 'Need → system',
    n22: 'System depends on system',
    n23: 'System → function',
    fin: 'Function → sovereignty',
    rel: 'Related elements',
    eu: 'EU text backs an element',
    dv: 'Where an EU text differs',
  };
  const MINE_LINK = {
    n12: 'Cell of the cartography’s N1 → N2 table (revised version), translated from French.',
    n22: 'The cartography’s systems ↔ systems matrix. Always: a lasting dependency · depends on the case: on the design, the mission or the stage of life.',
    n23: 'Relation from the cartography’s N2 → N3 table of 9 Nov 2026 (09:13). Direct: the system itself does it · indirect: through other systems or uses.',
    fin: "The cartography: the functions are what Europe's sovereignty keeps running.",
    dv: 'Position of the Observatory on where an EU text differs from the cartography.',
  };
  function renderLink(l) {
    const s = l.source,
      t = l.target,
      named = [s, t].find((e) => e.src); // the element an EU text names, if any
    let h = `<h2>${esc(s.full)} → ${esc(t.full)}</h2>${l.ty === 'eu' ? '<span class="orig eu">Official EU text</span>' : originChip(l)}`;
    if ((l.ty === 'n12' || l.ty === 'rel') && l.note) h += `<p><i>${esc(l.note)}</i></p>`;
    if (l.ty === 'n22')
      h += `<p>${esc(s.full)} uses a capability of ${esc(t.full)}. ${kindTag(l.k, 'n22')}</p>${l.note ? `<p><i>${esc(l.note)}</i></p>` : ''}`;
    if (l.ty === 'n23')
      h += `<p>${kindTag(l.k, 'n23')}</p><p><b style="color:#e8b77e">How ·</b> <i>${esc(l.note)}</i></p>`;
    if (l.ty === 'fin') h += `<p>Keeping this function running is part of Europe's sovereignty.</p>`;
    if (l.ty === 'dv') h += `<div class="dvbox"><b>DIVERGENCE</b>${esc(s.text)}</div>`;
    // the official passage behind the link
    if (l.ty === 'eu') {
      const b = EU[s.id].b.filter((y) => y[0] === t.id);
      h += b.length
        ? b.map(([, q, w]) => quote(s.id, q, w)).join('')
        : t.src
          ? quote(t.src[0], t.src[1], t.src[2])
          : '';
    } else if (l.ev) h += quote(l.ev[0], l.ev[1], l.ev[2]);
    else if (named) h += quote(named.src[0], named.src[1], named.src[2]);
    h += pw(
      PW,
      l.ty === 'eu'
        ? 'The passage is quoted from the official text. Which element it backs is the Observatory’s matching.'
        : l.own
          ? MINE_LINK[l.ty]
          : `The relation and how it works: ${READING}`,
    );
    h += `<h3><span>Ends</span></h3>${item(s.id)}${item(t.id)}`;
    open(TYPE_NAME[l.ty], COLOR[l.ty === 'n12' ? 'n1' : markerFor[l.ty]], h);
  }
  function renderIntro(silent = false) {
    const c = (lv) => LV(lv).length,
      own = (lv) => LV(lv).filter((n) => n.own).length;
    open(
      'How to read the map',
      '#97e0e8',
      `<h2>Three rings around one centre</h2>
    <ul class="carto-list">
      <li><b style="color:#bdb4f0">Outer ring</b><span>Technology needs: what a system needs to run</span></li>
      <li><b style="color:#97e0e8">Middle ring</b><span>Critical systems: space, communications, data centres, AI, weapons</span></li>
      <li><b style="color:#e8b77e">Inner ring</b><span>Strategic functions Europe must keep running</span></li>
      <li><b style="color:#f6d77a">Centre</b><span>Europe’s sovereignty</span></li>
      <li><b style="color:#b9cdfb">Small blue dots</b><span>The official EU texts that back the map</span></li>
      <li><b style="color:#f3a99c">Red</b><span>Where an EU text differs from the cartography</span></li>
    </ul>
    <div class="carto-facts">${factsHtml([
      { value: String(c('n1')), label: `Needs · ◆ ${own('n1')} from the cartography`, colour: '#bdb4f0' },
      { value: String(c('n2')), label: `Systems · ◆ ${own('n2')} from the cartography`, colour: '#97e0e8' },
      { value: String(c('n3')), label: `Functions · ◆ ${own('n3')} from the cartography`, colour: '#e8b77e' },
    ])}</div>
    <div class="hint"><kbd style="color:#f6d77a">◆</kbd><span>From the systemic cartography</span></div>
    <div class="hint"><kbd>NO ◆</kbd><span>Named by an EU text</span></div>
    <div class="hint"><kbd>ORIGIN</kbd><span>Filters show one or the other</span></div>
    <div class="hint"><kbd>TAP</kbd><span>A circle or a line: what it is, why it is there, its source</span></div>
    <div class="hint"><kbd>SOLID</kbd><span>Direct: always</span></div>
    <div class="hint"><kbd>DASHED</kbd><span>Indirect: depends on the case</span></div>
    <div class="hint"><kbd>DOTTED</kbd><span>Related</span></div>
    <div class="hint"><kbd>ZOOM</kbd><span>Pinch or scroll</span></div>
    <div class="hint"><kbd>MOVE</kbd><span>Drag</span></div>
    <div class="hint"><kbd>RINGS</kbd><span>The whole system</span></div>
    <div class="hint"><kbd>FLOW</kbd><span>Needs → systems → functions, left to right</span></div>
    <div class="hint"><kbd>TABLES</kbd><span>The two mapping tables</span></div>
    ${pw(PW, 'Boxes like this one flag personal work: content that is not official EU text. EU passages are quoted with their reference and a link to the official text.')}
    <details class="carto-fold"><summary>Where the links come from</summary><ul class="carto-list">
      <li>◆ Needs → systems: the revised mapping table, every cell</li>
      <li>◆ Systems → systems: the dependency matrix</li>
      <li>◆ Systems → functions: the table of 9 Nov (09:13), the latest version</li>
      <li>The other elements and links: EU texts</li>
      <li>Where they sit and how they link: the Observatory’s reading</li>
      <li>Tables translated from French</li>
    </ul></details>`,
      silent,
    );
  }
  pbody.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) {
      setView(state.mode);
      focusNode(b.dataset.go);
    }
  });
  document.getElementById('pclose').onclick = () => {
    closePanel();
    if (state.focus) {
      state.focus = null;
      highlight(null);
    }
  };
  document.getElementById('howbtn').onclick = () => {
    state.focus = null;
    highlight(null);
    renderIntro();
  };
  document.getElementById('zinfo').onclick = () => {
    if (!panel.classList.contains('closed') && !state.focus) {
      closePanel();
      return;
    }
    state.focus = null;
    highlight(null);
    renderIntro();
  };

  /* =========================================================================
   TABLES VIEW · the two mapping tables, synced with the graph
   ========================================================================= */
  const MK = '<span style="color:#f6d77a"> ◆</span>';
  function renderTables() {
    let h = `<h2>Needs → systems · what each system needs to run</h2><p class="sub">The cartography’s table, every cell, translated from French. Tap a cell to light the link in the graph.</p>${pw(PW, 'Every cell of this table is the Observatory’s own mapping work, not EU content.')}`;
    h += `<table class="m"><thead><tr><th></th>${N2.map((s) => `<th>${esc(s.full)}${MK}</th>`).join('')}</tr></thead><tbody>`;
    N1.forEach((a) => {
      h += `<tr><th>${esc(a.full)}${MK}</th>${N2.map((s) => `<td><button type="button" data-l="${a.id}>${s.id}">${esc(EX[a.id][s.id])}</button></td>`).join('')}</tr>`;
    });
    // systems with at least one function, and every function, in ring order
    const rows = levelOrder('n2').filter((s) =>
        links.some((l) => l.ty === 'n23' && endId(l.source) === s.id),
      ),
      cols = levelOrder('n3');
    h += `</tbody></table><h2 style="color:#e8b77e">Systems → functions · which functions each system keeps running</h2><p class="sub">● direct, ○ indirect. <span style="color:#f6d77a">◆</span> the cartography’s table of 9 Nov (09:13); the other cells are relations EU texts single out, with the text cited. Tap a cell to light the link.</p>`;
    h += pw(
      PW,
      '◆ cells: the Observatory’s own mapping work. Other cells: relations the Observatory read from EU passages. Only the quoted passages are official EU content; open a cell to read them.',
    );
    h += `<table class="m"><thead><tr><th></th>${cols.map((f) => `<th class="n3c">${esc(f.full)}${f.own ? MK : ''}</th>`).join('')}</tr></thead><tbody>`;
    rows.forEach((s) => {
      h += `<tr><th class="n2r">${esc(s.full)}${s.own ? MK : ''}</th>${cols
        .map((f) => {
          const l = linkById[`${s.id}>${f.id}`];
          if (l && l.ty === 'n23')
            return `<td><button type="button" class="${l.k === 'D' ? 'd' : 'o'}" data-l="${l.id}">${l.k === 'D' ? '● DIRECT' : '○ INDIRECT'}${l.own ? '<span class="mk">◆</span>' : ''}<small>${esc(l.note)}${l.ev ? ' · EU text' : ''}</small></button></td>`;
          return '<td><button type="button" class="x" tabindex="-1" aria-hidden="true">—</button></td>';
        })
        .join('')}</tr>`;
    });
    h += `</tbody></table>`;
    document.getElementById('tables').innerHTML = h;
  }
  document.getElementById('tables').addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]');
    if (!b) return;
    const lk = links.find((x) => x.id === b.dataset.l);
    if (lk && !visibleLink(lk)) {
      state.sel.nodes.add(lk.source.id);
      state.sel.nodes.add(lk.target.id);
      if (state.sel.links.size) state.sel.links.add(lk.ty);
      applyLayers();
      renderFilters();
    }
    const l = links.find((x) => x.id === b.dataset.l);
    setView(state.mode);
    focusLink(l);
  });

  /* =========================================================================
   ZOOM · wheel, drag, pinch
   ========================================================================= */
  const zoom = d3
    .zoom()
    .scaleExtent([0.15, 5])
    .on('zoom', (e) => {
      world.attr('transform', e.transform);
      // the labels change size only while zoomed out (k under 1): a pan, or a zoom above 1, leaves them as they are
      if (1 / Math.min(1, Math.max(e.transform.k, 0.55)) !== labelF) scaleLabels(e.transform.k);
    });
  function scaleLabels(k) {
    labelF = 1 / Math.min(1, Math.max(k, 0.55));
    placeLabels();
    gBack.selectAll('.ring-l, .col-l').style('font-size', `${11.5 * labelF}px`);
  }
  svg
    .call(zoom)
    .on('dblclick.zoom', null)
    .on('dblclick.whole', () => fit());
  svg.on('click', (e) => {
    if (e.target === svg.node()) clearFocus();
  });
  const panelOpen = () => !panel.classList.contains('closed');
  function frame() {
    // the area left free by the HUD and the panel
    const W = sizeW(),
      H = sizeH(),
      small = W <= 700;
    const fOpen = !document.getElementById('filters').classList.contains('closed');
    const tb = cardBottom(root);
    // inside the cell: under the question card and the controls, above the legend, beside the open panels
    const cb = root.querySelector('.controls').getBoundingClientRect().bottom;
    // Smaller windows (22 Nov): up to 1180 px the stylesheet stacks the legend in a column at the left, above the
    // zoom bar; the graph, round, then gives the legend its width instead of its height.
    const legend = root.querySelector('.legend'),
      lg = legend.getBoundingClientRect(),
      side = !small && getComputedStyle(legend).flexDirection === 'column';
    const top = small ? cb + 12 : Math.max(tb, cb) + 16,
      bottom = small
        ? panelOpen()
          ? H * 0.58
          : fOpen
            ? H * 0.64
            : 70
        : 22 + 14 + (side ? root.querySelector('.zoom').getBoundingClientRect().height : lg.height) + 16;
    const right = !small && panelOpen() ? 412 : 40;
    const left = !small && fOpen ? 372 : side ? lg.right + 16 : 40;
    return { x0: left, y0: top, x1: W - right, y1: H - bottom };
  }
  function zoomBox(pts, pad = 50, maxK = 1.6, instant = false, ms = 750) {
    const f = frame();
    const xs = pts.map((p) => p[0]),
      ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [
      d3.min(xs) - pad,
      d3.max(xs) + pad,
      d3.min(ys) - pad - 10,
      d3.max(ys) + pad + 20,
    ];
    const k = Math.min(maxK, (f.x1 - f.x0) / (x1 - x0), (f.y1 - f.y0) / Math.max(60, y1 - y0));
    const tx = (f.x0 + f.x1) / 2 - (k * (x0 + x1)) / 2,
      ty = (f.y0 + f.y1) / 2 - (k * (y0 + y1)) / 2;
    const tr = d3.zoomIdentity.translate(tx, ty).scale(k);
    if (instant) svg.call(zoom.transform, tr);
    else svg.transition().duration(ms).call(zoom.transform, tr);
  }
  function fit(instant = false, ms = 750) {
    zoomBox(
      nodes
        .filter((n) => !d3.select(nodeSel.nodes()[nodes.indexOf(n)]).classed('hidden'))
        .map((n) => [n.x, n.y]),
      80,
      1,
      instant === true,
      typeof ms === 'number' ? ms : 750,
    );
  }
  function zoomTo(ids) {
    zoomBox(
      ids.map((id) => [byId[id].x, byId[id].y]),
      70,
      1.5,
    );
  }
  document.getElementById('zin').onclick = () => svg.transition().duration(300).call(zoom.scaleBy, 1.35);
  document.getElementById('zout').onclick = () =>
    svg
      .transition()
      .duration(300)
      .call(zoom.scaleBy, 1 / 1.35);
  document.getElementById('zfit').onclick = fit;
  // #zfull carries data-fullscreen: useEngine wires it, as on every block

  /* drag a node to pull the graph (orbit view) */
  nodeSel.call(
    d3
      .drag()
      .on('start', (e, d) => {
        if (state.mode !== 'orbit') return;
        if (!e.active) sim.alphaTarget(0.2).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (e, d) => {
        if (state.mode !== 'orbit') return;
        d.fx = e.x;
        d.fy = e.y;
      })
      .on('end', (e, d) => {
        if (state.mode !== 'orbit') return;
        if (!e.active) sim.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      }),
  );

  /* =========================================================================
   CONTROLS
   ========================================================================= */
  function setView(v) {
    state.view = v;
    root
      .querySelectorAll('[data-view]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
    document.getElementById('tables').classList.toggle('closed', v !== 'tables');
    if (v === 'tables') {
      renderTables();
      return;
    }
    if (v !== state.mode) setMode(v);
  }
  root.querySelectorAll('[data-view]').forEach((b) => {
    b.onclick = () => setView(b.dataset.view);
  });
  /* =========================================================================
   FILTERS · families, single elements and link types
   ========================================================================= */
  const fbody = document.getElementById('fbody'),
    filters = document.getElementById('filters'),
    fbtn = document.getElementById('fbtn');
  const sel = state.sel;
  const setSel = (fams, nodeIds, types, origin = []) => {
    sel.fams = new Set(fams);
    sel.nodes = new Set(nodeIds);
    sel.links = new Set(types);
    sel.origin = new Set(origin);
  };
  const PRESETS = {
    all: ['Everything', () => setSel([], [], [])],
    mine: ['◆ Cartography only', () => setSel([], [], [], ['mine'])],
    t1: ['Table N1 → N2', () => setSel([], [], ['n12'], ['mine'])],
    t2: ['Systems → functions', () => setSel([], [], ['n23'])],
  };
  const openFam = new Set();
  function renderFilters() {
    const any = sel.fams.size + sel.nodes.size + sel.links.size + sel.origin.size;
    let h =
      `<p class="fhint">Tick what you want to see: only that stays. <b>${any ? `${state.visN.size} elements · ${state.visL.size} links shown` : 'Nothing ticked: everything is shown.'}</b></p>` +
      `<div class="frow"><label style="color:#f6d77a"><input type="checkbox" id="withnb" ${sel.withNb ? 'checked' : ''}><span style="color:#e4f2f5">Also show what they connect to</span></label><button type="button" class="clear" data-preset="all">Clear</button></div>` +
      `<div class="presets">${Object.entries(PRESETS)
        .filter(([k]) => k !== 'all')
        .map(([k, [t]]) => `<button type="button" data-preset="${k}">${t}</button>`)
        .join('')}</div><h3>Origin</h3>`;
    ORIGINS.forEach(([k, label]) => {
      const n = nodes.filter((x) => x.origin === k).length;
      h += `<div class="frow"><label style="color:${k === 'mine' ? '#f6d77a' : '#b9cdfb'}"><input type="checkbox" data-ori="${k}" ${sel.origin.has(k) ? 'checked' : ''}><span style="color:#e4f2f5">${label}</span><em>${n}</em></label></div>`;
    });
    h += '<h3>Elements</h3>';
    FAMILIES.forEach(([k, label]) => {
      const mem = nodes.filter((n) => n.lv === k),
        whole = sel.fams.has(k),
        some = mem.filter((n) => sel.nodes.has(n.id)).length;
      h +=
        `<div class="frow"><label style="color:${COLOR[k]}"><input type="checkbox" data-fam="${k}" ${whole ? 'checked' : ''}><span class="dot"></span><span style="color:#e4f2f5">${label}</span><em>${whole ? 'all' : some ? `${some}/${mem.length}` : mem.length}</em></label>` +
        `<button type="button" class="more" data-more="${k}" aria-expanded="${openFam.has(k)}" aria-label="Choose single elements" data-tip="Single elements" data-tip-note="Show or hide each element of this level">${iconSvg('further', 'carto-ico more-ico')}</button></div>` +
        `<div class="mem ${openFam.has(k) ? 'open' : ''}">${mem.map((n) => `<label><input type="checkbox" data-node="${n.id}" ${whole || sel.nodes.has(n.id) ? 'checked' : ''} ${whole ? 'disabled' : ''}>${esc(n.full)}${n.own ? '<span style="color:#f6d77a">◆</span>' : ''}</label>`).join('')}</div>`;
    });
    h += '<h3>Links</h3>';
    LINKTYPES.forEach(([k, label, c, st]) => {
      const n = links.filter((l) => l.ty === k).length;
      h += `<div class="frow"><label style="color:${COLOR[c]}"><input type="checkbox" data-lnk="${k}" ${sel.links.has(k) ? 'checked' : ''}><i class="ln ${st}"></i><span style="color:#e4f2f5">${label}</span><em>${n}</em></label></div>`;
    });
    fbody.innerHTML = h;
    document.getElementById('fcount').textContent = any ? String(any) : '';
  }
  let fitT;
  const refit = () => {
    clearTimeout(fitT);
    fitT = life.later(fit, 120);
  };
  fbody.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'withnb') sel.withNb = t.checked;
    if (t.dataset.ori) {
      if (t.checked) sel.origin.add(t.dataset.ori);
      else sel.origin.delete(t.dataset.ori);
    }
    if (t.dataset.fam) {
      if (t.checked) sel.fams.add(t.dataset.fam);
      else sel.fams.delete(t.dataset.fam);
    }
    if (t.dataset.lnk) {
      if (t.checked) sel.links.add(t.dataset.lnk);
      else sel.links.delete(t.dataset.lnk);
    }
    if (t.dataset.node) {
      if (t.checked) sel.nodes.add(t.dataset.node);
      else sel.nodes.delete(t.dataset.node);
    }
    applyLayers();
    renderFilters();
    refit();
  });
  fbody.addEventListener('click', (e) => {
    const pr = e.target.closest('[data-preset]');
    if (pr) {
      PRESETS[pr.dataset.preset][1]();
      applyLayers();
      renderFilters();
      refit();
      return;
    }
    const mo = e.target.closest('[data-more]');
    if (mo) {
      const k = mo.dataset.more;
      if (openFam.has(k)) openFam.delete(k);
      else openFam.add(k);
      renderFilters();
    }
  });
  function toggleFilters(open) {
    filters.classList.toggle('closed', !open);
    fbtn.setAttribute('aria-expanded', String(open));
    if (open && sizeW() <= 700) closePanel();
  }
  fbtn.onclick = () => toggleFilters(filters.classList.contains('closed'));
  document.getElementById('fclose').onclick = () => toggleFilters(false);
  renderFilters();
  life.on(document, 'keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.view === 'tables') setView(state.mode);
      else {
        clearFocus();
        // the default view is one action away (DEC-055): Escape, a double click, or the Whole map button
        fit();
      }
    }
  });
  let rt;
  // the question card folds or unfolds: the graph eases into its new room with the card (DEC-108)
  life.on(window, 'carto:reframe', () => {
    if (state.mode === 'funnel') setMode('funnel');
    else fit(false, FOLD_MS);
  });
  life.on(window, 'resize', () => {
    clearTimeout(rt);
    rt = life.later(() => {
      if (state.mode === 'funnel') setMode('funnel');
      else fit();
    }, 200);
  });

  const LEVEL_FACT = {
    n1: ['technology needs', '#bdb4f0'],
    n2: ['critical systems', '#97e0e8'],
    n3: ['strategic functions', '#e8b77e'],
  };
  document.getElementById('facts').innerHTML = factsHtml(
    ['n1', 'n2', 'n3'].map((lv) => ({
      value: String(LV(lv).length),
      label: `${LEVEL_FACT[lv][0]} · ◆ ${LV(lv).filter((n) => n.own).length} from the cartography`,
      colour: LEVEL_FACT[lv][1],
      note: `The colour of the ring in the map · ◆ marks the elements of the systemic cartography`,
    })),
  );
  /* start: orbit view, intro panel (closed on small screens until asked) */
  drawBack();
  applyLayers();
  ticked();
  highlight(null);
  fit(true);
  closePanel();
  renderIntro(true);
  fit(true);
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.get('view') === 'funnel') setView('funnel');
  else if (hp.get('view') === 'tables') setView('tables');
  if (hp.get('focus') && byId[hp.get('focus')]) life.later(() => focusNode(hp.get('focus')), 1600);
  life.later(() => {
    if (state.mode === 'orbit') fit();
  }, 1400);
}
