// The items of the cockpit (DEC-051): the ranked priority list (DEC-052), the names of every stage and raw material,
// the member states, and the CSV export. Pure data and functions: no React, no state, no scene (scenes import this).
import {
  dataSource,
  edition,
  matrixRows,
  tradeIn,
  type MatrixRow,
  type SupplierSeries,
  type Unit,
} from '../edition';
import { CHAINS, RAW_CHAINS, SITUATIONS, productName, stageChain, stageName } from '../constants';

/* ================================================================================================= items */
/** Ranking of the priority list (DEC-052, our choice): the situation by value first, then the first state supplier's share. */
const rank = (rows: MatrixRow[]) =>
  [...rows].sort(
    (a, b) =>
      SITUATIONS[a.eur.situation].order - SITUATIONS[b.eur.situation].order ||
      (b.eur.share ?? -1) - (a.eur.share ?? -1),
  );
/** The ranked items of the data shown: the EU27's, or the chosen member state's (DEC-084). A live binding: it is
 *  ranked again whenever the data source changes, before the cockpit draws again. */
export let RANKED: MatrixRow[] = rank(matrixRows());
dataSource.subscribe(() => {
  RANKED = rank(matrixRows());
});
export const rankOf = (key: string) => RANKED.findIndex((r) => r.key === key) + 1;
export const rowOf = (key: string | null) => RANKED.find((r) => r.key === key) ?? null;

export const itemName = (r: MatrixRow) => (r.kind === 'stage' ? stageName(r.key) : productName(r.key));
export const itemChains = (r: MatrixRow) => (r.kind === 'stage' ? [stageChain(r.key)] : RAW_CHAINS[r.key]);
export const itemIcons = (r: MatrixRow) =>
  itemChains(r)
    .map((c) => CHAINS[c].icon)
    .join(' ');
export const itemKicker = (r: MatrixRow) =>
  r.kind === 'stage'
    ? `${CHAINS[stageChain(r.key)].icon} ${CHAINS[stageChain(r.key)].name} · stage`
    : `${itemIcons(r)} Raw material`;
/** A stage takes its chain's colour; a raw material shared by two chains is pale grey. */
export const itemColour = (r: MatrixRow) => {
  const chains = itemChains(r);
  return chains.length > 1 ? '#c9d6dc' : CHAINS[chains[0]].colour;
};
/** Who supplies the item, year by year: six main states, others grouped, hidden partners apart. */
export const suppliersOf = (r: MatrixRow, unit: Unit): SupplierSeries | undefined =>
  r.kind === 'stage' ? tradeIn(unit).supplier_series[r.key] : tradeIn(unit).product_suppliers[r.key]?.series;
/** The view of the Chokepoints watch that shows the item's suppliers over time. */
export const suppliersView = (r: MatrixRow) => (r.kind === 'stage' ? '5-2' : '5-4');

/* ================================================================================================= member states */
/** The 27 member states on a tile map: one square each, placed roughly as on a map, so the smallest are seen. */
export const MEMBER_STATES: { code: string; name: string; col: number; row: number }[] = [
  { code: 'FI', name: 'Finland', col: 5, row: 0 },
  { code: 'SE', name: 'Sweden', col: 4, row: 1 },
  { code: 'EE', name: 'Estonia', col: 5, row: 1 },
  { code: 'IE', name: 'Ireland', col: 0, row: 2 },
  { code: 'DK', name: 'Denmark', col: 3, row: 2 },
  { code: 'LV', name: 'Latvia', col: 5, row: 2 },
  { code: 'NL', name: 'Netherlands', col: 1, row: 3 },
  { code: 'DE', name: 'Germany', col: 2, row: 3 },
  { code: 'PL', name: 'Poland', col: 3, row: 3 },
  { code: 'LT', name: 'Lithuania', col: 4, row: 3 },
  { code: 'BE', name: 'Belgium', col: 1, row: 4 },
  { code: 'LU', name: 'Luxembourg', col: 2, row: 4 },
  { code: 'CZ', name: 'Czech Republic', col: 3, row: 4 },
  { code: 'SK', name: 'Slovakia', col: 4, row: 4 },
  { code: 'FR', name: 'France', col: 1, row: 5 },
  { code: 'AT', name: 'Austria', col: 3, row: 5 },
  { code: 'HU', name: 'Hungary', col: 4, row: 5 },
  { code: 'RO', name: 'Romania', col: 5, row: 5 },
  { code: 'PT', name: 'Portugal', col: 0, row: 6 },
  { code: 'ES', name: 'Spain', col: 1, row: 6 },
  { code: 'IT', name: 'Italy', col: 2, row: 6 },
  { code: 'SI', name: 'Slovenia', col: 3, row: 6 },
  { code: 'HR', name: 'Croatia', col: 4, row: 6 },
  { code: 'BG', name: 'Bulgaria', col: 5, row: 6 },
  { code: 'MT', name: 'Malta', col: 2, row: 7 },
  { code: 'GR', name: 'Greece', col: 5, row: 7 },
  { code: 'CY', name: 'Cyprus', col: 6, row: 7 },
];
export const MEMBER_CODES = MEMBER_STATES.map((m) => m.code);
export const memberName = (code: string) => MEMBER_STATES.find((m) => m.code === code)?.name ?? code;
/** With a member state chosen (DEC-084), "Europe" in a figure's words becomes that state's name ("EUROPE" in
 *  capitals). Europe's own production stays Europe's: those official facts are about the EU as a whole. */
export function scoped(text: string): string {
  const m = dataSource.code();
  if (!m) return text;
  const name = memberName(m);
  return text
    .replace(/\bEurope\b(?!’s own production)/g, name)
    .replace(/\bEUROPE\b(?!’S OWN PRODUCTION)/g, name.toUpperCase());
}
export const investmentOf = (code: string) =>
  edition.defence_investment_2025.member_states.find((m) => m.member_state === memberName(code));

/* ================================================================================================= export */
type Cell = string | number | null | undefined;
const quote = (c: Cell) => {
  const s = c === null || c === undefined ? '' : String(c);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Downloads exactly what a table shows, as a CSV file named with the edition, the block and the unit. */
export function downloadCsv(name: string, header: string[], rows: Cell[][]) {
  const text = [header, ...rows].map((r) => r.map(quote).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([`${text}\n`], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `sovereignty-observatory_edition-${edition.edition}_${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
