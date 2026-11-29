import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';
import { ABOUT_SLUG, pageSections, stopSections } from './content';
import { PAGES as CARTOGRAPHY } from './sections/courses/cartography/blocks';

// Routes are generated from the section list: adding a section adds its pages.
export default [
  layout('routes/journey.tsx', [
    index('routes/home.tsx'),
    route('map', 'routes/home.tsx', { id: 'map' }),
    ...stopSections.flatMap((s) => [
      route(s.slug, 'routes/section.tsx', { id: `section-${s.slug}` }),
      route(`${s.slug}/${ABOUT_SLUG}`, 'routes/about.tsx', { id: `about-${s.slug}` }),
      ...s.cases.map((c) => route(`${s.slug}/${c.slug}`, 'routes/case.tsx', { id: `case-${c.slug}` })),
    ]),
  ]),
  ...pageSections.map((s) => route(s.slug, `sections/${s.slug}/page.tsx`)),
  route('courses/nyc-taxi', 'sections/courses/nyc-taxi/page.tsx'),
  route('courses/sovereignty-observatory', 'sections/courses/sovereignty-observatory/page.tsx'),
  // The cartography (DEC-030): one page per block and the evidence map, each in its own folder.
  ...CARTOGRAPHY.map((p) => route(p.path.slice(1), `sections/courses/cartography/${p.id}/page.tsx`)),
  route('mission-journey.html', 'routes/old-entry.tsx'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
