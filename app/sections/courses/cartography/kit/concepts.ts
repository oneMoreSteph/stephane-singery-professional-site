// Every concept the cartography uses, defined once (DEC-056, monkey proof): shown as a chip under each block's
// question, its definition and why it matters in the bubble, a click opening the page that illustrates it. The
// concepts the Observatory measures keep the Observatory's own words (its CONCEPTS, one source of truth); the
// cartography's own come from the backbone (instructions/03_backbone.md, DEC-002).
import { CONCEPTS as OBSERVATORY } from '../../sovereignty-observatory/cockpit/glossary';
import { ROOT, methodLink } from '../blocks';

export interface CartographyConcept {
  name: string;
  what: string;
  why: string;
  /** The page that illustrates it. */
  to: string;
}

const fromObservatory = (id: keyof typeof OBSERVATORY, to: string): CartographyConcept => ({
  name: OBSERVATORY[id].name,
  what: OBSERVATORY[id].what,
  why: OBSERVATORY[id].why,
  to,
});

export const CONCEPTS = {
  need: {
    name: 'Technology need',
    what: 'What a critical system needs to run: raw materials, electronic components, equipment and infrastructure, software, technology services, data, skills and know-how.',
    why: 'A system stops when one of its needs is cut.',
    to: ROOT,
  },
  system: {
    name: 'Critical system',
    what: 'A system Europe relies on: access to space, space systems, communications, data centres, artificial intelligence, weapons systems.',
    why: 'The systems carry Europe’s strategic functions.',
    to: ROOT,
  },
  function: {
    name: 'Strategic function',
    what: 'What Europe must keep running: defence, deterrence, communication, economy, innovation, decision.',
    why: 'Sovereignty is the capacity to keep them running.',
    to: ROOT,
  },
  sovereignty: {
    name: 'Sovereignty',
    what: 'Europe’s capacity to keep its essential functions running without being exposed to the rupture or instrumentalisation of its dependencies.',
    why: 'The finality the whole cartography serves.',
    to: ROOT,
  },
  chain: fromObservatory('chain', `${ROOT}/value-chains`),
  stage: fromObservatory('stage', `${ROOT}/value-chains`),
  // the two measures open where the Observatory defines them, as its own chips do (audit M10 e)
  coverage: fromObservatory('coverage', methodLink('3-1')),
  topShare: fromObservatory('topShare', methodLink('3-2')),
  independence: {
    name: 'Real independence',
    what: 'An alternative that keeps a critical need or function running without being exposed to the same points of failure, or the same levers of instrumentalisation, as the solution it replaces.',
    why: 'Only a truly independent alternative removes a dependency.',
    to: `${ROOT}/independence-test`,
  },
  diversification: {
    name: 'Diversification',
    what: 'More suppliers for the same need.',
    why: 'Diversification is not independence: several suppliers can share one point of failure.',
    to: `${ROOT}/independence-test`,
  },
  layer: {
    name: 'Layer',
    what: 'A ground two suppliers can share: the six dimensions of the cartography (industrial, resources, supply, geopolitical and legal, technological, logistic and operational), plus energy, workforce and natural disasters.',
    why: 'One event on a shared layer cuts both suppliers at once.',
    to: `${ROOT}/independence-test`,
  },
  // one definition, the Observatory's, with the cartography's five levers (audit M10 a)
  lever: fromObservatory('lever', `${ROOT}/levers`),
  target: {
    name: 'EU target or benchmark',
    what: 'The level the EU set itself, by law or by agreement: at most 65% from one country, 20% of defence spending on investment, 2% on research and technology.',
    why: 'It says how far each lever still is from where Europe wants to be.',
    to: `${ROOT}/levers`,
  },
} satisfies Record<string, CartographyConcept>;

export type ConceptId = keyof typeof CONCEPTS;
