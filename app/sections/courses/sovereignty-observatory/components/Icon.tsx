// The Observatory's icons: one drawn line icon per meaning, in the hairline style of the cartography (24-unit grid,
// 1.6 stroke, round joins, currentColor). The texts and the data keep emoji as meaning tokens (💻, 🔴, 🟩…); nothing
// shows them as emoji: HTML text goes through <Glyphs>, SVG text through plain() plus <SvgIcon> where a drawing needs
// the icon. The situations (🔴 🟠 ⚪ 🟢) and the production marks (🟩 🟨 🟥) keep their colours (DEC-043, DEC-049).
import { Fragment, type ReactNode } from 'react';
import { CHAINS } from '../constants';
import { FlagText } from './Flag';
import { scoped } from '../cockpit/items';

type Shape = ReactNode;

/** Line icons, drawn on a 24 × 24 grid. */
const ICONS = {
  /* chains */
  chip: (
    <>
      <rect x="7" y="3.5" width="10" height="17" rx="1.6" />
      <path d="M10.6 3.5a1.4 1.4 0 0 0 2.8 0" />
      <path d="M3.5 8h3.5M3.5 12h3.5M3.5 16h3.5M17 8h3.5M17 12h3.5M17 16h3.5" />
    </>
  ),
  antenna: (
    <>
      <path d="M12 12v9M8.5 21 12 12l3.5 9M9.3 18h5.4" />
      <circle cx="12" cy="10.6" r="1.4" />
      <path d="M8.9 7.6a4.4 4.4 0 0 1 6.2 0M6.6 5.3a7.6 7.6 0 0 1 10.8 0" />
    </>
  ),
  satellite: (
    <>
      <path d="m9.2 9.2 5.6 5.6-2.4 2.4-5.6-5.6z" />
      <path d="M8.2 8.2 4.4 4.4 2.6 6.2l3.8 3.8M15.8 15.8l3.8 3.8 1.8-1.8-3.8-3.8" />
      <path d="M15.5 6.5a3.6 3.6 0 0 1 2 2M16.5 3.6a6.6 6.6 0 0 1 3.9 3.9" />
    </>
  ),
  /* watches */
  scale: (
    <>
      <path d="M12 4v16M8 20h8M5 7.2h14" />
      <path d="m5 7.2-2.6 6h5.2zM19 7.2l-2.6 6h5.2z" />
      <path d="M2.4 13.2a2.6 1.8 0 0 0 5.2 0M16.4 13.2a2.6 1.8 0 0 0 5.2 0" />
    </>
  ),
  funnel: (
    <>
      <path d="M3.5 4.5h17l-6.5 7.6V19l-4 1.6v-8.5z" />
      <path d="M6.5 8h11" />
    </>
  ),
  mask: (
    <>
      <path d="M3 9c0-1.8 1.8-3 4-3 2.2 0 3.4 1.4 5 1.4S14.8 6 17 6c2.2 0 4 1.2 4 3 0 3.8-2.6 7-5 7-2 0-2.8-2.2-4-2.2S10 16 8 16c-2.4 0-5-3.2-5-7z" />
      <circle cx="8" cy="10.4" r="1.6" />
      <circle cx="16" cy="10.4" r="1.6" />
    </>
  ),
  lever: (
    <>
      <path d="M2.8 15.6 21.2 9.4M7 20.5h10M9.4 20.5l2.6-5 2.6 5" />
      <circle cx="5" cy="12.3" r="2.2" />
    </>
  ),
  traffic: (
    <>
      <rect x="8" y="2.5" width="8" height="19" rx="3" />
      <circle cx="12" cy="7" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="12" cy="17" r="1.6" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.6 8.4-2.3 4.9-4.9 2.3 2.3-4.9z" />
    </>
  ),
  /* reading */
  question: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.5" />
      <circle cx="12" cy="16.6" r=".4" />
    </>
  ),
  chart: <path d="M4 20h16M6.5 20v-7h3v7M10.5 20V6h3v14M14.5 20v-5h3v5" />,
  eye: (
    <>
      <path d="M2.5 12C4.8 7.6 8 5.5 12 5.5s7.2 2.1 9.5 6.5c-2.3 4.4-5.5 6.5-9.5 6.5S4.8 16.4 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  bulb: (
    <path d="M9.2 18h5.6M10.2 21h3.6M8.6 14.6A6 6 0 1 1 15.4 14.6c-.4.3-.6.8-.6 1.3V18H9.2v-2.1c0-.5-.2-1-.6-1.3z" />
  ),
  takeaway: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M7.8 12h8.4M12.8 8.6 16.2 12l-3.4 3.4" />
    </>
  ),
  flag: <path d="M5.5 21V3.8M5.5 4.2h12l-2.4 4.2 2.4 4.2h-12" />,
  pencil: (
    <path d="M4 20l1-4.6L15.6 4.8a1.8 1.8 0 0 1 2.6 0l1 1a1.8 1.8 0 0 1 0 2.6L8.6 19zM13.8 6.6l3.6 3.6" />
  ),
  formula: <path d="M16.5 5h-9l5.5 7-5.5 7h9" />,
  /* answers */
  close: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.4 2.8 2.7L16 9.5" />
    </>
  ),
  cross: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6M15 9l-6 6" />
    </>
  ),
  warning: (
    <>
      <path d="M12 3.6 21.6 20H2.4z" />
      <path d="M12 10v4.2" />
      <circle cx="12" cy="17" r=".4" />
    </>
  ),
  alert: (
    <path d="M6.5 18v-5.5a5.5 5.5 0 0 1 11 0V18zM4.5 21h15M12 3v2M4.6 6.2l1.4 1.4M19.4 6.2 18 7.6M12 10v4" />
  ),
  /* actions */
  play: <path d="M8 5.4 19 12 8 18.6z" />,
  pause: <path d="M8.5 5.5v13M15.5 5.5v13" />,
  home: <path d="M3.8 11 12 4l8.2 7M6.2 9.2V20h11.6V9.2M10 20v-5.6h4V20" />,
  download: <path d="M12 4v11M7.6 10.6 12 15l4.4-4.4M5 20h14" />,
  expand: <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />,
  fullscreen: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
  shrink: <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" />,
  panel: <path d="M3.5 5h17v14h-17zM14.5 5v14M16.8 9h1.6M16.8 12h1.6" />,
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.4" />
    </>
  ),
  next: <path d="M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5" />,
  link: (
    <path d="M10.2 13.8a3.6 3.6 0 0 0 5.1 0l3.2-3.2a3.6 3.6 0 0 0-5.1-5.1l-1 1M13.8 10.2a3.6 3.6 0 0 0-5.1 0l-3.2 3.2a3.6 3.6 0 0 0 5.1 5.1l1-1" />
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5.5 5.5" />
    </>
  ),
  cycle: (
    <path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3M4.5 12a7.5 7.5 0 0 1 12.8-5.3M17.3 3v3.7h-3.7M6.7 21v-3.7h3.7" />
  ),
  /* trade and data */
  ship: (
    <>
      <path d="M3 14.5h18l-2.4 5.5H5.4z" />
      <path d="M6 14.5V10h4v4.5M10 14.5V8h4v6.5M14 14.5V11h4v3.5" />
    </>
  ),
  shield: <path d="M12 3 19.5 6v5.6c0 4.4-3 7.9-7.5 9.4-4.5-1.5-7.5-5-7.5-9.4V6z" />,
  flask: (
    <path d="M9.4 3h5.2M10.4 3v6.2L5.4 18.4A1.8 1.8 0 0 0 7 21h10a1.8 1.8 0 0 0 1.6-2.6L13.6 9.2V3M7.6 15h8.8" />
  ),
  testtube: <path d="M14.5 3 7.2 17.2a2.6 2.6 0 0 0 4.6 2.4L19 5.6M12.6 3l7.4 3.4M9.2 13h5.4" />,
  bug: (
    <>
      <rect x="8" y="8" width="8" height="11.5" rx="4" />
      <path d="M12 8v11.5M9.5 8a2.5 2.5 0 0 1 5 0M4.5 11H8M16 11h3.5M4.5 15.5H8M16 15.5h3.5M5.5 20l2.8-1.6M18.5 20l-2.8-1.6" />
    </>
  ),
  euro: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.6 8.6a4.6 4.6 0 1 0 0 6.8M7.2 10.8h6M7.2 13.2h6" />
    </>
  ),
  import: <path d="M4 14v5.5h16V14M12 3.5V14M8 10l4 4 4-4" />,
  export: <path d="M4 14v5.5h16V14M12 14V3.5M8 7.5l4-4 4 4" />,
  up: <path d="M12 20V5M6 11l6-6 6 6" />,
  top: <path d="M12 20V8.5M7 13.5l5-5 5 5M5 4h14" />,
  trendUp: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  trendDown: <path d="M3 7l6 6 4-4 8 8M15 17h6v-6" />,
  factory: <path d="M3 21V11l5 3v-3l5 3V5h4v16zM3 21h18M6.5 17.5h2M11 17.5h2" />,
  key: (
    <>
      <circle cx="8" cy="15.5" r="4" />
      <path d="M11 12.6 20 3.6M16.6 7l2.6 2.6M14.4 9.2l1.8 1.8" />
    </>
  ),
  eyeOff: (
    <path d="M2.5 12C4.8 7.6 8 5.5 12 5.5s7.2 2.1 9.5 6.5c-2.3 4.4-5.5 6.5-9.5 6.5S4.8 16.4 2.5 12zM4 4l16 16" />
  ),
  receipt: <path d="M6 3h12v18l-2.4-1.4L12 21l-3.6-1.4L6 21zM9 8h6M9 11.5h6M9 15h3.5" />,
  ruler: (
    <path d="m3.5 16.5 13-13 4 4-13 13zM7 13l1.6 1.6M9.6 10.4l2.4 2.4M12.2 7.8l1.6 1.6M14.8 5.2l2.4 2.4" />
  ),
  calc: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" />
    </>
  ),
  map: <path d="M3 6.5 9 4.5l6 2 6-2v13l-6 2-6-2-6 2zM9 4.5v13M15 6.5v13" />,
  institution: <path d="M3 9.2 12 4.5l9 4.7zM5.5 10.5v6.5M10 10.5v6.5M14 10.5v6.5M18.5 10.5v6.5M3 20h18" />,
  plane: <path d="M2.5 13.5 21 5.5l-4 14-5.5-4-3 3v-5z" />,
  tag: (
    <>
      <path d="M3.5 12V4h8l9 9-8 8z" />
      <circle cx="8" cy="8.4" r="1.3" />
    </>
  ),
  folder: <path d="M3 7a2 2 0 0 1 2-2h4.5l2 2.2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  building: (
    <path d="M6 21V3.5h12V21M3.5 21h17M9.5 7.5h.01M14.5 7.5h.01M9.5 11.5h.01M14.5 11.5h.01M9.5 15.5h.01M14.5 15.5h.01M11 21v-3h2v3" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.8 3 2.8 15 0 18-2.8-3-2.8-15 0-18z" />
    </>
  ),
  tools: (
    <path d="M14.5 6.2a4 4 0 0 0 5.3 5.3L13 18.3a2.3 2.3 0 0 1-3.3-3.3zM14.5 6.2l2.6 2.6M4 20l5.3-5.3" />
  ),
  bolt: <path d="M13 2.5 4.5 13.8H12l-1 7.7 8.5-11.3H12z" />,
  wall: (
    <path d="M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19" />
  ),
  hourglass: (
    <path d="M6 3h12M6 21h12M7.2 3c0 5 4.8 7 4.8 9s-4.8 4-4.8 9M16.8 3c0 5-4.8 7-4.8 9s4.8 4 4.8 9" />
  ),
  eu: (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * 2 * Math.PI;
        return <circle key={i} cx={12 + 7.5 * Math.sin(a)} cy={12 - 7.5 * Math.cos(a)} r="1.05" />;
      })}
    </>
  ),
  /* ------------------------------------------------ the stages of the value chains (DEC-071) */
  /** Raw materials: a cut crystal. */
  ore: <path d="M7 4h10l4 5-9 12L3 9zM3 9h18M9 4l3 5 3-5M12 9v12M7 4l2 5M17 4l-2 5" />,
  /** Wafers: a silicon disc with its flat and its grid of dies. */
  wafer: (
    <path d="M8.5 3.7A9 9 0 1 0 15.5 3.7zM8.5 3.7h7M6.5 8.5h11M5.3 12h13.4M6.5 15.5h11M9 5.5v13.5M12 3.7V21M15 5.5v13.5" />
  ),
  /** Chip-making machinery: a lithography machine, its lens column over the wafer stage. */
  litho: <path d="M4 14h16v6H4zM9 3h6l-1.2 6h-3.6zM12 9v5M7.5 17h3M15.5 17h1" />,
  /** Chips: a die with its pins on four sides. */
  die: <path d="M7 7h10v10H7zM10 10h4v4h-4zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />,
  /** Servers and storage: a rack of three units. */
  rack: (
    <path d="M4 3h16v5H4zM4 9.5h16v5H4zM4 16h16v5H4zM7 5.5h1M7 12h1M7 18.5h1M12 5.5h5M12 12h5M12 18.5h5" />
  ),
  /** Semiconductor components: a transistor. */
  transistor: (
    <path d="M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18zM3 12h6M9 7v10M9 10l6-4v-3M9 14l6 4v3M13 16.3l2 1.7-2.6.3" />
  ),
  /** Network equipment: a router and its waves. */
  router: (
    <path d="M3 14h18v6H3zM7 17h.5M10.5 17h.5M14 17h4M12 14v-3M9 8.5a4.2 4.2 0 0 1 6 0M6.5 6a7.8 7.8 0 0 1 11 0" />
  ),
  /** Optical fibre and cables: three strands, a light at their end. */
  fibre: <path d="M3 18c6 0 7-9 13-9M3 14c5 0 6-7 13-7M3 21c7 0 8-10 13-10M18 9a2 2 0 1 0 0 .1" />,
  /** Spacecraft and launchers: a launcher. */
  rocket: (
    <path d="M12 2c3 2.6 4 6.6 4 11l-4 3-4-3c0-4.4 1-8.4 4-11zM8 12l-3 4.5h3.5M16 12l3 4.5h-3.5M12 7.5v2.5M10.3 18.5L12 22l1.7-3.5" />
  ),
} satisfies Record<string, Shape>;

