// The cartography's evidence map: the whole cartography, then one zoom per block, with the EU texts that back it
// (source: evaluation/project/cartography/EVIDENCE_MAP.html; the EU outline: the site's own geography-eu.ts).
// Phase 1 port (22 Nov 2026): the standalone page's own script, run inside the site with its content unchanged. It
// is scoped to its page (`root`), and every listener, timer and frame it leaves outside its elements goes through
// `life`, so leaving the page stops it. Plain JavaScript, as on the page; d3 comes from `libraries.ts`.

// The browser and library globals this script reads (ESLint lints plain JavaScript without browser globals).
/* global URLSearchParams, clearInterval, document, location, matchMedia */

import { euContext, euMembers, euPoint } from '~/drawings/data/geography-eu';
import { iconSvg } from '../kit/icons';
import { EVIDENCE_PURPOSE, purposeClick, purposeHtml } from '../purpose';
import { esc } from '../kit/html';

// The 27 member states and the neighbours drawn faintly around them; the standalone page left out Iceland and Libya.
const OUTSIDE_LEFT_OUT = new Set(['Iceland', 'Libya']);
const GEO = {
  members: euMembers.map((c) => ({ n: c.name, d: c.d })),
  context: euContext.filter((c) => !OUTSIDE_LEFT_OUT.has(c.name)).map((c) => ({ n: c.name, d: c.d })),
};

