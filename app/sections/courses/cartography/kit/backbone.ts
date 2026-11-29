// The cartography's backbone (DEC-002): its technology needs (N1), critical systems (N2), strategic functions (N3) and
// sovereignty, with its mapping tables: N1 → N2 (EX), N2 ↔ N2 (N22) and N2 → N3 (N23, and the relations EU texts single
// out, N23EU). One source for every block that draws them: Block 1, The map, and Block 5, What if (DEC-113). Moved out
// of the map's script unchanged, 25 Nov 2026.
export const N1 = [
  { id: 'raw', l: 'RAW MATERIALS', full: 'Raw materials', ic: 'rock' },
  { id: 'comp', l: 'COMPONENTS', full: 'Electronic components', ic: 'chip' },
  { id: 'equip', l: 'EQUIPMENT', full: 'Equipment and infrastructure', ic: 'gear' },
  { id: 'soft', l: 'SOFTWARE', full: 'Software', ic: 'code' },
  { id: 'serv', l: 'TECH SERVICES', full: 'Technology services', ic: 'headset' },
  { id: 'data', l: 'DATA', full: 'Data (needed to run a system)', ic: 'db' },
  { id: 'skill', l: 'SKILLS', full: 'Skills and know-how', ic: 'person' },
];
export const N2 = [
  {
    id: 'A',
    l: 'ACCESS TO SPACE',
    full: 'Access to space and space transport',
    ob: 'rocket',
    cap: 'Launch, putting into orbit, space transport',
  },
  {
    id: 'S',
    l: 'SPACE SYSTEMS',
    full: 'Space systems and missions',
    ob: 'satellite',
    cap: 'Navigation, observation, communications or exploration, depending on the mission',
  },
  {
    id: 'T',
    l: 'COMMUNICATIONS',
    full: 'Communications and telecommunications',
    ob: 'tower',
    cap: 'Transmitting and exchanging information',
  },
  {
    id: 'D',
    l: 'DATA CENTRES',
    full: 'Data centres',
    ob: 'rack',
    cap: 'Computing, storage, processing and hosting',
  },
  {
    id: 'I',
    l: 'AI',
    full: 'Artificial intelligence',
    ob: 'ai',
    cap: 'Analysis, prediction, generation, automation, depending on the application',
  },
  {
    id: 'M',
    l: 'WEAPONS SYSTEMS',
    full: 'Weapons systems',
    ob: 'jet',
    cap: 'Detection, protection, neutralisation, intervention, depending on the system',
  },
];
/* Each function's definition (DEC-123, validated 29 Nov 2026): the shape of sovereignty's, "Europe's capacity to …",
   worded from the cartography's own tables (what each system does, N2 → N3) and the EU passages that back them. */
export const N3 = [
  {
    id: 'def',
    l: 'DEFENCE',
    full: 'Defence',
    ic: 'shield',
    text: 'Europe’s capacity to detect a threat and to protect its territory, its population and its interests against it.',
  },
  {
    id: 'det',
    l: 'DETERRENCE',
    full: 'Deterrence',
    ic: 'deter',
    text: 'Europe’s capacity to discourage an attack before it happens, by making its cost higher than any gain.',
  },
  {
    id: 'com',
    l: 'COMMUNICATION',
    full: 'Communication',
    ic: 'radio',
    text: 'Europe’s capacity to transmit and exchange information securely, between its institutions, forces, businesses and citizens.',
  },
  {
    id: 'eco',
    l: 'ECONOMY',
    full: 'Economy',
    ic: 'econ',
    text: 'Europe’s capacity to produce, trade and deliver the goods and services its society and businesses run on.',
  },
  {
    id: 'inn',
    l: 'INNOVATION',
    full: 'Innovation',
    ic: 'bulb',
    text: 'Europe’s capacity to research and develop new technologies, and put them to use in its systems.',
  },
  {
    id: 'dec',
    l: 'DECISION',
    full: 'Decision',
    ic: 'scale',
    text: 'Europe’s capacity to assess a situation and decide, from information it trusts and controls.',
  },
];
export const FIN = {
  id: 'fin',
  l: 'SOVEREIGNTY',
  full: "Europe's technological sovereignty",
  text: "Europe's capacity to keep its essential functions running without being exposed to the rupture or instrumentalisation of its dependencies.",
  finality:
    "Ensuring the resilience of the European technology system means preserving Europe's essential functions, by preventing the risks of rupture or instrumentalisation of its dependencies, so as to limit, ultimately, the risks of political, societal and economic instability that could result.",
};

