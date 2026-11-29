// Block 3 of the cartography, Independence test: two suppliers' paths to Europe on a turning globe, and where they meet
// (source: evaluation/project/cartography/BLOCK3.html; Europe's trade per product: products.json).
// Phase 1 port (22 Nov 2026): the standalone page's own script, run inside the site with its content unchanged. It
// is scoped to its page (`root`), and every listener, timer and frame it leaves outside its elements goes through
// `life`, so leaving the page stops it. Plain JavaScript, as on the page; d3 comes from `libraries.ts`.
import PROD from './products.json';

// The browser and library globals this script reads (ESLint lints plain JavaScript without browser globals).
/* global Event, URLSearchParams, clearTimeout, d3, devicePixelRatio, document, fetch, innerWidth, location, matchMedia, performance, topojson, window */

import { cardBottom } from '../frame';
import { FOLD_MS } from '../kit/flip';
import { factsHtml } from '../kit/facts';
import { flagHref, flagHtml } from '../kit/flags';
import { SAY, measuredHtml } from '../kit/formula';
import { iconSvg } from '../kit/icons';
import { elementHtml } from '../kit/images';
import { esc, pw, PW } from '../kit/html';
import { PERSONAL } from '../../origin';

export function mountIndependenceTest(root, life) {
  const SRC = {
    S1: [
      'European Economic Security Strategy, JOIN(2023) 20',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52023JC0020',
    ],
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
    S7: [
      'EU coordinated risk assessment of 5G networks',
      'https://ec.europa.eu/newsroom/dae/redirection/document/62132',
    ],
    S8: [
      'EU strategic dependencies, second in-depth reviews, SWD(2022) 41',
      'https://data.consilium.europa.eu/doc/document/ST-6506-2022-INIT/en/pdf',
    ],
    S10: [
      "The EU's strategy for microchips, ECA SR 12/2025",
      'https://www.eca.europa.eu/ECAPublications/SR-2025-12/SR-2025-12_EN.pdf',
    ],
    S12: [
      'European Defence Industrial Strategy, JOIN(2024) 10',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52024JC0010',
    ],
    S15: [
      'NIS2 Directive (EU) 2022/2555',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32022L2555',
    ],
    S16: [
      'Data Act, Reg. (EU) 2023/2854',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023R2854',
    ],
    ISS: [
      'Beijing’s critical raw material weapon, Chaillot Paper 189, EU Institute for Security Studies, May 2026',
      'https://www.iss.europa.eu/sites/default/files/2026-05/CP_189_0.pdf',
    ],
  };
  /* Sites on the map. fact: an official passage, with its source; ill: the place is chosen to illustrate the case. */
  /* Sites on the map. data: a figure from the Observatory's datasets (Eurostat Comext, Europe's imports from outside
   the EU, 2025); fact: a qualitative EU passage; ill: the place is chosen to illustrate the case. */
  const SITES = {
    eu: { p: null, cc: null, lp: 'l', n: 'Europe', sub: 'the buyer', ll: [4.35, 50.85], st: 'buyer' },
    drc: {
      p: '8105',
      cc: 'CD',
      lp: 'r',
      n: 'Mine · DR Congo',
      sub: 'illustration',
      ll: [25.47, -10.71],
      st: 'mine',
      ill: 'The two mines are the example of the cartography; their places are chosen to illustrate.',
    },
    idn: {
      p: '8105',
      cc: 'ID',
      lp: 'b',
      n: 'Mine · Indonesia',
      sub: 'illustration',
      ll: [122.2, -2.8],
      st: 'mine',
      ill: 'The two mines are the example of the cartography; their places are chosen to illustrate.',
    },
    cnco: {
      p: '2822',
      cc: 'CN',
      lp: 'l',
      n: 'Refinery · China',
      sub: '71% of Europe’s cobalt oxides (2025)',
      ll: [120.2, 30.3],
      st: 'ref',
      data: 'Cobalt oxides and hydroxides (2822), Europe’s imports from outside the EU, 2025: China 71% by value and by weight, then the United Kingdom 21%.',
      ill: 'One refinery shared by both suppliers is the example of the cartography; its place in China is chosen to illustrate.',
    },
    cnga1: {
      p: '81129289',
      cc: 'CN',
      lp: 'r',
      n: 'Gallium plant A · China',
      sub: 'producer A',
      ll: [117.0, 36.6],
      st: 'ref',
      data: 'Unwrought gallium (81129289), Europe’s imports from outside the EU, 2025: China 77% by value and by weight, then Canada 11%.',
      ill: 'The two plants stand for two Chinese producers; their places in China are chosen to illustrate.',
    },
    cnga2: {
      p: '81129289',
      cc: 'CN',
      lp: 'l',
      n: 'Gallium plant B · China',
      sub: 'producer B',
      ll: [108.3, 22.8],
      st: 'ref',
      data: 'Unwrought gallium (81129289), Europe’s imports from outside the EU, 2025: China 77% by value and by weight, then Canada 11%.',
      ill: 'The two plants stand for two Chinese producers; their places in China are chosen to illustrate.',
    },
    cnref: {
      p: '2846',
      cc: 'CN',
      lp: 'l',
      n: 'Rare-earth compounds · China',
      sub: '37% of Europe’s compounds (2025)',
      ll: [109.84, 40.66],
      st: 'ref',
      data: 'Rare-earth compounds (2846), Europe’s imports from outside the EU, 2025: China 37% by value (44% by weight), Norway 17%, Malaysia 12%, Russia 9%, Japan 9%.',
      ill: 'The place in China is chosen to illustrate.',
    },
    cnmet: {
      p: '280530',
      cc: 'CN',
      lp: 'l',
      n: 'Rare-earth metals · China',
      sub: '78% of Europe’s metals (2025)',
      ll: [114.9, 25.8],
      st: 'ref',
      data: 'Rare-earth metals (280530), Europe’s imports from outside the EU, 2025: China 78% by value, 96% by weight.',
      ill: 'The place in China is chosen to illustrate.',
    },
    myref: {
      p: '2846',
      cc: 'MY',
      lp: 'b',
      n: 'Rare-earth compounds · Malaysia',
      sub: '12% of Europe’s compounds (2025)',
      ll: [103.33, 3.82],
      st: 'ref',
      data: 'Rare-earth compounds (2846), Europe’s imports from outside the EU, 2025: Malaysia 12% by value, 24% by weight.',
      ill: 'Drawing Malaysia’s compounds into a Chinese magnet is an illustration: what the data shows is that 88% of the magnets Europe buys are made in China.',
    },
    cnmag: {
      p: '850511',
      cc: 'CN',
      lp: 'r',
      cp: 'b',
      n: 'Magnet makers · China',
      sub: '88% of Europe’s magnets (2025)',
      ll: [121.5, 29.9],
      st: 'plant',
      data: 'Permanent magnets of metal (850511), Europe’s imports from outside the EU: China 79% in 2015, 88% in 2025 by value (92% by weight).',
      ill: 'The place in China is chosen to illustrate.',
    },
    kiruna: {
      p: '2846',
      cc: 'EU',
      lp: 'r',
      n: 'LKAB · Sweden',
      sub: 'rare earths from mining waste, in development',
      ll: [20.22, 67.85],
      st: 'mine',
      fact: [
        'S8',
        'only LKAB in Sweden is developing a process to start a small-scale REE production from iron ore mining waste',
        'PDF p. 27 (2022)',
      ],
    },
    solvay: {
      p: '2846',
      cc: 'EU',
      lp: 'l',
      n: 'Solvay · France',
      sub: 'refining samarium for magnets',
      ll: [-1.15, 46.16],
      st: 'ref',
      fact: ['ISS', 'Solvay’s refining of samarium', 'PDF p. 19 (2026)'],
    },
    narva: {
      p: '850511',
      cc: 'EU',
      lp: 'r',
      n: 'Neo · Narva, Estonia',
      sub: 'a magnet plant, EU-funded',
      ll: [28.19, 59.38],
      st: 'plant',
      fact: [
        'ISS',
        'Neo Performance Materials has opened rare earth magnet manufacturing facilities in Narva, Estonia',
        'PDF p. 21 (2026)',
      ],
    },
  };
  /* Lynas (Stéphane, 25 Nov: "another independance yes scenario with Lynas"): its own mine and plant in Western
   Australia, its separation plant in Malaysia. co: what the company says of the site, with its source. */
  Object.assign(SITES, {
    mtweld: {
      p: '2846',
      cc: 'AU',
      lp: 'r',
      n: 'Lynas mine · Australia',
      sub: 'Mount Weld, Western Australia',
      ll: [122.54, -28.87],
      st: 'mine',
      co: 'Lynas mines its rare earths at Mount Weld, Western Australia.',
    },
    kalg: {
      p: '2846',
      cc: 'AU',
      lp: 'l',
      n: 'Lynas plant · Australia',
      sub: 'Kalgoorlie: the ore is cracked and leached',
      ll: [121.41, -30.79],
      st: 'ref',
      co: 'At Kalgoorlie, Lynas cracks and leaches the ore before it is separated; the plant took its first feed on 7 December 2023.',
    },
    lynasmy: {
      p: '2846',
      cc: 'MY',
      lp: 'b',
      n: 'Lynas separation · Malaysia',
      sub: '12% of Europe’s compounds (2025)',
      ll: [103.38, 4.0],
      st: 'ref',
      data: 'Rare-earth compounds (2846), Europe’s imports from outside the EU, 2025: Malaysia 12% by value, 24% by weight.',
      co: 'Near Kuantan, Lynas separates the rare earths. It calls itself the only commercial producer of separated light and heavy rare earths outside China.',
    },
  });
  const ICON = {
    mine: 'M-9 7L-6-4 0-8 7-5 10 3 4 8-5 8Z M-6-4L-1 1 7-5 M-1 1L4 8',
    ref: 'M-3-10H3 M-2-10V-3L-8 8H8L2-3V-10 M-5 3H5',
    plant: 'M-8-6V6H-3V-1H3V6H8V-6H3V-1H-3V-6Z',
  };
  /* Layers where two paths can meet: the six dimensions of the cartography (◆) and three risk factors EU texts name.
   at: the kinds of site the layer concerns. */
  const LAYERS = [
    {
      id: 'res',
      own: true,
      s: 'Same mine or refinery?',
      l: 'Resources',
      at: ['mine', 'ref'],
      m: 'p',
      eu: [['S2', 'as a proxy for concentration of supply across countries', 'Annex II']],
    },
    {
      id: 'ind',
      own: true,
      s: 'Same producer or subcontractor?',
      l: 'Industrial',
      at: ['ref', 'plant'],
      m: 'n',
      eu: [['S5', 'dependence on a very limited set of companies', '§1.1']],
    },
    {
      id: 'tec',
      own: true,
      s: 'Same technology or licence?',
      l: 'Technological',
      at: ['plant'],
      m: 'n',
      eu: [['S15', 'technological lock-in or provider dependency', 'recital 90']],
    },
    {
      id: 'sup',
      own: true,
      s: 'Same intermediaries?',
      l: 'Supply',
      at: ['ref', 'plant'],
      m: 'y',
      eu: [['S7', "The supplier's ability to assure supply.", '§2.37']],
    },
    {
      id: 'log',
      own: true,
      s: 'Same port, route or cable?',
      l: 'Logistic and operational',
      at: ['mine', 'ref', 'plant'],
      m: 'n',
      eu: [
        ['S12', 'delivering what is needed, when it is needed', '§1.5'],
        ['S1', 'disruptions or sabotage of critical infrastructures', '§2'],
      ],
    },
    {
      id: 'geo',
      own: true,
      s: 'Same state or law?',
      l: 'Geopolitical and legal',
      at: ['mine', 'ref', 'plant'],
      m: 'y',
      eu: [
        ['S7', 'The likelihood of the supplier being subject to interference from a non-EU country', '§2.37'],
        [
          'S4',
          'extraterritorial application of public service obligations imposed by third countries',
          'recital 35',
        ],
        [
          'S16',
          'third-country governmental access and transfer of non-personal data held in the Union',
          'Art. 32(1)',
        ],
      ],
    },
    {
      id: 'energy',
      own: false,
      s: 'Same power supply?',
      l: 'Energy supply',
      at: ['ref', 'plant'],
      m: 'n',
      eu: [
        [
          'S2',
          'the geopolitical situation, logistics, energy supply, workforce or natural disasters',
          'Art. 20(1)(c)',
        ],
      ],
      why: 'The EU lists energy supply among the risk factors of its supply-chain stress tests.',
    },
    {
      id: 'work',
      own: false,
      s: 'Same workforce?',
      l: 'Workforce',
      at: ['ref', 'plant'],
      m: 'n',
      eu: [
        [
          'S2',
          'the geopolitical situation, logistics, energy supply, workforce or natural disasters',
          'Art. 20(1)(c)',
        ],
      ],
      why: 'The EU lists the workforce among the risk factors of its supply-chain stress tests.',
    },
    {
      id: 'dis',
      own: false,
      s: 'Same disaster zone?',
      l: 'Natural disasters',
      at: ['mine', 'ref', 'plant'],
      m: 'n',
      eu: [
        [
          'S2',
          'the geopolitical situation, logistics, energy supply, workforce or natural disasters',
          'Art. 20(1)(c)',
        ],
      ],
      why: 'The EU lists natural disasters among the risk factors of its supply-chain stress tests.',
    },
  ];
  const MEASURE = {
    y: 'Yes, with its trade data: supplier countries and how concentrated they are.',
    p: 'Partly, through the product codes of raw materials, not site by site.',
    n: 'No: its data cannot see it. A stated limit.',
  };
  /* The cases. A and B: each supplier's path, site by site, ending in Europe. zone: one state that holds both paths.
   meet / apart: the layers where the paths meet or stay apart, and why; any other layer: the case does not say. */
  /* Europe's imports from outside the EU, by value, for each site's product: total imports (i) and exports (e) in euros,
   the first six supplier countries' shares (sh) and the undisclosed share (u); Eurostat Comext DS-045409, cartography
   pull of 21 Nov 2026 (data/cartography_datasets.json) */
  const CNAME = {
    BR: 'Brazil',
    AU: 'Australia',
    CA: 'Canada',
    CD: 'DR Congo',
    CG: 'Congo',
    CH: 'Switzerland',
    CN: 'China',
    GB: 'United Kingdom',
    HK: 'Hong Kong',
    ID: 'Indonesia',
    IL: 'Israel',
    IN: 'India',
    JP: 'Japan',
    KG: 'Kyrgyzstan',
    KR: 'South Korea',
    MA: 'Morocco',
    MG: 'Madagascar',
    MX: 'Mexico',
    MY: 'Malaysia',
    NO: 'Norway',
    PH: 'Philippines',
    QA: 'Qatar',
    RU: 'Russia',
    SG: 'Singapore',
    TH: 'Thailand',
    TR: 'Turkey',
    TW: 'Taiwan',
    UA: 'Ukraine',
    US: 'United States',
    VN: 'Vietnam',
    ZM: 'Zambia',
  };
  const CASES = {
    ree: {
      kf: [
        ['88%', 'magnets from China · 2025', 'bad'],
        ['5', 'compound suppliers', 'good'],
      ],
      b: 'Rare earths · one magnet maker',
      kind: 'Europe’s real suppliers · Eurostat Comext, 2025',
      t: 'Many suppliers, one magnet maker',
      d: 'Europe buys its rare-earth compounds from several countries: China 37%, Norway 17%, Malaysia 12%, Russia 9%, Japan 9% (by value, 2025). That looks diversified. But at the next steps the paths meet: 78% of its rare-earth metals and 88% of its magnets come from China, up from 79% of its magnets in 2015.',
      A: ['cnref', 'cnmet', 'cnmag', 'eu'],
      B: ['myref', 'cnmag', 'eu'],
      zone: null,
      call: { cnmag: '88% OF EUROPE’S MAGNETS · ONE COUNTRY' },
      diversified: 'compounds from China, Norway, Malaysia, Russia and Japan',
      independent: 'whatever the compound, 88% of the magnets Europe buys come from China',
      meet: {
        geo: 'One state supplies 88% of the magnets Europe buys: one decision there reaches both paths.',
        sup: 'Both paths end with the same supplier country for magnets.',
      },
      apart: { res: 'Europe buys its compounds from several countries.' },
      quote: ['S2', 'no third country accounts for more than 65%', 'Art. 5(1)(b), the EU ceiling for 2030'],
      data: {
        k: 'Permanent magnets of metal, Europe’s imports from outside the EU, China’s share by value',
        v: '<b>79%</b> in 2015 → <b>91%</b> in 2022 → <b>88%</b> in 2025 · rare-earth metals <b>78%</b> · compounds <b>37%</b>',
      },
    },
    ga: {
      kf: [
        ['77%', 'gallium from China · 2025', 'bad'],
        ['2', 'producers, one law', ''],
      ],
      b: 'Gallium · one state',
      kind: 'Real case · China’s export controls, 2023',
      t: 'Two producers, one state',
      d: 'Europe buys its gallium mostly from China: 77% in 2025, then Canada 11%. Two Chinese producers with two separate plants still sit under one law: from 1 August 2023, China put gallium and germanium under export controls (Ministry of Commerce and General Administration of Customs, Announcement No. 23 of 2023), and one decision reached every Chinese producer at once.',
      A: ['cnga1', 'eu'],
      B: ['cnga2', 'eu'],
      zone: '156',
      call: {},
      diversified: 'two producers, two separate plants',
      independent: 'one state’s export controls reach both',
      meet: { geo: 'Both plants are under Chinese law: the 2023 export controls reached both at once.' },
      apart: { res: 'Two separate plants.', ind: 'Two different producers.' },
      data: {
        k: 'Unwrought gallium, Europe’s imports from outside the EU, China’s share by value',
        v: '<b>97%</b> in 2022 → <b>85%</b> in 2023 → <b>68%</b> in 2024 → <b>77%</b> in 2025',
      },
    },
    co: {
      kf: [
        ['71%', 'cobalt oxides from China · 2025', 'bad'],
        ['2', 'mines, one refinery', ''],
      ],
      b: 'Cobalt · one refinery',
      kind: 'Example of the cartography, on real geography',
      t: 'Two mines, one refinery',
      d: 'Europe buys cobalt from two suppliers. Their mines are in two different countries, so supply looks diversified. But both send their ore to the same refinery. In the data, China supplies 71% of the cobalt oxides and hydroxides Europe imports (2025).',
      A: ['drc', 'cnco', 'eu'],
      B: ['idn', 'cnco', 'eu'],
      zone: null,
      call: { cnco: 'THE SAME REFINERY · ONE EVENT HERE CUTS BOTH' },
      diversified: 'two mines, in two countries',
      independent: 'both go through the same refinery',
      meet: {
        res: 'Both use the same refinery to transform their ore.',
        ind: 'The refinery is a critical subcontractor for both.',
        sup: 'The refinery is an intermediary in both supply chains.',
        geo: 'The refinery sits in one state: its law, or one export ban, reaches both.',
        energy: 'The refinery runs on one power supply: one outage stops both.',
        work: 'One workforce runs the refinery: one strike or shortage stops both.',
        dis: 'One site: one flood or earthquake there stops both.',
      },
      apart: {},
      data: {
        k: 'Cobalt, Europe’s imports from outside the EU, 2025, by value',
        v: 'oxides and hydroxides: China <b>71%</b> · unwrought cobalt: United States <b>38%</b>, China <b>15%</b>, Canada <b>13%</b>',
      },
    },
    euro: {
      kf: [
        ['0.10', 'magnet coverage ratio · 2025', 'bad'],
        ['3', 'European sites', ''],
      ],
      b: 'Rare earths · a European path',
      kind: 'Real sites, and Europe’s own trade data',
      t: 'A path that never meets the other',
      d: 'Supplier A is the Chinese path: rare-earth compounds, metals and magnets from China. Supplier B is the European path being built: rare earths from mining waste in Sweden (in development), samarium refined by Solvay in France, magnets made by Neo in Narva, Estonia. The two paths never meet. But the European path is still small: in 2025 Europe exported €0.10 of magnets for every €1 it imported.',
      A: ['cnref', 'cnmet', 'cnmag', 'eu'],
      B: ['kiruna', 'solvay', 'narva', 'eu'],
      zone: null,
      call: {},
      diversified: 'a Chinese path and a European path',
      independent: null,
      meet: {},
      apart: Object.fromEntries(LAYERS.map((x) => [x.id, 'The two paths never meet on this layer.'])),
      small: 'Independent, but still small: this is the path levers 1 and 4 would grow.',
      fit: ['kiruna', 'solvay', 'narva', 'eu'],
      data: {
        k: 'Permanent magnets of metal, Europe’s trade with the rest of the world, 2025',
        v: 'coverage ratio: <b>0.10</b> by value, <b>0.04</b> by weight · China <b>88%</b> of imports',
      },
    },
  };
  /* The game: one event played on the globe per case, real where it is dated, an illustration where it says so.
   zone: the state whose territory the event covers (ISO numeric, as the world outline); hits: the sites it reaches;
   act: 'reach' (a law: both paths now hang on one decision) or 'stop' (the site stops). A path that goes through a
   hit site is reached; Europe is still supplied while one path is not. Facts checked on 25 Nov 2026 against the
   sources given. */
  const MOFCOM_23 = [
    'MOFCOM and General Administration of Customs, Announcement No. 23 of 2023 (in Chinese)',
    'https://www.mofcom.gov.cn/zcfb/dwmygl/art/2023/art_52b9a321087f402bb3d310d18b07967e.html',
  ];
  const MOFCOM_18 = [
    'MOFCOM and General Administration of Customs, Announcement No. 18 of 2025',
    'https://english.mofcom.gov.cn/Policies/AnnouncementsOrders/art/2025/art_0dd87cbee7b045bf93fabe6ab2faceee.html',
  ];
  const CLEPA = [
    'CLEPA, European Association of Automotive Suppliers, press release of 4 June 2025',
    'https://www.clepa.eu/insights-updates/press-releases/urgent-action-needed-as-chinas-export-restrictions-on-rare-earths-disrupt-european-automotive-supply-chains/',
  ];
  const ARECOMS = [
    'ACP, DR Congo’s press agency, on the ARECOMS decisions (28 Sep 2025)',
    'https://acp.cd/anglais/drc-establishment-of-quotas-to-replace-moratorium-on-cobalt-exports/',
  ];
  const LICENCE_2025 = {
    t: 'China’s export licence on rare earths and magnets, 2025',
    when: '4 April 2025',
    what: 'China requires an export licence for seven rare earths (samarium, gadolinium, terbium, dysprosium, lutetium, scandium, yttrium) and for the magnets that contain them.',
    src: MOFCOM_18,
    real: true,
    act: 'reach',
    zone: '156',
    hits: ['cnref', 'cnmet', 'cnmag'],
    tag: ['EXPORT LICENCE', '4 APR 2025'],
  };
  const LYNAS = [
    'Lynas Rare Earths, Annual Report FY26 (26 Aug 2026), p. 32',
    'https://announcements.asx.com.au/asxpdf/20260826/pdf/0737nx07s3tnf7.pdf',
  ];
  const LYNAS_TB = [
    'Lynas Rare Earths, ASX announcement of 18 June 2025: first separated terbium',
    'https://announcements.asx.com.au/asxpdf/20250618/pdf/06kvhfkwxybzxj.pdf',
  ];
  const PLAY = {
    ga: [
      {
        t: 'China’s export licence on gallium, 2023',
        when: '1 August 2023',
        what: 'China requires an export licence for gallium and germanium.',
        src: MOFCOM_23,
        real: true,
        act: 'reach',
        zone: '156',
        hits: ['cnga1', 'cnga2'],
        tag: ['EXPORT LICENCE', '1 AUG 2023'],
        reach: 'Two producers, two plants, one law: both now export only with a licence from one state.',
        after: [
          'Europe’s imports of gallium from China: 97% in 2022 → 85% in 2023 → 68% in 2024 → 77% in 2025.',
          'In December 2024, the same law closed gallium exports to the United States (Announcement No. 46 of 2024, suspended since November 2025).',
        ],
        lesson: [
          'dv',
          'DIVERSIFIED, NOT INDEPENDENT',
          'Two producers, one state: one decision reaches both.',
        ],
        europe: ['ONE DECISION', 'REACHES BOTH PATHS'],
      },
    ],
    ree: [
      {
        ...LICENCE_2025,
        reach:
          'Path B starts in Malaysia, but its compounds become magnets in China: both paths now hang on one licence.',
        after: [
          'On 4 June 2025, Europe’s automotive suppliers reported production lines and plants shut down across Europe.',
          'The licence still applies.',
        ],
        after_src: CLEPA,
        lesson: [
          'dv',
          'DIVERSIFIED, NOT INDEPENDENT',
          'Five compound suppliers, one magnet maker country: one decision reaches both paths.',
        ],
        europe: ['ONE DECISION', 'REACHES BOTH PATHS'],
      },
    ],
    co: [
      {
        t: 'DR Congo’s cobalt export ban, 2025',
        when: '22 February 2025',
        what: 'DR Congo suspends its cobalt exports.',
        src: ARECOMS,
        real: true,
        act: 'stop',
        zone: '180',
        hits: ['drc'],
        tag: ['EXPORT BAN', '22 FEB 2025'],
        reach: 'Path A’s mine is in DR Congo: path A stops.',
        goes: 'Path B’s mine is in Indonesia: it still feeds the refinery.',
        shared: ['But the same refinery', 'Both paths go through the same refinery.'],
        after: ['The ban lasted until 15 October 2025; export quotas followed from 16 October.'],
        lesson: [
          'ok',
          'EUROPE STILL SUPPLIED',
          'The two mines are apart: path B goes on. Their weak point is the refinery they share.',
        ],
        europe: ['STILL SUPPLIED', 'BY PATH B'],
        next: 'Next: the shared refinery stops',
      },
      {
        t: 'A flood at the shared refinery',
        when: 'Illustration',
        what: 'A flood stops the refinery both paths share.',
        real: false,
        act: 'stop',
        hits: ['cnco'],
        tag: ['FLOOD', 'ILLUSTRATION'],
        reach: 'Both paths go through the same refinery: one flood there stops both.',
        after: ['The mines in DR Congo and Indonesia keep producing, but their ore has no refinery left.'],
        lesson: [
          'dv',
          'DIVERSIFIED, NOT INDEPENDENT',
          'Two mines in two countries, one refinery: the shared site decides.',
        ],
        europe: ['NO PATH', 'LEFT'],
      },
    ],
    lynas: [
      {
        ...LICENCE_2025,
        hits: ['cnref'],
        t: 'The 2025 licence, against Lynas',
        reach: 'The Chinese path now hangs on a licence.',
        goes: 'Lynas mines in Australia and separates in Malaysia: its path never crosses China.',
        after: [
          'In 2025 Lynas separated heavy rare earths in Malaysia, dysprosium in May and terbium in June: the first commercial separation outside China in decades.',
          'The next step is the magnets: 88% of those Europe buys still come from China.',
        ],
        after_src: LYNAS_TB,
        lesson: [
          'ok',
          'DIVERSIFIED AND INDEPENDENT',
          'Up to the separated rare earths, one decision in China leaves the Lynas path running.',
        ],
        europe: ['STILL SUPPLIED', 'BY PATH B'],
      },
    ],
    euro: [
      {
        ...LICENCE_2025,
        t: 'The same licence, against a European path',
        reach: 'The Chinese path now hangs on a licence.',
        goes: 'The European path, Sweden → France → Estonia, never crosses China.',
        after: [
          'Europe is still supplied, at a small scale: in 2025 it exported €0.10 of magnets for every €1 it imported.',
        ],
        lesson: [
          'ok',
          'DIVERSIFIED AND INDEPENDENT',
          'The two paths never meet: one decision in China leaves path B running.',
        ],
        europe: ['STILL SUPPLIED', 'BY PATH B'],
      },
    ],
  };
  /* A fifth case: a second path that never crosses China, up to the separated rare earths (Lynas) */
  CASES.lynas = {
    kf: [
      ['12%', 'compounds from Malaysia · 2025', 'good'],
      ['0', 'Chinese sites on path B', 'good'],
    ],
    b: 'Rare earths · a path outside China',
    kind: 'Real sites, and Europe’s own trade data',
    t: 'A second path that never crosses China',
    d: 'Supplier A is China: 37% of the rare-earth compounds Europe imports (2025, by value). Supplier B is Lynas: rare earths mined at Mount Weld and processed at Kalgoorlie, in Western Australia, then separated near Kuantan, in Malaysia, which supplies 12% of Europe’s compounds. Up to the separated rare earths, the two paths never meet. The next step does: 88% of the magnets Europe buys come from China.',
    A: ['cnref', 'eu'],
    B: ['mtweld', 'kalg', 'lynasmy', 'eu'],
    zone: null,
    call: {},
    diversified: 'compounds from China and from Lynas, in Australia and Malaysia',
    independent: null,
    meet: {},
    apart: {
      res: 'Lynas mines its own ore, in Australia.',
      ind: 'Two different producers.',
      geo: 'Australian and Malaysian law, not Chinese.',
      energy: 'Australian and Malaysian power, not China’s.',
      work: 'Its own workforce, in two other countries.',
      dis: 'Its sites are thousands of kilometres from China’s.',
    },
    small:
      'Independent up to the separated rare earths: 88% of the magnets Europe buys still come from China.',
    fit: ['cnref', 'mtweld', 'kalg', 'lynasmy', 'eu'],
    data: {
      k: 'Rare-earth compounds, Europe’s imports from outside the EU, 2025, by value',
      v: 'China <b>37%</b> · Malaysia <b>12%</b> · magnets: China <b>88%</b>',
    },
  };
  /* The Observatory's own test of its three chains (edition 2026, trade.apparent_diversification, by value, validated 21 Nov 2026) */
  const CHAINS3 = [
    ['', 'Semiconductors → compute', 'South Korea', 38, 'United States', 62],
    ['', 'Telecommunications', 'China', 57, 'China', 44],
    ['', 'Space', 'United States', 42, 'United States', 39],
  ];

  const state = { c: 'ree', layer: null };
  /* the scenario being played: its step in PLAY[state.c], and how far it has gone (its beats, beatsOf); 0 when none
   plays */
  const play = { k: 0, phase: 0, timers: [], focus: null, beat: 0 };
  const playing = () => (play.phase ? PLAY[state.c][play.k] : null);
  /* the paths an event reaches: those going through one of its sites */
  const reached = (c, step) =>
    [
      ['A', c.A],
      ['B', c.B],
    ]
      .filter(([, ids]) => ids.some((id) => step.hits.includes(id)))
      .map(([k]) => k);
  /* the paths an event leaves running */
  const goesOn = (c, step) => ['A', 'B'].filter((k) => !reached(c, step).includes(k));
  /* the sites of the paths that go on: those only they use (the other option), and those they share with the path
     that stops */
  const sitesOf = (c, step) => {
    const run = new Set(goesOn(c, step).flatMap((k) => c[k])),
      stop = new Set(reached(c, step).flatMap((k) => c[k]));
    run.delete('eu');
    return { other: [...run].filter((id) => !stop.has(id)), shared: [...run].filter((id) => stop.has(id)) };
  };
  /* a scenario's beats, in order. When a path goes on (Stéphane, 28 Nov: "one is enough"): the event with the path it
     stops, then the other option, alone on the globe, then the site both paths still share, then Europe. When the event
     reaches both paths: the event, who it reaches, Europe. */
  const beatsOf = (c, step) =>
    goesOn(c, step).length
      ? ['event', 'other', ...(step.shared && sitesOf(c, step).shared.length ? ['shared'] : []), 'europe']
      : reachedSites(c, step).every((id) => step.hits.includes(id))
        ? ['event', 'europe']
        : ['event', 'reach', 'europe'];
  /* the sites of the paths an event reaches (Europe aside): when they are the event's own sites, the event says at
     once who it reaches, so no site shows twice (gallium: the two plants) */
  function reachedSites(c, step) {
    return [...new Set(reached(c, step).flatMap((k) => c[k]))].filter((id) => id !== 'eu');
  }
  /* the beat from which the reached path shows cut, and the one from which Europe's outcome shows */
  const cutAt = (c, step) => (beatsOf(c, step).includes('reach') ? 2 : 1);
  const europeAt = (c, step) => beatsOf(c, step).length;
  const svg = d3.select('#map'),
    panel = document.getElementById('panel'),
    pk = document.getElementById('pk'),
    pbody = document.getElementById('pbody');
  const W = () => innerWidth,
    small = () => W() <= 700;
  const RED = '#f07a68',
    CA = '#97e0e8',
    CB = '#bdb4f0';
  const EU27 = new Set([
    '040',
    '056',
    '100',
    '191',
    '196',
    '203',
    '208',
    '233',
    '246',
    '250',
    '276',
    '300',
    '348',
    '372',
    '380',
    '428',
    '440',
    '442',
    '470',
    '528',
    '616',
    '620',
    '642',
    '703',
    '705',
    '724',
    '752',
  ]);
  const status = (c, id) => (c.meet[id] ? 'meet' : c.apart[id] !== undefined ? 'apart' : 'unknown');
  const reason = (c, id) => c.meet[id] || c.apart[id] || 'The case does not say.';
  const LABEL = { meet: 'MEET', apart: 'APART', unknown: 'NOT DESCRIBED' };
  const STATUS_WORD = { meet: 'They meet here', apart: 'Apart here', unknown: 'Not described' };
  const shared = (c) => c.A.filter((s) => s !== 'eu' && c.B.includes(s));

  /* ---------- the globe: it turns like the globe of the site (slow drift, drag to turn, eased follow, a little
   lean towards the pointer, a 2.4-second glide to each case). Land on a canvas; rings, routes and sites in SVG. ---------- */
  const CENTER = [12, 48];
  const stage = document.getElementById('stage'),
    canvas = document.getElementById('globe'),
    ctx = canvas.getContext('2d');
  const proj = d3.geoOrthographic().clipAngle(90).precision(0.5);
  const path = d3.geoPath(proj),
    cpath = d3.geoPath(proj, ctx),
    GRAT = d3.geoGraticule10();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gRings = svg.append('g'),
    gRoutes = svg.append('g'),
    gSites = svg.append('g');
  // No glow behind a mark (DRAWING_SPEC 3b): the site in focus is drawn thicker, never blurred.
  const TILT = [-72, 10]; // d3 tilt limits: the centre of the view stays between 10° S and 72° N
  const view = { lam: -CENTER[0], phi: -40 },
    target = { lam: -CENTER[0], phi: -40 };
  let move = null,
    drag = null,
    pointer = [0, 0],
    zoomK = 1,
    scaleNow = 0,
    scaleGoal = 0,
    box = { cx: 0, cy: 0, r: 100 },
    countries = null;
  const clampTilt = (p) => Math.max(TILT[0], Math.min(TILT[1], p));
  const RINGS = [
    [2000, 18],
    [5000, 45],
    [10000, 90],
  ];

  function frame() {
    if (small()) return { x0: 8, y0: 8, x1: stage.clientWidth - 8, y1: stage.clientHeight - 8 };
    const tb = { bottom: cardBottom(root) },
      vb = document.getElementById('verdict').getBoundingClientRect(),
      lb = document.getElementById('layers').getBoundingClientRect();
    const open = !panel.classList.contains('closed');
    const right = open ? 412 : 44;
    // The verdict card hides while the panel is open: its width goes back to the globe (smaller windows, 22 Nov).
    const beside = open ? 0 : vb.width + 30;
    return { x0: 44, y0: Math.max(tb.bottom, 120) + 10, x1: W() - right - beside, y1: lb.top - 14 };
  }
  function layout() {
    const w = stage.clientWidth,
      h = stage.clientHeight,
      dpr = devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    svg.attr('width', w).attr('height', h);
    const f = frame();
    box = {
      cx: (f.x0 + f.x1) / 2,
      cy: (f.y0 + f.y1) / 2,
      r: Math.max(80, (Math.min(f.x1 - f.x0, f.y1 - f.y0) / 2) * 0.94),
    };
    if (!scaleNow) scaleNow = box.r;
  }
  /* turn towards a set of sites: centre on them, the shortest way round. `fit`: close enough to read them all, never
   closer than a 20° spread around them; otherwise the zoom stays as the reader set it. */
  function aimAt(ids, instant, fit = true) {
    aimLL(
      ids.map((id) => SITES[id].ll),
      instant,
      fit,
    );
  }
  /* the same, towards places given by their longitude and latitude (a site, a state's centre) */
  function aimLL(lls, instant, fit = true) {
    const [lon, lat] = d3.geoCentroid({ type: 'MultiPoint', coordinates: lls });
    if (fit) {
      const spread = (d3.max(lls, (ll) => d3.geoDistance([lon, lat], ll)) * 180) / Math.PI;
      zoomK = 1;
      scaleGoal = Math.min(
        box.r * 3.4,
        Math.max(box.r, box.r / Math.sin((Math.min(88, Math.max(20, spread) + 14) * Math.PI) / 180)),
      );
    }
    const from = { lam: view.lam, phi: view.phi },
      to = { lam: from.lam + ((((-lon - from.lam) % 360) + 540) % 360) - 180, phi: clampTilt(-lat) };
    target.lam = to.lam;
    target.phi = to.phi;
    if (instant || reduced) {
      view.lam = to.lam;
      view.phi = to.phi;
      scaleNow = scaleGoal;
      move = null;
    } else move = { t0: performance.now(), dur: 2400, from, to };
  }
  /* the case: every site of both paths */
  function aim(instant) {
    const c = CASES[state.c];
    aimAt(c.fit || [...new Set([...c.A, ...c.B])], instant);
  }
  /* a layer: the sites of the case it concerns, lit on the map (the whole case when it concerns none) */
  function aimLayer(x) {
    const c = CASES[state.c],
      ids = [...new Set([...c.A, ...c.B])].filter((id) => x.at.includes(SITES[id].st));
    if (ids.length) aimAt(ids, false);
    else aim(false);
  }
  function tick(now) {
    // the globe's centre glides to its new room while the question card folds or unfolds (DEC-108)
    if (glide) {
      const t = Math.min(1, (now - glide.t0) / FOLD_MS),
        e = d3.easeCubicOut(t);
      box.cx = glide.from.cx + (glide.to.cx - glide.from.cx) * e;
      box.cy = glide.from.cy + (glide.to.cy - glide.from.cy) * e;
      if (t >= 1) glide = null;
    }
    if (move) {
      const t = Math.min(1, (now - move.t0) / move.dur),
        e = d3.easeCubicInOut(t);
      view.lam = move.from.lam + (move.to.lam - move.from.lam) * e;
      view.phi = move.from.phi + (move.to.phi - move.from.phi) * e;
      if (t >= 1) move = null;
    } else {
      if (!drag && !reduced) target.lam += 0.006; // the slow drift of the site's globe
      const gLam = target.lam + pointer[0] * 6.9,
        gPhi = clampTilt(target.phi + pointer[1] * 2.6);
      view.lam += (gLam - view.lam) * 0.035;
      view.phi += (gPhi - view.phi) * 0.03;
    }
    scaleNow += (scaleGoal * zoomK - scaleNow) * 0.08;
    render();
    life.frame(tick);
  }

  /* ---------- drawing ---------- */
  function paintGlobe() {
    const w = stage.clientWidth,
      h = stage.clientHeight,
      r = scaleNow,
      { cx, cy } = box,
      // a scenario's event covers its state's territory once it strikes
      zone = playing()?.zone || CASES[state.c].zone;
    ctx.clearRect(0, 0, w, h);
    const atm = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.2);
    atm.addColorStop(0, 'rgba(120,205,235,.30)');
    atm.addColorStop(1, 'rgba(120,205,235,0)');
    ctx.fillStyle = atm;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.2, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    cpath({ type: 'Sphere' });
    ctx.fillStyle = '#061a26';
    ctx.fill();
    ctx.beginPath();
    cpath(GRAT);
    ctx.strokeStyle = 'rgba(151,224,232,.08)';
    ctx.lineWidth = 1;
    ctx.stroke();
    if (countries)
      countries.forEach((d) => {
        const isZone = zone === d.id,
          isEU = EU27.has(d.id);
        ctx.beginPath();
        cpath(d);
        ctx.fillStyle = isZone ? 'rgba(240,122,104,.34)' : isEU ? '#1c3f74' : '#133847';
        ctx.fill();
        ctx.setLineDash(isZone ? [5, 4] : []);
        ctx.lineWidth = isZone ? 1.5 : 0.5;
        ctx.strokeStyle = isZone ? '#f07a68' : isEU ? '#4f78c0' : '#27586a';
        ctx.stroke();
      });
    ctx.setLineDash([]);
    const light = ctx.createRadialGradient(cx - r * 0.38, cy - r * 0.42, r * 0.08, cx, cy, r);
    light.addColorStop(0, 'rgba(190,235,248,.12)');
    light.addColorStop(0.65, 'rgba(0,0,0,0)');
    light.addColorStop(1, 'rgba(0,0,0,.42)');
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = 'rgba(151,224,232,.4)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.stroke();
  }
  const onFront = (ll) => d3.geoDistance(ll, [-view.lam, -view.phi]) < Math.PI / 2 - 0.04;
  function render() {
    proj.rotate([view.lam, view.phi]).scale(scaleNow).translate([box.cx, box.cy]);
    paintGlobe();
    gRings.selectAll('path').attr('d', (d) => path(d3.geoCircle().center(CENTER).radius(d[1])()));
    gRings.selectAll('text').each(function (d) {
      const ll = [CENTER[0], CENTER[1] + d[1]],
        p = proj(ll),
        ok = p && onFront(ll);
      d3.select(this)
        .attr('display', ok ? null : 'none')
        .attr('x', ok ? p[0] : 0)
        .attr('y', ok ? p[1] - 4 : 0);
    });
    gRoutes.selectAll('path').attr('d', (d) => path(d));
    gSites.selectAll('g.site').each(function (d) {
      const p = proj(d.ll),
        ok = p && onFront(d.ll);
      d3.select(this)
        .attr('display', ok ? null : 'none')
        .attr('transform', ok ? `translate(${p[0]},${p[1]})` : null);
    });
    declutter();
  }
  /* labels that would write over each other give way: the meeting point first, then Europe, then the sites in their
   order; a site whose label gives way keeps its mark (tap it for its source); ring labels give way to every site */
  function declutter() {
    const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    const kept = [];
    gSites
      .selectAll('g.site')
      .nodes()
      .filter((el) => el.getAttribute('display') !== 'none' && el.__bb)
      .map((el) => {
        const p = proj(el.__data__.ll);
        return { el, p, rank: el.__rank };
      })
      .sort((a, b) => a.rank - b.rank)
      .forEach(({ el, p }) => {
        const b = el.__bb,
          r = [p[0] + b[0] - 3, p[1] + b[1] - 2, p[0] + b[2] + 3, p[1] + b[3] + 2],
          dot = [p[0] - 16, p[1] - 16, p[0] + 16, p[1] + 16];
        const clash = kept.some((k) => hit(r, k) || hit(dot, k));
        // a label that gives way hides whole: its texts and its flag
        el.querySelectorAll('text, image').forEach((t) => {
          t.style.opacity = clash ? 0 : 1;
        });
        kept.push(dot);
        if (!clash) kept.push(r);
      });
    gRings.selectAll('text').each(function () {
      if (this.getAttribute('display') === 'none') return;
      const b = this.getBBox();
      this.style.opacity = kept.some((k) => hit([b.x, b.y, b.x + b.width, b.y + b.height], k)) ? 0 : 1;
    });
  }
  function drawCase() {
    const c = CASES[state.c],
      sh = new Set(shared(c)),
      sel = state.layer && LAYERS.find((x) => x.id === state.layer);
    gRings.selectAll('*').remove();
    gRoutes.selectAll('*').remove();
    gSites.selectAll('*').remove();
    svg.classed('dim', !!sel);
    // gold rings: distance from Europe
    gRings.selectAll('path').data(RINGS).join('path').attr('class', 'ring');
    gRings
      .selectAll('text')
      .data(RINGS)
      .join('text')
      .attr('class', 'ring-l')
      .attr('text-anchor', 'middle')
      .text((d) => `${d[0].toLocaleString('en')} KM FROM EUROPE`);
    // the two routes, great circles from site to site, ending in Europe; in a scenario, a reached route turns red and
    // its flow stops, the other keeps flowing
    // a scenario's beats, worked out once per drawing: from which beat the reached path shows cut, and Europe's outcome
    // (playing() gives a step only once the scenario has started, so its phase is 1 or more)
    const step = playing(),
      cutOn = step ? cutAt(c, step) : Infinity,
      europeOn = step ? europeAt(c, step) : Infinity,
      cut = play.phase >= cutOn ? reached(c, step) : [];
    [
      ['A', c.A, CA, '#e3fbff'],
      ['B', c.B, CB, '#efeaff'],
    ].forEach(([k, ids, col, fl]) => {
      const line = { type: 'LineString', coordinates: ids.map((id) => SITES[id].ll) },
        off = cut.includes(k),
        // on the beat of the other option, its path is drawn wider
        lead = !off && step && beatsOf(c, step)[play.beat - 1] === 'other';
      gRoutes
        .append('path')
        .datum(line)
        .attr('class', `route${off ? ' cut' : ''}${lead ? ' lead' : ''}`)
        .attr('stroke', off ? RED : col);
      if (!off) gRoutes.append('path').datum(line).attr('class', 'flow').attr('stroke', fl);
    });
    [...new Set([...c.A, ...c.B])].forEach((id) => {
      const s = SITES[id],
        inA = c.A.includes(id),
        both = sh.has(id),
        isEU = id === 'eu',
        col = isEU ? '#6f9cf2' : both ? RED : inA ? CA : CB;
      const hit = step && step.hits.includes(id);
      const g = gSites
        .append('g')
        .datum(s)
        .attr(
          'class',
          `site ${sel && sel.at.includes(s.st) ? 'hl' : ''} ${hit && play.phase >= cutOn ? 'hit' : ''}`,
        )
        .attr('tabindex', 0)
        .attr('role', 'button')
        .attr('aria-label', `${s.n}: ${s.sub}`);
      // an event on one site (not a whole state) strikes it with a red wave
      if (hit && !step.zone) g.append('circle').attr('class', 'shock').attr('r', 16);
      // the beat the reader is on rings its sites in gold: its own outline, never a glow (DRAWING_SPEC 3b)
      if (step && play.focus && play.focus.includes(id))
        g.append('circle').attr('class', 'focus-ring').attr('r', 23);
      if (both) {
        g.append('circle').attr('class', 'ping').attr('r', 15);
        g.append('circle').attr('class', 'meet-ring').attr('r', 20);
      }
      g.append('circle')
        .attr('class', 'core')
        .attr('r', isEU ? 15 : 13)
        .attr('stroke', col)
        .style('fill', isEU ? '#0b1d3a' : null);
      if (isEU)
        d3.range(12).forEach((k) =>
          g
            .append('circle')
            .attr('r', 1.3)
            .attr('fill', '#f6d77a')
            .attr('cx', Math.cos((k * Math.PI) / 6) * 8.5)
            .attr('cy', Math.sin((k * Math.PI) / 6) * 8.5),
        );
      else
        g.append('path')
          .attr('class', 'ic')
          .attr('d', ICON[s.st])
          .attr('stroke', col)
          .attr('transform', 'scale(.85)');
      // each site says where its label goes, so sites in one country never write over each other
      const [ax, ay0, an] = {
        r: [20, -2, 'start'],
        l: [-20, -2, 'end'],
        t: [0, -40, 'middle'],
        b: [0, 32, 'middle'],
      }[s.lp || 'r'];
      // One fact per line (DEC-070): the path and the site's role, then the country with its flag, then the figure.
      const [name, place] = s.n.split(' · ');
      const lines = 1 + (place ? 1 : 0) + 1;
      const ay = s.lp === 't' ? ay0 - 15 * (lines - 2) : ay0;
      const tag = isEU ? '' : both ? 'A + B' : inA ? 'A' : 'B';
      const head = g
        .append('text')
        .attr('x', ax)
        .attr('y', ay)
        .attr('text-anchor', an)
        .style('fill', both ? '#f3a99c' : null);
      if (tag) head.append('tspan').attr('class', 'path-tag').text(`${tag}  `);
      head.append('tspan').text(name);
      let next = ay + 15;
      if (place) {
        const country = g
          .append('text')
          .attr('class', 'place')
          .attr('x', ax)
          .attr('y', next)
          .attr('text-anchor', an)
          .text(place);
        const href = flagHref(s.cc);
        if (href) {
          // the flag sits before the country's name, whatever side the label hangs
          const w = country.node().getComputedTextLength(),
            fw = 14,
            gap = 4,
            x0 = an === 'start' ? ax : an === 'end' ? ax - w - fw - gap : ax - (w + fw + gap) / 2;
          country.attr('text-anchor', 'start').attr('x', x0 + fw + gap);
          g.append('image')
            .attr('class', 'site-flag')
            .attr('href', href)
            .attr('width', fw)
            .attr('height', 9.5)
            .attr('x', x0)
            .attr('y', next - 8.5);
        }
        next += 15;
      }
      g.append('text')
        .attr('class', `sub ${s.ill && !s.fact ? 'ill' : ''}`)
        .attr('x', ax)
        .attr('y', next)
        .attr('text-anchor', an)
        .text(s.sub);
      // in a scenario, the event's name above the site it strikes, and Europe's outcome under Europe; otherwise the
      // case's own call-out
      const say =
        step && !step.zone && id === step.hits[0]
          ? { parts: step.tag, tone: '' }
          : play.phase >= europeOn && isEU
            ? { parts: step.europe, tone: step.lesson[0] === 'ok' ? 'ok' : '' }
            : !step && c.call[id]
              ? { parts: c.call[id].split(' · '), tone: '' }
              : null;
      if (say)
        say.parts.forEach((part, k, all) =>
          g
            .append('text')
            .attr('class', `call ${say.tone}`)
            .attr('y', (s.lp === 'b' ? next + 25 : s.cp === 'b' ? 44 : -40 - 15 * (all.length - 1)) + 15 * k)
            .attr('text-anchor', 'middle')
            .text(part),
        );
      // the labels' box around the mark, and the site's rank when labels compete for room
      const bbs = [...g.node().querySelectorAll('text')].map((t) => t.getBBox()).filter((b) => b.width);
      g.node().__bb = bbs.length
        ? [
            d3.min(bbs, (b) => b.x),
            d3.min(bbs, (b) => b.y),
            d3.max(bbs, (b) => b.x + b.width),
            d3.max(bbs, (b) => b.y + b.height),
          ]
        : null;
      // Europe's outcome, once a scenario reaches it, wins the room over every other label
      g.node().__rank = isEU && play.phase >= europeOn ? -1 : both ? 0 : isEU ? 1 : 2;
      g.on('pointerdown', (e) => e.stopPropagation())
        .on('click', (e) => {
          e.stopPropagation();
          openSite(id);
          aimAt([id], false, false);
        })
        .on('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openSite(id);
            aimAt([id], false, false);
          }
        });
    });
    // Europe's outcome is drawn over the other sites' marks, so it reads whole
    if (play.phase >= europeOn)
      gSites
        .selectAll('g.site')
        .filter((d) => d === SITES.eu)
        .raise();
    // the state that holds both paths, named over its territory; in a scenario, the event that covers it
    const zoneId = step?.zone ? step.zone : !step ? c.zone : null;
    if (zoneId && countries) {
      const z = countries.find((d) => d.id === zoneId);
      if (z) {
        const g = gSites
          .append('g')
          .datum({ ll: d3.geoCentroid(z) })
          .attr('class', 'site');
        (step ? step.tag : ['ONE STATE', 'ONE EXPORT CONTROL REACHES BOTH']).forEach((part, k) =>
          g
            .append('text')
            .attr('class', 'call')
            .attr('y', -85 + 15 * k)
            .attr('text-anchor', 'middle')
            .text(part),
        );
      }
    }
    render();
  }

  /* ---------- turning, zooming ---------- */
  const touches = new Map();
  stage.addEventListener('pointerdown', (e) => {
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 1) {
      drag = { x: e.clientX, y: e.clientY, dist: 0 };
      move = null;
      stage.setPointerCapture(e.pointerId);
    } else drag = null;
  });
  stage.addEventListener('pointermove', (e) => {
    if (touches.has(e.pointerId)) {
      const prev = touches.get(e.pointerId);
      if (touches.size === 2) {
        // pinch: the change in distance between two fingers zooms
        const [a, b] = [...touches.values()],
          d0 = Math.hypot(a[0] - b[0], a[1] - b[1]);
        touches.set(e.pointerId, [e.clientX, e.clientY]);
        const [c, d] = [...touches.values()],
          d1 = Math.hypot(c[0] - d[0], c[1] - d[1]);
        if (d0 > 0) zoomK = Math.max(0.7, Math.min(6, (zoomK * d1) / d0));
        return;
      }
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      void prev;
    }
    if (drag) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      target.lam += (dx * 0.344) / Math.max(1, ((zoomK * scaleNow) / box.r) * 0.8);
      target.phi = clampTilt(target.phi - dy * 0.115);
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.dist += Math.abs(dx) + Math.abs(dy);
    } else if (e.pointerType === 'mouse') {
      const r = stage.getBoundingClientRect();
      pointer = [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1];
    }
  });
  const endPointer = (e) => {
    touches.delete(e.pointerId);
    if (drag && drag.dist < 7 && state.layer) {
      state.layer = null;
      renderChips();
      drawCase();
      closePanel();
      aim(false);
    }
    drag = null;
  };
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
  stage.addEventListener('pointerleave', () => {
    pointer = [0, 0];
  });
  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoomK = Math.max(0.7, Math.min(6, zoomK * Math.exp(-e.deltaY * 0.0015)));
    },
    { passive: false },
  );
  document.getElementById('zin').onclick = () => {
    zoomK = Math.min(6, zoomK * 1.35);
  };
  document.getElementById('zout').onclick = () => {
    zoomK = Math.max(0.7, zoomK / 1.35);
  };
  document.getElementById('zfit').onclick = () => aim(false);
  /* Europe back at the centre, with every gold ring around it */
  function toEurope(instant) {
    const from = { lam: view.lam, phi: view.phi },
      to = {
        lam: from.lam + ((((-CENTER[0] - from.lam) % 360) + 540) % 360) - 180,
        phi: clampTilt(-CENTER[1]),
      };
    target.lam = to.lam;
    target.phi = to.phi;
    zoomK = 1;
    scaleGoal = box.r;
    if (instant || reduced) {
      view.lam = to.lam;
      view.phi = to.phi;
      scaleNow = scaleGoal;
      move = null;
    } else move = { t0: performance.now(), dur: 2400, from, to };
  }
  document.getElementById('zeu').onclick = () => toEurope(false);
  // the default view is one action away (DEC-055): Escape or a double click bring Europe back at the centre
  life.on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('closed')) toEurope(false);
  });
  stage.addEventListener('dblclick', () => toEurope(false));

  /* ---------- cards ---------- */
  function renderExamples() {
    document.getElementById('examples').innerHTML = Object.entries(CASES)
      .map(
        ([k, c]) =>
          `<button type="button" data-c="${k}" aria-pressed="${k === state.c}">${esc(c.b)}</button>`,
      )
      .join('');
  }
  function renderFacts() {
    const c = CASES[state.c],
      n = LAYERS.filter((x) => status(c, x.id) === 'meet').length;
    document.getElementById('facts').innerHTML = factsHtml([
      ...c.kf.map(([value, label, tone]) => ({ value, label, tone })),
      {
        value: `${n} of ${LAYERS.length}`,
        label: 'layers where they meet',
        tone: n ? 'bad' : 'good',
        note: 'One event on a shared layer cuts both suppliers at once',
      },
    ]);
  }
  function renderVerdict() {
    renderFacts();
    const c = CASES[state.c],
      n = LAYERS.filter((x) => status(c, x.id) === 'meet').length;
    // the case card (DEC-108): its title, two plain lines, the play button; its kind and the hint in the title's bubble
    document.getElementById('verdict').innerHTML =
      `<div class="v"><div class="vt" data-tip="${esc(c.t)}" data-tip-kicker="${esc(c.kind)}" data-tip-note="${c.small ? `${esc(c.small)} · ` : ''}Tap a circle for its context: its path, Europe’s data, what stops if it stops">${esc(c.t)}</div>` +
      `<div><span class="vk yes">Diversified: yes</span>${esc(c.diversified)}.</div>` +
      `<div><span class="vk ${c.independent ? 'no' : 'yes'}">Independent: ${c.independent ? 'no' : 'yes'}</span>${esc(c.independent || 'the two paths never meet')}${c.independent ? ` (they meet on ${n} of ${LAYERS.length} layers)` : ''}.</div>${c.small ? `<div class="vsmall">${esc(c.small)}</div>` : ''}</div>` +
      `<button type="button" class="play-btn" data-play="0" data-tip="Play the scenario" data-tip-note="${esc(PLAY[state.c][0].when)} · ${esc(PLAY[state.c][0].what)}">${iconSvg('play')}<span>Play the scenario</span><em>${esc(PLAY[state.c][0].t)}</em></button>`;
  }
  function renderChips() {
    const c = CASES[state.c];
    document.getElementById('chips').innerHTML = LAYERS.map((x) => {
      const st = status(c, x.id);
      // the status as a coloured dot, its word and reason in the bubble (DEC-108)
      return `<button type="button" data-l="${x.id}" aria-pressed="${state.layer === x.id}" aria-label="${esc(x.s)}: ${LABEL[st].toLowerCase()}" data-tip="${esc(x.s)}" data-tip-kicker="${STATUS_WORD[st]}" data-tip-note="${esc(reason(c, x.id))}"><i class="dot ${st}" aria-hidden="true"></i>${x.own ? '<span class="own">◆</span>' : ''}${esc(x.s)}</button>`;
    }).join('');
  }
  function renderData() {
    const c = CASES[state.c];
    // one line (DEC-108): what the data shows for this case, the measure in its bubble; the rest opens in the panel
    const line = c.data ? c.data.v.split(' · ')[0] : 'Diversification only apparent in all three chains';
    document.getElementById('data').innerHTML =
      `<span class="k">In the Observatory’s data</span><span class="rows" data-tip="${esc(c.data ? c.data.k : 'First state supplier of raw materials, 2015 → 2025')}" data-tip-note="Eurostat Comext, Europe’s imports from outside the EU">${line}</span><span class="more">Open the test →</span>`;
  }
  function stackCards() {
    if (small()) {
      document.getElementById('layers').style.bottom = '';
      document.getElementById('verdict').style.top = '';
      return;
    }
    document.getElementById('verdict').style.top =
      `${document.getElementById('examples').getBoundingClientRect().bottom + 12}px`;
    const base = 22 + 14; // the cell's bottom edge and its inner margin
    document.getElementById('layers').style.bottom =
      `${document.getElementById('data').getBoundingClientRect().height + base + 10}px`;
    document.getElementById('zoomctl').style.bottom =
      `${document.getElementById('data').getBoundingClientRect().height + document.getElementById('layers').getBoundingClientRect().height + base + 22}px`;
  }

  /* ---------- panel ---------- */
  const euList = (list) =>
    list
      .map(
        ([s, q, w]) =>
          `<p class="q">“${esc(q)}”</p><div class="ref">${esc(SRC[s][0])} · ${esc(w)} · <a href="${SRC[s][1]}" target="_blank" rel="noopener">open ↗</a></div>`,
      )
      .join('');
  /* any other reading ends the scenario being played; the scenario's own panel keeps it */
  function open(k, h, keepPlay = false) {
    if (!keepPlay) stopPlay();
    pk.textContent = k;
    pbody.innerHTML = h;
    pbody.scrollTop = 0;
    panel.classList.remove('closed');
    root.classList.add('panel-open');
    stackCards();
    layout();
  }
  function closePanel() {
    stopPlay();
    panel.classList.add('closed');
    root.classList.remove('panel-open');
    stackCards();
    layout();
  }
  const RULE = pw(
    'ADDITIONAL RULE SUGGESTED',
    'Diversification is not independence: two suppliers whose paths meet can fail together.',
    PERSONAL,
  );
  function openCase() {
    const c = CASES[state.c];
    let h = `<h2>${esc(c.t)}</h2><p class="note" style="margin-top:0">${esc(c.kind)}</p><p>${esc(c.d)}</p>`;
    h += `<div class="box ${c.independent ? 'dv' : 'ok'}"><b>${c.independent ? 'DIVERSIFIED, BUT NOT INDEPENDENT' : 'DIVERSIFIED AND INDEPENDENT'}</b><span>${esc(c.independent ? `The two paths meet: ${c.independent}.` : c.small || 'The two paths never meet.')}</span></div>`;
    if (c.quote) h += `<h3>Official EU text</h3>${euList([c.quote])}`;
    h +=
      '<h3>Layer by layer</h3>' +
      LAYERS.map((x) => {
        const st = status(c, x.id);
        return `<p><b class="st ${st}">${LABEL[st]}</b> ${x.own ? '<span style="color:#f6d77a">◆</span> ' : ''}<b>${esc(x.s)}</b> ${esc(reason(c, x.id))}</p>`;
      }).join('');
    h += RULE;
    h += pw(
      PW,
      state.c === 'co'
        ? 'The cobalt case is the example of the cartography, placed on real geography: the mines and the refinery’s place are chosen to illustrate; the figures are Europe’s imports (Eurostat Comext, 2025).'
        : 'The figures are Europe’s imports from outside the EU (Eurostat Comext, 2025, the Observatory’s dataset). Drawing them as two suppliers’ paths, and which layers they meet on, is the Observatory’s reading. Places marked in amber are chosen to illustrate.',
    );
    open('The case', h);
  }
  /* a site: its role and stage, the path it sits on, Europe's data for its product, what stops if it stops, and the
   layers where the two paths can meet there */
  const ROLE = { mine: 'Mine', ref: 'Refinery', plant: 'Plant', buyer: 'Buyer' };
  const STAGE = { mine: 'extraction', ref: 'transformation', plant: 'transformation', buyer: 'supply' };
  const cn = (k) => CNAME[k] || k;
  const eur = (x) =>
    x >= 1e9 ? `€${(x / 1e9).toFixed(1)} bn` : `€${x >= 1e8 ? Math.round(x / 1e6) : (x / 1e6).toFixed(1)} m`;
  const firstOf = (P, y) => Object.entries(P.y[y].sh).sort((a, b) => b[1] - a[1])[0];
  /* a small line: one share (or ratio) year by year, with a reference line (the EU ceiling, or balance) */
  function spark(vals, ref, refL, col, fmt) {
    const ys = Object.keys(vals).sort(),
      w = 300,
      h = 70,
      pad = 6,
      vs = ys.map((y) => vals[y]).concat(ref);
    const lo = Math.min(...vs),
      hi = Math.max(...vs),
      m = (hi - lo || 1) * 0.15;
    const X = (i) => pad + (i * (w - 2 * pad)) / (ys.length - 1),
      Y = (v) => h - 16 - ((v - lo + m) / (hi - lo + 2 * m)) * (h - 28);
    const pts = ys.map((y, i) => `${X(i).toFixed(1)},${Y(vals[y]).toFixed(1)}`).join(' '),
      last = ys.at(-1);
    return (
      `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><line x1="${pad}" x2="${w - pad}" y1="${Y(ref)}" y2="${Y(ref)}" class="ref"/><text x="${pad}" y="${Y(ref) - 4}" class="refl">${refL}</text>` +
      `<polyline points="${pts}" style="stroke:${col}"/><circle cx="${X(ys.length - 1)}" cy="${Y(vals[last])}" r="3.5" style="fill:${col}"/>` +
      `<text x="${pad}" y="${h - 1}" class="yl">${ys[0]} · ${fmt(vals[ys[0]])}</text><text x="${w - pad}" y="${h - 1}" text-anchor="end" class="yl">${last} · ${fmt(vals[last])}</text></svg>`
    );
  }
  function openSite(id) {
    const c = CASES[state.c],
      s = SITES[id],
      both = shared(c).includes(id),
      P = s.p && PROD[s.p],
      Y = '2025';
    let h = `<h2>${s.p ? elementHtml(s.p) : ''}${esc(s.n)}</h2><p class="note" style="margin-top:0">${esc(s.sub)}</p>`;
    h += `<div class="tags"><span class="tag">${ROLE[s.st]}</span><span class="tag fin">◆ ${STAGE[s.st]} stage</span>${both ? '<span class="tag red">where the paths meet</span>' : ''}${s.ill && !s.fact ? '<span class="tag ill">illustration</span>' : ''}</div>`;
    // the path(s) through this site, step by step
    const paths = [
      ['A', c.A, CA],
      ['B', c.B, CB],
    ].filter(([, ids]) => ids.includes(id));
    if (id !== 'eu') {
      h += `<h3>${both ? 'Both paths go through here' : `On path ${paths[0][0]}`}</h3>`;
      h += paths
        .map(
          ([k, ids, col]) =>
            `<div class="route"><b style="color:${col}">${k}</b>${ids.map((x) => `<span class="${x === id ? 'here' : ''}">${esc(SITES[x].n)}</span>`).join('<i>→</i>')}</div>`,
        )
        .join('');
    }
    // Europe's own data for this site's product
    if (P) {
      const d = P.y[Y],
        rows = Object.entries(d.sh)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5),
        r = d.e / d.i;
      const [k0, x0] = firstOf(P, '2015'),
        [k1, x1] = firstOf(P, Y),
        mine = s.cc && s.cc !== 'EU' && (d.sh[s.cc] || 0) >= 0.005 ? d.sh[s.cc] : null;
      h += `<h3>Europe’s imports of ${esc(P.n)} · ${Y} · by value</h3>`;
      h += rows
        .map(
          ([k, x]) =>
            `<div class="bar"><span style="color:${k === s.cc ? '#f3a99c' : '#cfe1e6'}">${flagHtml(k)}${esc(cn(k))}</span><i style="width:${Math.max(1, x * 100)}%;background:${k === s.cc ? '#f07a68' : '#4f7f90'}"></i><b>${Math.round(x * 100)}%</b></div>`,
        )
        .join('');
      if (d.u > 0.01) h += `<p class="note">Undisclosed (kept confidential): ${Math.round(d.u * 100)}%.</p>`;
      const sc = s.cc && s.cc !== 'EU' && mine != null ? s.cc : k1;
      const ser = Object.fromEntries(Object.entries(P.y).map(([y, v]) => [y, (v.sh[sc] || 0) * 100]));
      h +=
        `<p class="note">${flagHtml(sc)}${esc(cn(sc))}’s share, year by year, against the EU ceiling of 65% from one country (by 2030):</p>` +
        spark(ser, 65, 'EU MAX 65%', sc === 'CN' ? '#f07a68' : '#97e0e8', (v) => `${Math.round(v)}%`);
      h += `<p class="note">First state supplier: ${flagHtml(k0)}${esc(cn(k0))} ${Math.round(x0 * 100)}% in 2015 → ${flagHtml(k1)}${esc(cn(k1))} ${Math.round(x1 * 100)}% in ${Y}.</p>`;
      h += `<div class="box eu"><b>EUROPE’S OWN TRADE · ${esc(P.n.toUpperCase())} · ${Y}</b><span>Imports ${eur(d.i)}, exports ${eur(d.e)}: coverage ratio ${r.toFixed(2)}, ${r >= 1.2 ? 'Europe sells more than it buys' : r < 0.8 ? 'Europe buys more than it sells' : 'balanced'}.</span></div>`;
      h += measuredHtml([
        ['topShare', SAY.topShare],
        ['coverage', SAY.coverage],
      ]);
      // what stops if this site stops
      h += '<h3>If this site stops</h3>';
      if (s.cc === 'EU')
        h += `<p>The European path loses this step. Europe falls back on its imports, where ${flagHtml(k1)}${esc(cn(k1))} supplies ${Math.round(x1 * 100)}% of its ${esc(P.n)}.</p>`;
      else if (both)
        h += `<p><strong class="bad">Both suppliers stop at once.</strong> ${mine ? `${flagHtml(s.cc)}${esc(cn(s.cc))} supplies ${Math.round(mine * 100)}% of Europe’s ${esc(P.n)} (${Y}): there is no second path to fall back on.` : 'There is no second path to fall back on.'}</p>`;
      else {
        const other = [
            ['A', c.A],
            ['B', c.B],
          ].find(([, ids]) => !ids.includes(id)),
          meetAt = other && shared(c).filter((x) => x !== 'eu');
        // with no shared site, the paths can still meet on a layer: one state, one law
        const still =
          meetAt && !meetAt.length
            ? LAYERS.filter((x) => x.at.includes(s.st) && status(c, x.id) === 'meet')
            : [];
        h += `<p>Path ${paths[0][0]} stops here. ${other ? `Path ${other[0]} goes on${meetAt.length ? `, but only as far as “${esc(SITES[meetAt[0]].n)}”, which both paths still need` : ''}.` : ''}${still.length ? ` <strong class="bad">But the two paths still meet: ${esc(still.map((x) => reason(c, x.id)).join(' '))}</strong>` : ''} ${mine ? `${flagHtml(s.cc)}${esc(cn(s.cc))} supplies ${Math.round(mine * 100)}% of Europe’s ${esc(P.n)} (${Y}).` : s.cc ? `${flagHtml(s.cc)}${esc(cn(s.cc))} is not among Europe’s direct suppliers of ${esc(P.n)}: its output reaches Europe through the next step.` : ''}</p>`;
      }
    } else if (id === 'eu') {
      h += `<p>Europe is the buyer at the end of both paths. Each gold ring is a distance from Europe; the EU button turns the globe back to it.</p>`;
      const ps = [...new Set([...c.A, ...c.B].map((x) => SITES[x].p).filter(Boolean))];
      h +=
        `<h3>What Europe buys in this case · ${Y} · by value</h3>` +
        ps
          .map((k) => {
            const d = PROD[k].y[Y],
              [f, x] = firstOf(PROD[k], Y),
              r = d.e / d.i;
            return `<p><b>${esc(PROD[k].n)}</b>: imports ${eur(d.i)}, ${flagHtml(f)}${esc(cn(f))} first with ${Math.round(x * 100)}%; coverage ratio ${r.toFixed(2)}.</p>`;
          })
          .join('');
    }
    // the layers where the two paths can meet at this kind of site
    const ls = LAYERS.filter((x) => x.at.includes(s.st));
    if (ls.length)
      h +=
        `<h3>Where the two paths can meet at this ${ROLE[s.st].toLowerCase()} · tap one</h3>` +
        ls
          .map((x) => {
            const st = status(c, x.id);
            return `<button type="button" class="lay" data-l="${x.id}"><b class="st ${st}">${LABEL[st]}</b>${x.own ? '<span style="color:#f6d77a">◆ </span>' : ''}<em>${esc(x.s)}</em><span>${esc(reason(c, x.id))}</span></button>`;
          })
          .join('');
    if (s.data)
      h += `<div class="box eu"><b>DATA · EUROSTAT COMEXT, OBSERVATORY</b><span>${esc(s.data)}</span></div>`;
    if (s.fact) h += `<h3>Official EU text</h3>${euList([s.fact])}`;
    // what the company itself says of the site, with its source (folded under "Source", DEC-061)
    if (s.co)
      h += `<div class="box ok"><b>LYNAS RARE EARTHS</b><span>${esc(s.co)}</span></div><h3>Source · Lynas</h3><p class="ref">${esc(LYNAS[0])} · <a href="${LYNAS[1]}" target="_blank" rel="noopener">open ↗</a></p>`;
    h += `<h3>Source</h3><p class="ref">Eurostat, EU trade since 1988 by HS2-4-6 and CN8 (Comext DS-045409) · via data.europa.eu · <a href="https://data.europa.eu/data/datasets/vt5w0kors8bqhl2kizqga" target="_blank" rel="noopener">open ↗</a></p>`;
    h += pw(
      PW,
      `${s.ill ? `${esc(s.ill)} ` : ''}The trade figures are official Eurostat data (Europe’s imports from outside the EU). Placing a site on a path, its stage and the reading of each layer are the Observatory’s work.`,
    );
    if (both)
      h += `<p><button type="button" class="lay case" data-case="1"><em>Open the whole case</em><span>Both paths, layer by layer</span></button></p>`;
    open(both ? 'Where the paths meet' : 'Site', h);
  }
  function openLayer(x) {
    const c = CASES[state.c],
      st = status(c, x.id);
    let h = `<h2>${esc(x.s)}</h2>${x.own ? '<span class="orig mine">◆ Systemic cartography</span>' : '<span class="orig eu">From EU texts</span>'}<p class="note" style="margin-top:0">Layer: ${esc(x.l.toLowerCase())}. It concerns the ${x.at.map((a) => ({ mine: 'mines', ref: 'refineries', plant: 'plants' })[a]).join(', ')}, lit on the map.</p>`;
    h += `<p>If the two paths meet on this layer, one event there can cut both suppliers at once.</p>`;
    h += `<div class="box ${st === 'meet' ? 'dv' : st === 'apart' ? 'ok' : 'nd'}"><b>IN “${esc(c.t.toUpperCase())}”: ${LABEL[st]}</b><span>${esc(reason(c, x.id))}</span></div>`;
    h += `<h3>Can the Observatory see it?</h3><p>${esc(MEASURE[x.m])}</p><h3>Official EU texts</h3>${euList(x.eu)}`;
    h += x.own
      ? pw(
          PW,
          `The layer comes from the cartography (dimension: ${esc(x.l.toLowerCase())}); reading the case on it is the Observatory’s work.`,
        )
      : pw(PW, `${esc(x.why)} Reading it as a layer where two supply paths can meet is the Observatory’s.`);
    if (x.id === 'res' || x.id === 'geo')
      h += `<div class="box dv"><b>WHERE THE EU LOOKS DIFFERENTLY</b><span>The EU measures how concentrated supply is, country by country and stage by stage (for instance, no more than 65% from one country). It does not check whether two suppliers lead back to the same site.</span></div>`;
    open('Layer', h);
  }
  function openData() {
    let h = `<h2>Diversified on paper, not in fact</h2><p>The Observatory tested its three chains with its own trade data. Diversification counts as <b>real</b> only when three things hold together: supply became less concentrated, the first supplier of raw materials changed, and the new first supplier holds a smaller share than the old one.</p>`;
    h +=
      `<h3>First state supplier of raw materials, 2015 → 2025, by value</h3>` +
      CHAINS3.map(
        ([, n, a, x, b, y]) =>
          `<p><b>${esc(n)}</b>: ${esc(a)} ${x}% → ${esc(b)} ${y}%. ${a === b ? 'Same state first.' : 'A new first state, holding more.'}</p>`,
      ).join('');
    h += `<div class="box dv"><b>ONLY APPARENT IN ALL THREE CHAINS</b><span>The same state stayed first, or a new first state holds a larger share. By weight, the result is the same.</span></div>`;
    const c = CASES[state.c];
    if (c.data) h += `<h3>This case in the data</h3><p>${esc(c.data.k)}: ${c.data.v}.</p>`;
    h += `<h3>Source</h3><p class="ref">Eurostat, EU trade since 1988 by HS2-4-6 and CN8 (Comext DS-045409) · via data.europa.eu · <a href="https://data.europa.eu/data/datasets/vt5w0kors8bqhl2kizqga" target="_blank" rel="noopener">open ↗</a></p><p class="note">Observatory edition 2026, data to 2025.</p>`;
    h += pw(
      PW,
      'The trade figures are official Eurostat data. The three-condition test and its reading are the Observatory’s own work (validated on 21 Nov 2026).',
    );
    open('Observatory data', h);
  }

  /* ---------- the game: a scenario plays beat by beat (two to four, beatsOf), on the globe and in the panel together */
  // one beat every 3.6 s, so the reader follows each one; the globe turns to each beat as it comes (Stéphane, 25 Nov:
  // "the step are running to quickly in the scenario, slow it down")
  const BEATS = reduced ? [0, 0, 0, 0] : [2000, 5600, 9200, 12800];
  const srcLink = ([name, url]) =>
    `<p class="ref">${esc(name)} · <a href="${url}" target="_blank" rel="noopener">open ↗</a></p>`;
  function stopPlay() {
    play.timers.forEach(clearTimeout);
    play.timers = [];
    play.focus = null;
    play.beat = 0;
    if (!play.phase) return;
    play.phase = 0;
    drawCase();
  }
  function startPlay(k) {
    stopPlay();
    state.layer = null;
    renderChips();
    play.k = k;
    const c = CASES[state.c],
      step = PLAY[state.c][k],
      cut = reached(c, step);
    // the panel tells the scenario beat by beat, each beat appearing as the globe shows it
    const at = (i) => `style="--at:${BEATS[i]}ms"`;
    let h = `<h2>${esc(step.t)}</h2><div class="tags"><span class="tag">Scenario</span>${step.real ? '<span class="tag red">real event</span>' : '<span class="tag ill">illustration</span>'}<span class="tag">${esc(c.b)}</span></div>`;
    // each beat is a button: a tap turns the globe to its place and rings it in gold
    const kinds = beatsOf(c, step),
      go = goesOn(c, step),
      last = kinds.length - 1;
    const NOTE = {
      event: 'The event',
      reach: 'Who it reaches',
      other: 'The other option',
      shared: 'The site both paths share',
      europe: 'Europe',
    };
    const beat = (n) =>
      `data-beat="${n}" role="button" tabindex="0" data-tip="Show it on the globe" data-tip-note="${NOTE[kinds[n - 1]]}"`;
    const pill = (p) =>
      `<span class="${cut.includes(p) ? 'off' : 'on'}"><b style="color:${p === 'A' ? CA : CB}">${p}</b>${cut.includes(p) ? (step.act === 'stop' ? 'stops' : 'hangs on one decision') : 'goes on'}</span>`;
    const body = {
      // with another option, the event says at once which path it stops: its place shows once
      event: `<h4>The event · ${esc(step.when)}</h4><p>${esc(step.what)}</p>${kinds.includes('reach') ? '' : `<p>${esc(step.reach)}</p><p class="paths">${cut.map(pill).join('')}</p>`}`,
      reach: `<h4>Who it reaches</h4><p>${esc(step.reach)}</p><p class="paths">${cut.map(pill).join('')}</p>`,
      other: `<h4>The other option</h4><p>${esc(step.goes || '')}</p><p class="paths">${go.map(pill).join('')}</p>`,
      shared: step.shared ? `<h4>${esc(step.shared[0])}</h4><p>${esc(step.shared[1])}</p>` : '',
      europe: `<h4>Europe</h4><div class="box ${step.lesson[0]}"><b>${esc(step.lesson[1])}</b><span>${esc(step.lesson[2])}</span></div>${step.after.map((x) => `<p>${esc(x)}</p>`).join('')}`,
    };
    kinds.forEach((k, i) => {
      h += `<div class="play-step" ${at(i)} ${beat(i + 1)}><b class="n">${i + 1}</b><div>${body[k]}</div></div>`;
    });
    h += `<div class="play-step" ${at(last)}><p class="play-actions"><button type="button" class="lay play" data-play="${k}"><em>${iconSvg('reset')} Play again</em></button>${step.next ? `<button type="button" class="lay play next" data-play="${k + 1}"><em>${esc(step.next)} →</em></button>` : ''}</p>`;
    h +=
      `<h3>Other scenarios</h3>` +
      Object.keys(PLAY)
        .filter((x) => x !== state.c)
        .map(
          (x) =>
            `<button type="button" class="lay play" data-play-case="${x}"><em>${iconSvg('play')} ${esc(PLAY[x][0].t)}</em><span>${esc(CASES[x].b)}</span></button>`,
        )
        .join('') +
      '</div>';
    if (step.src || step.after_src)
      h += `<h3>Sources</h3>${step.src ? srcLink(step.src) : ''}${step.after_src ? srcLink(step.after_src) : ''}`;
    h += pw(
      PW,
      step.real
        ? `The event and its date are official (sources above). Placing it on the case’s two paths, and what it reaches, is the Observatory’s reading${state.c === 'co' ? '; the cobalt case’s mines and refinery are placed to illustrate' : ''}.`
        : 'This event is an illustration: it shows what a shared site means, not something that happened.',
    );
    open('Scenario', h, true);
    // the globe turns to the case, then the event strikes, reaches its paths, and Europe gets its outcome
    aim(false);
    drawCase();
    BEATS.slice(0, kinds.length).forEach((ms, i) =>
      play.timers.push(
        life.later(() => {
          play.phase = i + 1;
          focusBeat(i + 1);
        }, ms),
      ),
    );
  }
  /* a beat on the globe: 1 the event's place (its state, or the site it strikes), 2 the sites of the paths it reaches,
   3 Europe. The globe turns there and rings those sites in gold; the beat is marked in the panel. */
  function focusBeat(n) {
    if (!play.phase || n > play.phase) return;
    const c = CASES[state.c],
      step = PLAY[state.c][play.k];
    let ids,
      extra = [];
    const kind = beatsOf(c, step)[n - 1],
      sites = sitesOf(c, step);
    if (kind === 'event') {
      ids = step.hits;
      const z = step.zone && countries && countries.find((d) => d.id === step.zone);
      if (z) extra = [d3.geoCentroid(z)];
    }
    // who it reaches: only the sites the event has not shown yet (a site shows once)
    else if (kind === 'reach') ids = reachedSites(c, step).filter((id) => !step.hits.includes(id));
    // the other option alone, then the site it still shares with the path that stops
    else if (kind === 'other') ids = sites.other;
    else if (kind === 'shared') ids = sites.shared;
    else ids = ['eu'];
    if (!ids.length) ids = step.hits;
    play.focus = ids;
    play.beat = n;
    pbody
      .querySelectorAll('[data-beat]')
      .forEach((el) => el.classList.toggle('is-focus', +el.dataset.beat === n));
    drawCase();
    aimLL([...ids.map((id) => SITES[id].ll), ...extra], false, true);
  }

  /* ---------- controls ---------- */
  // the page opens on Europe, whole globe in view; choosing a case then turns the globe towards its sites
  let opened = false;
  function refresh(instant) {
    renderExamples();
    renderVerdict();
    renderChips();
    renderData();
    stackCards();
    layout();
    drawCase();
    if (opened) aim(instant);
    else {
      toEurope(true);
      opened = true;
    }
  }
  document.getElementById('examples').addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    state.c = b.dataset.c;
    state.layer = null;
    closePanel();
    refresh(false);
  });
  document.getElementById('chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]');
    if (!b) return;
    state.layer = state.layer === b.dataset.l ? null : b.dataset.l;
    renderChips();
    drawCase();
    // the panel opens first, so the globe centres the lit sites in the room it leaves
    if (state.layer) {
      const x = LAYERS.find((l) => l.id === state.layer);
      openLayer(x);
      aimLayer(x);
    } else {
      closePanel();
      aim(false);
    }
  });
  // the scenario button of the case card
  document.getElementById('verdict').addEventListener('click', (e) => {
    const b = e.target.closest('[data-play]');
    if (b) startPlay(Number(b.dataset.play));
  });
  const dataEl = document.getElementById('data');
  dataEl.onclick = openData;
  dataEl.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openData();
    }
  };
  document.getElementById('pclose').onclick = () => {
    state.layer = null;
    renderChips();
    drawCase();
    closePanel();
  };
  pbody.addEventListener('click', (e) => {
    // in a scenario: play it again, play its next event, or switch to another case's scenario
    const beatEl = e.target.closest('[data-beat]');
    if (beatEl) return focusBeat(+beatEl.dataset.beat);
    const again = e.target.closest('[data-play]');
    if (again) return startPlay(Number(again.dataset.play));
    const other = e.target.closest('[data-play-case]');
    if (other) {
      stopPlay();
      state.c = other.dataset.playCase;
      state.layer = null;
      refresh(false);
      return startPlay(0);
    }
    if (e.target.closest('[data-case]')) return openCase();
    const b = e.target.closest('[data-l]');
    if (!b) return;
    state.layer = b.dataset.l;
    renderChips();
    drawCase();
    const x = LAYERS.find((l) => l.id === state.layer);
    openLayer(x);
    aimLayer(x);
  });
  // the layers fold as the question card, folded at first (Stéphane, 28 Nov): the arrow opens and folds them; once
  // they have eased, the globe takes its new room, as when the card folds
  const layersEl = document.getElementById('layers'),
    layersFold = layersEl?.querySelector('.layers__fold'),
    layersToggle = layersEl?.querySelector('.layers__toggle');
  if (layersFold) layersFold.firstElementChild.inert = true;
  layersToggle?.addEventListener('click', () => {
    const open = layersEl.classList.toggle('is-open');
    const label = open ? 'Fold the layers' : 'Show the layers';
    layersToggle.setAttribute('aria-expanded', String(open));
    layersToggle.setAttribute('aria-label', label);
    layersToggle.dataset.tip = label;
    layersFold.firstElementChild.inert = !open;
    if (reduced) window.dispatchEvent(new Event('carto:reframe'));
  });
  layersFold?.addEventListener('transitionend', (e) => {
    if (e.target === layersFold && e.propertyName === 'grid-template-rows')
      window.dispatchEvent(new Event('carto:reframe'));
  });
  // the question card folds or unfolds: the globe's frame follows with the card's timing, its size easing as it does
  let glide = null;
  life.on(window, 'carto:reframe', () => {
    const from = { ...box },
      k = scaleGoal / box.r;
    stackCards();
    layout();
    const to = { ...box };
    scaleGoal = box.r * k;
    if (!reduced) {
      box.cx = from.cx;
      box.cy = from.cy;
      glide = { t0: performance.now(), from, to };
    }
    drawCase();
  });
  pbody.addEventListener('keydown', (e) => {
    const beatEl = e.target.closest('[data-beat]');
    if (beatEl && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      focusBeat(+beatEl.dataset.beat);
    }
  });
  // a new window size keeps the globe where it is: only the cards and the frame follow
  let rt;
  life.on(window, 'resize', () => {
    clearTimeout(rt);
    rt = life.later(() => {
      const k = scaleGoal / box.r;
      stackCards();
      layout();
      scaleGoal = box.r * k;
      scaleNow = scaleGoal * zoomK;
      drawCase();
    }, 150);
  });
  {
    const hc = new URLSearchParams(location.hash.slice(1)).get('case');
    if (CASES[hc]) state.c = hc;
  }
  refresh(true);
  life.frame(tick);
  // the world outline (Natural Earth 1:110m via world-atlas); everything else works without it
  worldOutline()
    .then((features) => {
      if (!life.alive) return;
      countries = features;
      drawCase();
    })
    .catch(() => {});
}

/* the world outline, fetched and parsed once per visit: a return to the page reuses it (as libraries.ts keeps d3) */
let outline = null;
function worldOutline() {
  outline ??= fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json')
    .then((r) => r.json())
    .then((topo) => topojson.feature(topo, topo.objects.countries).features)
    .catch((error) => {
      outline = null;
      throw error;
    });
  return outline;
}
