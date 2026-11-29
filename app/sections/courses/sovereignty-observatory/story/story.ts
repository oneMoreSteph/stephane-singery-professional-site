// The story of the edition, in the order of the validated notebook: the question, what we watch, whether the data can
// be trusted, how we measure, the five watches, what we learned. Each step names its scene, its question (🤔, from
// the notebook), the key of its validated reading, and, when it builds an indicator, its formula and worked example.
import type { Chapter } from './types';
import { systemScene } from '../scenes/SystemScene';
import { sourcesScene } from '../scenes/SourcesScene';
import { productsScene } from '../scenes/ProductsScene';
import { checksScene, trapsScene } from '../scenes/TrustScene';
import { coverageExplainer, hhiExplainer, topShareExplainer } from '../scenes/ExplainScenes';
import { chainCoverageScene } from '../scenes/ChainCoverageScene';
import { stageBalanceScene } from '../scenes/StageBalanceScene';
import { diversificationScene } from '../scenes/DiversificationScene';
import { playMatrixScene } from '../scenes/PlayMatrixScene';
import {
  europeScene,
  footprintScene,
  hhiScene,
  investmentScene,
  memberStatesScene,
  netBalanceScene,
  rankingScene,
  rawBalanceScene,
  rawSuppliersScene,
  rawTopShareScene,
  rdMembersScene,
  rdScene,
  rtScene,
  signalScene,
  stageSuppliersScene,
  stageTopShareScene,
} from './scenes';

