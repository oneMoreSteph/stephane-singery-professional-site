// Number formats of the dashboard: one function per kind of figure, so every view writes it the same way.
import type { Unit } from '../edition';

const grouped = (n: number, digits = 0) =>
  n.toLocaleString('en-GB', { maximumFractionDigits: digits, minimumFractionDigits: digits });

/** A trade amount in its unit: euros in bn or m, tonnes in kt or t. */
export function amount(value: number, unit: Unit): string {
  if (unit === 'eur') {
    if (Math.abs(value) >= 1e9) return `€${grouped(value / 1e9, 1)} bn`;
    return `€${grouped(value / 1e6, 1)} m`;
  }
  if (Math.abs(value) >= 1e3) return `${grouped(value / 1e3, 1)} kt`;
  return `${grouped(value, 0)} t`;
}

/** A share (0–1) as a percentage. */
export const share = (value: number | null | undefined, digits = 1) =>
  value === null || value === undefined ? '—' : `${grouped(value * 100, digits)}%`;

/** A coverage ratio. Above 100 the item is hardly imported (spacecraft): no number is shown. */
export const ratio = (value: number) => (value > 100 ? 'hardly imported' : grouped(value, 2));

/** € million, as written in the Defence source. */
export const millions = (value: number) => `€${grouped(value, 0)} m`;

export const integer = (value: number) => grouped(value, 0);

/** The unit's name, as written next to every figure that has a € / tonnes switch (DEC-039). */
export const UNIT_NAME: Record<Unit, string> = { eur: 'by value (€)', t: 'by weight (tonnes)' };