export function mountEvidenceMap(root, life) {
  /* ---------- EU sources ---------- */
  const SRC = {
    S1: [
      'European Economic Security Strategy, JOIN(2023) 20',
      '20 Jun 2023',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52023JC0020',
    ],
    S2: [
      'Critical Raw Materials Act, Regulation (EU) 2024/1252',
      '11 Apr 2024',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32024R1252',
    ],
    S3: [
      'Critical technology areas, Recommendation (EU) 2023/2113',
      '3 Oct 2023',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023H2113',
    ],
    S4: [
      'European Chips Act, Regulation (EU) 2023/1781',
      '13 Sep 2023',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023R1781',
    ],
    S5: [
      'Strategic dependencies and capacities, SWD(2021) 352',
      '5 May 2021',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52021SC0352',
    ],
    S6: [
      'The future of European competitiveness, Part A (Draghi report)',
      '9 Sep 2024',
      'https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en',
    ],
    S7: [
      'EU coordinated risk assessment of 5G networks, NIS Cooperation Group',
      '9 Oct 2019',
      'https://ec.europa.eu/newsroom/dae/redirection/document/62132',
    ],
    S8: [
      'Strategic dependencies, second in-depth reviews, SWD(2022) 41',
      '22 Feb 2022',
      'https://data.consilium.europa.eu/doc/document/ST-6506-2022-INIT/en/pdf',
    ],
    S9: [
      'A Strategic Compass for Security and Defence, Council 7371/22',
      '21 Mar 2022',
      'https://data.consilium.europa.eu/doc/document/ST-7371-2022-INIT/en/pdf',
    ],
    S10: [
      "The EU's strategy for microchips, ECA Special Report 12/2025",
      '28 Apr 2025',
      'https://www.eca.europa.eu/ECAPublications/SR-2025-12/SR-2025-12_EN.pdf',
    ],
    S11: [
      'EU Space Strategy for Security and Defence, JOIN(2023) 9',
      '10 Mar 2023',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52023JC0009',
    ],
    S12: [
      'European Defence Industrial Strategy, JOIN(2024) 10',
      '5 Mar 2024',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52024JC0010',
    ],
    S13: [
      'Anti-Coercion Instrument, Regulation (EU) 2023/2675',
      '22 Nov 2023',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023R2675',
    ],
    S14: [
      'Critical Entities Resilience Directive (EU) 2022/2557',
      '14 Dec 2022',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32022L2557',
    ],
    S15: [
      'NIS2 Directive (EU) 2022/2555',
      '14 Dec 2022',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32022L2555',
    ],
    S16: [
      'Data Act, Regulation (EU) 2023/2854',
      '13 Dec 2023',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023R2854',
    ],
    S17: [
      'Digital Decade Policy Programme 2030, Decision (EU) 2022/2481',
      '14 Dec 2022',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32022D2481',
    ],
  };
  /* how an EU text relates to the cartography */
  const KIND = {
    eu: ['EU confirms', 'k-eu'],
    part: ['EU confirms in part', 'k-eu'],
    add: ['EU adds · divergence', 'k-div'],
    dv: ['Divergence', 'k-div'],
    own: ['Mine · no EU counterpart', 'k-own'],
  };

  /* ---------- click texts: [title, what it is, why it matters, EU text [source, place, quote, kind] or null] ---------- */
  const C = {
    'ov-fin': [
      'Finality',
      "Ensuring the resilience of the European technology system means preserving Europe's essential functions, by preventing the risks of rupture or instrumentalisation of its dependencies, so as to limit, ultimately, the risks of political, societal and economic instability that could result.",
      'Everything in the map serves it: keep the functions running, not produce everything.',
      ['S1', '§2, risk 4', '(4) weaponisation of economic dependencies or economic coercion', 'eu'],
    ],
    'ov-feed': [
      'Chains deliver the needs',
      'Each value chain ends by delivering a need: a material, a component, a piece of equipment.',
      'A dependency upstream reaches the systems through the needs.',
      ['S1', '§2', 'These risks can occur along the entire value chain', 'part'],
    ],
    'ov-val': [
      'Systems → functions',
      'Which system supports which function: the cartography’s mapping table of 9 Nov (09:13), direct and other contributions.',
      'Validated on 21 Nov 2026. EU texts state such links in prose; none maps them.',
      [
        'S11',
        'Introduction',
        'The functioning of economies, citizens and public policies increasingly relies on space-related services',
        'part',
      ],
    ],
    'ov-b3': [
      'Real independence',
      'An alternative is truly independent when it keeps a need or function running without sharing the same points of failure or levers of instrumentalisation.',
      'Diversification is not independence: several suppliers can share one point of failure.',
      ['S7', '§2.42', 'creates single points of failure', 'part'],
    ],
    'ov-b4': [
      'Five levers of resilience',
      'Internal production, independent alternatives (internal and external), secured primary resources, secured external supply.',
      'Complementary, not exclusive.',
      [
        'S9',
        'PDF p. 30',
        'technological sovereignty in some critical technology areas, mitigating strategic dependencies in others',
        'eu',
      ],
    ],
    'dv-fn': [
      'Divergence · scope of functions',
      'EU law lists health, safety, energy and environment among essential functions.',
      'The cartography’s functions cover the technology systems in scope. Whether to widen them stays open.',
      ['S14', 'Art. 2(5)', 'vital societal functions, economic activities, public health and safety', 'dv'],
    ],
    'dv-chain': [
      'Divergence · ends of the chain',
      'EU chains start with exploration and end with recycling (25% benchmark).',
      'The cartography’s chain runs from access to the resource to delivery. Whether recycling fits a stage or a lever is open.',
      [
        'S6',
        'Ch. 4, PDF p. 59',
        'covering all stages of the supply chain (from exploration to recycling)',
        'add',
      ],
    ],
    'dv-risk': [
      'Divergence · risk factors',
      'EU stress tests add energy supply, workforce and natural disasters; the supply-risk formula adds substitution.',
      'They sit outside the cartography’s six dimensions; energy could sit under logistic and operational. Open.',
      [
        'S2',
        'Art. 20(1)(c)',
        'the geopolitical situation, logistics, energy supply, workforce or natural disasters',
        'add',
      ],
    ],
    'dv-lev': [
      'Divergence · EU tools outside the cartography’s levers',
      'Recycling, stockpiles, less demand, protective tools (screening, export controls, anti-coercion).',
      'Stockpiles could sit under lever 5; protective tools guard against instrumentalisation. Open.',
      ['S2', 'Art. 22', 'strategic stocks', 'add'],
    ],

    eu: [
      'The European Union',
      '27 Member States, where the essential functions must keep running.',
      'The aim is to keep functions running, not to produce everything: resilience is not autarky.',
      ['S1', '§1', 'ensuring that the European Union continues to benefit from an open economy', 'eu'],
    ],
    out1: [
      'A supplier outside the EU',
      'A dependency: goods, services, data, skills or technologies that come from outside.',
      'Exposure is not vulnerability. A dependency matters when it can be cut or used.',
      [
        'S5',
        '§1.1, Box 1',
        'supply of goods, services, data, infrastructures, skills and technologies',
        'eu',
      ],
    ],
    out2: [
      'A supplier outside the EU',
      'A second dependency, on another route.',
      'Each dependency is watched for the same two risks.',
      null,
    ],
    rupture: [
      'Rupture',
      'A dependency that stops: a supply cut or a shortage.',
      'The first risk the finality prevents.',
      ['S1', '§2, risk 1', 'the unavailability or scarcity of critical products, or inputs in the EU', 'eu'],
    ],
    instr: [
      'Instrumentalisation',
      'A dependency used on purpose, as a lever to force a choice.',
      'The second risk. EU law defines coercion the same way (ACI, Art. 2(1)).',
      ['S1', '§2, risk 4', '(4) weaponisation of economic dependencies or economic coercion', 'eu'],
    ],
    fns: [
      'Essential functions',
      'What Europe must keep running: defence, deterrence, communication, economy, innovation, decision.',
      'The finality preserves functions; the Observatory measures needs and systems.',
      ['S14', 'Art. 2(5)', 'vital societal functions, economic activities, public health and safety', 'part'],
    ],
    'f-def': [
      'Defence',
      'A strategic function (N3).',
      'Named as a function in EU law.',
      [
        'S4',
        'recital 1',
        "essential to the functioning of today's economy and society as well as defence and security",
        'eu',
      ],
    ],
    'f-det': [
      'Deterrence',
      'A strategic function (N3).',
      'No EU text checked names it as a function: mine.',
      null,
    ],
    'f-com': [
      'Communication',
      'A strategic function (N3).',
      'Carried by space systems and telecommunications.',
      null,
    ],
    'f-eco': [
      'Economy',
      'A strategic function (N3).',
      'Named as a function in EU law.',
      [
        'S4',
        'recital 1',
        "essential to the functioning of today's economy and society as well as defence and security",
        'eu',
      ],
    ],
    'f-inn': [
      'Innovation',
      'A strategic function (N3).',
      'No EU text checked names it as a function: mine.',
      null,
    ],
    'f-dec': [
      'Decision',
      'A strategic function (N3).',
      'Named in the EU space strategy.',
      ['S11', 'Introduction', 'to support decision-making and actions of the EU', 'eu'],
    ],

    'n1-raw': [
      'Raw materials',
      'Extracted and refined materials a system is built from.',
      'The need where Europe depends most, upstream.',
      ['S4', 'recital 48', 'availability of raw materials, intermediate products and human capital', 'eu'],
    ],
    'n1-comp': [
      'Electronic components',
      'Parts built into equipment: a microprocessor is not a flight computer.',
      'The component rule keeps parts and systems apart.',
      ['S3', 'point 1(a)', 'Semiconductors, microelectronics and photonics are essential components', 'eu'],
    ],
    'n1-eq': [
      'Equipment and infrastructure',
      'Machines, networks and installations a system runs on.',
      'Named in the Chips Act early-warning list.',
      ['S4', 'recital 48', 'appropriate manufacturing equipment', 'eu'],
    ],
    'n1-sw': [
      'Software',
      'Programs a system needs to run.',
      'Trade statistics cannot see it: a stated limit of the Observatory.',
      ['S8', 'PDF p. 4', 'strategic dependencies also exist in the areas of services and technologies', 'eu'],
    ],
    'n1-svc': [
      'Technology services',
      'Services bought to run a system, such as cloud or maintenance.',
      'Out of reach of trade data, like software.',
      ['S8', 'PDF p. 4', 'strategic dependencies also exist in the areas of services and technologies', 'eu'],
    ],
    'n1-data': [
      'Data',
      'The data needed to run a system, not the data it produces (the cartography’s rule).',
      'EU texts treat data as an input; none states the cartography’s rule.',
      ['S11', 'Introduction', 'increasingly relies on space-related services and data', 'part'],
    ],
    'n1-skills': [
      'Skills and know-how',
      'People and knowledge a system needs.',
      'A shortage named by the EU auditor for chips.',
      ['S10', 'PDF p. 45', 'the semiconductor industry faces a severe shortage of skilled labour', 'eu'],
    ],
    'n2-acc': [
      'Access to space and space transport',
      'Launchers and the means to reach orbit.',
      'Other systems depend on it: satellites must be launched and replaced.',
      [
        'S11',
        '§2.4',
        'EU autonomous access to space is essential for the resilience of space infrastructure',
        'eu',
      ],
    ],
    'n2-spc': [
      'Space systems and missions',
      'Satellites and their services: navigation, observation, secure communications.',
      'EU texts separate them from launchers, as I do.',
      ['S11', 'Introduction', 'Galileo, Copernicus and IRIS² for secure communications', 'eu'],
    ],
    'n2-com': [
      'Communications and telecommunications',
      'Terrestrial and satellite networks.',
      'A critical system with its own supply chain.',
      ['S7', '§2.39', 'Important vulnerabilities stem from a lack of diversity in equipment', 'eu'],
    ],
    'n2-dc': [
      'Data centres',
      'Where data is stored and processed.',
      'Listed among critical entities in EU law.',
      ['S14', 'Annex', 'Providers of data centre services', 'eu'],
    ],
    'n2-ai': [
      'Artificial intelligence',
      'Models and the computing they run on.',
      'Often depends on data centres (an N2 ↔ N2 link).',
      ['S3', 'point 1(b)', 'AI (software), high-performance computing, cloud and edge computing', 'eu'],
    ],
    'n2-wpn': [
      'Weapons systems',
      'Defence equipment and its command and control.',
      'The EU wants to reduce its strategic dependencies in critical technologies and value chains.',
      [
        'S9',
        'PDF p. 34',
        'reduce our strategic dependencies in critical technologies and value chains',
        'eu',
      ],
    ],
    'n2n2-a': [
      'N2 ↔ N2 · space',
      'Space systems need launchers.',
      'Systems depend on each other, in both directions.',
      ['S11', '§2.4', 'including for the replenishment of constellations', 'eu'],
    ],
    'n2n2-b': [
      'N2 ↔ N2 · AI',
      'AI often needs data centres.',
      'A failure in one system can reach another.',
      ['S7', '§2.54', 'interdependencies between 5G networks and many other systems in critical areas', 'eu'],
    ],
    n23: [
      'Systems → functions',
      'Which system supports which function: the cartography’s mapping table of 9 Nov (09:13), direct and other contributions.',
      'Validated on 21 Nov 2026. EU texts state such links in prose; none maps them.',
      [
        'S11',
        'Introduction',
        'The functioning of economies, citizens and public policies increasingly relies on space-related services',
        'part',
      ],
    ],
    'm-acc': [
      'Access to space → functions',
      'Direct: none. Other: communication and defence, through the systems it deploys.',
      'Launchers put the satellites of other functions in orbit.',
      null,
    ],
    'm-spc': [
      'Space systems → functions',
      'Direct: communication (dedicated satellites), defence (dedicated military systems). Other: decision, by using the data.',
      'Serves several functions directly, depending on the mission.',
      null,
    ],
    'm-com': [
      'Communications → functions',
      'Direct: communication. Other: defence (military transmissions).',
      'It carries what the other functions exchange.',
      null,
    ],
    'm-dc': [
      'Data centres → functions',
      'Direct: none. Other: decision, through the applications it hosts.',
      'Its reach goes through the systems it hosts.',
      null,
    ],
    'm-ai': [
      'Artificial intelligence → functions',
      'Direct: decision, in some automated decision systems. Other: defence, depending on the application.',
      'Not always indispensable to the systems it serves (the cartography).',
      null,
    ],
    'm-wpn': [
      'Weapons systems → functions',
      'Direct: defence, and deterrence for the systems concerned.',
      'Not every weapons system serves deterrence the same way (the cartography).',
      null,
    ],
    'doc-swd': [
      'SWD(2021) 352 · Box 1',
      "The Commission's definition of dependencies.",
      'The seven needs, almost word for word.',
      [
        'S5',
        '§1.1, Box 1',
        'supply of goods, services, data, infrastructures, skills and technologies',
        'eu',
      ],
    ],
    'doc-rec': [
      'Divergence · Recommendation (EU) 2023/2113',
      'The EU list of ten critical technology areas.',
      'It mixes components and systems in one list. I keep three levels apart (kept, 20 Nov).',
      ['S3', 'Annex', 'Dedicated space-focused technologies, ranging from component to system level', 'dv'],
    ],
    'doc-cer': [
      'CER Directive · Art. 2(5)',
      'The EU definition of an essential service.',
      'Same idea as the cartography’s functions, with a wider scope.',
      ['S14', 'Art. 2(5)', 'vital societal functions, economic activities, public health and safety', 'part'],
    ],

    's3-explor': [
      'Exploration · EU adds',
      'Finding new deposits, before extraction.',
      'In EU chains, not in mine: a divergence, open.',
      [
        'S6',
        'Ch. 4, PDF p. 59',
        'covering all stages of the supply chain (from exploration to recycling)',
        'add',
      ],
    ],
    's3-mine': [
      'Extraction',
      'Access to the resource, and mining.',
      'Securing it does not secure the rest of the chain.',
      null,
    ],
    's3-ref': [
      'Refining',
      'Transformation: separating and refining the ore.',
      'Where concentration peaks.',
      [
        'S6',
        'Ch. 4, PDF p. 58',
        'highly concentrated in a handful of providers, especially for processing and refining',
        'eu',
      ],
    ],
    's3-mag': [
      'Permanent magnets',
      'Transformation into a component.',
      'Built into motors, turbines, drives and defence equipment.',
      null,
    ],
    's3-sup': [
      'Supply',
      'Suppliers and intermediaries that sell to European users.',
      'EU law makes large firms map each stage.',
      [
        'S2',
        'Art. 24(2)(a)',
        'where the strategic raw materials they use are extracted, processed or recycled',
        'eu',
      ],
    ],
    's3-ship': [
      'Transport and delivery',
      'Shipping to Europe.',
      'EU texts treat logistics as a risk factor, not a stage: a divergence of framing.',
      [
        'S2',
        'Art. 20(1)(c)',
        'the geopolitical situation, logistics, energy supply, workforce or natural disasters',
        'dv',
      ],
    ],
    's3-eu': ['Europe', 'Where the material is used.', 'The end of the cartography’s chain.', null],
    's3-rec': [
      'Recycling · EU adds',
      'Recovering materials from end-of-life products.',
      'An EU benchmark (25%) outside the cartography’s chain: a divergence, open.',
      ['S2', 'Art. 5(1)(a)', "at least 25% of the Union's annual consumption", 'add'],
    ],
    's3-shares': [
      "China's share, stage by stage",
      'Rare earths, Europe’s imports from outside the EU in 2025: China supplies 37% of the compounds, 78% of the metals and 88% of the magnets (Eurostat Comext).',
      'Diversified at the first step, one country at the last: the opposite of an independent chain.',
      null,
    ],
    's3-own': [
      "Europe's own production",
      'No rare-earth mining yet (LKAB’s project in development); a first magnet plant in Narva, Estonia. In 2025 Europe exported €0.10 of magnets for every €1 it imported (Eurostat Comext).',
      'Answers "can Europe produce it?" stage by stage.',
      null,
    ],
    's3-crma': [
      'Critical Raw Materials Act · Art. 5(1)(b)',
      'An EU benchmark: no third country above 65% of EU consumption, at each stage.',
      'EU law now measures dependency stage by stage, as the cartography’s chain does.',
      ['S2', 'Art. 5(1)(b)', 'at any relevant stage of processing', 'eu'],
    ],
    's3-caps': [
      'A 65% cap at each stage',
      'The same benchmark applies to extraction, refining and further processing.',
      'Securing one stage does not secure the next.',
      ['S2', 'recital 11', 'prevent any bottlenecks at intermediate stages', 'eu'],
    ],

    's4-mineA': [
      'Mine A · country 1',
      'The first source of the cartography’s example (cobalt).',
      'Diversified at extraction.',
      null,
    ],
    's4-mineB': [
      'Mine B · country 2',
      'A second source, in another country.',
      'Two suppliers, two countries: diversified.',
      null,
    ],
    's4-div': [
      'Diversified',
      'Two mines, two countries.',
      'EU texts count this as progress.',
      ['S1', '§1', 'diversifying sources of supply and export markets', 'part'],
    ],
    's4-ref': [
      'One shared refiner',
      'Both chains go through the same refining actor.',
      'One point of failure: one decision or one incident stops both.',
      ['S7', '§2.42', 'creates single points of failure', 'part'],
    ],
    's4-eu': ['Europe', 'Where the cobalt is used.', 'Reached by two chains that are not independent.', null],
    'd-ind': [
      'Industrial',
      'Do the alternatives depend on the same critical producer or subcontractor?',
      'Not measurable with the validated data: a stated limit.',
      ['S5', '§1.1', 'dependence on a very limited set of companies', 'part'],
    ],
    'd-res': [
      'Resources',
      'Do they use the same critical extraction or transformation sources?',
      'The dimension that catches the shared refiner. Partly measurable (upstream product codes).',
      ['S2', 'Annex II', 'as a proxy for concentration of supply across countries', 'eu'],
    ],
    'd-sup': [
      'Supply',
      'Same suppliers, intermediaries or chains? Can access be cut at the same time?',
      'Measurable: supplier countries and concentration.',
      ['S7', '§2.37', "The supplier's ability to assure supply.", 'eu'],
    ],
    'd-geo': [
      'Geopolitical and legal',
      'Can one state, actor or legal framework constrain them at the same time?',
      'Measurable. Also EU extraterritorial-law safeguards (Chips Act rec. 35, Data Act Art. 32).',
      [
        'S7',
        '§2.37',
        'The likelihood of the supplier being subject to interference from a non-EU country',
        'eu',
      ],
    ],
    'd-tec': [
      'Technological',
      'Do they share technologies, licences, components or software controlled by one actor?',
      'Not measurable with the validated data: a stated limit.',
      ['S15', 'recital 90', 'technological lock-in or provider dependency', 'eu'],
    ],
    'd-log': [
      'Logistic and operational',
      'Same critical infrastructure? Can they keep the service running in time?',
      'Not measurable with the validated data: a stated limit.',
      ['S12', '§1.5', 'delivering what is needed, when it is needed', 'part'],
    ],
    's4-yard': [
      'Divergence · the EU yardstick',
      'Concentration by country, stage by stage: the 65% cap and the HHI.',
      'It counts countries; it does not trace two suppliers to one shared actor.',
      ['S2', 'Annex II', 'as a proxy for concentration of supply across countries', 'dv'],
    ],
    's4-test': [
      'The independence test · six dimensions',
      'Each alternative checked for one shared point of failure.',
      'No EU text offers an integrated test.',
      [
        'S5',
        '§2.4',
        'the diversification capacity could be complemented with a risk analysis of the trading partner',
        'own',
      ],
    ],

    's5-eu': [
      'Europe',
      'Where the five levers act together.',
      'Complementary, not exclusive.',
      [
        'S9',
        'PDF p. 30',
        'technological sovereignty in some critical technology areas, mitigating strategic dependencies in others',
        'eu',
      ],
    ],
    o1: [
      'Lever 1 · Internal production',
      'Producing in Europe.',
      'EU targets exist in law, such as 20% of world chip production by 2030.',
      [
        'S17',
        'Art. 4(1)(2)(b)',
        'cutting-edge semiconductors in the Union is at least 20% of world production in value',
        'eu',
      ],
    ],
    o2: [
      'Lever 2 · Independent alternatives to internal production',
      "A second European source that does not share the first one's weak points.",
      'No EU lever yet: the forward-looking lever (the cartography’s position, 20 Nov).',
      ['S5', '§1.1', 'can result in vulnerabilities even if these companies are based in the EU', 'part'],
    ],
    o3: [
      'Lever 3 · Independent alternatives to external production',
      'Partner producers that do not share the same weak points.',
      'EU texts ask for diversification; I ask for independence.',
      ['S2', 'Art. 5(1)(b)', 'rely on imports from several third countries', 'dv'],
    ],
    o4: [
      'Lever 4 · Secured access to primary resources',
      'Mines abroad, secured by agreements and investment.',
      'Direct EU counterpart.',
      [
        'S6',
        'Foreword, PDF p. 9',
        'preferential trade agreements and direct investment with resource-rich nations',
        'eu',
      ],
    ],
    o5: [
      'Lever 5 · Secured external supply',
      'Secured imports, above all when European production is not possible.',
      'Direct EU counterpart: joint purchasing, stocks.',
      [
        'S9',
        'PDF p. 30',
        'technological sovereignty in some critical technology areas, mitigating strategic dependencies in others',
        'eu',
      ],
    ],
    l1: [
      'Lever 1 · Internal production',
      'Producing in Europe.',
      'EU target: 20% of world chips by 2030. In the Observatory’s data, Europe exports €0.72 of chips for every €1 it imports (2025).',
      [
        'S17',
        'Art. 4(1)(2)(b)',
        'cutting-edge semiconductors in the Union is at least 20% of world production in value',
        'eu',
      ],
    ],
    l2: [
      'Lever 2 · Independent alternatives to internal production',
      "A second European source that does not share the first one's weak points.",
      'Weakest EU match. The cartography’s position, 20 Nov: it is the future.',
      ['S5', '§1.1', 'can result in vulnerabilities even if these companies are based in the EU', 'part'],
    ],
    l3: [
      'Lever 3 · Independent alternatives to external production',
      'Partner producers that do not share the same weak points.',
      'The EU lever is diversification, a weaker demand (diversification is not independence).',
      ['S2', 'Art. 5(1)(b)', 'rely on imports from several third countries', 'dv'],
    ],
    l4: [
      'Lever 4 · Secured access to primary resources',
      'Mines abroad, secured by agreements and investment.',
      'Also CRMA Strategic Projects in third countries (Art. 6(1)(e)).',
      [
        'S6',
        'Foreword, PDF p. 9',
        'preferential trade agreements and direct investment with resource-rich nations',
        'eu',
      ],
    ],
    l5: [
      'Lever 5 · Secured external supply',
      'Secured imports, above all when European production is not possible.',
      'EU tools: joint purchasing (CRMA Art. 25), crisis purchasing (Chips Act).',
      [
        'S9',
        'PDF p. 30',
        'technological sovereignty in some critical technology areas, mitigating strategic dependencies in others',
        'eu',
      ],
    ],
    'x-rec': [
      'Recycling · EU adds',
      'An EU benchmark: 25% of EU consumption from recycling.',
      'Outside the cartography’s five levers: open.',
      ['S2', 'Art. 5(1)(a)', "at least 25% of the Union's annual consumption", 'add'],
    ],
    'x-stock': [
      'Stockpiles · EU adds',
      'Strategic stocks of raw materials.',
      'Could sit under lever 5: open.',
      ['S6', 'Foreword, PDF p. 9', 'build up stockpiles in selected critical areas', 'add'],
    ],
    'x-dem': [
      'Less demand · EU adds',
      'Substitute materials or reduce demand.',
      'Outside the cartography’s five levers: open.',
      ['S2', 'Art. 20(1)(d)', 'substitute materials or mitigate demand', 'add'],
    ],
    'x-prot': [
      'Protective tools · EU adds',
      'Investment screening, export controls, the Anti-Coercion Instrument.',
      'They guard against instrumentalisation rather than build resilience: open.',
      [
        'S13',
        'Art. 2(1)',
        'interfering in the legitimate sovereign choices of the Union or a Member State',
        'add',
      ],
    ],
  };

  /* ---------- drawing kit ---------- */
  const T = (x, y, t, c = '') => `<text x="${x}" y="${y}" class="${c}">${esc(t)}</text>`;
  // Names in sentence case (DEC-108); the micro-labels (xs, column heads, block kickers) keep their mono capitals.
  const PROPER = [
    [/\beurope(?=\b|'s)/g, 'Europe'],
    [/\beu\b/g, 'EU'],
    [/\bai\b/g, 'AI'],
    [/\bn([123])\b/g, 'N$1'],
    [/\bict\b/g, 'ICT'],
  ];
  const sentence = (t) => {
    const l = String(t).toLowerCase();
    return PROPER.reduce((a, [re, to]) => a.replace(re, to), l.charAt(0).toUpperCase() + l.slice(1));
  };
  const isName = (c) => /\bname\b/.test(c) || !/\b(xs|strong|cy)\b/.test(c);
  const lab = (x, y, t, c = '') =>
    isName(c) && /[A-Z]/.test(t) && t === t.toUpperCase()
      ? T(x, y, sentence(t), `tx-label nm ${c}`)
      : T(x, y, t, `tx-label ${c}`);
  const sub = (x, y, t, c = '') => T(x, y, t, `tx-sub ${c}`);
  const eyebrow = (t) => T(40, 46, t, 'tx-eyebrow');
  const insp = (id, inner) =>
    `<g data-inspect="${id}" tabindex="0" role="button" aria-label="${esc(C[id][0])}" data-tip="${esc(C[id][0])}" data-tip-note="${esc(String(C[id][1]).replace(/<[^>]+>/g, ''))}">${inner}</g>`;
  function link(d, c = '') {
    return `<path class="tx-link ${c}" d="${d}"/><path class="tx-flow ${c}" d="${d}"/>`;
  }
  function head(x, y, a, c = '') {
    return `<path class="tx-head ${c}" transform="translate(${x} ${y}) rotate(${a.toFixed(1)})" d="M2 0L-9-6V6Z"/>`;
  }
  function arrow(x1, y1, x2, y2, c = '') {
    return (
      link(`M${x1} ${y1}L${x2} ${y2}`, c) + head(x2, y2, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, c)
    );
  }
  function curve(x1, y1, qx, qy, x2, y2, c = '', withHead = true) {
    return (
      link(`M${x1} ${y1}Q${qx} ${qy} ${x2} ${y2}`, c) +
      (withHead ? head(x2, y2, (Math.atan2(y2 - qy, x2 - qx) * 180) / Math.PI, c) : '')
    );
  }
  const qpt = (x1, y1, qx, qy, x2, y2, t) => [
    (1 - t) ** 2 * x1 + 2 * (1 - t) * t * qx + t * t * x2,
    (1 - t) ** 2 * y1 + 2 * (1 - t) * t * qy + t * t * y2,
  ];
  function win(x, y, w, h, title, c = '') {
    return (
      `<g class="tx-win ${c}"><rect class="tx-win-bg" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><path class="tx-win-bar" d="M${x} ${y + 22}H${x + w}"/>` +
      `<circle cx="${x + 12}" cy="${y + 11}" r="2.6"/><circle cx="${x + 21}" cy="${y + 11}" r="2.6"/><circle cx="${x + 30}" cy="${y + 11}" r="2.6"/>` +
      T(x + 44, y + 15, title, 'tx-win-t') +
      '</g>'
    );
  }
  /** EU badge: a small EU disc with its ring of stars, and the source code. */
  const euW = (code) => 24 + code.length * 6.4;
  function eu(x, y, code) {
    return `<g class="eu-b" transform="translate(${x} ${y})"><rect x="0" y="-8.5" width="${euW(code)}" height="17" rx="8.5"/><circle class="disc" cx="9" cy="0" r="5.6"/><circle class="stars" cx="9" cy="0" r="3.6"/>${T(18, 3.4, code)}</g>`;
  }
  function medal(x, y, r, icon, s = 1) {
    return `<g class="tx-medal" transform="translate(${x} ${y})"><circle r="${r}"/><g class="tx-icon" transform="scale(${s})">${icon}</g></g>`;
  }
  function chip(x, y, w, title, line, href) {
    return (
      // a link inside the page stays in the tab; an outside one opens a new tab
      `<a class="proof" href="${href}"${href.startsWith('#') ? '' : ' target="_blank" rel="noopener"'}><rect class="chip-r" x="${x}" y="${y}" width="${w}" height="54"/>` +
      T(x + 16, y + 22, title, 'chip-t') +
      T(x + 16, y + 40, line, 'chip-s') +
      T(x + w - 18, y + 33, href.startsWith('#') ? '↓' : '↗', 'chip-t end') +
      '</a>'
    );
  }
  function band(y, gold, line, c) {
    return (
      `<path class="tx-div" d="M40 ${y}H960"/>` +
      lab(40, y + 34, gold, 'warm') +
      sub(40, y + 56, line) +
      chip(640, y + 14, 320, c[0], c[1], c[2])
    );
  }
  const note = (y, t) => T(960, y, t, 'tx-note end');
  function bracket(x1, x2, y) {
    return `<path class="tx-bracket" d="M${x1} ${y + 7}V${y}H${x2}V${y + 7}"/>`;
  }
  function star(cx, cy, R) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * 0.42 : R;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      d += `${i ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    }
    return `<path class="eu-star" d="${d}Z"/>`;
  }
  function euDisc(cx, cy, r) {
    let s = `<circle class="eu-disc" cx="${cx}" cy="${cy}" r="${r}"/>`;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      s += star(cx + r * 0.64 * Math.sin(a), cy - r * 0.64 * Math.cos(a), r * 0.13);
    }
    return s;
  }
  function euRing(cx, cy, r) {
    let s = `<circle class="tx-ring" cx="${cx}" cy="${cy}" r="${r}"/>`;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      s += star(cx + (r + 16) * Math.sin(a), cy - (r + 16) * Math.cos(a), 6);
    }
    return s;
  }
  function euMap(tr, fx, fy) {
    const ctx = GEO.context.map((c) => `<path class="eu-outside" d="${c.d}"/>`).join('');
    return (
      `<defs><linearGradient id="euFadeX" gradientUnits="userSpaceOnUse" x1="${fx - 70}" x2="${fx}" y1="0" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>` +
      `<linearGradient id="euFadeY" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${fy - 60}" y2="${fy}"><stop stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>` +
      `<mask id="euFade" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="730"><rect width="1000" height="730" fill="url(#euFadeX)"/><rect width="1000" height="730" fill="url(#euFadeY)" style="mix-blend-mode:multiply"/></mask></defs>` +
      `<g mask="url(#euFade)" opacity=".6"><g transform="${tr}">${ctx}</g></g><g transform="${tr}">${GEO.members.map((c) => `<path class="eu-member" d="${c.d}"/>`).join('')}</g>`
    );
  }
  const num = (x, y, n) =>
    `<g class="num-m" transform="translate(${x} ${y})"><circle r="10"/><text y="4">${n}</text></g>`;
  function divNote(x, y, t) {
    return (
      `<path d="M${x} ${y - 4}h10" style="stroke:#f07a68;stroke-width:1.6;stroke-dasharray:3 2"/>` +
      lab(x + 16, y, t, 'xs red')
    );
  }

  /* real objects, drawn around (0,0) */
  const OB = {
    mine: '<path class="ob-ground" d="M-46 32H50"/><path class="ob-s" d="M-26 32L-7-24M26 32L7-24M-7-24H7M-19 8H19M-13-9H13"/><circle class="ob-f" cy="-30" r="9"/><circle class="ob-l" cy="-30" r="2.5"/><path class="ob-l" d="M0-21V32"/><path class="ob-f" d="M22 32Q35 8 50 32Z"/>',
    refinery:
      '<path class="ob-ground" d="M-48 32H50"/><rect class="ob-f" x="-42" y="-4" width="44" height="36"/><path class="ob-l" d="M-34 6H-26M-18 6H-10M-34 18H-26M-18 18H-10"/><rect class="ob-f" x="8" y="-36" width="11" height="68"/><circle class="ob-f" cx="36" cy="16" r="13"/><path class="ob-l" d="M2 10H8M19 6H32"/><circle class="ob-l" cx="13" cy="-46" r="4"/><circle class="ob-l" cx="20" cy="-56" r="5"/>',
    plant:
      '<path class="ob-ground" d="M-48 32H48"/><path class="ob-f" d="M-40 32V-4L-27-18V-4L-14-18V-4L-1-18V-4L12-18V-4H40V32Z"/><path class="ob-s" d="M-10 6V17A10 10 0 0 0 10 17V6"/><path class="ob-l" d="M-14 6H-6M6 6H14"/><path class="ob-l" d="M22 6H32M22 16H32"/>',
    warehouse:
      '<path class="ob-ground" d="M-46 32H46"/><path class="ob-f" d="M-40 32V-4L0-28 40-4V32Z"/><rect class="ob-l" x="-30" y="10" width="16" height="22"/><rect class="ob-l" x="-12" y="16" width="16" height="16"/><rect class="ob-l" x="6" y="16" width="16" height="16"/><rect class="ob-l" x="-3" y="0" width="16" height="16"/>',
    ship: '<rect class="ob-f" x="-40" y="-14" width="18" height="20"/><rect class="ob-f" x="-20" y="-14" width="18" height="20"/><rect class="ob-f" x="0" y="-14" width="18" height="20"/><rect class="ob-f" x="24" y="-26" width="16" height="32"/><path class="ob-f" d="M-50 6H50L40 26H-42Z"/><path class="ob-l" d="M-56 34q6-5 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0"/>',
    drill:
      '<path class="ob-ground" d="M-40 32H40"/><path class="ob-s" d="M-18 32L0-30 18 32M-11 8H11M-6-10H6M0-30V40"/><path class="ob-l" d="M-6 40H6"/>',
    recycle:
      '<path class="ob-s" d="M-22 2A22 22 0 0 1 18-12M22-2A22 22 0 0 1-18 12"/><path class="ob-f" d="M18-12l2 10 -10-4Z"/><path class="ob-f" d="M-18 12l-2-10 10 4Z"/>',
    rocket:
      '<path class="ob-f" d="M-8 22V-10Q0-30 8-10V22Z"/><path class="ob-f" d="M-8 10L-16 24H-8ZM8 10L16 24H8Z"/><circle class="ob-l" cy="-4" r="3"/><path class="ob-s" style="stroke:#f0a868" d="M-4 26L0 34 4 26"/>',
    satellite:
      '<rect class="ob-f" x="-8" y="-7" width="16" height="14" rx="2"/><rect class="ob-f" x="-32" y="-5" width="20" height="10"/><rect class="ob-f" x="12" y="-5" width="20" height="10"/><path class="ob-l" d="M-25-5V5M-18-5V5M19-5V5M26-5V5M-12 0H-8M8 0H12M0-7V-12"/><path class="ob-s" d="M-6-15A7 7 0 0 0 6-15"/>',
    tower:
      '<path class="ob-s" d="M-13 24L0-16 13 24M-9 12H9M-5 0H5M-11 24L5 12M11 24L-5 12"/><path class="ob-s" style="stroke:#57b4d6" d="M-12-22A16 16 0 0 1 12-22M-7-19A9 9 0 0 1 7-19"/>',
    rack: '<rect class="ob-f" x="-15" y="-24" width="30" height="48" rx="2"/><path class="ob-l" d="M-10-14H5M-10-4H5M-10 6H5M-10 16H5"/><circle class="tx-led" style="--i:0" cx="10" cy="-14" r="2"/><circle class="tx-led" style="--i:1" cx="10" cy="-4" r="2"/><circle class="tx-led" style="--i:2" cx="10" cy="6" r="2"/><circle class="tx-led" style="--i:3" cx="10" cy="16" r="2"/>',
    ai: '<rect class="ob-f" x="-16" y="-16" width="32" height="32" rx="3"/><path class="ob-l" d="M-9-16V-22M0-16V-22M9-16V-22M-9 16V22M0 16V22M9 16V22M-16-9H-22M-16 0H-22M-16 9H-22M16-9H22M16 0H22M16 9H22"/><path class="ob-l" style="stroke:#97e0e8" d="M-6-5L6-6M-6-5L0 7M6-6L0 7"/><circle class="ob-f" cx="-6" cy="-5" r="2.6"/><circle class="ob-f" cx="6" cy="-6" r="2.6"/><circle class="ob-f" cx="0" cy="7" r="2.6"/>',
    jet: '<path class="ob-f" d="M0-26L4-13V-4L22 7V11L4 6 3 18 10 23V26L0 23-10 26V23L-3 18-4 6-22 11V7L-4-4V-13Z"/>',
    factory:
      '<path class="ob-ground" d="M-30 22H30"/><path class="ob-f" d="M-26 22V-2L-14-12V-2L-2-12V-2H10V-22H18V22Z"/><path class="ob-l" d="M-20 8H-14M-8 8H-2"/>',
    agreement:
      '<rect class="ob-f" x="-12" y="-15" width="24" height="30" rx="2"/><path class="ob-l" d="M-7-7H7M-7-1H7M-7 5H2"/><path class="ob-s" style="stroke:#f6d77a" d="M-2 11L1 14 7 8"/>',
    crates:
      '<rect class="ob-f" x="-16" y="-2" width="14" height="14"/><rect class="ob-f" x="0" y="-2" width="14" height="14"/><rect class="ob-f" x="-8" y="-16" width="14" height="14"/>',
    ruler:
      '<rect class="ob-f" x="-20" y="-7" width="40" height="14" rx="2"/><path class="ob-l" d="M-14-7V-1M-7-7V-3M0-7V-1M7-7V-3M14-7V-1"/>',
  };
  const ob = (name, x, y, s = 1, c = '') =>
    `<g transform="translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ''}" class="${c}">${OB[name]}</g>`;

  /* line icons, 24-unit box around (0,0) */
  const IC = {
    rock: '<path d="M-10 6L-7-5 0-9 8-6 11 3 5 9-6 9Z"/><path d="M-7-5L-1 1 8-6M-1 1L5 9"/>',
    chip: '<rect x="-7" y="-7" width="14" height="14"/><path d="M-3-7V-11M3-7V-11M-3 7V11M3 7V11M-7-3H-11M-7 3H-11M7-3H11M7 3H11"/>',
    gear: '<circle r="5.5"/><path d="M0-11V-7.5M0 7.5V11M-11 0H-7.5M7.5 0H11M-7.8-7.8L-5.3-5.3M5.3 5.3L7.8 7.8M-7.8 7.8L-5.3 5.3M5.3-5.3L7.8-7.8"/>',
    code: '<rect x="-11" y="-8" width="22" height="16" rx="1.5"/><path d="M-11-4H11M-4 0L-7 2.5-4 5M4 0L7 2.5 4 5"/>',
    headset:
      '<path d="M-9 4V0A9 9 0 0 1 9 0V4"/><rect x="-11" y="2" width="4" height="7" rx="1"/><rect x="7" y="2" width="4" height="7" rx="1"/>',
    db: '<ellipse cy="-6" rx="9" ry="3.5"/><path d="M-9-6V6A9 3.5 0 0 0 9 6V-6M-9 0A9 3.5 0 0 0 9 0"/>',
    person: '<circle cy="-5" r="4"/><path d="M-8 10C-8 2 8 2 8 10"/>',
    shield: '<path d="M0-11L9-7V0C9 6 4 10 0 11-4 10-9 6-9 0V-7Z"/><path d="M-4 0L-1 3 4-3"/>',
    deter: '<path d="M0-11L9-7V0C9 6 4 10 0 11-4 10-9 6-9 0V-7Z"/><path d="M0-4V3M0 6V6.5"/>',
    radio:
      '<path d="M0 11V-1M-4 11H4M-6-6A8 8 0 0 0 6-6M-9.5-9A13 13 0 0 0 9.5-9"/><circle cy="-2" r="1.6"/>',
    econ: '<path d="M-10 10H10M-7 10V3M-2 10V-3M3 10V0M8 10V-8"/>',
    bulb: '<path d="M-4 4C-8 1-8-9 0-10 8-9 8 1 4 4V7H-4Z"/><path d="M-3 10H3"/>',
    scale: '<path d="M0-10V10M-6 10H6M-9-6H9M-9-6L-12 2H-6ZM9-6L6 2H12Z"/>',
    loop: '<path d="M-8 2A8 8 0 0 1 6-5M8-2A8 8 0 0 1-6 5"/><path d="M6-5L7 0 2-2M-6 5L-7 0-2 2"/>',
    boxes:
      '<rect x="-9" y="0" width="8" height="8"/><rect x="1" y="0" width="8" height="8"/><rect x="-4" y="-9" width="8" height="8"/>',
    down: '<path d="M0-9V8M-6 2L0 8 6 2"/>',
    guard:
      '<path d="M0-11L9-7V0C9 6 4 10 0 11-4 10-9 6-9 0V-7Z"/><rect x="-3.5" y="-2" width="7" height="6"/><path d="M-2-2V-4.5A2 2 0 0 1 2-4.5V-2"/>',
    globe: '<circle r="9"/><path d="M-9 0H9M0-9C-5-4-5 4 0 9M0-9C5-4 5 4 0 9"/>',
  };
  const icon = (name, x, y, s = 1) =>
    `<g class="tx-icon" transform="translate(${x} ${y}) scale(${s})">${IC[name]}</g>`;

  /* shared content of the cartography (backbone wording; short names on the whole map only) */
  const N1 = [
    ['n1-raw', 'RAW MATERIALS', 'rock', 'S4'],
    ['n1-comp', 'ELECTRONIC COMPONENTS', 'chip', 'S3'],
    ['n1-eq', 'EQUIPMENT AND INFRASTRUCTURE', 'gear', 'S4'],
    ['n1-sw', 'SOFTWARE', 'code', 'S8'],
    ['n1-svc', 'TECHNOLOGY SERVICES', 'headset', 'S8'],
    ['n1-data', 'DATA', 'db', 'S11'],
    ['n1-skills', 'SKILLS AND KNOW-HOW', 'person', 'S10'],
  ];
  const N2 = [
    ['n2-acc', 'm-acc', 'rocket', 'ACCESS TO SPACE', 'and space transport', 'S11'],
    ['n2-spc', 'm-spc', 'satellite', 'SPACE SYSTEMS', 'and missions', 'S11'],
    ['n2-com', 'm-com', 'tower', 'COMMUNICATIONS', 'and telecommunications', 'S7'],
    ['n2-dc', 'm-dc', 'rack', 'DATA CENTRES', 'Store and process data', 'S14'],
    ['n2-ai', 'm-ai', 'ai', 'ARTIFICIAL INTELLIGENCE', 'Models and computing', 'S3'],
    ['n2-wpn', 'm-wpn', 'jet', 'WEAPONS SYSTEMS', 'Defence equipment', 'S9'],
  ];
  const N3 = [
    ['f-def', 'DEFENCE', 'shield', 'S4'],
    ['f-det', 'DETERRENCE', 'deter', ''],
    ['f-com', 'COMMUNICATION', 'radio', ''],
    ['f-eco', 'ECONOMY', 'econ', 'S4'],
    ['f-inn', 'INNOVATION', 'bulb', ''],
    ['f-dec', 'DECISION', 'scale', 'S11'],
  ];
  const DIMS = [
    ['d-ind', 'INDUSTRIAL', 'Same producer or subcontractor?', 'S5', 'n'],
    ['d-res', 'RESOURCES', 'Same extraction or refining source?', 'S2', 'p'],
    ['d-sup', 'SUPPLY', 'Same suppliers, cut at once?', 'S7', 'y'],
    ['d-geo', 'GEOPOLITICAL AND LEGAL', 'One state or one law over both?', 'S7', 'y'],
    ['d-tec', 'TECHNOLOGICAL', 'Same technology or licence?', 'S15', 'n'],
    ['d-log', 'LOGISTIC AND OPERATIONAL', 'Same infrastructure, in time?', 'S12', 'n'],
  ];
  const objScale = (o) => (o === 'satellite' ? 0.78 : o === 'jet' || o === 'rack' ? 0.9 : 1);
  const objObj = (o, x, y, k) => ob(o, x, y, objScale(o) * k);

  /* ---------- step 1 · the whole map ---------- */
  function sceneMap() {
    let o = eyebrow('CARTOGRAPHY · THE WHOLE MAP');
    // finality, at the top: what everything serves
    o += insp(
      'ov-fin',
      `<rect class="fin-band" x="40" y="64" width="920" height="74" rx="3"/>` +
        lab(58, 86, 'FINALITY', 'xs warm') +
        lab(58, 110, "PRESERVE EUROPE'S ESSENTIAL FUNCTIONS", 'warm') +
        sub(58, 128, 'by preventing the rupture or instrumentalisation of its dependencies', 'sm') +
        eu(586, 98, 'S1') +
        sub(624, 102, '“weaponisation of economic dependencies”', 'sm eu') +
        eu(586, 122, 'S14') +
        sub(632, 126, '“vital societal functions”', 'sm eu'),
    );
    o += arrow(826, 138, 826, 160, 'gold');
    // block 1
    o += lab(40, 172, 'BLOCK 1 · ARCHITECTURE OF INTERDEPENDENCIES', 'xs cy');
    o +=
      lab(40, 198, 'N1 · 7 TECHNOLOGY NEEDS', 'sm strong') +
      lab(382, 198, 'N2 · 6 CRITICAL SYSTEMS', 'sm strong') +
      lab(714, 198, 'N3 · STRATEGIC FUNCTIONS', 'sm strong');
    const y1 = (j) => 230 + j * 38,
      y2 = (i) => 234 + i * 44,
      y3 = (i) => 234 + i * 44;
    N1.forEach(([id, name, ic, s], j) => {
      const y = y1(j);
      o += insp(id, icon(ic, 52, y, 0.9) + lab(72, y + 4, name, 'sm') + eu(298, y, s));
      o += `<path class="tx-link thin" d="M${298 + euW(s)} ${y}H352"/>`;
    });
    o += `<path class="tx-link thin" d="M352 ${y1(0)}V${y1(6) + 14}"/>` + arrow(352, 346, 372, 346, 'thin');
    N2.forEach(([id, , obn, name, , s], i) => {
      const y = y2(i);
      o += insp(id, objObj(obn, 412, y, 0.78) + lab(440, y + 4, name, 'sm') + eu(628, y, s));
      o += `<path class="tx-link thin" d="M${628 + euW(s)} ${y}H684"/>`;
    });
    o += insp(
      'n2n2-a',
      `<path class="tx-link thin" d="M388 ${y2(0) + 8}Q376 ${(y2(0) + y2(1)) / 2} 388 ${y2(1) - 8}"/><path class="tx-flow thin" d="M388 ${y2(0) + 8}Q376 ${(y2(0) + y2(1)) / 2} 388 ${y2(1) - 8}"/>`,
    );
    o += insp(
      'n2n2-b',
      `<path class="tx-link thin" d="M388 ${y2(3) + 8}Q376 ${(y2(3) + y2(4)) / 2} 388 ${y2(4) - 8}"/><path class="tx-flow thin" d="M388 ${y2(3) + 8}Q376 ${(y2(3) + y2(4)) / 2} 388 ${y2(4) - 8}"/>`,
    );
    o += insp(
      'ov-val',
      `<path class="tx-link thin" d="M684 ${y2(0)}V${y2(5)}"/>` +
        arrow(684, 344, 708, 344) +
        lab(560, 510, '✓ SYSTEMS → FUNCTIONS VALIDATED · 21 NOV', 'xs warm'),
    );
    N3.forEach(([id, name, ic, s], i) => {
      const y = y3(i);
      o += insp(id, medal(728, y, 13, IC[ic], 0.8) + lab(750, y + 4, name, 'sm') + (s ? eu(900, y, s) : ''));
    });
    o += insp('dv-fn', divNote(714, 534, 'DIVERGENCE · EU ADDS HEALTH, ENERGY'));
    // block 2: the value chain delivers the needs
    o += `<path class="tx-div" d="M40 556H960"/>`;
    o +=
      lab(40, 580, 'BLOCK 2 · VALUE CHAINS', 'xs cy') +
      sub(40, 598, 'Each stage holds its own dependency', 'sm');
    const cx = [92, 196, 300, 404],
      cy = 652;
    [
      ['s3-mine', 'mine', 0.62],
      ['s3-ref', 'refinery', 0.6],
      ['s3-sup', 'warehouse', 0.62],
      ['s3-ship', 'ship', 0.56],
    ].forEach(([id, n, s], k) => {
      o += insp(id, ob(n, cx[k], cy, s));
    });
    o += arrow(126, cy, 160, cy, 'thin') + arrow(230, cy, 266, cy, 'thin') + arrow(334, cy, 370, cy, 'thin');
    [['EXTRACTION'], ['TRANSFORMATION'], ['SUPPLY'], ['TRANSPORT AND', 'DELIVERY']].forEach((t, k) => {
      o += lab(cx[k], 700, t[0], 'xs center name') + (t[1] ? lab(cx[k], 713, t[1], 'xs center name') : '');
    });
    o += insp(
      's3-caps',
      `<rect class="cap" x="${cx[0] - 30}" y="724" width="60" height="20" rx="3"/>` +
        T(cx[0], 738, '≤ 65%', 'tx-label xs eu center') +
        `<rect class="cap" x="${cx[1] - 30}" y="724" width="60" height="20" rx="3"/>` +
        T(cx[1], 738, '≤ 65%', 'tx-label xs eu center') +
        eu(240, 734, 'S2') +
        T(286, 738, 'EU CAP, STAGE BY STAGE', 'tx-label xs eu'),
    );
    o += insp('dv-chain', divNote(40, 770, 'DIVERGENCE · EU ADDS EXPLORATION, RECYCLING'));
    o += insp(
      'ov-feed',
      curve(436, 628, 452, 540, 360, 480, 'thin') + lab(392, 524, 'DELIVERS THE NEEDS', 'xs dim end'),
    );
    // block 3: real independence
    o += insp(
      'ov-b3',
      lab(512, 580, 'BLOCK 3 · REAL INDEPENDENCE', 'xs cy') +
        lab(512, 598, 'DIVERSIFICATION ≠ INDEPENDENCE', 'xs warm'),
    );
    DIMS.forEach(([id, name, , s, m], k) => {
      const y = 622 + k * 24;
      o += insp(
        id,
        `<rect class="meas-${m}" x="512" y="${y - 8}" width="8" height="8"/>` +
          lab(528, y, name, 'xs name') +
          eu(700 - euW(s) + 46, y - 4, s),
      );
    });
    o +=
      `<rect class="meas-y" x="512" y="766" width="8" height="8"/>` +
      lab(526, 774, 'MEASURED', 'xs dim') +
      `<rect class="meas-p" x="600" y="766" width="8" height="8"/>` +
      lab(614, 774, 'PARTLY', 'xs dim') +
      `<rect class="meas-n" x="672" y="766" width="8" height="8"/>` +
      lab(686, 774, 'LIMIT', 'xs dim');
    // block 4: five levers
    o += insp(
      'ov-b4',
      lab(770, 580, 'BLOCK 4 · FIVE LEVERS', 'xs cy') + sub(770, 598, 'Complementary, not exclusive', 'sm'),
    );
    [
      ['l1', 'INTERNAL PRODUCTION', 'Producing in Europe', ''],
      ['l2', 'INDEPENDENT ALTERNATIVES', 'to internal production', 'warm'],
      ['l3', 'INDEPENDENT ALTERNATIVES', 'to external production', ''],
      ['l4', 'SECURED ACCESS', 'to primary resources', ''],
      ['l5', 'SECURED EXTERNAL SUPPLY', 'when Europe cannot produce', ''],
    ].forEach(([id, name, line, c], k) => {
      const y = 624 + k * 32;
      o += insp(
        id,
        num(780, y - 2, k + 1) + lab(796, y - 2, name, `xs name ${c}`) + sub(796, y + 12, line, `sm ${c}`),
      );
    });
    o += insp('dv-lev', divNote(770, 784, 'DIVERGENCE · EU ADDS 4 TOOLS'));
    o += band(
      800,
      'CARTOGRAPHY · BACKED BY EU TEXTS',
      'Blue: EU confirms or adds · red: divergence · gold: the cartography’s positions',
      ['EU TEXTS · LISTED BELOW', 'Every text, opened and checked', '#srcs'],
    );
    o += note(918, 'Short names on the map · full wording and EU text on click');
    return o;
  }

  /* ---------- step 2 · finality ---------- */
  function sceneFinality() {
    const s = 0.82,
      ox = 40,
      oy = 116;
    const P = (lon, lat) => {
      const [x, y] = euPoint(lon, lat);
      return [+(ox + (x - 50) * s).toFixed(1), +(oy + (y - 130) * s).toFixed(1)];
    };
    const A = { o: [596, 196], q: [430, 196], d: P(14, 52.3) };
    const B = { o: [596, 470], q: [430, 470], d: P(12, 45.5) };
    const ra = qpt(...A.o, ...A.q, ...A.d, 0.38),
      rb = qpt(...B.o, ...B.q, ...B.d, 0.38);
    let o = eyebrow('CARTOGRAPHY · FINALITY');
    o += insp(
      'eu',
      euMap(`translate(${ox} ${oy}) scale(${s}) translate(-50 -130)`, 400, 570) +
        lab(40, 84, 'THE EUROPEAN UNION · 27 COUNTRIES', 'strong') +
        sub(40, 104, 'Where the functions must keep running'),
    );
    o += insp('out1', medal(A.o[0] + 14, A.o[1], 15, IC.globe, 1));
    o += `<path class="tx-link" d="M${A.o[0]} ${A.o[1]}Q${A.q[0]} ${A.q[1]} ${A.d[0]} ${A.d[1]}"/>`;
    const t0 = 0.38,
      q0 = [A.o[0] + (A.q[0] - A.o[0]) * t0, A.o[1] + (A.q[1] - A.o[1]) * t0];
    o += `<path class="tx-flow risk" d="M${A.o[0]} ${A.o[1]}Q${q0[0].toFixed(1)} ${q0[1].toFixed(1)} ${(ra[0] + 15).toFixed(1)} ${(ra[1] - 3).toFixed(1)}"/>`;
    o += insp(
      'rupture',
      `<circle class="tx-ping" cx="${ra[0]}" cy="${ra[1]}" r="17"/><circle cx="${ra[0]}" cy="${ra[1]}" r="14" style="fill:#071923;stroke:#f07a68;stroke-width:2;stroke-dasharray:4 3"/><path d="M${ra[0] - 5} ${ra[1] - 5}L${ra[0] + 5} ${ra[1] + 5}M${ra[0] + 5} ${ra[1] - 5}L${ra[0] - 5} ${ra[1] + 5}" style="stroke:#f07a68;stroke-width:2.4;stroke-linecap:round"/>` +
        lab(430, 146, 'RUPTURE', 'red') +
        eu(430, 162, 'S1') +
        sub(468, 166, '“unavailability or scarcity”', 'eu'),
    );
    o += insp('out2', medal(B.o[0] + 14, B.o[1], 15, IC.globe, 1));
    o += curve(...B.o, ...B.q, ...B.d, 'risk', false);
    o += insp(
      'instr',
      `<g transform="translate(${rb[0].toFixed(1)} ${rb[1].toFixed(1)})"><circle r="17" style="fill:#071923;stroke:#f0a868;stroke-width:2"/><g class="tx-icon" transform="scale(.9)"><path style="stroke:#f0a868" d="M-11-6L11 6V-6L-11 6Z"/><path style="stroke:#f0a868" d="M0 0V-12M-6-12H6"/></g></g>` +
        lab(398, 512, 'INSTRUMENTALISATION', 'warm') +
        eu(398, 528, 'S1') +
        sub(436, 532, '“weaponisation of economic dependencies”', 'eu'),
    );
    o += arrow(318, 330, 688, 330);
    o += sub(452, 318, 'Keep them running');
    o += insp(
      'fns',
      lab(706, 132, 'ESSENTIAL FUNCTIONS', 'strong') +
        eu(706, 150, 'S14') +
        sub(758, 154, '“vital societal functions”', 'eu'),
    );
    N3.forEach(([id, name, ic, sc], i) => {
      const y = 196 + i * 56;
      o += insp(
        id,
        medal(726, y, 19, IC[ic], 1.05) + lab(758, y + 5, name, 'sm') + (sc ? eu(918, y, sc) : ''),
      );
    });
    o += insp('dv-fn', divNote(706, 518, 'DIVERGENCE · EU ADDS HEALTH, ENERGY'));
    o += band(
      590,
      "PRESERVE EUROPE'S ESSENTIAL FUNCTIONS",
      'by preventing rupture or instrumentalisation of its dependencies',
      ['S1 · ECONOMIC SECURITY STRATEGY', 'JOIN(2023) 20 · the official text', SRC.S1[2]],
    );
    o += note(718, 'Illustrative flows · positions not to scale');
    return o;
  }

  /* ---------- step 3 · architecture ---------- */
  function sceneArchitecture() {
    const fx = [664, 717, 770, 823, 876, 929];
    // session-1 table of 9 Nov (09:13): direct (D) and other (i) contributions; columns: def, det, com, eco, inn, dec
    const M = ['i.i...', 'D.D..i', 'i.D...', '.....i', 'i....D', 'DD....'];
    const y2 = (i) => 214 + i * 56,
      y1 = (j) => 196 + j * 52;
    let o = eyebrow('CARTOGRAPHY · BLOCK 1');
    o += lab(40, 96, 'N1 · 7 NEEDS', 'strong') + sub(40, 116, 'What a system needs to run');
    o += lab(370, 96, 'N2 · 6 CRITICAL SYSTEMS', 'strong') + sub(370, 116, 'What Europe runs');
    o += lab(650, 96, 'N3 · FUNCTIONS', 'strong') + lab(796, 96, '✓ VALIDATED · 21 NOV', 'xs warm');
    N1.forEach(([id, name, ic, s], j) => {
      const y = y1(j);
      o += insp(id, icon(ic, 50, y, 1) + lab(70, y + 4, name, 'sm') + eu(296, y, s));
      o += `<path class="tx-link thin" d="M${296 + euW(s)} ${y}H344"/>`;
    });
    o += `<path class="tx-link thin" d="M344 ${y1(0)}V${y1(6)}"/>` + arrow(344, 354, 360, 354, 'thin');
    N2.forEach(([id, , obn, name, line, s], i) => {
      const y = y2(i);
      o += insp(
        id,
        objObj(obn, 404, y, 1) +
          lab(436, y - 2, name, 'sm') +
          sub(436, y + 16, line, 'sm') +
          eu(436 + line.length * 6.5 + 10, y + 12, s),
      );
    });
    const arc = (a, b) =>
      `<path class="tx-link thin" d="M366 ${a + 8}Q354 ${(a + b) / 2} 366 ${b - 8}"/><path class="tx-flow thin" d="M366 ${a + 8}Q354 ${(a + b) / 2} 366 ${b - 8}"/>`;
    o += insp('n2n2-a', arc(y2(0), y2(1))) + insp('n2n2-b', arc(y2(3), y2(4)));
    N3.forEach(([id, name, ic], k) => {
      const x = fx[k],
        ly = k % 2 ? 150 : 132;
      o += insp(
        id,
        lab(x, ly, name, 'xs center name') +
          `<path class="tx-grid" d="M${x} ${ly + 5}V172"/>` +
          medal(x, 182, 13, IC[ic], 0.78),
      );
    });
    o += insp(
      'n23',
      `<rect x="640" y="196" width="312" height="${y2(5) - 196 + 22}" rx="4" style="fill:rgba(246,215,122,.025);stroke:rgba(246,215,122,.35)"/>`,
    );
    N2.forEach(([, mid], i) => {
      const y = y2(i);
      let r = `<path class="tx-grid" d="M624 ${y}H648"/>`;
      [...M[i]].forEach((v, k) => {
        r +=
          v === 'D'
            ? `<circle class="cell-d" cx="${fx[k]}" cy="${y}" r="7"/>`
            : v === 'i'
              ? `<circle class="cell-i" cx="${fx[k]}" cy="${y}" r="5.5"/>`
              : `<circle class="cell-0" cx="${fx[k]}" cy="${y}" r="1.6"/>`;
      });
      o += insp(mid, r);
    });
    o +=
      `<circle class="cell-d" cx="652" cy="${y2(5) + 40}" r="5"/>` +
      T(662, y2(5) + 44, 'DIRECT', 'tx-label xs dim') +
      `<circle class="cell-i" cx="732" cy="${y2(5) + 40}" r="4.5"/>` +
      T(742, y2(5) + 44, 'OTHER · 9 NOV TABLE', 'tx-label xs dim');
    o += insp(
      'doc-swd',
      win(40, 552, 268, 64, 'SWD(2021) 352 · BOX 1', 'eu-win') +
        eu(252, 563, 'S5') +
        T(54, 584, '“goods, services, data, infrastructures,', 'tx-body eu') +
        T(54, 602, 'skills and technologies”', 'tx-body eu'),
    );
    o += insp(
      'doc-rec',
      win(332, 552, 292, 64, 'REC. (EU) 2023/2113') +
        lab(612, 567, 'DIVERGENCE', 'xs red end') +
        T(346, 584, 'EU list: components and systems mixed', 'tx-body eu') +
        T(346, 602, 'I keep three levels apart', 'tx-body').replace(
          'tx-body',
          'tx-body" style="fill:#e9d08a',
        ),
    );
    o += insp(
      'doc-cer',
      win(640, 552, 320, 64, 'CER DIRECTIVE · ART. 2(5)', 'eu-win') +
        eu(898, 563, 'S14') +
        T(654, 584, '“vital societal functions,', 'tx-body eu') +
        T(654, 602, 'economic activities, public health”', 'tx-body eu'),
    );
    o += band(
      632,
      'NEEDS → SYSTEMS → FUNCTIONS',
      'Three levels kept apart (20 Nov) · linked end to end (21 Nov)',
      ['S5 · SWD(2021) 352', 'Strategic dependencies · the text', SRC.S5[2]],
    );
    return o;
  }

  /* ---------- step 4 · value chains ---------- */
  function sceneChains() {
    const Y = 214;
    const st = [
      ['s3-explor', 'drill', 60, 'EXPLORATION', 'EU adds', true],
      ['s3-mine', 'mine', 170, 'MINING', 'Ore taken out'],
      ['s3-ref', 'refinery', 300, 'REFINING', 'Rare earths refined'],
      ['s3-mag', 'plant', 440, 'MAGNETS', 'Permanent magnets made'],
      ['s3-sup', 'warehouse', 575, 'SUPPLIERS', 'Intermediaries'],
      ['s3-ship', 'ship', 710, 'SHIPPING', 'To Europe'],
      ['s3-eu', null, 840, 'EUROPE', 'Where it is used'],
      ['s3-rec', 'recycle', 948, 'RECYCLING', 'EU adds', true],
    ];
    const shares = [
      [170, 63, 'of world mining'],
      [300, 85, 'of world refining'],
      [440, 93, 'of world magnets'],
    ];
    const own = [
      [170, 'NONE'],
      [300, 'MARGINAL'],
      [440, '500 OF 18,000 T'],
    ];
    let o = eyebrow('CARTOGRAPHY · BLOCK 2');
    o +=
      lab(40, 84, 'RARE EARTHS · ONE CHAIN', 'strong') +
      sub(40, 104, 'Securing extraction does not secure supply');
    [
      [125, 215, 170, 'EXTRACTION'],
      [252, 490, 371, 'TRANSFORMATION'],
      [530, 620, 575, 'SUPPLY'],
      [652, 768, 710, 'TRANSPORT AND DELIVERY'],
    ].forEach(([a, b, c, t]) => {
      o += bracket(a, b, 146) + lab(c, 138, t, 'xs center cy');
    });
    o +=
      arrow(96, Y, 124, Y, 'add thin') +
      arrow(222, Y, 252, Y) +
      arrow(352, Y, 392, Y) +
      arrow(492, Y, 527, Y) +
      arrow(622, Y, 652, Y) +
      arrow(764, Y, 806, Y) +
      arrow(876, Y, 914, Y, 'add thin');
    st.forEach(([id, obn, x, name, line, add]) => {
      const draw = obn ? ob(obn, x, Y, obn === 'ship' ? 0.95 : 1, add ? 'add-ob' : '') : euDisc(x, Y, 30);
      o += insp(
        id,
        draw +
          lab(x, 284, name, `center ${add ? 'eu' : ''}`) +
          sub(x, 302, line, `center sm ${add ? 'eu' : ''}`),
      );
    });
    o += insp('dv-chain', divNote(40, 330, 'DIVERGENCE · EXPLORATION AND RECYCLING SIT OUTSIDE THE CHAIN'));
    let sh = lab(40, 362, "CHINA'S SHARE OF WORLD OUTPUT", 'xs dim');
    shares.forEach(([x, v, line]) => {
      sh +=
        T(x, 404, `${v}%`, 'tx-num center') +
        `<rect class="track" x="${x - 55}" y="414" width="110" height="7"/><rect class="fill-red" x="${x - 55}" y="414" width="${((110 * v) / 100).toFixed(1)}" height="7"/>` +
        sub(x, 438, line, 'center sm');
    });
    sh += eu(512, 404, 'S8') + sub(550, 408, 'One country at every stage', 'eu');
    o += insp('s3-shares', sh);
    let ow = lab(40, 470, "EUROPE'S OWN PRODUCTION", 'xs eu');
    own.forEach(([x, t]) => {
      ow += lab(x, 494, t, 'sm eu center');
    });
    ow += eu(512, 490, 'S8') + sub(550, 494, 'No mining · marginal refining', 'eu');
    o += insp('s3-own', ow);
    let caps = '';
    [170, 300, 440].forEach((x) => {
      caps +=
        `<rect class="cap" x="${x - 40}" y="514" width="80" height="24" rx="3"/>` +
        T(x, 530, '≤ 65%', 'tx-label sm eu center');
    });
    o += insp('s3-caps', caps);
    o += `<path class="tx-leader eu" d="M482 526H556"/>`;
    o += insp(
      's3-crma',
      win(560, 508, 400, 52, 'CRMA · ART. 5(1)(B) · 2024', 'eu-win') +
        eu(898, 519, 'S2') +
        T(574, 550, '“at any relevant stage of processing”', 'tx-body eu'),
    );
    o += band(
      572,
      'SECURING EXTRACTION DOES NOT SECURE SUPPLY',
      'Each stage holds its own dependency; EU law now caps it stage by stage',
      ['S2 · CRITICAL RAW MATERIALS ACT', 'Regulation (EU) 2024/1252 · the text', SRC.S2[2]],
    );
    o += note(
      718,
      'Objects illustrative · shares and production: SWD(2022) 41 · cap: CRMA benchmark for 2030',
    );
    return o;
  }

  /* ---------- step 5 · real independence ---------- */
  function sceneIndependence() {
    const R = [330, 296];
    let o = eyebrow('CARTOGRAPHY · BLOCK 3');
    o +=
      lab(40, 84, 'TWO SUPPLIERS · ONE REFINER', 'strong') +
      sub(40, 104, 'The cartography’s example: cobalt');
    o += insp(
      's4-mineA',
      ob('mine', 110, 178) + lab(64, 240, 'MINE A', 'sm') + sub(64, 258, 'Country 1', 'sm'),
    );
    o += insp(
      's4-mineB',
      ob('mine', 110, 398) + lab(64, 460, 'MINE B', 'sm') + sub(64, 476, 'Country 2', 'sm'),
    );
    o += insp('s4-div', lab(52, 323, 'DIVERSIFIED', 'sm cy') + sub(52, 341, '2 mines, 2 countries', 'sm'));
    o += curve(166, 196, 240, 200, 288, 284) + curve(166, 416, 240, 412, 288, 308);
    o += insp(
      's4-ref',
      `<circle class="tx-ping" cx="${R[0]}" cy="${R[1]}" r="52"/>` +
        ob('refinery', R[0], R[1] - 6) +
        lab(264, 370, 'ONE SHARED REFINER', 'sm red') +
        sub(264, 388, 'One point of failure for both', 'sm'),
    );
    o += arrow(384, R[1], 444, R[1]);
    o += insp('s4-eu', euDisc(476, R[1], 28) + lab(476, 348, 'EUROPE', 'sm center'));
    const wx = 560,
      wy = 128,
      rh = 58;
    o += win(wx, wy, 400, 26 + rh * 6, 'INDEPENDENCE TEST · 6 DIMENSIONS');
    DIMS.forEach(([id, name, q, s, m], i) => {
      const top = wy + 26 + i * rh,
        y = top + 24,
        hit = id === 'd-res';
      let r =
        (i ? `<path class="tx-grid" d="M${wx + 10} ${top}H${wx + 390}"/>` : '') +
        lab(wx + 16, y, name, `sm ${hit ? 'red' : ''}`) +
        sub(wx + 16, y + 19, q, 'sm');
      r += eu(wx + 330 - euW(s), y - 4, s);
      const mc = m === 'y' ? '#7fe0b0' : m === 'p' ? '#f0a868' : '#5d8795',
        mt = m === 'y' ? 'MEASURED' : m === 'p' ? 'PARTLY' : 'LIMIT';
      r +=
        `<rect x="${wx + 336}" y="${y - 14}" width="56" height="20" rx="2" style="fill:none;stroke:${mc}"/>` +
        `<text x="${wx + 364}" y="${y}" class="tx-label xs center" style="fill:${mc}">${mt}</text>`;
      if (hit)
        r += `<g transform="translate(${wx + 16 + name.length * 7.8 + 14} ${y - 4})"><circle r="8" style="fill:#071923;stroke:#f07a68;stroke-width:1.8"/><path d="M-3-3L3 3M3-3L-3 3" style="stroke:#f07a68;stroke-width:2;stroke-linecap:round"/></g>`;
      o += insp(id, r);
    });
    o += `<path class="tx-leader" d="M366 258L556 ${wy + 26 + rh + 20}"/>`;
    o += insp(
      's4-test',
      lab(576, 532, 'DIVERSIFICATION ≠ INDEPENDENCE', 'sm warm') +
        sub(576, 550, 'The test traces one shared point of failure', 'sm'),
    );
    o += insp(
      's4-yard',
      ob('ruler', 62, 528, 0.8) +
        lab(90, 524, 'EU YARDSTICK', 'sm eu') +
        sub(90, 542, 'Counts supplier countries, stage by stage', 'sm') +
        divNote(90, 562, 'DIVERGENCE · COUNTRIES, NOT SHARED ACTORS'),
    );
    o += insp('dv-risk', divNote(576, 574, 'DIVERGENCE · EU ADDS ENERGY, WORKFORCE, DISASTERS'));
    o += band(
      594,
      'DIVERSIFICATION IS NOT INDEPENDENCE',
      'Several suppliers can share one point of failure',
      ['S7 · 5G RISK ASSESSMENT', '§2.37 · supplier risk factors', SRC.S7[2]],
    );
    o += note(718, 'Illustrative example · measurability: validated data scan, 13 Nov');
    return o;
  }

  /* ---------- step 6 · five levers ---------- */
  function sceneLevers() {
    const H = [270, 330],
      r = 118;
    const rows = [
      ['l1', 'INTERNAL PRODUCTION', 'Producing in Europe', 'S17', 'EU TARGET 20%'],
      ['l2', 'INDEPENDENT ALTERNATIVES', 'to internal production', '', 'FORWARD-LOOKING · NO EU LEVER YET'],
      ['l3', 'INDEPENDENT ALTERNATIVES', 'to external production', 'S2', 'DIVERGENCE · EU ASKS TO DIVERSIFY'],
      [
        'l4',
        'SECURED ACCESS',
        'to and exploitation of primary resources',
        'S6',
        'EU · TRADE DEALS, PROJECTS',
      ],
      [
        'l5',
        'SECURED EXTERNAL SUPPLY',
        'above all when European production is not possible',
        'S2',
        'EU · JOINT PURCHASING',
      ],
    ];
    let o = eyebrow('CARTOGRAPHY · BLOCK 4');
    o += lab(40, 84, 'FIVE LEVERS · AROUND EUROPE', 'strong') + sub(40, 104, 'Complementary, not exclusive');
    o += insp('s5-eu', euRing(H[0], H[1], r) + lab(H[0], H[1] - 76, 'EUROPE', 'center strong'));
    o += insp('o1', ob('factory', 228, 346) + num(206, 310, 1));
    o += insp('o2', ob('factory', 318, 362, 1, 'gold-ob') + num(342, 326, 2));
    o += insp('o3', ob('factory', 74, 182, 0.8) + ob('factory', 132, 182, 0.8) + num(103, 146, 3));
    o += curve(146, 206, 176, 236, 196, 252);
    o += insp('o4', ob('mine', 470, 178, 0.8) + ob('agreement', 520, 196, 0.8) + num(470, 132, 4));
    o += curve(446, 214, 400, 232, 360, 248);
    o += insp('o5', ob('ship', 468, 488, 0.8) + ob('crates', 520, 470, 0.7) + num(500, 442, 5));
    o += curve(432, 474, 400, 452, 368, 428);
    rows.forEach(([id, name, line, s, tag], i) => {
      const top = 120 + i * 80,
        gold = id === 'l2',
        dv = tag.startsWith('DIVERGENCE');
      let rr =
        num(574, top + 6, i + 1) +
        lab(594, top + 11, name, 'sm' + (gold ? ' warm' : '')) +
        sub(594, top + 29, line, 'sm' + (gold ? ' warm' : ''));
      rr +=
        (s ? eu(594, top + 49, s) : '') +
        lab(s ? 594 + euW(s) + 8 : 594, top + 53, tag, `xs ${gold ? 'warm' : dv ? 'red' : 'eu'}`);
      if (id === 'l1') {
        const sc = (v) => ((150 * v) / 2).toFixed(1);
        rr +=
          `<rect class="track" x="808" y="${top + 45}" width="150" height="7"/><rect class="fill-eu" x="808" y="${top + 45}" width="${sc(0.72)}" height="7"/><path class="tick-gold" d="M${808 + +sc(1)} ${top + 40}V${top + 57}"/>` +
          T(958, top + 68, 'CHIPS · EXPORTS ÷ IMPORTS 0.72 (2025) · BALANCE 1.0', 'tx-label xs dim end');
      }
      o += insp(id, rr);
    });
    o += insp(
      'dv-lev',
      `<rect class="dv-panel" x="560" y="514" width="400" height="58" rx="3"/>` +
        lab(576, 534, 'DIVERGENCE · EU TOOLS OUTSIDE THE FIVE LEVERS', 'xs red'),
    );
    [
      ['x-rec', 'loop', 'RECYCLING'],
      ['x-stock', 'boxes', 'STOCKPILES'],
      ['x-dem', 'down', 'LESS DEMAND'],
      ['x-prot', 'guard', 'PROTECTION'],
    ].forEach(([id, ic, t], k) => {
      const cx = [580, 668, 758, 858][k];
      o += insp(id, icon(ic, cx, 556, 0.8) + T(cx + 12, 560, t, 'tx-label xs eu'));
    });
    o += band(
      590,
      'FIVE LEVERS · COMPLEMENTARY',
      'Lever 2 looks ahead · levers 1, 4 and 5 backed by EU tools',
      ['S9 · STRATEGIC COMPASS', 'PDF p. 30 · sovereignty where possible', SRC.S9[2]],
    );
    o += note(718, 'Objects illustrative · positions not to scale');
    return o;
  }

  /* ---------- steps ---------- */
  const STEPS = [
    {
      tab: 'Overview',
      kicker: 'Systemic cartography',
      h: "Europe's technology dependencies, one system.",
      render: sceneMap,
      vb: 930,
      li: [
        ['', "Seven needs feed six critical systems, which support Europe's strategic functions."],
        [
          '',
          'Value chains deliver the needs; six dimensions test real independence; five levers build resilience.',
        ],
        ['eu', 'EU texts confirm almost every element: the blue badges.'],
        [
          'dv',
          '<b>Divergences:</b> the EU adds health and energy functions, exploration and recycling, four tools outside the cartography’s levers.',
        ],
      ],
    },
    {
      tab: 'Finality',
      kicker: 'Finality',
      h: "Keep Europe's essential functions running.",
      render: sceneFinality,
      vb: 730,
      li: [
        [
          '',
          '<span class="fr">“… preserving Europe\'s essential functions, by preventing the risks of rupture or instrumentalisation of its dependencies …”</span>',
        ],
        ['eu', 'The EU names the same two risks: scarcity, and weaponised dependencies.'],
        ['dv', '<b>Divergence:</b> EU law adds health, safety and energy to the essential functions.'],
      ],
    },
    {
      tab: 'The map',
      kicker: 'Block 1 · Needs → systems → functions',
      h: 'Seven needs, six systems, six functions.',
      render: sceneArchitecture,
      vb: 730,
      li: [
        ['eu', 'The Commission defines dependencies over the same needs.'],
        [
          '',
          'Systems → functions follows the cartography’s mapping table <span class="pos">(validated, 21 Nov)</span>.',
        ],
        [
          'dv',
          '<b>Divergence:</b> the EU list of critical technologies mixes components and systems; I keep three levels <span class="pos">(kept, 20 Nov)</span>.',
        ],
      ],
    },
    {
      tab: 'Value chains',
      kicker: 'Block 2 · Value and supply chains',
      h: 'Securing extraction does not secure supply.',
      render: sceneChains,
      vb: 730,
      li: [
        ['', 'Each stage can hold its own dependency.'],
        [
          'eu',
          'EU law now caps reliance on one country at each stage. Rare earths: Europe does not mine them and makes 500 of the 18,000 t of magnets it uses.',
        ],
        ['dv', '<b>Divergence:</b> EU chains add exploration and recycling.'],
      ],
    },
    {
      tab: 'Independence test',
      kicker: 'Block 3 · Six dimensions',
      h: 'Diversification is not independence.',
      render: sceneIndependence,
      vb: 730,
      li: [
        [
          '',
          'Two suppliers can share one refiner: one point of failure <span class="pos">(held distinct, 20 Nov)</span>.',
        ],
        ['eu', 'EU texts back each of the six dimensions, one by one.'],
        [
          'dv',
          '<b>Divergence:</b> the EU counts countries, not shared actors, and adds energy, workforce and disasters.',
        ],
      ],
    },
    {
      tab: 'Levers',
      kicker: 'Block 4 · Levers of resilience',
      h: 'Five levers, complementary.',
      render: sceneLevers,
      vb: 730,
      li: [
        ['eu', 'Levers 1, 4 and 5 have EU counterparts: production targets, partnerships, joint purchasing.'],
        ['', 'Lever 2 looks ahead: no EU lever yet <span class="pos">(the future, 20 Nov)</span>.'],
        ['dv', '<b>Divergence:</b> the EU adds recycling, stockpiles, less demand and protective tools.'],
      ],
    },
  ];

  /* ---------- page behaviour ---------- */
  const $ = (s) => root.querySelector(s);
  const camera = $('#camera'),
    story = $('#story');
  let step = 0,
    tourIdx = -1,
    timer = null,
    playing = true;
  const cache = {};

  function svgFor(i) {
    if (!cache[i])
      cache[i] =
        `<svg class="story-svg" viewBox="0 0 1000 ${STEPS[i].vb}" role="img" aria-label="${esc(STEPS[i].h)}">${STEPS[i].render()}</svg>`;
    return cache[i];
  }
  function addHitAreas() {
    camera.querySelectorAll('[data-inspect]').forEach((el) => {
      const b = el.getBBox();
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      Object.entries({
        x: b.x - 6,
        y: b.y - 6,
        width: b.width + 12,
        height: b.height + 12,
        fill: 'transparent',
        'pointer-events': 'all',
      }).forEach(([k, v]) => r.setAttribute(k, v));
      el.insertBefore(r, el.firstChild);
    });
  }
  function inspect(id) {
    camera.querySelectorAll('.is-inspected').forEach((e) => e.classList.remove('is-inspected'));
    const el = camera.querySelector(`[data-inspect="${id}"]`);
    if (el) el.classList.add('is-inspected');
    const [t, what, why, off] = C[id];
    let h = `<strong>${esc(t)}</strong><span class="lbl">WHAT IT IS</span><p>${esc(what)}</p><span class="lbl">WHY IT MATTERS</span><p>${esc(why)}</p>`;
    if (off) {
      const [s, loc, q, k] = off;
      h += `<span class="lbl">EU TEXT</span><blockquote>“${esc(q)}”</blockquote><div class="ref"><span class="kind ${KIND[k][1]}">${KIND[k][0]}</span><span>${s} · ${esc(SRC[s][0])} · ${esc(loc)}</span><a href="${SRC[s][2]}" target="_blank" rel="noopener">open ↗</a></div>`;
    }
    const box = $('#inspection');
    box.innerHTML = h;
    box.classList.add('on');
  }
  function tour() {
    const els = [...camera.querySelectorAll('[data-inspect]')];
    if (!els.length) return;
    els.forEach((e) => e.classList.remove('is-toured'));
    tourIdx = (tourIdx + 1) % els.length;
    els[tourIdx].classList.add('is-toured');
  }
  function setPlaying(p) {
    playing = p;
    clearInterval(timer);
    camera.classList.toggle('is-touring', p);
    $('#play').innerHTML = iconSvg(p ? 'pause' : 'play');
    $('#play').setAttribute('aria-label', p ? 'Pause the highlight tour' : 'Play the highlight tour');
    if (p && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tour();
      timer = life.every(tour, 2000);
    }
    if (!p) camera.querySelectorAll('.is-toured').forEach((e) => e.classList.remove('is-toured'));
  }
  function show(i) {
    step = i;
    tourIdx = -1;
    root.querySelectorAll('.tab').forEach((t, k) => {
      t.setAttribute('aria-selected', k === i);
      t.tabIndex = k === i ? 0 : -1;
    });
    camera.innerHTML = svgFor(i);
    addHitAreas();
    const s = STEPS[i];
    story.innerHTML =
      `<p class="kicker">${String(i + 1).padStart(2, '0')} · ${esc(s.kicker)}</p><h2>${esc(s.h)}</h2>${EVIDENCE_PURPOSE[i] ? purposeHtml(EVIDENCE_PURPOSE[i]) : ''}<ul>${s.li.map(([c, x]) => `<li class="${c}">${x}</li>`).join('')}</ul>` +
      `<div class="nav"><button type="button" id="prev" ${i ? '' : 'disabled'}>← Previous</button><button type="button" id="next" ${i < STEPS.length - 1 ? '' : 'disabled'}>${i < STEPS.length - 1 ? 'Next part →' : 'End of this story ✓'}</button></div>` +
      `<div class="progress"><i style="width:${((i + 1) / STEPS.length) * 100}%"></i></div>` +
      `<div class="explore"><strong class="h">Explore the map</strong><p class="h">Click an element: what it is, why it matters, and the EU text behind it.</p><div class="inspection" id="inspection"></div></div>`;
    $('#prev').onclick = () => show(step - 1);
    $('#next').onclick = () => i < STEPS.length - 1 && show(step + 1);
    setPlaying(true);
  }
  // the step's What it shows and Why it matters: a tap opens the sentence under its title
  story.addEventListener('click', purposeClick);
  camera.addEventListener('click', (e) => {
    const el = e.target.closest('[data-inspect]');
    if (el) {
      setPlaying(false);
      inspect(el.dataset.inspect);
    }
  });
  camera.addEventListener('keydown', (e) => {
    const el = e.target.closest('[data-inspect]');
    if (el && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setPlaying(false);
      inspect(el.dataset.inspect);
    }
  });
  $('#play').onclick = () => setPlaying(!playing);
  $('#reset').onclick = () => {
    tourIdx = -1;
    camera.querySelectorAll('.is-inspected').forEach((e) => e.classList.remove('is-inspected'));
    $('#inspection').classList.remove('on');
    setPlaying(true);
  };
  $('#tabs').innerHTML = STEPS.map(
    (s, k) =>
      `<button class="tab" role="tab" type="button"><b>${String(k + 1).padStart(2, '0')}</b>${esc(s.tab)}</button>`,
  ).join('');
  root.querySelectorAll('.tab').forEach((t, k) => {
    t.onclick = () => show(k);
  });
  $('#tabs').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const n = (step + (e.key === 'ArrowRight' ? 1 : STEPS.length - 1)) % STEPS.length;
      show(n);
      root.querySelectorAll('.tab')[n].focus();
    }
  });
  $('#srcs').innerHTML = Object.entries(SRC)
    .map(
      ([k, [t, d, u]]) =>
        `<li><b>${k}</b><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>, ${d}</li>`,
    )
    .join('');
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.has('scene')) root.classList.add('scene-only');
  show(Math.min(STEPS.length - 1, Math.max(0, (parseInt(hp.get('step'), 10) || 1) - 1)));
  if (hp.has('scene')) setPlaying(false);
}
