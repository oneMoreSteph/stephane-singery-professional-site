"""Load, check and measure: the shared code of the European Technology Sovereignty Observatory.

analyse.py calls these functions to compute one edition. They are kept here, apart, so that every edition applies
exactly the same rules: the indicators of the Observatory are fixed, and must be comparable from one edition to the
next (DEC-014).

Vocabulary used below:
  reporter   the side that declares the trade: "EU27" (the EU as a whole) or one member state ("FR", "DE"...)
  partner    the other side: a country, a Eurostat total, or an undisclosed code
  extra-EU   trade between the reporter and countries outside the EU27 (trade between member states is left out)
  stage      one stage of a value chain, i.e. a set of HS product codes (chains.py)
"""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from pathlib import Path

import pandas as pd

from chains import stages

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "data" / "raw"

# The 27 member states. As partners, they are intra-EU trade and never count as suppliers of Europe.
EU27 = [
    "AT",
    "BE",
    "BG",
    "CY",
    "CZ",
    "DE",
    "DK",
    "EE",
    "ES",
    "FI",
    "FR",
    "GR",
    "HR",
    "HU",
    "IE",
    "IT",
    "LT",
    "LU",
    "LV",
    "MT",
    "NL",
    "PL",
    "PT",
    "RO",
    "SE",
    "SI",
    "SK",
]

# Eurostat totals that appear in the partner column. EXT_EU27_2020 (all extra-EU partners) is the reference total
# used to check our own sums. The member-state files hold more totals (WORLD, EXT_EA, INT_EU...): any partner code
# that is not two letters long is treated as a total (see partner_type).
AGGREGATES = ["EXT_EU27_2020", "INT_EU27_2020"]

# Comext partner codes that are not states (Eurostat partner nomenclature).
# Intra-EU ones are left out with the rest of intra-EU trade.
INTRA_NOT_STATE = {
    "QV": "Intra-EU, country not specified",
    "QY": "Intra-EU, secret",
    "QR": "Intra-EU, stores and provisions",
}
# Extra-EU ones are part of Europe's imports from outside: they stay in the totals, but they are never a "state"
# (DEC-023, rule 1). QZ is trade declared secret for commercial or military reasons.
EXTRA_NOT_STATE = {
    "QZ": "Extra-EU, secret (commercial or military reasons)",
    "QW": "Extra-EU, country not specified",
    "QS": "Extra-EU, stores and provisions",
    "QP": "High seas",
}

IMPORT, EXPORT = "1", "2"  # Comext flow codes
FIRST, LAST = 2015, 2025  # reference year and latest complete year of this edition

# The two partner types that make up "extra-EU" trade.
EXTRA_EU = ["non-EU state", "extra, undisclosed"]


# ==================================================================================================== loading

# The two units of the Trade source (DEC-039): Comext indicator, and the factor that turns it into the unit shown.
# Euros favour expensive goods (one lithography machine is worth tens of millions); tonnes favour heavy ones.
UNITS = {
    "eur": ("VALUE_IN_EUROS", 1.0),  # value in current euros
    "t": ("QUANTITY_IN_100KG", 0.1),  # weight: Comext publishes it in units of 100 kg; × 0.1 gives tonnes
}


def load_comext(reporters=None, unit: str = "eur") -> pd.DataFrame:
    """Read every Comext file of data/raw/ into one long table: one row per
    reporter × partner × product × flow × year, with its value in the chosen unit and its partner type.

    `reporters` optionally limits the reading to some reporters (["EU27"] reads only the EU-level file).
    `unit` is "eur" (euros, the default) or "t" (tonnes). The files hold both: only one is ever read at a time,
    so euros and tonnes are never added together."""
    indicator, factor = UNITS[unit]
    frames = []
    for f in sorted(RAW.glob("comext_*.csv")):
        # The reporter is written in the file name: comext_eu27.csv → "EU27", comext_FR.csv → "FR".
        reporter = f.stem.split("_", 1)[1].upper()
        if reporters and reporter not in reporters:
            continue
        # TRAP: by default pandas reads the text "NA" as a missing value, and "NA" is the code of Namibia.
        # keep_default_na=False keeps every code as written; every column is read as text first.
        d = pd.read_csv(f, dtype=str, keep_default_na=False)
        d = d[d["indicators"] == indicator]
        d = d.rename(columns={"TIME_PERIOD": "year", "OBS_VALUE": "value"})
        d["reporter"] = reporter
        frames.append(d[["reporter", "partner", "product", "flow", "year", "value"]])
    d = pd.concat(frames, ignore_index=True)
    d["year"] = d["year"].astype(int)
    d["value"] = pd.to_numeric(d["value"], errors="coerce") * factor  # a value that is not a number shows as missing
    d["partner_type"] = d["partner"].map(partner_type)
    return d


