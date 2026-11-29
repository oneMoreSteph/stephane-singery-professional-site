// The data contract between the pipeline and the dashboard.
// projects/sovereignty-observatory/analyse.py writes one edition file per run; export_texts.py writes the readings
// validated by Stéphane (DEC-050). Both are imported at build time, so every figure is in the prerendered HTML and the
// app never recomputes an indicator: the edition file IS the cache.
import editionFile from '../../../../projects/sovereignty-observatory/data/editions/edition_2026.json';
import textsFile from '../../../../projects/sovereignty-observatory/data/editions/texts_2026.json';

/** Years are object keys in the file ("2015" … "2025"). */
export type ByYear<T> = Record<string, T>;
export type ChainKey = 'semis' | 'telecom' | 'space';
export type Unit = 'eur' | 't';
export type Situation = '🔴 Dependency' | '🟠 Watch' | '⚪ Balanced' | '🟢 Strength';
export type Mark = '🟩' | '🟨' | '🟥';

/** One stage, or one raw material, at EU level, in one unit. */
export interface StageYear {
  hhi: number;
  top_state: string;
  /** 0–1, share of the first state supplier in Europe's extra-EU imports (hidden partners in the total). */
  top_share: number;
  hidden_share: number;
  /** € or tonnes, as the unit of the block. */
  imports: number;
}

export interface Balance {
  imports: number;
  exports: number;
  /** Coverage ratio: exports ÷ imports. */
  ratio: number;
  reading: string;
  ratio_first?: number;
  top_state?: string;
  top_share?: number;
}

/** Shares (0–1) of each supplier, year by year: state codes, "Others" and "Undisclosed". */
export interface SupplierSeries {
  years: number[];
  series: Record<string, number[]>;
}

/** The trade watches, computed once by value (€) and once by weight (tonnes): the same structure. */
export interface Trade {
  stages: Record<string, { chain: ChainKey; name: string; block2: string; codes: string[]; why: string }>;
  coverage: Record<ChainKey, ByYear<{ imports: number; exports: number; coverage: number }>>;
  production: {
    thresholds: { buys_more: number; sells_more: number };
    stages: Record<string, Balance>;
    raw_materials: Record<string, Balance>;
  };
  stage_concentration: Record<string, ByYear<StageYear>>;
  chain_hhi: Record<ChainKey, ByYear<number>>;
  apparent_diversification: Record<
    ChainKey,
    {
      hhi_first: number;
      hhi_last: number;
      /** State suppliers ≥ 1%: the non-EU states that each supply at least 1% of the chain's extra-EU imports (our choice). */
      suppliers_first: number;
      suppliers_last: number;
      upstream_top_first: string;
      upstream_top_last: string;
      upstream_share_first: number;
      upstream_share_last: number;
      flag: boolean;
    }
  >;
  footprint: { states: string[]; stages: string[]; shares: number[][] };
  product_suppliers: Record<string, { by_year: ByYear<StageYear>; series: SupplierSeries }>;
  /** Stages ranked by the share of their first state supplier, last year (DEC-022). */
  priorities: {
    chain: ChainKey;
    stage: string;
    imports: number;
    top_state: string;
    top_share: number;
    hidden_share: number;
    hhi: number;
    /** Imports from the first state supplier, in the unit of the block. */
    value_top_state: number;
  }[];
  /** Each supplier's share of a stage's extra-EU imports, year by year (six main suppliers, others grouped). */
  supplier_series: Record<string, SupplierSeries>;
  member_states: {
    stages: {
      reporter: string;
      chain: ChainKey;
      stage: string;
      imports: number;
      top_state: string;
      top_share: number;
      hhi: number;
    }[];
    coverage: { reporter: string; chain: ChainKey; imports: number; exports: number; coverage: number }[];
  };
}

/** One year of an item's path through the matrix. */
export interface PathPoint {
  year: number;
  /** Coverage ratio: exports ÷ imports. */
  ratio: number;
  /** 0–1, share of the first state supplier; null when the item is hardly imported (spacecraft). */
  share: number | null;
  imports: number;
  first_state: string | null;
  situation: Situation;
}

/** One row of the exposure × coverage matrix (DEC-036, DEC-047), as written by analyse.priorities_matrix. */
export interface MatrixView {
  first_state: string | null;
  share: number | null;
  ratio: number;
  imports: number;
  situation: Situation;
  /** The item year by year, first year to last: the matrix plays it. */
  path: PathPoint[];
}
export interface MatrixRow {
  key: string;
  kind: 'stage' | 'raw material';
  eur: MatrixView;
  t: MatrixView;
  mark: Mark;
  lever: string;
}

/** One official fact on Europe's own production (DEC-043). */
export interface Fact {
  mark: Mark;
  source: string;
  where: string;
  fact: string;
  quote: string;
  partial?: string;
}

