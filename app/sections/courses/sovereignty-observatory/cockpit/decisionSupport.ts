// Decision Support / Recommendations of edition 2026: the three key insights, two recommendations and one limitation
// the brief asks for, in Stéphane's validated words (DEC-122; row 3 as DEC-138; intros and row 10 as DEC-146; row 15b
// as DEC-150; insight 2's uses and the recommendations as DEC-152). The board shows them under its cards, which are
// their evidence, each item one click from the view that proves it. The figures in the text read edition 2026; a new
// edition gets its own decision support.
import type { LensId } from './model';

/** The view of the cockpit that holds an item's evidence, named by the question it shows on screen. */
export interface Evidence {
  lens: LensId;
  view: string;
  question: string;
}

/** One item of the decision support: its headline, then its rows, one sentence each. */
export interface SupportItem {
  title: string;
  /** An insight's notion and why it matters, said before its finding (DEC-146), as the video says it; a
   *  recommendation's lever and why it fits (DEC-152). */
  intro?: string;
  /** The question the kicker asks, when it is not the evidence's (two recommendations share one view, DEC-152). */
  asks?: string;
  rows: string[];
  /** Absent for the limitation, which reads the whole edition. */
  evidence?: Evidence;
}

export interface DecisionSupport {
  /** The headline question of the Observatory (DEC-015). */
  question: string;
  /** The answer of the edition to the headline question. */
  answer: string;
  insights: SupportItem[];
  recommendations: SupportItem[];
  limitation: SupportItem;
}

const PRIORITIES: Evidence = { lens: 'priorities', view: '8-2', question: 'Where must Europe act first?' };

export const DECISION_SUPPORT: DecisionSupport = {
  question: 'Is Europe’s technological sovereignty strengthening or weakening, and where?',
  answer:
    'Europe’s technological sovereignty is weakening in Telecommunications and on the raw materials it buys far more than it sells.',
  insights: [
    {
      title: 'Europe’s diversification is only apparent.',
      intro:
        'The EU asks Europe to diversify: to buy from more states, so that no single one can cut its supply.',
      rows: [
        'In its three value chains (Semiconductors → compute, Telecommunications and Space), Europe’s supply is less concentrated than in 2015.',
        'Yet one state still leads at the raw materials: for chips, the leading supplier went from South Korea at 38% to the United States at 62%.',
        'In Telecommunications, China remains the leading supplier of raw materials, with 44%, and in Space the United States, with 39%.',
      ],
      evidence: { lens: 'instrumentalisation', view: '6-2', question: 'Is the diversification real?' },
    },
    {
      title: 'China holds Europe’s tightest chokepoint: rare-earth metals.',
      intro:
        'A chokepoint is a stage of a value chain where one state supplies much of what Europe buys, so a single decision by that state exposes the whole chain.',
      rows: [
        'China supplies 78% of Europe’s imports by value and 96% by weight. Its hold on gallium, at 77%, has also grown since 2015.',
        'Rare-earth metals and gallium go into chips, magnets and telecom equipment.',
        'China has already shown that such a hold can be used: in August 2023, it placed export controls on gallium and germanium.',
      ],
      evidence: {
        lens: 'chokepoints',
        view: '5-3',
        question: 'Which raw material is the tightest chokepoint?',
      },
    },
    {
      title: 'Telecommunications is the chain where Europe loses ground.',
      intro:
        'The coverage ratio, what Europe sells for each euro it buys, says whether a chain is a strength or a gap.',
      rows: [
        'Its coverage ratio fell from 0.71 in 2015 to 0.66 in 2025.',
        'It is the only one of the three chains below 1 in 2025, by value: Semiconductors → compute stands at 1.08 and Space at 1.16.',
        'Network equipment is the deepest gap: Europe sells about half of what it buys, and China supplies 32%.',
      ],
      evidence: { lens: 'dependencies', view: '4-2', question: 'Which chain sells more than it buys?' },
    },
  ],
  recommendations: [
    {
      title: 'Secure the supply of rare-earth metals, gallium and titanium.',
      asks: 'Which lever for the raw materials?',
      intro:
        'A lever is what Europe can pull to reduce a dependency. For a raw material it hardly produces, two fit: secured access to the resource itself (lever 4) and a secured supply of what it must still buy (lever 5).',
      rows: [
        'Titanium goes into launchers and spacecraft.',
        'Through lever 4, Europe can invest in mines and refineries, at home and in resource-rich states, and bind them by strategic partnerships.',
        'Through lever 5, it can build strategic stocks and buy jointly, the tools the Critical Raw Materials Act provides.',
        'Securing that supply means diversifying toward independent suppliers, which depend neither on the leading state nor on the same source: more suppliers alone is not enough, as the first insight shows.',
      ],
      evidence: PRIORITIES,
    },
    {
      title: 'Buy network equipment from European producers.',
      asks: 'Which lever for network equipment?',
      intro:
        'Where Europe already has the producers, the lever is internal production (lever 1): buy from them, or grow their output.',
      rows: [
        'The capacity is already in Europe, since Ericsson and Nokia are among the world’s main suppliers.',
        'Telecom operators and public buyers can choose them when Europe’s networks are built or renewed.',
      ],
      evidence: PRIORITIES,
    },
  ],
  limitation: {
    title: 'Do not conclude that Europe is vulnerable: the data measure exposure.',
    rows: [
      'Trade shows who supplies Europe and how much. Whether a cut would stop an essential function depends on stocks, substitutes and the supplier’s intent.',
      'The Observatory shows where Europe should look and act first; proving the damage of a cut needs evidence beyond trade.',
    ],
  },
};