def load_labels(codelist: str, codes: set[str] | None = None) -> dict[str, str]:
    """Official English labels of a Comext code list saved by fetch_data.py: {"QW": "Countries and territories not
    specified within the framework of extra-Union trade", "CN": "China", ...}.

    `codelist` is "partners", "products" or "flows". `codes` optionally keeps only some codes: the product list holds
    the whole nomenclature (25 MB), of which the Observatory needs about thirty codes."""
    ns = {
        "s": "http://www.sdmx.org/resources/sdmxml/schemas/v2_1/structure",
        "c": "http://www.sdmx.org/resources/sdmxml/schemas/v2_1/common",
    }
    labels = {}
    # iterparse reads the file element by element, so the large product list never sits whole in memory.
    for _, element in ET.iterparse(RAW / f"comext_codelist_{codelist}.xml"):
        if element.tag != f"{{{ns['s']}}}Code":
            continue
        code = element.get("id")
        if codes is None or code in codes:
            name = element.find("c:Name[@xml:lang='en']", {**ns, "xml": "http://www.w3.org/XML/1998/namespace"})
            labels[code] = name.text.strip() if name is not None and name.text else code
        element.clear()
    return labels


def short_name(label: str) -> str:
    """A label short enough for a chart: drops Eurostat's historical notes in brackets,
    e.g. "United States (incl. Navassa Island ... )" → "United States"."""
    # The note can hold brackets of its own ("(part of 'UM')"), so everything from it to the end is dropped.
    return re.sub(r"\s*\((incl\.|from|excl\.|until).*$", "", label).strip()


def partner_type(p: str) -> str:
    """Sort a partner code into one of five types. Only "non-EU state" partners can be suppliers in the measures."""
    # TRAP: the member-state files also contain Eurostat totals (WORLD, EXT_EA, INT_EU...). Counted as partners,
    # they multiplied the totals by five. Every real partner code has two letters; anything else is a total.
    if p in AGGREGATES or len(p) != 2:
        return "aggregate"
    if p in EU27:
        return "EU member"
    if p in INTRA_NOT_STATE:
        return "intra, not a state"
    if p in EXTRA_NOT_STATE:
        return "extra, undisclosed"
    return "non-EU state"


def stage_table(d: pd.DataFrame) -> pd.DataFrame:
    """Move from products to stages: sum the codes of each stage (chains.py).

    Returns one row per reporter × chain × stage × partner × flow × year. A product used by two chains
    (integrated circuits, gallium) is counted once in each chain, never twice within the same chain."""
    rows = []
    for chain, s in stages():
        part = d[d["product"].isin(s["codes"])]
        g = part.groupby(["reporter", "partner", "partner_type", "flow", "year"], as_index=False)["value"].sum()
        g["chain"], g["stage"] = chain, s["key"]
        rows.append(g)
    return pd.concat(rows, ignore_index=True)


# ==================================================================================================== quality checks