export interface Edition {
  edition: number;
  data_to: number;
  reference_year: number;
  downloaded: string;
  chains: Record<ChainKey, { name: string; systems: string[]; stages: string[] }>;
  labels: { partners: Record<string, string>; products_short: Record<string, string> };
  quality: Record<string, unknown>;
  trade: Trade;
  trade_tonnes: Trade;
  priorities_matrix: MatrixRow[];
  production_facts: {
    marks: Record<Mark, string>;
    rule: Record<Mark, string>;
    levers: Record<string, string>;
    sources: Record<string, { title: string; publisher: string; date: string; url: string }>;
    facts: Record<string, Fact>;
  };
  defence_rt: {
    series: ByYear<{ total_meur: number; rt_meur: number; share: number }>;
    target: number;
    year: number;
    actual: number;
    difference_pts: number;
    pct_of_target: number;
    gap_meur: number;
  };
  defence_investment_2025: {
    year: number;
    benchmark: number;
    eu27: { total_meur: number; investment_meur: number; share: number };
    member_states: {
      member_state: string;
      estimated: boolean;
      total_meur: number;
      investment_meur: number;
      share: number;
    }[];
  };
  rd_shares: Record<
    string,
    {
      years: number[];
      shares: Record<string, number[]>;
      companies: number[];
      member_states: Record<string, { share: ByYear<number>; firms: ByYear<number> }>;
    }
  >;
}

/** A validated reading: interpretation and takeaway of a question, or what a conclusion found. */
export interface Reading {
  read?: string;
  takeaway?: string;
  found?: string;
  links?: string;
}

export const edition = editionFile as unknown as Edition;
export const texts = textsFile as Record<string, Reading>;

/* ---------------------------------------------------------------- the data source: the EU27, or one member state */
/** A member state's own edition (DEC-084): the same trade indicators for that state alone (its trade with states
 *  outside the EU), every year. One file per member state, loaded only when a reader picks it. */
export interface MemberEdition {
  member: string;
  edition: number;
  trade: Omit<Trade, 'member_states'>;
  trade_tonnes: Omit<Trade, 'member_states'>;
  priorities_matrix: MatrixRow[];
}
const MEMBER_FILES = import.meta.glob<MemberEdition>(
  '../../../../projects/sovereignty-observatory/data/editions/members_2026/*.json',
  { import: 'default' },
);

/** The member state whose data every figure shows, or null for the EU27 (the default). */
let source: { code: string; eur: Trade; t: Trade; matrix: MatrixRow[] } | null = null;
let asked: string | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

/** A member state's trade in the EU27's shape: the comparison of the 27 member states stays the EU edition's (4.7),
 *  and a year, raw material or stage the state did not import at all is present, empty, so every figure can read it. */
function complete(t: MemberEdition['trade'], eu: Trade): Trade {
  const empty = () => ({ years: [...YEARS], series: {} });
  const chains = Object.keys(eu.coverage) as ChainKey[];
  return {
    ...t,
    member_states: eu.member_states,
    coverage: Object.fromEntries(
      chains.map((c) => [
        c,
        Object.fromEntries(
          Object.keys(eu.coverage[c]).map((y) => [
            y,
            t.coverage[c]?.[y] ?? { imports: 0, exports: 0, coverage: 0 },
          ]),
        ),
      ]),
    ) as Trade['coverage'],
    product_suppliers: {
      ...Object.fromEntries(
        Object.keys(eu.product_suppliers).map((k) => [k, { by_year: {}, series: empty() }]),
      ),
      ...t.product_suppliers,
    },
    supplier_series: {
      ...Object.fromEntries(Object.keys(eu.supplier_series).map((k) => [k, empty()])),
      ...t.supplier_series,
    },
  };
}

export const dataSource = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  /** The member state whose data is loaded, or null (EU27). */
  code: () => source?.code ?? null,
  /** Turn every figure to a member state (its file is loaded first), or back to the EU27 with null. */
  async show(code: string | null) {
    asked = code;
    if (!code) {
      if (source) {
        source = null;
        notify();
      }
      return;
    }
    if (source?.code === code) return;
    const path = Object.keys(MEMBER_FILES).find((f) => f.endsWith(`/${code}.json`));
    const file = path ? await MEMBER_FILES[path]() : null;
    if (asked !== code) return; // the reader picked another state meanwhile
    source = file
      ? {
          code,
          eur: complete(file.trade, edition.trade),
          t: complete(file.trade_tonnes, edition.trade_tonnes),
          matrix: file.priorities_matrix,
        }
      : null;
    notify();
  },
};

/** The trade watches in the chosen unit: the EU27's, or the chosen member state's (DEC-084). */
export const tradeIn = (unit: Unit): Trade =>
  source ? source[unit] : unit === 'eur' ? edition.trade : edition.trade_tonnes;
/** The exposure × coverage matrix: the EU27's, or the chosen member state's. */
export const matrixRows = (): MatrixRow[] => source?.matrix ?? edition.priorities_matrix;

export const FIRST = edition.reference_year;
export const LAST = edition.data_to;
/** Every year of the trade data, first and last included: every time axis shows each of them. */
export const YEARS = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);
