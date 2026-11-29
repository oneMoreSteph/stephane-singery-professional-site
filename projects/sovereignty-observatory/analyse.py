"""Compute one edition of the European Technology Sovereignty Observatory.

Run after fetch_data.py:  python projects/sovereignty-observatory/analyse.py   (about 20 seconds)

Reads the raw files of data/raw/ and writes data/editions/edition_<year>.json: the fixed indicators of the five
watches (DEC-022), their sovereignty direction, references, the quality checks and the official labels of every code.
Every trade indicator is computed twice, in euros ("trade") and in tonnes ("trade_tonnes", DEC-039).
The portfolio dashboard reads this file and never recomputes an indicator: the edition file is the application's cache
(DEC-024). Same raw files in, same edition file out.
"""

from __future__ import annotations

import json
import logging
import math
from pathlib import Path

import pandas as pd

import observatory as o
import production as own_production  # official facts on Europe's own production (DEC-043); "production" is a function below
from chains import CHAINS, PRODUCT_SHORT, SHARED_UPSTREAM, stages

ROOT = Path(__file__).resolve().parent
EDITIONS = ROOT / "data" / "editions"
FIRST, LAST = o.FIRST, o.LAST

# DEC-023, rule 2: Europe hardly imports spacecraft (a few million euros, some years zero), so supplier shares at this
# stage would be noise. The stage is read on the export side only, and kept out of every import-side measure.
EXPORT_SIDE_ONLY = {"space_sys"}

# A supplier state counts from 1% of a chain's extra-EU imports (our choice): below it, it cannot replace the first one.
SUPPLIER_FLOOR = 0.01

# The EDA collective benchmark: member states spend 2% of their defence expenditure on research and technology (R&T).
RT_TARGET = 0.02
# The EDA collective benchmark for equipment procurement including R&D: 20% of defence expenditure.
INVESTMENT_TARGET = 0.20

# The Scoreboard's world ranking: the 2,000 companies that invest the most in R&D each year.
TOP_RD_INVESTORS = 2000

# Reading of a balance (exports ÷ imports), OUR CHOICE of thresholds, labelled as such (DEC-035):
# at least 1.2 = Europe sells clearly more than it buys; under 0.8 = it buys clearly more than it sells; between = balanced.
SELLS_MORE, BUYS_MORE = 1.2, 0.8
# One state supplies at least a quarter of the imports: "concentrated", our choice (DEC-037).
CONCENTRATED = 0.25

# Suppliers kept by name in the supplier time series; the others are grouped as "Others".
TOP_SUPPLIERS = 6
# States shown in the single-state footprint: the ones with the largest share at any stage.
FOOTPRINT_STATES = 12

log = logging.getLogger("observatory")


# ==================================================================================================== helpers


def level(df: pd.DataFrame, reporter: str = "EU27") -> pd.DataFrame:
    """Rows of one reporter: the EU as a whole ("EU27", the level of every headline indicator) or one member state
    ("FR", "DE"…), whose own edition answers the same questions for that state alone (DEC-084)."""
    return df[df["reporter"] == reporter]


def eu_level(df: pd.DataFrame) -> pd.DataFrame:
    """Rows of the EU as a whole (reporter EU27), the level of every headline indicator."""
    return level(df)


def by_year(df: pd.DataFrame, columns: list[str]) -> dict:
    """{year: {column: value}} for one series, the shape the dashboard reads."""
    return df.set_index("year")[columns].to_dict("index")