/* N1 → N2 · mapping table "what does each system depend on?" (revised version): every cell, translated from French */
export const EX = {
  raw: {
    A: 'Aluminium, titanium, copper, base materials for composites',
    S: 'Silicon, gallium, materials specific to space equipment',
    T: 'Copper, silica, gallium, depending on the technology',
    D: 'Copper, aluminium, silicon and other materials the equipment needs',
    I: 'Materials for processors and computing infrastructure',
    M: 'Metals, alloys, rare earths, depending on the equipment',
  },
  comp: {
    A: 'Microprocessors, memories, MEMS inertial sensors, power circuits',
    S: 'Radiation-hardened circuits, radio-frequency components, optoelectronic sensors',
    T: 'Radio-frequency circuits, network chips, optoelectronic components',
    D: 'CPUs, GPUs, memory chips, network controllers',
    I: 'GPUs, AI accelerators, high-performance memories',
    M: 'Embedded microprocessors, radio-frequency components, electronic sensors',
  },
  equip: {
    A: 'Flight computers, inertial units, actuators, launchers, launch pads',
    S: 'Satellites, payloads, probes, ground stations, orbital infrastructure',
    T: 'Routers, switches, antennas, optical equipment, satellite terminals',
    D: 'Servers, storage arrays, network equipment, power supply, cooling',
    I: 'Accelerated servers, computing clusters, storage infrastructure',
    M: 'Radars, on-board computers, land, air and naval platforms',
  },
  soft: {
    A: 'Guidance, navigation, flight control, simulation',
    S: 'Orbit control, on-board software, data processing',
    T: 'Routing, encryption, network supervision and management',
    D: 'Operating systems, virtualisation, orchestration and backup',
    I: 'Frameworks, models, training, evaluation and deployment software',
    M: 'On-board software, control, data processing, command of operations',
  },
  serv: {
    A: 'Testing, qualification, launch operations, flight tracking',
    S: 'Launch services, ground control, orbital surveillance and maintenance',
    T: 'Network operation, connectivity, maintenance, cybersecurity',
    D: 'Hosting, cloud, operation, maintenance, cybersecurity',
    I: 'Computing services, training, inference, hosting and supervision',
    M: 'Maintenance, integration, qualification, operational support',
  },
  data: {
    A: 'Trajectory parameters, weather forecasts, navigation and mission reference data',
    S: 'Ephemerides, orbital parameters, reference data and mission instructions',
    T: 'Network topologies, frequency plans, configurations, supervision data in use',
    D: 'Configurations, inventories, security rules, load and supervision data in use',
    I: 'Training data sets, validation, evaluation and inference data',
    M: 'Mission parameters, reference data, sensor data in use and intelligence',
  },
  skill: {
    A: 'Propulsion, orbital mechanics, aerospace engineering',
    S: 'Satellite engineering, space robotics, orbital operations',
    T: 'Telecommunications, network engineering, optics, cryptography',
    D: 'Computer and electrical engineering, operations',
    I: 'AI research, ML engineering, training and evaluation',
    M: 'Embedded engineering, electronics, integration and critical systems',
  },
};

/* N2 ↔ N2 · directional matrix: [user, provider, R structural | C conditional] */
export const N22 = [
  ['A', 'S', 'C'],
  ['A', 'T', 'R'],
  ['A', 'D', 'C'],
  ['A', 'I', 'C'],
  ['S', 'A', 'R'],
  ['S', 'T', 'R'],
  ['S', 'D', 'C'],
  ['S', 'I', 'C'],
  ['T', 'A', 'C'],
  ['T', 'S', 'C'],
  ['T', 'D', 'C'],
  ['T', 'I', 'C'],
  ['D', 'T', 'R'],
  ['D', 'I', 'C'],
  ['I', 'S', 'C'],
  ['I', 'T', 'C'],
  ['I', 'D', 'C'],
  ['M', 'S', 'C'],
  ['M', 'T', 'C'],
  ['M', 'D', 'C'],
  ['M', 'I', 'C'],
];
export const N22NOTE = {
  'S>A': 'Satellites generally have to be put into orbit by launchers: a strong dependency at deployment.',
  'T>S': 'Satellite communications rely on space systems; terrestrial networks can work without them.',
  'I>D': 'Large-scale AI systems often use data centres; some models run locally, on embedded equipment.',
  M: 'Some military systems use space positioning, secure communications, computing or AI, depending on the architecture.',
};

