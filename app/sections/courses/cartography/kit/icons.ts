// The cartography's drawn line icons (DEC-055: no glyph or emoji in a control), in the Observatory's hairline style:
// a 24-unit grid, 1.7 stroke, round caps. The same drawings as the Observatory's Icon.tsx where both have one. Plain
// SVG strings, so the React markup and the engines' HTML use the same icon.

export const ICON_PATHS = {
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  fit: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
  fullscreen: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  info: 'M12 10.5V17M12 7.2v.1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  play: 'M8 5.4 19 12 8 18.6z',
  pause: 'M8.5 5.5v13M15.5 5.5v13',
  reset: 'M19.5 12a7.5 7.5 0 0 1-12.8 5.3M4.5 12a7.5 7.5 0 0 1 12.8-5.3M17.3 3v3.7h-3.7M6.7 21v-3.7h3.7',
  filter: 'M3.5 4.5h17l-6.5 7.6V19l-4 1.6v-8.5zM6.5 8h11',
  question:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.5M12 16.6v.1',
  eye: 'M2.5 12C4.8 7.6 8 5.5 12 5.5s7.2 2.1 9.5 6.5c-2.3 4.4-5.5 6.5-9.5 6.5S4.8 16.4 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z',
  // the Observatory's key (Why it matters): a ring and its bit
  key: 'M4 15.5a4 4 0 1 0 8 0 4 4 0 0 0-8 0zM11 12.6 20 3.6M16.6 7l2.6 2.6M14.4 9.2l1.8 1.8',
  europe:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 9h17M3.5 15h17M12 3c-2.6 2.6-3.8 5.6-3.8 9s1.2 6.4 3.8 9c2.6-2.6 3.8-5.6 3.8-9S14.6 5.6 12 3z',
  closer: 'M12 19V5M6 11l6-6 6 6',
  further: 'M12 5v14M6 13l6 6 6-6',
  same: 'M5 9.5h14M5 14.5h14',
} as const;

export type IconName = keyof typeof ICON_PATHS;

/** An icon as an SVG string, for the engines' HTML. */
export const iconSvg = (name: IconName, className = 'carto-ico') =>
  `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON_PATHS[name]}"/></svg>`;