export type IconName = keyof typeof ICONS;

/** The four situations (DEC-036, DEC-049) and the three production marks (DEC-043): coloured glyphs, not icons. */
const SITUATION: Record<string, { colour: string; label: string }> = {
  '🔴': { colour: '#f07a68', label: 'dependency' },
  '🟠': { colour: '#e8b77e', label: 'watch' },
  '⚪': { colour: '#b7c6cc', label: 'balanced' },
  '🟢': { colour: '#7fe0b0', label: 'strength' },
};
const MARK: Record<string, { colour: string; level: number; label: string }> = {
  '🟩': { colour: '#7fe0b0', level: 3, label: 'Europe produces it at scale' },
  '🟨': { colour: '#e8c46a', level: 2, label: 'Europe produces some of it' },
  '🟥': { colour: '#f07a68', level: 1, label: 'Europe produces little or none' },
};

/** Every emoji the texts and the data use, and the icon that carries the same meaning. */
const TOKEN: Record<string, IconName> = {
  '💻': 'chip',
  '📡': 'antenna',
  '🛰': 'satellite',
  '⚖': 'scale',
  '🔗': 'link',
  '🎭': 'mask',
  '🏗': 'lever',
  '🚦': 'traffic',
  '🧭': 'compass',
  '🤔': 'question',
  '📊': 'chart',
  '👀': 'eye',
  '💡': 'bulb',
  '👉': 'takeaway',
  '🏁': 'flag',
  '✏': 'pencil',
  '📐': 'formula',
  '✅': 'check',
  '❌': 'cross',
  '⚠': 'warning',
  '🚨': 'alert',
  '▶': 'play',
  '🎯': 'target',
  '➡': 'next',
  '⬇': 'download',
  '🔎': 'search',
  '🔄': 'cycle',
  '🚢': 'ship',
  '🛡': 'shield',
  '🔬': 'flask',
  '🧪': 'testtube',
  '🪤': 'bug',
  '🧹': 'tools',
  '💶': 'euro',
  '📥': 'import',
  '📤': 'export',
  '⬆': 'up',
  '🔝': 'top',
  '📈': 'trendUp',
  '📉': 'trendDown',
  '🏭': 'factory',
  '🔑': 'key',
  '🕶': 'eyeOff',
  '🧾': 'receipt',
  '📏': 'ruler',
  '🧮': 'calc',
  '🗺': 'map',
  '🏛': 'institution',
  '✈': 'plane',
  '🏷': 'tag',
  '🗂': 'folder',
  '🏢': 'building',
  '🌐': 'globe',
  '🛠': 'tools',
  '💪': 'bolt',
  '⚡': 'bolt',
  '🧱': 'wall',
  '⏳': 'hourglass',
  '🇪🇺': 'eu',
};