/* N2 → N3 · mapping table of 9 Nov 2026, 09:13 (the stricter version, the latest): D direct · O other contribution */
export const N23 = [
  [
    'A',
    'com',
    'O',
    'Through the systems it deploys',
    ['S11', 'including for the replenishment of constellations', '§2.4'],
  ],
  [
    'A',
    'def',
    'O',
    'Through the systems it deploys',
    [
      'S11',
      'Responsiveness and versatility in access to space are essential for ensuring that growing military and defence needs are met',
      '§2.4',
    ],
  ],
  ['S', 'com', 'D', 'Dedicated satellites', ['S11', 'for secure communications', 'Introduction (IRIS²)']],
  [
    'S',
    'def',
    'D',
    'Dedicated military systems',
    ['S9', 'EU space systems should offer global connectivity to security and defence actors', 'PDF p. 23'],
  ],
  [
    'S',
    'dec',
    'O',
    'By using the data',
    ['S11', 'to support decision-making and actions of the EU', 'Introduction'],
  ],
  ['T', 'com', 'D', 'Transmitting and exchanging information', null],
  [
    'T',
    'def',
    'O',
    'Military transmissions',
    ['S7', 'e.g. health, autonomous vehicles, power, gas and water supply, defence', '§2.54'],
  ],
  ['D', 'dec', 'O', 'Through the applications it hosts', null],
  [
    'I',
    'dec',
    'D',
    'In some automated decision systems; otherwise decision support',
    [
      'S9',
      'to achieve comparative advantages, including in terms of cyber responsive operations and information superiority',
      'PDF p. 32',
    ],
  ],
  [
    'I',
    'def',
    'O',
    'Depending on the application',
    [
      'S9',
      'to achieve comparative advantages, including in terms of cyber responsive operations and information superiority',
      'PDF p. 32',
    ],
  ],
  ['M', 'def', 'D', 'Detection, protection, intervention', null],
  ['M', 'det', 'D', 'For the systems concerned', null],
];
/* N2 → N3 relations EU texts single out (the Observatory’s reading of each passage, 21 Nov 2026) */
export const N23EU = [
  [
    'S',
    'eco',
    'D',
    'Navigation, timing and observation services that economic activities use directly',
    [
      'S11',
      'Space systems and services in the EU provide essential services for societal functions and economic activities',
      '§2',
    ],
  ],
  [
    'T',
    'eco',
    'O',
    'Carries the digital transformation of the economy',
    [
      'S7',
      "5G networks will play a central role in achieving the digital transformation of the EU's economy and society",
      '§1.1',
    ],
  ],
  [
    'D',
    'eco',
    'O',
    'Hosts the cloud services that businesses and the public sector run on',
    [
      'S5',
      'Cloud technologies are crucial for the digital transformation of businesses and the public sector',
      '§5.6',
    ],
  ],
  [
    'I',
    'eco',
    'O',
    'Raises productivity in the sectors that adopt it',
    [
      'S6',
      'accelerate AI development across the ten strategic sectors where EU business models will benefit most from rapid AI introduction',
      'Ch. 2, PDF p. 36',
    ],
  ],
  [
    'I',
    'inn',
    'D',
    'Drives innovation across sectors, defence included',
    [
      'S9',
      'Emerging and disruptive technologies, such as Artificial Intelligence, quantum computing […] are re-shaping military affairs',
      'PDF p. 34',
    ],
  ],
  [
    'D',
    'inn',
    'O',
    'Computing capacity opened to AI start-ups and research',
    [
      'S6',
      'the Commission is progressively opening it to AI start-ups, SMEs and the broader AI community',
      'Ch. 2, PDF p. 36',
    ],
  ],
  [
    'T',
    'dec',
    'O',
    'Carries early warning, the intelligence picture and secure communications',
    ['S9', 'Strengthening our early warning, intelligence picture and secure communications', 'PDF p. 21'],
  ],
  [
    'D',
    'def',
    'O',
    'Cloud and edge computing are critical dependencies of defence',
    [
      'S9',
      'critical dependencies, such as semiconductors, cloud and edge technologies, quantum computing and artificial intelligence',
      'PDF p. 35',
    ],
  ],
];
