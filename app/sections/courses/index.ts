import type { Section } from '../types';

export default {
  slug: 'courses',
  kind: 'page',
  title: 'Courses',
  description: 'Engineering courses at EFREI: each course, its teacher, and the projects built for it.',
  cases: [
    {
      slug: 'nyc-taxi',
      tag: 'EFREI · DATA VISUALISATION & BI',
      title: 'NYC Taxi: one day, different journeys',
      summary: 'One sampled day, 97,986 trips: when people travel, where they go, how long it takes.',
      category: 'DATA VISUALISATION PROJECT',
      takeaway:
        'An interactive, reproducible reading of one day of New York taxi trips: data quality, hours, places, travel time and fares.',
      beats: [],
    },
    {
      slug: 'sovereignty-observatory',
      tag: 'EFREI · DATA VISUALISATION & BI',
      title: 'European Technology Sovereignty Observatory',
      summary:
        'Edition 2026: who supplies each stage of three value chains, which dependencies are real, and which lever fits.',
      category: 'DATA VISUALISATION PROJECT',
      takeaway:
        'An observatory of Europe’s technological sovereignty, published as an edition: three value chains, five watches, every figure one click from its evidence.',
      beats: [],
    },
    {
      slug: 'cartography',
      tag: 'EFREI · DATA VISUALISATION & BI',
      title: 'Systemic cartography',
      summary: 'What Europe’s sovereignty rests on, from its needs to its levers, in five blocks.',
      category: 'DATA VISUALISATION PROJECT',
      takeaway:
        'The systemic cartography of Europe’s technology dependencies and resilience: five blocks, backed by official EU texts and EU trade data, read by the Observatory.',
      beats: [],
    },
  ],
} satisfies Section;
