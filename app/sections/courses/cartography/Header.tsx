// The title section of every page of the cartography, the Observatory's own (DEC-107): the way back and the controls
// (the block tabs, the Tour button, the evidence map, the Observatory watch that reads the block, DEC-030), the title
// on its own line, then the headline question with the edition at its right. The blocks share one title and question;
// the evidence map gives its own.
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { PAGES, observatoryLink, pageOf, type CartographyPage } from './blocks';
import { CartographyTour, TourButton } from './tour/Tour';
import { EfreiLogo, ORIGIN, PERSONAL } from '../origin';

const BLOCKS = PAGES.filter((p) => p.block);
const EVIDENCE = pageOf('evidence-map');

/**
 * Back to the Courses page, at the European Technology Sovereignty group of the Data Viz course (DEC-100): the same
 * words and address as the Observatory’s.
 */
export function BackLink() {
  return (
    <Link
      to="/courses#european-technology-sovereignty"
      className="carto-link"
      data-tip="Back to the site"
      data-tip-note="Stéphane Singery’s courses"
      prefetch="intent"
      viewTransition
    >
      ← Back to the site
    </Link>
  );
}

export function Header({
  page,
  title = 'Systemic cartography',
  sub = 'What Europe’s sovereignty rests on, from its needs to its levers',
  subClass = '',
}: {
  page: CartographyPage;
  title?: string;
  sub?: ReactNode;
  /** The evidence map's question carries its own colour key: blue, red and gold words. */
  subClass?: string;
}) {
  return (
    <>
      {/* The Observatory's title section (DEC-107): the way back and the controls, the title on its own line, then
          the headline question with the edition at its right; the grid places them (cartography.css). */}
      <header className="hud top carto-top">
        <p className="crumb2 carto-top__crumb">
          <BackLink />
          <span className="tag">Cartography</span>
        </p>
        <p className="crumb2 carto-top__meta">
          <span className="ed">Edition 2026 · data 2015–2025</span>
          {/* Where the cartography comes from (DEC-105): on screen the school and one line, the rest in the bubble. */}
          <span
            className="carto-top__origin"
            data-tip={`“${ORIGIN[0].quote}”`}
            data-tip-note={`${ORIGIN[0].text} ${ORIGIN[1].text} ${PERSONAL}.`}
          >
            <EfreiLogo /> Born from my EFREI speech
          </span>
        </p>
        <h1>{title}</h1>
        <p className={`sub${subClass ? ` ${subClass}` : ''}`}>{sub}</p>
        <div className="carto-top__controls">
          <nav className="nav" aria-label="Blocks">
            {BLOCKS.map((p) => (
              <Link
                key={p.id}
                to={p.path}
                aria-current={p.id === page.id ? 'page' : undefined}
                prefetch="intent"
                viewTransition
              >
                <b>{p.block}</b>
                {p.name}
              </Link>
            ))}
          </nav>
          {/* The Tour button sits with the controls, as on the Observatory's top bar. */}
          <TourButton />
          <p className="carto-also">
            <Link
              to={EVIDENCE.path}
              className="carto-link"
              prefetch="intent"
              viewTransition
              aria-current={page.id === EVIDENCE.id ? 'page' : undefined}
              data-tip="Evidence map"
              data-tip-note="The cartography with the EU texts that back it"
            >
              {EVIDENCE.name}
            </Link>
            {page.watch && (
              <Link
                to={observatoryLink(page.watch.lens)}
                className="carto-link"
                prefetch="intent"
                viewTransition
                data-tip="Observatory"
                data-tip-note={
                  page.watch.lens === 'priorities'
                    ? 'The Observatory’s Priorities: every item it can cut, ranked, with its lever'
                    : `Block ${page.block} is read by the Observatory’s ${page.watch.name} watch`
                }
              >
                Observatory →
              </Link>
            )}
          </p>
        </div>
      </header>
      {/* The guided tour floats over the block (DEC-086). */}
      <CartographyTour />
    </>
  );
}