/** Emoji tokens: pictographs (with their variation selector) and flag pairs. Plain arrows and shapes are kept. */
const EMOJI = /(\p{Regional_Indicator}{2}|\p{Extended_Pictographic}️?)/u;
const EMOJI_ALL = /(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}️?)\s?/gu;
const bare = (token: string) => token.replace(/️/g, '');

const known = (b: string) => b in TOKEN || b in SITUATION || b in MARK;

/** Text without its emoji tokens, for SVG text, where a drawing shows the meaning by colour or by an icon.
 *  A pictograph with no glyph (an arrow such as ↔) stays as it is. */
export const plain = (text: string) =>
  text
    .replace(EMOJI_ALL, (m) => (known(bare(m.trim())) ? '' : m))
    .replace(/\s{2,}/g, ' ')
    .trim();

/** The icon name of an emoji token, when it has one. */
export const iconOf = (token: string): IconName | undefined => TOKEN[bare(token)];

/** A chain's icon is always drawn in the chain's colour, so the three chains are told apart at a glance (DEC-064). */
const CHAIN_INK: Partial<Record<IconName, string>> = Object.fromEntries(
  Object.values(CHAINS).map((c) => [c.glyph, c.colour]),
);

/** A line icon in HTML, sized to the text around it. */
export function Icon({ name, title, className }: { name: IconName; title?: string; className?: string }) {
  const ink = CHAIN_INK[name];
  return (
    <svg
      className={`obs-ico${className ? ` ${className}` : ''}`}
      viewBox="0 0 24 24"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={ink ? { color: ink } : undefined}
    >
      {ICONS[name]}
    </svg>
  );
}