export const CHAPTERS: Chapter[] = [
  {
    number: 0,
    icon: '🇪🇺',
    title: 'The question',
    steps: [
      {
        id: '0-1',
        title: 'Is Europe’s technological sovereignty strengthening or weakening, and where?',
        question:
          'For an analyst in an EU economic-security unit: which dependencies a foreign state could turn against Europe, which to treat first, and which lever to recommend. Three value chains, five watches, one edition.',
        scene: systemScene,
        units: true,
      },
    ],
  },
  {
    number: 1,
    icon: '📥',
    title: 'What we watch',
    steps: [
      {
        id: '1-1',
        title: 'Three sources, five watches',
        question:
          'What does each source give the Observatory? Trade says who supplies Europe and how much; Defence and R&D say whether Europe is building its own capacity.',
        scene: sourcesScene,
        units: false,
      },
      {
        id: '1-3',
        title: 'Three value chains, cut into stages',
        question:
          'A value chain is the path from a raw material to a system Europe relies on (Block 2 of the cartography). A stage is one step of that path, measured as a set of product codes, our choice. From here on, a stage is always named “chain · stage”.',
        text: '1-3',
        scene: systemScene,
        units: true,
      },
      {
        id: '1-4',
        title: 'What each product code is',
        question:
          'Each stage is a set of product codes, our choice. Each code is shown with its official Eurostat label, so the choice can be checked.',
        text: '1-4',
        scene: productsScene,
        units: false,
      },
    ],
    conclusion: 'c1',
  },
  {
    number: 2,
    icon: '🧹',
    title: 'Can the data be trusted?',
    steps: [
      {
        id: '2-1',
        title: 'A quality checklist',
        question:
          'A missing value, a duplicate, a misread code or a total counted as a partner would distort every figure that follows. Does the data pass, by value and by weight?',
        text: '2-1',
        scene: checksScene,
        units: false,
      },
      {
        id: '2-3',
        title: 'Six traps, found and fixed',
        question:
          'Which errors would have gone unseen? Each one is fixed where the data is read, so every edition applies the same fixes.',
        text: '2-3',
        scene: trapsScene,
        units: false,
      },
    ],
    conclusion: 'c2',
  },
  {
    number: 3,
    icon: '📐',
    title: 'How we measure',
    steps: [
      {
        id: '3-1',
        title: 'Coverage ratio: does Europe sell as much as it buys?',
        question:
          'The coverage ratio compares what Europe sells to the rest of the world with what it buys from it. Above 1, Europe sells more than it buys.',
        formula: {
          tex: String.raw`\sym{C}{C} = \dfrac{\sym{X}{X}}{\sym{M}{M}}`,
          example:
            '📡 Telecommunications 2025: €51.9 bn ÷ €78.1 bn = 0.66, under 0.8: Europe buys more than it sells.',
        },
        scene: coverageExplainer,
        units: true,
      },
      {
        id: '3-2',
        title: 'First state supplier’s share: one state’s slice',
        question:
          'The first state supplier’s share is the slice of Europe’s extra-EU imports of a product, or a stage, supplied by its first non-EU state. Hidden partners stay in the total, but are never “the first state supplier”.',
        formula: {
          tex: String.raw`\sym{Stop}{S_{\text{top}}} = \dfrac{\sym{max}{\max_{k}}\, \sym{Mk}{M_k}}{\sym{M}{M}}`,
          example: 'Rare-earth metals (280530), 2025: China €8.8 m of €11.3 m = 78.4%.',
        },
        scene: topShareExplainer,
        units: true,
      },
      {
        id: '3-3',
        title: 'Concentration (HHI): many small suppliers, or a few large ones?',
        question:
          'The Herfindahl–Hirschman index adds up the squared shares of the suppliers, among states only. Each square is a supplier: its area is its share squared; the HHI is their sum.',
        formula: {
          tex: String.raw`\begin{aligned} \sym{HHI}{\mathrm{HHI}} &= \sym{sum}{\sum_{k}} \sym{sk}{s_k^{2}} \\[6pt] \sym{sk}{s_k} &= \dfrac{\sym{Mk}{M_k}}{\sym{sumj}{\sum_{j}} \sym{Mj}{M_j}} \end{aligned}`,
          example:
            'Rare-earth metals 2025: China 0.784² = 0.614, Viet Nam 0.083² = 0.007 … HHI = 0.625, highly concentrated.',
        },
        scene: hhiExplainer,
        units: true,
      },
    ],
    conclusion: 'c3',
  },
  {
    number: 4,
    icon: '⚖️',
    title: 'Does Europe sell as much as it buys?',
    watch: 'Dependencies · Block 1',
    steps: [
      {
        id: '4-1',
        title: 'Europe: the three chains together',
        question:
          'Taken together, do the three chains show a Europe that sells as much as it buys? If the total is under 1, Europe as a whole relies on others for these systems; the next steps say where.',
        text: '4-1',
        scene: europeScene,
        units: true,
      },
      {
        id: '4-2',
        title: 'Each chain, 2015–2025',
        question:
          'Which chain sits above balance, which below, and is it rising (sovereignty up) or falling (sovereignty down)? A chain far under 1 is one where Europe buys from others more than it sells to them.',
        text: '4-2',
        scene: chainCoverageScene,
        units: true,
      },
      {
        id: '4-3',
        title: 'Inside each chain: what pulls it up or down',
        question:
          'A chain’s ratio is all its exports ÷ all its imports: a large stage weighs more than a small one. Which stages pull each chain up, and which pull it down? If one large surplus hides several deficits, the chain’s average is misleading.',
        text: '4-3',
        scene: netBalanceScene,
        units: true,
      },
      {
        id: '4-4',
        title: 'Each stage’s trade balance, 2015 → 2025',
        question:
          'At which stages does Europe sell more than it buys, at which does it buy more, and did that change in ten years? If a stage moved from “sells more” to “buys more”, Europe lost a strength; the other way round, it gained one.',
        text: '4-4',
        scene: stageBalanceScene,
        units: true,
      },
      {
        id: '4-6',
        title: 'Raw materials one by one',
        question:
          'A raw-material stage mixes materials where Europe’s position differs. If one is a European strength and another a dependency, the stage’s total hides both: each raw material is read on its own.',
        text: '4-6',
        scene: rawBalanceScene,
        units: true,
      },
      {
        id: '4-7',
        title: 'Member states: who carries the balance?',
        question:
          'Which member states sell more than they buy in each chain? A member state also counts goods that only pass through its ports (the Rotterdam effect).',
        text: '4-7',
        scene: memberStatesScene,
        units: true,
      },
    ],
    conclusion: 'c4',
  },
  {
    number: 5,
    icon: '🔗',
    title: 'At which stage is Europe most exposed, and for which product?',
    watch: 'Chokepoints · Block 2',
    steps: [
      {
        id: '5-1',
        title: 'First state supplier’s share at each stage',
        question:
          'At which stage does one state supply the largest share of Europe’s extra-EU imports, by value and by weight? If the most exposed stage is upstream, a small flow of material could stop a large industry.',
        text: '5-1',
        scene: stageTopShareScene,
        units: true,
      },
      {
        id: '5-2',
        title: 'Who supplies each stage, over time',
        question:
          'Did the first state supplier of each stage change between 2015 and 2025, by value and by weight? If a stage moved from one dominant state to another, the dependency changed form rather than shrank. Pick a stage.',
        text: '5-2',
        scene: stageSuppliersScene,
        units: true,
      },
      {
        id: '5-3',
        title: 'Raw materials one by one: who supplies them',
        question:
          'Which product holds the chokepoint of the raw-material stages, and who supplies it, by value and by weight? If one product is supplied mostly by one state, the stage’s share hides it.',
        text: '5-3',
        scene: rawTopShareScene,
        units: true,
      },
      {
        id: '5-4',
        title: 'Raw materials over time',
        question:
          'How did the suppliers of each raw material change between 2015 and 2025? If China’s share grew, Europe’s dependency deepened; if it fell, Europe found other suppliers. Pick a raw material.',
        text: '5-4',
        scene: rawSuppliersScene,
        units: true,
      },
    ],
    conclusion: 'c5',
  },
  {
    number: 6,
    icon: '🎭',
    title: 'Which single state, and is diversification real?',
    watch: 'Instrumentalisation risk · Block 3',
    steps: [
      {
        id: '6-1',
        title: 'Concentration of each chain (HHI)',
        question:
          'Is supplier concentration falling (diversification) or rising? If it falls, Europe buys from more states; whether that diversification is real is tested next.',
        text: '6-1',
        formula: {
          tex: String.raw`\sym{HHIc}{\mathrm{HHI}_{\text{chain}}} = \dfrac{\sym{sumi}{\sum_{i}} \sym{HHIi}{\mathrm{HHI}_i}\, \sym{Mi}{M_i}}{\sym{sumi}{\sum_{i}} \sym{Mi}{M_i}}`,
          example: '📡 Telecommunications 2025: weighted by their imports, its four stages give 0.142.',
        },
        scene: hhiScene,
        units: true,
      },
      {
        id: '6-2',
        title: 'Is the diversification real?',
        question:
          'Concentration fell: it looks like diversification. But if the same state stays first at the raw materials, or a new one holds more, that state keeps its leverage, and the diversification is only apparent.',
        text: '6-2',
        formula: {
          tex: String.raw`\begin{aligned} \sym{apparent}{\text{apparent}} \;\sym{iff}{\iff}\;& \sym{HHIc}{\mathrm{HHI}_{2025}} < \sym{HHIc}{\mathrm{HHI}_{2015}} \\ \sym{and}{\wedge}\;& \big( \sym{kstar}{k^{*}_{2025}} = \sym{kstar}{k^{*}_{2015}} \\ \sym{or}{\vee}\;& \;\; \sym{Sraw}{S_{\text{top},2025}} \ge \sym{Sraw}{S_{\text{top},2015}} \big) \end{aligned}`,
          example:
            '💻 2015 → 2025 by value: HHI 0.152 → 0.142, but South Korea 38% → the United States 62%: only apparent.',
        },
        scene: diversificationScene,
        units: true,
      },
      {
        id: '6-3',
        title: 'Single-state footprint',
        question:
          'Which state holds a large share at several stages, across several chains? If one state appears everywhere, a single political decision could hit several critical systems at once.',
        text: '6-3',
        formula: {
          tex: String.raw`\sym{Nk}{N_k} = \sym{count}{\#}\, \big\{\, \sym{i}{i} \;:\; \sym{ski}{s_{k,i}} \ge 10\% \,\big\}`,
          example:
            'China 2025: at least 10% at 9 of the 10 stages Europe imports, all but chip-making machinery (2.3%).',
        },
        scene: footprintScene,
        units: true,
      },
      {
        id: '6-4',
        title: 'Signal: gallium and germanium',
        question:
          'China restricted exports of gallium and germanium from 1 August 2023 (Ministry of Commerce and General Administration of Customs, Announcement No. 23 of 2023). Did China’s share of Europe’s imports move afterwards?',
        text: '6-4',
        scene: signalScene,
        units: true,
      },
    ],
    conclusion: 'c6',
  },
  {
    number: 7,
    icon: '🏗️',
    title: 'Is Europe building the capacity to decide for itself?',
    watch: 'Levers · Block 4',
    steps: [
      {
        id: '7-1',
        title: 'Defence research and technology (R&T) against 2%',
        question:
          'Do EU member states spend 2% of their defence budget on research and technology, the benchmark they set themselves? R&T is the part of defence R&D that comes before a specific weapon system is designed.',
        text: '7-1',
        formula: {
          tex: String.raw`\begin{aligned} \sym{R}{R} &= \dfrac{\sym{T}{T}}{\sym{D}{D}}, \qquad \sym{Rstar}{R^{*}} = 2\% \\[6pt] \sym{gap}{\text{gap}} &= (\sym{Rstar}{R^{*}} - \sym{R}{R})\, \sym{D}{D} \end{aligned}`,
          example: '2025: €6,548 m ÷ €417,623 m = 1.57%, 78% of the target, a gap of about €1.8 bn.',
        },
        scene: rtScene,
        units: false,
      },
      {
        id: '7-2',
        title: 'Member states: defence investment, 2025',
        question:
          'Behind Europe’s average, does every member state put a fair part of its defence budget into equipment and research? The source does not publish R&T per member state: this is defence investment, a different measure.',
        text: '7-2',
        formula: {
          tex: String.raw`\sym{I}{I} = \dfrac{\sym{V}{V}}{\sym{D}{D}}, \qquad \sym{Istar}{I^{*}} = 20\%`,
          example: 'Belgium 2025: €1,716 m ÷ €12,806 m = 13.4% < 20%; Poland: 50.7%.',
        },
        scene: investmentScene,
        units: false,
      },
      {
        id: '7-3',
        title: 'Europe’s share of the world’s top R&D investors',
        question:
          'Do European firms hold a rising or falling share of the R&D spent by the world’s top 2,000 R&D investors, in ICT hardware and in aerospace & defence? Pick a sector.',
        text: '7-3',
        formula: {
          tex: String.raw`\sym{E}{E} = \dfrac{\sum_{\sym{f}{f} \,\in\, \sym{EU}{\text{EU}}} \sym{RDf}{\mathrm{RD}_f}}{\sum_{\sym{f}{f} \,\in\, \sym{top}{\text{top 2,000}}} \sym{RDf}{\mathrm{RD}_f}}`,
          example: 'ICT hardware 2024: €32.2 bn ÷ €318.2 bn = 10.1%.',
        },
        scene: rdScene,
        units: false,
      },
      {
        id: '7-4',
        title: 'Member states: who carries Europe’s R&D share?',
        question:
          'Europe’s share is the sum of its member states’ firms. Is it carried by many member states, or by one or two? Pick a sector.',
        text: '7-4',
        scene: rdMembersScene,
        units: false,
      },
    ],
    conclusion: 'c7',
  },
  {
    number: 8,
    icon: '🚦',
    title: 'Where must Europe act first, and with which lever?',
    watch: 'Priorities · all blocks',
    steps: [
      {
        id: '8-1',
        title: 'Ranking of the stages',
        question:
          'Which stages combine a high share for one state with a meaningful flow? Ranked by exposure alone, the list mixes Europe’s strengths with its dependencies: the colour shows the balance.',
        text: '8-1',
        scene: rankingScene,
        units: true,
      },
      {
        id: '8-2',
        title: 'Exposure × coverage: where to act first, and with which lever',
        question:
          'Once exposure is read with the coverage ratio, which items are real dependencies, which are strengths, and which lever fits each? A trade deficit does not say whether Europe can produce: the production mark (🟩🟨🟥, official facts) does.',
        text: '8-2',
        formula: {
          tex: String.raw`\def\arraystretch{1.5} \begin{aligned} \sym{situation}{\text{situation}} &= \begin{cases} \textcolor{#f07a68}{\bullet}\;\sym{dep}{\text{dependency}} & \text{if } \sym{C}{C} < 0.8 \text{ and } \sym{Stop}{S_{\text{top}}} \ge 25\% \\ \textcolor{#e8b77e}{\bullet}\;\sym{watch}{\text{watch}} & \text{if } \sym{C}{C} < 0.8 \text{ and } \sym{Stop}{S_{\text{top}}} < 25\% \\ \textcolor{#9aaeb6}{\bullet}\;\sym{bal}{\text{balanced}} & \text{if } 0.8 \le \sym{C}{C} < 1.2 \\ \textcolor{#7fe0b0}{\bullet}\;\sym{str}{\text{strength}} & \text{if } \sym{C}{C} \ge 1.2 \end{cases} \\[20pt] \sym{lever}{\text{lever}} &= \begin{cases} \sym{L1}{L_1} & \text{if } \sym{mark}{\text{mark}} \ne \sym{none}{\text{none}} \\ \sym{L5}{L_5} & \text{if watch and } \sym{mark}{\text{mark}} = \sym{none}{\text{none}} \\ (\sym{L3}{L_3} \text{ or } \sym{L4}{L_4}) + \sym{L5}{L_5} & \text{if dependency and } \sym{mark}{\text{mark}} = \sym{none}{\text{none}} \\ \sym{protect}{\text{protect}} & \text{if strength} \\ \sym{case}{\text{case by case}} & \text{if balanced} \end{cases} \end{aligned}`,
          example:
            'Network equipment: China 31.8%, C = 0.52: 🔴 dependency; yet European vendors lead (🟩): lever 1 · internal production.',
        },
        scene: playMatrixScene,
        units: true,
      },
    ],
    conclusion: 'c8',
  },
  {
    number: 9,
    icon: '🏁',
    title: 'What we learned',
    steps: [
      {
        id: '9-1',
        title: 'The answer of the edition',
        question:
          'Is Europe’s technological sovereignty strengthening or weakening, and where? The findings of the five watches, in one place, with their limits.',
        text: 'synthesis',
        scene: systemScene,
        units: true,
      },
      {
        id: '10-1',
        title: 'Continuing the work',
        question: 'How the next edition goes further: what to measure next, and how it is published.',
        text: 'next',
        scene: systemScene,
        units: true,
      },
    ],
  },
];

/** Every step in reading order, with its chapter. */
export const STEPS = CHAPTERS.flatMap((chapter) => chapter.steps.map((step) => ({ chapter, step })));
