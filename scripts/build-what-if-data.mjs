// Builds the data of the cartography's Block 5, "What if" (DEC-113), from the Observatory's member-state files of the
// edition: for each of the 27 member states, its own supplier shares at each stage (2015 and the last year), and its
// imports of each raw material with its first state supplier. The value chains, their stages and Europe's own shares
// come from the block's edition file already in the site (value-chains/edition.json). Europe's own side too: for Europe and
// for each member state, the coverage ratio (exports ÷ imports) of each stage and raw material, its imports and its
// exports, the last year (the production the coverage ratio is computed from). Run: node scripts/build-what-if-data.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = 'projects/sovereignty-observatory/data/editions/members_2026';
const EDITION = 'projects/sovereignty-observatory/data/editions/edition_2026.json';
const TARGET = 'app/sections/courses/cartography/what-if/members.json';
const round = (x) => Math.round(x * 10000) / 10000;
/** Each stage's and raw material's coverage ratio, imports and exports, the last year. */
const productionOf = (p) =>
  Object.fromEntries(
    [...Object.entries(p?.stages ?? {}), ...Object.entries(p?.raw_materials ?? {})].map(([key, v]) => [
      key,
      {
        ratio: v.ratio == null ? null : Math.round(v.ratio * 100) / 100,
        imports: Math.round(v.imports ?? 0),
        exports: Math.round(v.exports ?? 0),
      },
    ]),
  );

const members = {};
for (const file of readdirSync(SOURCE)
  .filter((f) => f.endsWith('.json'))
  .sort()) {
  const m = JSON.parse(readFileSync(join(SOURCE, file), 'utf8'));
  const series = m.trade.supplier_series;
  const stages = {};
  for (const [stage, s] of Object.entries(series)) {
    const years = s.years;
    const at = (y) => years.indexOf(y);
    const pick = (y) =>
      Object.fromEntries(
        Object.entries(s.series)
          .map(([state, v]) => [state, round(v[at(y)] ?? 0)])
          .filter(([, v]) => v >= 0.001),
      );
    // the member state's own imports of the stage (€), from its stage concentration, first and last year
    const conc = m.trade.stage_concentration?.[stage] ?? {};
    const imports = (y) => Math.round(conc[y]?.imports ?? 0);
    stages[stage] = {
      2015: pick(years[0]),
      2025: pick(years.at(-1)),
      imports: { 2015: imports(years[0]), 2025: imports(years.at(-1)) },
    };
  }
  const materials = {};
  for (const [code, p] of Object.entries(m.trade.product_suppliers)) {
    const by = p.by_year;
    const ys = Object.keys(by).sort();
    const one = (y) =>
      by[y]
        ? { imports: Math.round(by[y].imports), top: by[y].top_state, share: round(by[y].top_share) }
        : null;
    materials[code] = { 2015: one(ys[0]), 2025: one(ys.at(-1)) };
  }
  members[m.member] = { stages, materials, production: productionOf(m.trade.production) };
}
const edition = JSON.parse(readFileSync(EDITION, 'utf8'));
// Europe's coverage ratio of each whole chain, the last year (the edition's chain coverage)
const chains = Object.fromEntries(
  Object.entries(edition.trade.coverage ?? {}).map(([chain, byYear]) => {
    const last = byYear[Object.keys(byYear).sort().at(-1)];
    return [
      chain,
      {
        ratio: Math.round(last.coverage * 100) / 100,
        imports: Math.round(last.imports),
        exports: Math.round(last.exports),
      },
    ];
  }),
);
const europe = {
  production: productionOf(edition.trade.production),
  chains,
  thresholds: edition.trade.production.thresholds,
};

writeFileSync(TARGET, `${JSON.stringify({ edition: 2026, europe, members })}\n`);
console.log(`${Object.keys(members).length} member states → ${TARGET}`);