def quality(d: pd.DataFrame) -> dict:
    """The checks run before any measure (validation point V2), returned as figures for the dashboard's quality panel.

    The key check: for the EU, the extra-EU partners we keep (non-EU states + undisclosed codes) must add up to
    Eurostat's own extra-EU total, product by product, flow by flow, year by year. A ratio of exactly 1 means no
    partner is missing and no total was counted as a partner."""
    eu = d[d["reporter"] == "EU27"]

    # Our sum of extra-EU partners ÷ Eurostat's extra-EU total.
    ext = eu[eu["partner"] == "EXT_EU27_2020"].groupby(["product", "flow", "year"])["value"].sum()
    extra = eu[eu["partner_type"].isin(EXTRA_EU)]
    ratio = extra.groupby(["product", "flow", "year"])["value"].sum() / ext

    # Share of each product's extra-EU trade, over 2015-2025, declared with an undisclosed partner (QZ, QW...).
    hidden = (
        eu[eu["partner_type"] == "extra, undisclosed"].groupby(["partner", "product", "flow"])["value"].sum()
        / eu[eu["partner"] == "EXT_EU27_2020"].groupby(["product", "flow"])["value"].sum()
    )
    hidden = hidden.dropna()

    # First and last year with data for each code: shows the 2022 code change of 8541 (854150 → 854151 + 854159).
    years = eu.groupby("product")["year"].agg(["min", "max"])

    return {
        "rows": len(d),
        "reporters": sorted(d["reporter"].unique().tolist()),
        "missing_values": int(d["value"].isna().sum()),
        "non_positive_values": int((d["value"] <= 0).sum()),
        "duplicates": int(d.duplicated(["reporter", "partner", "product", "flow", "year"]).sum()),
        "extra_eu_sum_check": {"min": float(ratio.min()), "max": float(ratio.max())},
        # Only shares of 1% or more are reported: below that, secrecy does not change any reading.
        "hidden_partner_shares": {
            f"{p} {prod} {'imports' if fl == IMPORT else 'exports'}": round(float(v), 4)
            for (p, prod, fl), v in hidden.items()
            if v >= 0.01
        },
        "code_years": {k: [int(v["min"]), int(v["max"])] for k, v in years.iterrows()},
    }


# ==================================================================================================== measures (DEC-022)


def extra_totals(st: pd.DataFrame) -> pd.DataFrame:
    """Extra-EU imports and exports of each stage, per reporter and year.

    Undisclosed partners are included: their trade is real trade with the outside world, only its partner is hidden.
    Used by the Dependencies watch (coverage ratio = exports ÷ imports)."""
    x = st[st["partner_type"].isin(EXTRA_EU)]
    t = x.groupby(["reporter", "chain", "stage", "flow", "year"])["value"].sum().unstack("flow").fillna(0)
    return t.rename(columns={IMPORT: "imports", EXPORT: "exports"}).reset_index()


def supplier_shares(st: pd.DataFrame) -> pd.DataFrame:
    """Share of each extra-EU partner in the imports of each stage, per reporter and year.

    share = imports from the partner ÷ ALL extra-EU imports of the stage (undisclosed partners included).
    Keeping undisclosed trade in the denominator means no state's share is inflated by what we cannot see
    (DEC-023, rule 1). Used by the Chokepoints and Instrumentalisation risk watches."""
    x = st[(st["flow"] == IMPORT) & st["partner_type"].isin(EXTRA_EU)].copy()
    x["total"] = x.groupby(["reporter", "chain", "stage", "year"])["value"].transform("sum")
    x = x[x["total"] > 0]  # a stage with no imports in a year has no shares (e.g. spacecraft some years)
    x["share"] = x["value"] / x["total"]
    return x


def concentration(shares: pd.DataFrame) -> pd.DataFrame:
    """For each reporter × stage × year, the figures of the Instrumentalisation risk watch:

    hhi           Herfindahl-Hirschman index: the sum of the squared supplier shares, computed over identified
                  states only (shares re-based to 100% among them, because an undisclosed code is not one supplier).
                  1 = a single supplier; close to 0 = many small suppliers.
    top_state     the state that supplies the most
    top_share     its share of ALL extra-EU imports of the stage (same denominator as supplier_shares)
    hidden_share  the share declared with an undisclosed partner, shown next to the other figures
    imports       the extra-EU imports of the stage, in euros"""
    keys = ["reporter", "chain", "stage", "year"]
    states = shares[shares["partner_type"] == "non-EU state"]

    # HHI over identified states: re-base each state's value to the total of identified states, square, sum.
    rebased = states["value"] / states.groupby(keys)["value"].transform("sum")
    hhi = (rebased**2).groupby([states[k] for k in keys]).sum().rename("hhi")

    # First state supplier of each stage and year: the row with the largest share.
    top = states.loc[states.groupby(keys)["share"].idxmax(), keys + ["partner", "share", "total"]]
    top = top.rename(columns={"partner": "top_state", "share": "top_share", "total": "imports"}).set_index(keys)

    hidden = shares[shares["partner_type"] == "extra, undisclosed"].groupby(keys)["share"].sum().rename("hidden_share")

    out = top.join(hhi).join(hidden).fillna({"hidden_share": 0.0}).reset_index()
    return out[keys + ["hhi", "top_state", "top_share", "hidden_share", "imports"]]
