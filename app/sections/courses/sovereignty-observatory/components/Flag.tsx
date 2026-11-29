// A country's flag, drawn (no emoji, DEC-055): next to every member state and supplier state the page names. The
// flags come from country-flag-icons (3:2, MIT); only the states the edition can show are imported, so the page
// carries 54 small SVGs, not the whole set. A state without a flag here simply shows its name.
import { Fragment, createElement } from 'react';
import { stateName } from '../constants';
import { MEMBER_STATES } from '../cockpit/items';
import { Glyphs } from './Icon';
import {
  AT,
  AU,
  BE,
  BG,
  CA,
  CH,
  CN,
  CY,
  CZ,
  DE,
  DK,
  EE,
  ES,
  EU,
  FI,
  FO,
  FR,
  GB,
  GR,
  HR,
  HU,
  IE,
  IL,
  IN,
  IS,
  IT,
  JP,
  KR,
  KZ,
  LT,
  LU,
  LV,
  MA,
  MT,
  MX,
  MY,
  NL,
  NO,
  PH,
  PL,
  PT,
  RO,
  RU,
  SA,
  SE,
  SG,
  SI,
  SK,
  TH,
  TR,
  TW,
  US,
  VN,
  ZA,
} from 'country-flag-icons/react/3x2';

const FLAGS = {
  AT,
  AU,
  BE,
  BG,
  CA,
  CH,
  CN,
  CY,
  CZ,
  DE,
  DK,
  EE,
  ES,
  EU,
  FI,
  FO,
  FR,
  GB,
  GR,
  HR,
  HU,
  IE,
  IL,
  IN,
  IS,
  IT,
  JP,
  KR,
  KZ,
  LT,
  LU,
  LV,
  MA,
  MT,
  MX,
  MY,
  NL,
  NO,
  PH,
  PL,
  PT,
  RO,
  RU,
  SA,
  SE,
  SG,
  SI,
  SK,
  TH,
  TR,
  TW,
  US,
  VN,
  ZA,
};

/** Eurostat writes Greece EL and the United Kingdom UK; the flags use ISO codes. */
const ISO: Record<string, string> = { EL: 'GR', UK: 'GB' };

const flagOf = (code: string | null | undefined) =>
  code ? FLAGS[(ISO[code] ?? code) as keyof typeof FLAGS] : undefined;

/** The flag in a line of text: one text-line high, beside the name (the name carries the meaning). */
export function Flag({ code }: { code: string | null | undefined }) {
  const svg = flagOf(code);
  return svg ? createElement(svg, { className: 'obs-flag', 'aria-hidden': true, focusable: 'false' }) : null;
}

/** The flag inside a drawing (SVG), at a given place and height, 3:2. */
export function SvgFlag({
  code,
  x,
  y,
  height = 14,
}: {
  code: string | null | undefined;
  x: number;
  y: number;
  height?: number;
}) {
  const svg = flagOf(code);
  if (!svg) return null;
  return createElement(svg, {
    x,
    y,
    width: (height * 3) / 2,
    height,
    className: 'obs-flag-svg',
    'aria-hidden': true,
    focusable: 'false',
  });
}

export const hasFlag = (code: string | null | undefined) => Boolean(flagOf(code));

/** Every country name the page writes, to its code: the partner names, the member states' names, and EU27. */
const BY_NAME: Record<string, string> = (() => {
  const map: Record<string, string> = { EU27: 'EU' };
  for (const code of Object.keys(FLAGS)) if (code !== 'EU') map[stateName(code)] = code;
  map.Greece = 'GR';
  for (const m of MEMBER_STATES) map[m.name] = m.code;
  return map;
})();
const NAME_RE = new RegExp(
  `(?<![\\w-])(${Object.keys(BY_NAME)
    .filter((n) => n.length > 2 || n === 'EU27')
    .sort((a, b) => b.length - a.length)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')})(?![\\w-])`,
  'g',
);

/** The flag code of a country written by its name (a member state, a partner, EU27), if the page has its flag. */
export const codeOfName = (name: string) => BY_NAME[name.replace(/\s*\*$/, '')];

/** Text in which every country name carries its flag (DEC-071): "China 78%" reads 🇨🇳 China 78%. */
export function FlagText({ text }: { text: string }) {
  const parts = text.split(NAME_RE);
  if (parts.length === 1) return <Glyphs text={text} />;
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <Fragment key={i}>
            <Flag code={BY_NAME[part]} />
            {part}
          </Fragment>
        ) : (
          <Glyphs key={i} text={part} />
        ),
      )}
    </>
  );
}