/** A line icon inside an SVG scene, at (x, y) top-left, `size` world units wide. */
export function SvgIcon({
  name,
  x,
  y,
  size = 18,
  colour,
}: {
  name: IconName;
  x: number;
  y: number;
  size?: number;
  colour?: string;
}) {
  return (
    <g
      className="obs-ico"
      transform={`translate(${x} ${y}) scale(${size / 24})`}
      style={colour || CHAIN_INK[name] ? { color: colour ?? CHAIN_INK[name] } : undefined}
      aria-hidden="true"
    >
      {ICONS[name]}
    </g>
  );
}

/** A situation as a ringed dot in its colour. */
export function SituationDot({ token }: { token: string }) {
  const s = SITUATION[bare(token)];
  if (!s) return null;
  return (
    <svg
      className="obs-ico obs-ico--sit"
      viewBox="0 0 24 24"
      role="img"
      aria-label={s.label}
      style={{ color: s.colour }}
    >
      <circle cx="12" cy="12" r="8.5" className="obs-ico__ring" />
      <circle cx="12" cy="12" r="4.6" className="obs-ico__fill" />
    </svg>
  );
}

/** A production mark as a gauge of three steps, filled to its level, in its colour. */
export function MarkGlyph({ token }: { token: string }) {
  const m = MARK[bare(token)];
  if (!m) return null;
  return (
    <svg
      className="obs-ico obs-ico--mark"
      viewBox="0 0 24 24"
      role="img"
      aria-label={m.label}
      style={{ color: m.colour }}
    >
      <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" className="obs-ico__frame" />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={6.5 + i * 4}
          y={15.5 - i * 3.5}
          width="3"
          height={2.5 + i * 3.5}
          rx=".8"
          className={i < m.level ? 'obs-ico__fill' : 'obs-ico__empty'}
        />
      ))}
    </svg>
  );
}

/** One token as its glyph: a situation dot, a production mark, or a line icon; any other pictograph stays text. */
export function Glyph({ token }: { token: string }) {
  const b = bare(token);
  if (SITUATION[b]) return <SituationDot token={b} />;
  if (MARK[b]) return <MarkGlyph token={b} />;
  const name = TOKEN[b];
  return name ? <Icon name={name} /> : <>{token}</>;
}

/** Text whose emoji tokens are drawn as glyphs. */
export function Glyphs({ text }: { text: string }) {
  const parts = text.split(EMOJI);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? <Glyph key={i} token={part} /> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

/** A label whose " · "-joined facts each take their own line: never two facts on one line (DEC-070). A name that is
 *  one thing ("chain · stage") still reads top to bottom, chain first. */
export function Lines({ text: words }: { text: string }) {
  // With a member state chosen, "Europe" reads as its name (DEC-084).
  const text = scoped(words);
  const parts = text.split(/\s+·\s+/).filter(Boolean);
  if (parts.length < 2) return <FlagText text={text} />;
  return (
    <>
      {parts.map((part, i) => (
        <span key={i} className="obs-line">
          <FlagText text={part} />
        </span>
      ))}
    </>
  );
}
