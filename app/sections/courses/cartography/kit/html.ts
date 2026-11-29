// Small HTML helpers the block engines share: they write their panels as HTML strings.
import { PERSONAL } from '../../origin';

/** Text made safe inside HTML and inside a double-quoted attribute. */
export const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** The personal-work alert, in the capitals of a panel's note. */
export const PW = PERSONAL.toUpperCase();

/** A panel's note: a bold title, its text, an optional small foot. */
export const pw = (title: string, text: string, foot?: string) =>
  `<div class="pw" role="note"><b>${title}</b>${text}${foot ? `<small>${foot}</small>` : ''}</div>`;
