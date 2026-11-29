// The tour's icons: the Observatory's own line drawings (components/Icon.tsx), copied as SVG markup because that file
// loads the whole edition. The same name means the same drawing on both pages (one name per thing).

const EU_STARS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * 2 * Math.PI;
  return `<circle cx="${(12 + 7.5 * Math.sin(a)).toFixed(2)}" cy="${(12 - 7.5 * Math.cos(a)).toFixed(2)}" r="1.05"/>`;
}).join('');

export const TOUR_ICONS = {
  eu: EU_STARS,
  eye: '<path d="M2.5 12C4.8 7.6 8 5.5 12 5.5s7.2 2.1 9.5 6.5c-2.3 4.4-5.5 6.5-9.5 6.5S4.8 16.4 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  question:
    '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.5"/><circle cx="12" cy="16.6" r=".4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  link: '<path d="M10.2 13.8a3.6 3.6 0 0 0 5.1 0l3.2-3.2a3.6 3.6 0 0 0-5.1-5.1l-1 1M13.8 10.2a3.6 3.6 0 0 0-5.1 0l-3.2 3.2a3.6 3.6 0 0 0 5.1 5.1l1-1"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18-2.8-3-2.8-15 0-18z"/>',
  lever: '<path d="M2.8 15.6 21.2 9.4M7 20.5h10M9.4 20.5l2.6-5 2.6 5"/><circle cx="5" cy="12.3" r="2.2"/>',
  map: '<path d="M3 6.5 9 4.5l6 2 6-2v13l-6 2-6-2-6 2zM9 4.5v13M15 6.5v13"/>',
  tools:
    '<path d="M14.5 6.2a4 4 0 0 0 5.3 5.3L13 18.3a2.3 2.3 0 0 1-3.3-3.3zM14.5 6.2l2.6 2.6M4 20l5.3-5.3"/>',
  bulb: '<path d="M9.2 18h5.6M10.2 21h3.6M8.6 14.6A6 6 0 1 1 15.4 14.6c-.4.3-.6.8-.6 1.3V18H9.2v-2.1c0-.5-.2-1-.6-1.3z"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.8 2.7L16 9.5"/>',
  warning: '<path d="M12 3.6 21.6 20H2.4z"/><path d="M12 10v4.2"/><circle cx="12" cy="17" r=".4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2.3 4.9-4.9 2.3 2.3-4.9z"/>',
  cycle:
    '<path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3M4.5 12a7.5 7.5 0 0 1 12.8-5.3M17.3 3v3.7h-3.7M6.7 21v-3.7h3.7"/>',
  scale:
    '<path d="M12 4v16M8 20h8M5 7.2h14"/><path d="m5 7.2-2.6 6h5.2zM19 7.2l-2.6 6h5.2z"/><path d="M2.4 13.2a2.6 1.8 0 0 0 5.2 0M16.4 13.2a2.6 1.8 0 0 0 5.2 0"/>',
  funnel: '<path d="M3.5 4.5h17l-6.5 7.6V19l-4 1.6v-8.5z"/><path d="M6.5 8h11"/>',
  shield: '<path d="M12 3 19.5 6v5.6c0 4.4-3 7.9-7.5 9.4-4.5-1.5-7.5-5-7.5-9.4V6z"/>',
  factory: '<path d="M3 21V11l5 3v-3l5 3V5h4v16zM3 21h18M6.5 17.5h2M11 17.5h2"/>',
  flag: '<path d="M5.5 21V3.8M5.5 4.2h12l-2.4 4.2 2.4 4.2h-12"/>',
  play: '<path d="M8 5.4 19 12 8 18.6z"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',
  ruler:
    '<path d="m3.5 16.5 13-13 4 4-13 13zM7 13l1.6 1.6M9.6 10.4l2.4 2.4M12.2 7.8l1.6 1.6M14.8 5.2l2.4 2.4"/>',
} as const;

export type TourIconName = keyof typeof TOUR_ICONS;

/** One of the tour's icons, in the Observatory's hairline style (`carto-tour-ico`, as its `obs-ico`). */
export function TourIcon({ name }: { name: TourIconName }) {
  return (
    <svg
      className="carto-tour-ico"
      viewBox="0 0 24 24"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: TOUR_ICONS[name] }}
    />
  );
}