def to_json(value):
    """Make a value safe for strict JSON: numpy numbers become Python numbers, floats are rounded to 6 decimals,
    and NaN or infinity become null (JSON has no NaN)."""
    if isinstance(value, dict):
        return {str(k): to_json(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [to_json(v) for v in value]
    if hasattr(value, "item"):  # numpy scalar
        value = value.item()
    if isinstance(value, float):
        return round(value, 6) if math.isfinite(value) else None
    return value


# ==================================================================================================== trade watches (F)


def coverage(totals: pd.DataFrame) -> pd.DataFrame:
    """Dependencies watch. Coverage ratio of each chain = extra-EU exports ÷ extra-EU imports, all stages summed.
    Above 1, Europe sells to the rest of the world more than it buys from it. Sovereignty direction: up = stronger."""
    chain = totals.groupby(["reporter", "chain", "year"])[["imports", "exports"]].sum().reset_index()
    chain["coverage"] = chain["exports"] / chain["imports"]
    return chain


def chokepoints(conc: pd.DataFrame) -> pd.DataFrame:
    """Chokepoints watch. For each chain and year, the stage where one single state supplies the largest share.
    Sovereignty direction: up = weaker."""
    return conc.loc[conc.groupby(["reporter", "chain", "year"])["top_share"].idxmax()]


def chain_hhi(conc: pd.DataFrame) -> pd.DataFrame:
    """Instrumentalisation risk watch. Supplier concentration of each chain: the HHI of its stages, weighted by the
    imports of each stage, so a large stage counts more than a small one. Sovereignty direction: up = weaker."""
    weighted = conc.assign(weighted_hhi=conc["hhi"] * conc["imports"])
    sums = weighted.groupby(["reporter", "chain", "year"])[["weighted_hhi", "imports"]].sum()
    return (sums["weighted_hhi"] / sums["imports"]).rename("hhi").reset_index()


def supplier_count(shares: pd.DataFrame) -> pd.DataFrame:
    """Instrumentalisation risk watch. State suppliers ≥ 1% of each chain and year: the non-EU states that each supply at
    least SUPPLIER_FLOOR of the chain's extra-EU imports, its import-side stages summed (undisclosed partners in the
    total, as in every share). Below the floor a partner is a trace flow: in 2025, 166 of the 193 partners Europe
    bought chips' products from supplied under 0.01% each, and a count of them would follow that noise. A count that
    grows is what makes a diversification look real."""
    keys = ["reporter", "chain", "year"]
    imports = shares[~shares["stage"].isin(EXPORT_SIDE_ONLY)]
    chain_total = imports.drop_duplicates(keys + ["stage"]).groupby(keys)["total"].sum().rename("chain_total")
    states = imports[imports["partner_type"] == "non-EU state"].groupby(keys + ["partner"])["value"].sum()
    states = states.reset_index().join(chain_total, on=keys)
    suppliers = states[states["value"] / states["chain_total"] >= SUPPLIER_FLOOR]
    return suppliers.groupby(keys)["partner"].nunique().rename("suppliers").reset_index()


def apparent_diversification(
    hhi: pd.DataFrame, conc: pd.DataFrame, suppliers: pd.DataFrame, reporter: str = "EU27"
) -> dict:
    """Instrumentalisation risk watch, backbone rule "diversification is not independence".

    A chain is flagged when its concentration fell between FIRST and LAST, yet at its upstream stage (the raw
    materials) the same state stayed first, or a new first state supplier holds a larger share than the old one: the suppliers
    look more varied, the main lever stays in one state's hands (DEC-045). Diversification is real only when the first
    state changed AND its share fell. The state suppliers ≥ 1% in both years are written next to the test, as the visible
    side of the diversification."""
    hhi_eu = level(hhi, reporter).set_index(["chain", "year"])["hhi"]
    count_eu = level(suppliers, reporter).set_index(["chain", "year"])["suppliers"]
    top_eu = level(conc, reporter).set_index(["stage", "year"])[["top_state", "top_share"]]
    result = {}
    for chain_key, chain in CHAINS.items():
        upstream = chain["stages"][0]["key"]
        years = [(upstream, FIRST), (upstream, LAST)]
        if any(k not in top_eu.index for k in years) or any((chain_key, y) not in hhi_eu.index for y in (FIRST, LAST)):
            continue  # a member state that imported nothing at this stage in the first or last year: no reading
        (first_top, first_share), (last_top, last_share) = top_eu.loc[(upstream, FIRST)], top_eu.loc[(upstream, LAST)]
        fell = hhi_eu[(chain_key, LAST)] < hhi_eu[(chain_key, FIRST)]
        new_and_smaller = first_top != last_top and last_share < first_share  # the only case of real diversification
        result[chain_key] = {
            "hhi_first": hhi_eu[(chain_key, FIRST)],
            "hhi_last": hhi_eu[(chain_key, LAST)],
            "suppliers_first": int(count_eu.get((chain_key, FIRST), 0)),
            "suppliers_last": int(count_eu.get((chain_key, LAST), 0)),
            "upstream_top_first": first_top,
            "upstream_top_last": last_top,
            "upstream_share_first": float(first_share),
            "upstream_share_last": float(last_share),
            "flag": bool(fell and not new_and_smaller),
        }
    return result


def footprint(shares: pd.DataFrame, reporter: str = "EU27") -> dict:
    """Instrumentalisation risk watch. Each state's share of EU imports at every import-side stage, in the LAST year:
    a state with large shares at several stages could hit several critical systems with one decision."""
    s = level(shares, reporter)
    s = s[(s["year"] == LAST) & (s["partner_type"] == "non-EU state") & ~s["stage"].isin(EXPORT_SIDE_ONLY)]
    table = s.pivot_table(index="partner", columns="stage", values="share", aggfunc="sum").fillna(0)
    keep = table.max(axis=1).sort_values(ascending=False).index[:FOOTPRINT_STATES]
    table = table.loc[keep, [st["key"] for _, st in stages() if st["key"] in table.columns]]  # chain order
    return {"states": table.index.tolist(), "stages": table.columns.tolist(), "shares": table.values.tolist()}


def supplier_series(shares: pd.DataFrame, reporter: str = "EU27") -> dict:
    """Chokepoints watch. For each stage, the yearly share of its main suppliers (the TOP_SUPPLIERS of the LAST year),
    the other states grouped as "Others", and undisclosed partners as "Undisclosed"."""
    series = {}
    s_eu = level(shares, reporter)
    for _, stage in stages():
        x = s_eu[s_eu["stage"] == stage["key"]]
        if x.empty:
            continue
        last = x[(x["year"] == LAST) & (x["partner_type"] == "non-EU state")]
        top = last.nlargest(TOP_SUPPLIERS, "share")["partner"].tolist()
        group = x["partner_type"].map({"non-EU state": "Others", "extra, undisclosed": "Undisclosed"})
        x = x.assign(who=x["partner"].where(x["partner"].isin(top), group))
        table = x.pivot_table(index="year", columns="who", values="share", aggfunc="sum").fillna(0)
        series[stage["key"]] = {"years": table.index.tolist(), "series": {c: table[c].tolist() for c in table.columns}}
    return series


def product_suppliers(d: pd.DataFrame, reporter: str = "EU27") -> dict:
    """Chokepoints watch, raw materials read product by product (same rule as the Dependencies watch, DEC-035).

    A raw-material stage mixes products whose suppliers differ (rare-earth metals, gallium, germanium… in
    📡 Telecommunications · Raw materials), so each raw-material product gets, for every year: its first state supplier, that
    state's share of Europe's extra-EU imports (hidden partners in the total, as for stages), the hidden partners'
    share and the imports; and its supplier series, in the same shape as `supplier_series`."""
    raw_codes = sorted({code for _, s in stages() if s["block2"].startswith("Extraction") for code in s["codes"]})
    x = level(d, reporter)
    x = x[x["product"].isin(raw_codes) & (x["flow"] == o.IMPORT) & x["partner_type"].isin(o.EXTRA_EU)]
    g = x.groupby(["product", "partner", "partner_type", "year"], as_index=False)["value"].sum()
    g["total"] = g.groupby(["product", "year"])["value"].transform("sum")
    g = g[g["total"] > 0].assign(share=lambda t: t["value"] / t["total"])

    out = {}
    for code, p in g.groupby("product"):
        states = p[p["partner_type"] == "non-EU state"]
        first = states.loc[states.groupby("year")["share"].idxmax()].set_index("year")
        hidden = p[p["partner_type"] == "extra, undisclosed"].groupby("year")["share"].sum()
        imports = p.groupby("year")["total"].first()
        by_year = {
            int(y): {
                "top_state": r["partner"],
                "top_share": r["share"],
                "hidden_share": float(hidden.get(y, 0.0)),
                "imports": float(imports[y]),
            }
            for y, r in first.iterrows()
        }
        top = states[states["year"] == LAST].nlargest(TOP_SUPPLIERS, "share")["partner"].tolist()
        group = p["partner_type"].map({"non-EU state": "Others", "extra, undisclosed": "Undisclosed"})
        table = (
            p.assign(who=p["partner"].where(p["partner"].isin(top), group))
            .pivot_table(index="year", columns="who", values="share", aggfunc="sum")
            .fillna(0)
        )
        out[code] = {
            "by_year": by_year,
            "series": {"years": table.index.tolist(), "series": {c: table[c].tolist() for c in table.columns}},
        }
    return out


def priorities(conc: pd.DataFrame, reporter: str = "EU27") -> list[dict]:
    """Priorities watch. Stages ranked by the share of their first state supplier (OUR CHOICE of ranking, labelled as such),
    with the euros that state supplies, so a small upstream flow keeps its rank (DEC-023, rule 4)."""
    p = level(conc, reporter)
    p = p[p["year"] == LAST].assign(value_top_state=lambda d: d["imports"] * d["top_share"])
    columns = ["chain", "stage", "imports", "top_state", "top_share", "hidden_share", "hhi", "value_top_state"]
    return p.sort_values("top_share", ascending=False)[columns].to_dict("records")


def balance_reading(ratio: float) -> str:
    """Our reading of an exports ÷ imports ratio (thresholds SELLS_MORE and BUYS_MORE)."""
    if ratio >= SELLS_MORE:
        return "sells more than it buys"
    if ratio < BUYS_MORE:
        return "buys more than it sells"
    return "balanced"


def production(totals: pd.DataFrame, d: pd.DataFrame, reporter: str = "EU27") -> dict:
    """Dependencies watch (DEC-035). A chain's balance mixes stages and products where Europe's position differs, so the
    balance is also read stage by stage, and raw material by raw material."""
    t = level(totals, reporter)
    stage = t.assign(ratio=t["exports"] / t["imports"])
    # A stage without imports has no ratio (a member state may import nothing at a stage some years).
    stage_last = stage[(stage["year"] == LAST) & (stage["imports"] > 0)].set_index("stage")

    # Raw materials, one by one: the raw-material stages mix products where Europe's position differs.
    raw_codes = sorted({code for _, s in stages() if s["block2"].startswith("Extraction") for code in s["codes"]})
    x = level(d, reporter)
    x = x[(x["year"] == LAST) & x["product"].isin(raw_codes) & x["partner_type"].isin(o.EXTRA_EU)]
    flows = x.groupby(["product", "flow"])["value"].sum().unstack("flow").reindex(columns=[o.IMPORT, o.EXPORT])
    flows = flows.fillna(0)
    flows.columns = [{o.IMPORT: "imports", o.EXPORT: "exports"}[c] for c in flows.columns]
    imports = x[(x["flow"] == o.IMPORT) & (x["partner_type"] == "non-EU state")]
    first = imports.loc[imports.groupby("product")["value"].idxmax(), ["product", "partner", "value"]].set_index(
        "product"
    )
    raw = flows.join(first.rename(columns={"partner": "top_state", "value": "top_value"}))
    raw = raw[raw["imports"] > 0]  # a raw material the reporter does not import has no ratio
    raw["top_share"] = raw["top_value"] / raw["imports"]
    raw["ratio"] = raw["exports"] / raw["imports"]

    # Every year, for the matrix played from FIRST to LAST: the coverage ratio and the imports of each stage and raw
    # material. A year without imports has no ratio and is left out.
    def yearly(frame: pd.DataFrame, key: str) -> dict:
        return {
            k: {
                int(r.year): {"ratio": r.exports / r.imports, "imports": r.imports}
                for r in g.itertuples()
                if r.imports > 0
            }
            for k, g in frame.groupby(key)
        }

    xa = level(d, reporter)
    xa = xa[xa["product"].isin(raw_codes) & xa["partner_type"].isin(o.EXTRA_EU)]
    flows_all = xa.groupby(["product", "year", "flow"])["value"].sum().unstack("flow")
    flows_all = flows_all.reindex(columns=[o.IMPORT, o.EXPORT]).fillna(0).reset_index()
    flows_all = flows_all.rename(columns={o.IMPORT: "imports", o.EXPORT: "exports"})
    stage_years, raw_years = yearly(stage, "stage"), yearly(flows_all, "product")

    def first_ratio(frame: pd.DataFrame, key: str) -> float | None:
        """The ratio of the first year, or None when the reporter imported nothing at that stage then."""
        r = frame[(frame["stage"] == key) & (frame["year"] == FIRST) & (frame["imports"] > 0)]["ratio"]
        return r.iloc[0] if len(r) else None

    return {
        "thresholds": {"sells_more": SELLS_MORE, "buys_more": BUYS_MORE},
        "stages": {
            k: {
                "ratio": r.ratio,
                "imports": r.imports,
                "exports": r.exports,
                "reading": balance_reading(r.ratio),
                "ratio_first": first_ratio(stage, k),
                "by_year": stage_years.get(k, {}),
            }
            for k, r in stage_last.iterrows()
        },
        "raw_materials": {
            code: {
                "imports": r.imports,
                "exports": r.exports,
                "ratio": r.ratio,
                "reading": balance_reading(r.ratio),
                "top_state": r.top_state,
                "top_share": r.top_share,
                "by_year": raw_years.get(code, {}),
            }
            for code, r in raw.iterrows()
        },
    }


def situation(ratio: float, top_share: float) -> str:
    """Priorities watch, exposure × coverage matrix (DEC-036, DEC-047): the situation of a stage or raw material."""
    if ratio >= SELLS_MORE:
        return "🟢 Strength"
    if ratio >= BUYS_MORE:
        return "⚪ Balanced"
    return "🔴 Dependency" if top_share >= CONCENTRATED else "🟠 Watch"


def priorities_matrix(trade_eur: dict, trade_t: dict) -> list[dict]:
    """Priorities watch: every stage (the raw-material stages replaced by their raw materials) and every raw material,
    with its exposure and coverage in both units, its situation in both units, its production mark (DEC-043) and the
    suggested lever, which follows the situation by value (DEC-046). Written once here, so the dashboard never
    recomputes it."""

    def unit_view(trade: dict, key: str, kind: str) -> dict:
        production = trade["production"]
        if kind == "raw material":
            row = production["raw_materials"][key]
            state, share = row["top_state"], row["top_share"]
            shares = trade["product_suppliers"][key]["by_year"]
        else:
            row = production["stages"][key]
            shares = trade["stage_concentration"].get(key, {})  # none for spacecraft: hardly imported
            last = next((v for year, v in shares.items() if int(year) == LAST), None)
            state, share = (last["top_state"], last["top_share"]) if last else (None, None)
        # The item's path through the matrix, year by year: the dashboard plays it from FIRST to LAST.
        path = []
        for year, r in sorted(row["by_year"].items()):
            s = next((v for y, v in shares.items() if int(y) == year), None)
            top = s["top_share"] if s else None
            path.append(
                {
                    "year": year,
                    "ratio": r["ratio"],
                    "share": top,
                    "imports": r["imports"],
                    "first_state": s["top_state"] if s else None,
                    "situation": situation(r["ratio"], top or 0.0),
                }
            )
        return {
            "first_state": state,
            "share": share,
            "ratio": row["ratio"],
            "imports": row["imports"],
            "situation": situation(row["ratio"], share or 0.0),
            "path": path,
        }

    items = [(s["key"], "stage") for _, s in stages() if not s["block2"].startswith("Extraction")]
    items += [(code, "raw material") for code in trade_eur["production"]["raw_materials"]]
    rows = []
    for key, kind in items:
        # A member state may not import an item at all, in one unit or both: it has no place in its matrix.
        part = "raw_materials" if kind == "raw material" else "stages"
        if any(key not in t["production"][part] for t in (trade_eur, trade_t)):
            continue
        eur, t = unit_view(trade_eur, key, kind), unit_view(trade_t, key, kind)
        mark = own_production.FACTS[key]["mark"]
        rows.append(
            {
                "key": key,
                "kind": kind,
                "eur": eur,
                "t": t,
                "mark": mark,
                "lever": own_production.lever(eur["situation"], mark, kind),
            }
        )
    return rows


def trade_tables(d: pd.DataFrame) -> dict:
    """The tables every trade indicator is read from, for every reporter at once (the EU and each member state)."""
    st = o.stage_table(d)
    totals = o.extra_totals(st)
    shares = o.supplier_shares(st)
    conc = o.concentration(shares)
    conc = conc[~conc["stage"].isin(EXPORT_SIDE_ONLY)]
    return {
        "totals": totals,
        "shares": shares,
        "conc": conc,
        "cov": coverage(totals),
        "choke": chokepoints(conc),
        "hhi": chain_hhi(conc),
        "suppliers": supplier_count(shares),
    }


def trade_block(d: pd.DataFrame, tables: dict, reporter: str = "EU27") -> dict:
    """Every trade indicator of one reporter, in the shape the dashboard reads. "EU27" gives the edition's headline
    figures; a member state code gives the same figures for that state alone (its extra-EU trade, DEC-084)."""
    totals, shares, conc = tables["totals"], tables["shares"], tables["conc"]
    cov, choke, hhi = level(tables["cov"], reporter), level(tables["choke"], reporter), level(tables["hhi"], reporter)
    return {
        "stages": {
            s["key"]: {"chain": c, "name": s["name"], "block2": s["block2"], "codes": s["codes"], "why": s["why"]}
            for c, s in stages()
        },
        "coverage": {c: by_year(cov[cov["chain"] == c], ["imports", "exports", "coverage"]) for c in CHAINS},
        "production": production(totals, d, reporter),
        "chokepoint": {c: by_year(choke[choke["chain"] == c], ["stage", "top_state", "top_share"]) for c in CHAINS},
        "stage_concentration": {
            k: by_year(g, ["hhi", "top_state", "top_share", "hidden_share", "imports"])
            for k, g in level(conc, reporter).groupby("stage")
        },
        "chain_hhi": {c: hhi[hhi["chain"] == c].set_index("year")["hhi"].to_dict() for c in CHAINS},
        "apparent_diversification": apparent_diversification(tables["hhi"], conc, tables["suppliers"], reporter),
        "footprint": footprint(shares, reporter),
        "supplier_series": supplier_series(shares, reporter),
        "product_suppliers": product_suppliers(d, reporter),
        "exports_only": {
            k: by_year(level(totals, reporter)[level(totals, reporter)["stage"] == k], ["imports", "exports"])
            for k in sorted(EXPORT_SIDE_ONLY)
        },
        "priorities": priorities(conc, reporter),
        "shared_upstream": SHARED_UPSTREAM,
    }


def trade_watches(d: pd.DataFrame, tables: dict | None = None) -> dict:
    """Every indicator computed from the trade data (source F), for the EU and, in the LAST year, each member state
    (the comparison of the 27 member states: 4.7 and the member view's key figures)."""
    tables = tables or trade_tables(d)
    cov, conc = tables["cov"], tables["conc"]
    members_conc = conc[(conc["reporter"] != "EU27") & (conc["year"] == LAST)]
    members_cov = cov[(cov["reporter"] != "EU27") & (cov["year"] == LAST)]
    block = trade_block(d, tables)
    shared = block.pop("shared_upstream")
    return {
        **block,
        "member_states": {
            "stages": members_conc[["reporter", "chain", "stage", "imports", "top_state", "top_share", "hhi"]].to_dict(
                "records"
            ),
            "coverage": members_cov[["reporter", "chain", "imports", "exports", "coverage"]].to_dict("records"),
        },
        "shared_upstream": shared,
    }


# ==================================================================================================== levers (P, Q)


def defence_rt() -> dict:
    """Levers watch, the course comparison. EU27 defence R&T ÷ total defence expenditure, against the EDA 2% target:
    actual | target | difference | % of target, and the gap in euros. Source P, sheet "EU27", € million."""
    sheet = pd.read_excel(o.RAW / "eda_defence_data_2025.xlsx", sheet_name="EU27", header=None)
    # Row 0 holds the years; column 0 the row labels.
    years = [int(v) for v in sheet.iloc[0, 1:] if isinstance(v, (int, float)) and not pd.isna(v)]
    labels = sheet.iloc[:, 0].astype(str).str.strip()

    def row(name: str) -> dict[int, float]:
        values = sheet[labels == name].iloc[0, 1 : 1 + len(years)]
        return dict(zip(years, pd.to_numeric(values, errors="coerce")))  # "-" (no data) becomes NaN

    total, rt = row("Total Defence Expenditure"), row("Defence R&T Expenditure")
    series = {
        y: {"total_meur": total[y], "rt_meur": rt[y], "share": rt[y] / total[y]}
        for y in years
        if pd.notna(rt[y]) and pd.notna(total[y])
    }
    last = max(series)
    actual = series[last]["share"]
    return {
        "series": series,
        "target": RT_TARGET,
        "year": last,
        "actual": actual,
        "difference_pts": (actual - RT_TARGET) * 100,
        "pct_of_target": actual / RT_TARGET,
        "gap_meur": (RT_TARGET - actual) * series[last]["total_meur"],
    }


def defence_investment_2025() -> dict:
    """Levers watch, member-state drill-down (DEC-042). Defence investment (equipment procurement + defence R&D) as a
    share of total defence expenditure, per member state, 2025. Source P, sheet "Member States 2025", € million.

    The Defence source does not publish R&T per member state, so this is a different, labelled measure. Reference: the
    EDA collective benchmark of 20% of defence expenditure for equipment procurement including R&D."""
    sheet = pd.read_excel(o.RAW / "eda_defence_data_2025.xlsx", sheet_name="Member States 2025 ")
    sheet = sheet.rename(columns=lambda c: str(c).strip())
    rows = sheet[pd.to_numeric(sheet["Year"], errors="coerce").notna()]  # drops the footnote lines
    eu = pd.read_excel(o.RAW / "eda_defence_data_2025.xlsx", sheet_name="EU27", header=None)
    labels = eu.iloc[:, 0].astype(str).str.strip()
    eu_total, eu_invest = (
        float(eu[labels == name].iloc[0, 8]) for name in ("Total Defence Expenditure", "Defence Investment")
    )
    return {
        "year": 2025,
        "benchmark": INVESTMENT_TARGET,
        "eu27": {"total_meur": eu_total, "investment_meur": eu_invest, "share": eu_invest / eu_total},
        "member_states": [
            {
                "member_state": str(r["EU MS"]).strip().rstrip("*").strip(),
                "estimated": "*" in str(r["EU MS"]),  # "*Estimated 2025 figures" in the source
                "total_meur": float(r["Total Defence Expenditure"]),
                "investment_meur": float(r["Defence Investment"]),
                "share": float(r["Defence Investment"]) / float(r["Total Defence Expenditure"]),
            }
            for _, r in rows.iterrows()
        ],
    }


def rd_shares() -> dict:
    """Levers watch. Share of the R&D of the world's top 2,000 R&D investors held by companies of each region, for ICT
    hardware and for aerospace & defence. Source Q (JRC Scoreboard company panel), R&D in € million (current euros).

    The world's top 2,000 of a year = the companies ranked 1 to 2,000 that year (`world_rank_new`, available from 2011).
    Not `top_comp`, which flags a company that was EVER in the top 2,000 and would mix in companies absent that year.
    Each EU member state's share is also given, for the member-state drill-down.
    A company counts in the region of its head office as reclassified by the JRC (`new_country_iso`, DEC-031), not its
    registered office (`country_sb_iso`): US firms registered in Ireland would otherwise count as European, and 122
    companies of the top 2,000 have no registered office in the file."""
    x = pd.read_excel(
        o.RAW / "scoreboard_panel_2003_2024.xlsx",
        sheet_name="data",
        usecols=["year", "new_country_iso", "icb3_short", "rnd_eur", "world_rank_new"],
    )
    x = x[(x["world_rank_new"] <= TOP_RD_INVESTORS) & x["icb3_short"].isin(["ICT hardware", "Aerospace & Defence"])]
    regions = {"US": "US", "CN": "China", "JP": "Japan"}
    x["region"] = x["new_country_iso"].map(lambda c: "EU" if c in o.EU27 else regions.get(c, "Rest of world"))

    rd = x.groupby(["icb3_short", "year", "region"])["rnd_eur"].sum()
    shares = (rd / rd.groupby(level=["icb3_short", "year"]).transform("sum")).unstack("region").fillna(0)
    companies = x.groupby(["icb3_short", "year"]).size()

    # Member-state drill-down: each EU member state's share of the sector's world top-2,000 R&D, and its number of firms
    eu = x[x["region"] == "EU"]
    world = x.groupby(["icb3_short", "year"])["rnd_eur"].sum()
    by_state = eu.groupby(["icb3_short", "year", "new_country_iso"])["rnd_eur"].sum() / world
    firms = eu.groupby(["icb3_short", "year", "new_country_iso"]).size()
    return {
        sector: {
            "years": shares.loc[sector].index.tolist(),
            "shares": {region: shares.loc[sector][region].tolist() for region in shares.columns},
            "companies": companies.loc[sector].tolist(),
            "member_states": {
                country: {
                    "share": {int(y): v for y, v in g.droplevel([0, 2]).items()},
                    "firms": {int(y): int(n) for y, n in firms.loc[sector].xs(country, level=1).items()},
                }
                for country, g in by_state.loc[[sector]].groupby(level=2)
            },
        }
        for sector in shares.index.get_level_values("icb3_short").unique()
    }


# ==================================================================================================== labels and main


def labels(d: pd.DataFrame) -> dict:
    """Official Eurostat labels of every code the edition uses, so no code is ever shown alone."""
    products = {code for _, s in stages() for code in s["codes"]}
    partners = o.load_labels("partners", set(d["partner"].unique()))
    return {
        "partners": {code: o.short_name(name) for code, name in partners.items()},
        "partners_official": partners,
        "products": o.load_labels("products", products),
        "products_short": PRODUCT_SHORT,
        "flows": {code: name.capitalize() for code, name in o.load_labels("flows").items()},
        "undisclosed": {**o.EXTRA_NOT_STATE, **o.INTRA_NOT_STATE},
    }


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    manifest = json.loads((o.RAW / "MANIFEST.json").read_text())
    d = o.load_comext()  # euros: the default unit
    d_t = o.load_comext(unit="t")  # tonnes: the same indicators on weight (DEC-039)
    log.info("read %s trade rows for %s reporters", f"{len(d):,}", d["reporter"].nunique())
    tables_eur, tables_t = trade_tables(d), trade_tables(d_t)
    trade_eur, trade_t = trade_watches(d, tables_eur), trade_watches(d_t, tables_t)

    edition = {
        "edition": int(manifest["downloaded"][:4]),
        "data_to": LAST,
        "reference_year": FIRST,
        "previous_year": LAST - 1,
        "downloaded": manifest["downloaded"],
        "chains": {
            c: {"name": v["name"], "systems": v["systems"], "stages": [s["key"] for s in v["stages"]]}
            for c, v in CHAINS.items()
        },
        "directions": {
            "coverage": "up = sovereignty up",
            "top_share": "up = sovereignty down",
            "hhi": "up = sovereignty down",
            "rt_share": "up = sovereignty up",
            "rd_share": "up = sovereignty up",
        },
        "labels": labels(d),
        "quality": o.quality(d),
        "quality_tonnes": {"missing_values": int(d_t["value"].isna().sum()), "rows": len(d_t)},
        "trade": trade_eur,
        "trade_tonnes": trade_t,  # same structure as "trade", every amount in tonnes
        "priorities_matrix": priorities_matrix(trade_eur, trade_t),
        "defence_rt": defence_rt(),
        "defence_investment_2025": defence_investment_2025(),
        # Europe's own production: one official fact per stage and raw material, and the lever rule (DEC-043)
        "production_facts": {
            "marks": own_production.MARKS,
            "rule": own_production.MARK_RULE,
            "levers": own_production.LEVERS,
            "sources": own_production.SOURCES,
            "facts": own_production.FACTS,
        },
        "rd_shares": rd_shares(),
    }

    EDITIONS.mkdir(parents=True, exist_ok=True)
    out = EDITIONS / f"edition_{edition['edition']}.json"
    out.write_text(json.dumps(to_json(edition), ensure_ascii=False, indent=1))
    log.info("wrote %s (%s bytes)", out.relative_to(ROOT), f"{out.stat().st_size:,}")

    # One file per member state (DEC-084): the same trade indicators for that state alone, every year, read by the
    # dashboard only when a reader picks the state, so the page stays light.
    members = EDITIONS / f"members_{edition['edition']}"
    members.mkdir(exist_ok=True)
    for code in o.EU27:
        m_eur, m_t = trade_block(d, tables_eur, code), trade_block(d_t, tables_t, code)
        member = {
            "member": code,
            "edition": edition["edition"],
            "trade": m_eur,
            "trade_tonnes": m_t,
            "priorities_matrix": priorities_matrix(m_eur, m_t),
        }
        (members / f"{code}.json").write_text(json.dumps(to_json(member), ensure_ascii=False, separators=(",", ":")))
    size = sum(f.stat().st_size for f in members.glob("*.json"))
    log.info("wrote %s member-state files in %s (%s bytes)", len(o.EU27), members.relative_to(ROOT), f"{size:,}")


if __name__ == "__main__":
    main()
