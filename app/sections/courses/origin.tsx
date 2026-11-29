// Where the European Technology Sovereignty work comes from (DEC-105): a speech written for an EFREI module, the
// cartography built to ground it, then the Observatory for the Data Visualisation & BI course. One source for the
// Courses page, the Observatory and the cartography, so the story reads the same everywhere. Wording to validate.

/** The school's own site, where its logo leads (DEC-120). */
export const EFREI_URL = 'https://www.efrei.fr/';

/** The school's current logo, "INGÉNIEURS - NUMÉRIQUE" in its middle, in white for the site's dark field: EFREI's own
 *  white version (efrei.fr, Oct 2025, kept in assets-src/efrei-logo-white.png), its margin trimmed (DEC-120). */
export function EfreiLogo({ className }: { className?: string }) {
  return (
    <img
      className={`efrei-logo${className ? ` ${className}` : ''}`}
      src="/assets/efrei-logo-white.webp"
      alt="EFREI"
      width={251}
      height={90}
      decoding="async"
    />
  );
}

/** The three steps, in the order they happened. The speech's title in English, as on the rest of the site. */
export const ORIGIN = [
  {
    name: 'The speech',
    quote: 'For European technological sovereignty',
    text: 'My speech for EFREI’s Rhetoric and Argumentation module.',
  },
  {
    name: 'The cartography',
    text: 'Built to ground the speech: what Europe’s sovereignty rests on, from its needs to its levers.',
  },
  {
    name: 'The Observatory',
    text: 'My Data Visualisation & BI project: it measures that sovereignty, edition after edition.',
  },
] as const;

export const WHY =
  'Europe’s technological sovereignty is where my career is heading: space, communications, defence.';

/** The alert of the cartography's pages (DRAWING_SPEC 2): personal work, not an EU publication. */
export const PERSONAL = 'Personal work · not official EU content';

/** The line under the origin, true for the whole work (29 Nov, Stéphane: the Observatory is "the fruit of the Data Viz
 *  course, and content is from official EU datasets"): official sources, my own analysis. */
export const SOURCED = 'Official EU texts and datasets · my own analysis';

/** The origin: the three steps joined by a line, the reason, where the content comes from. The school and the title sit on the fold that
 *  holds it (Courses page). */
export function OriginStrip() {
  return (
    <div className="origin">
      <ol className="origin__steps">
        {/* One dot per step on the line, unnumbered: the line gives the order, left to right (M5). */}
        {ORIGIN.map((step) => (
          <li key={step.name} className="origin__step">
            <span className="origin__dot" aria-hidden="true" />
            <span className="origin__name">{step.name}</span>
            {'quote' in step && <q className="origin__quote">{step.quote}</q>}
            <span className="origin__text">{step.text}</span>
          </li>
        ))}
      </ol>
      <p className="origin__why">
        <span className="origin__why-label">Why</span> {WHY}
      </p>
      <p className="origin__alert">{SOURCED}</p>
    </div>
  );
}
