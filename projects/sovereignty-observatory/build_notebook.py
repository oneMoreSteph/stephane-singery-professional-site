"""Write, execute and export the REVIEW notebook of the European Technology Sovereignty Observatory.

Review vehicle only (DEC-025): it lets Stéphane validate the content (questions, figures, readings) before it is built
into the dashboard. It is not delivered. Structure copied step by step from the NASA FD001 reference notebook.

    python projects/sovereignty-observatory/build_notebook.py
"""

from __future__ import annotations

from pathlib import Path

import nbformat
from nbconvert import HTMLExporter
from nbconvert.preprocessors import ExecutePreprocessor
from nbformat.v4 import new_code_cell, new_markdown_cell, new_notebook

import section_indicators  # section 3, the indicators (it receives the cell helpers below)
from formula_sources import fill  # the official source of every formula (review notebook only)
from interpretations import TEXT, VALIDATED

ROOT = Path(__file__).resolve().parent
NOTEBOOK = ROOT / "Observatory_SINGERY_2026_BDML2.ipynb"
HTML = ROOT / "reports/analytical_notebook.html"


cells = []


def md(text):
    cells.append(new_markdown_cell(fill(text).strip("\n")))  # [[sources:…]] → the official sources of a formula


def code(text):
    cells.append(new_code_cell(text.strip("\n")))


BOX = (
    'style="background-color: rgba(31, 119, 180, 0.05); border-left: 4px solid rgba(31, 119, 180, 0.55); '
    'border-radius: 4px; padding: 4px 16px;"'
)
PURPLE = (
    'style="background-color: rgba(130, 80, 223, 0.08); border-left: 6px solid #8250df; border-radius: 6px; '
    'padding: 4px 16px; margin-top: 14px;"'
)
PARTS = {
    1: (1, "What data do we have, and what do we measure?"),
    2: (4, "On what does Europe rely?"),
    3: (5, "Where in the chain?"),
    4: (6, "Which single state?"),
    5: (7, "Is Europe building capacity?"),
    6: (8, "Where to act first?"),
}
PILL = (
    "display: inline-block; min-width: 26px; text-align: center; padding: 2px 8px; margin-left: 6px; border-radius: 12px; "
    "border: 2px solid #1a7f64; font-weight: 700; text-decoration: none; "
)


def section(n, emoji, title, part, goal, why, plan, context):
    """Section banner, part block, goal and why, plan of the section and 📘 context and method (NASA cell 7)."""
    pills = "".join(
        f'<a href="#section-{first}" title="Part {k}: {name}" style="{PILL}'
        + (
            "background-color: #1a7f64; color: white;"
            if k == part
            else "background-color: transparent; color: #1a7f64;"
        )
        + f'">{k}</a>'
        for k, (first, name) in PARTS.items()
    )
    part_block = (
        ""
        if part is None
        else (
            f'<div class="part-block" data-part="{part}" data-title="{PARTS[part][1]}" style="background-color: rgba(26, 127, 100, 0.12); '
            f"border: 2px solid #1a7f64; border-radius: 6px; padding: 8px 16px; margin-top: 14px; display: flex; justify-content: "
            f'space-between; align-items: center; flex-wrap: wrap; gap: 8px;"><span style="font-size: 1.15em;">🧭 <b style="color: '
            f'#1a7f64;">PART {part} OF 6</b> &nbsp;·&nbsp; <b>{PARTS[part][1]}</b></span><span>{pills}</span></div>'
        )
    )
    steps = plan + [(f"conclusion-{n}", "Conclusion")]
    rows = "\n".join(
        f"| [{n}.{i + 1}](#{a if a.startswith('conclusion') else 'sub-' + a}) | "
        f"[{label}](#{a if a.startswith('conclusion') else 'sub-' + a}) |"
        for i, (a, label) in enumerate(steps)
    )
    md(f"""
<a id="section-{n}"></a>

<div style="background-color: rgba(31, 119, 180, 0.14); border-left: 8px solid #1f77b4; border-radius: 6px; padding: 2px 16px; margin-top: 28px;">

## {emoji} {n}. {title}

</div>

{part_block}

<div {PURPLE}>

- 🎯 **Goal**: {goal}
- ❓ **Why**: {why}

<a href="#conclusion-{n}" style="display: inline-block; padding: 4px 14px; border-radius: 6px; background-color: #8250df; color: white; text-decoration: none; font-weight: 600;">🏁 Go to the conclusion of this section</a>

</div>

<div class="section-plan" style="margin-top: 14px; padding: 0 4px;">

<p style="text-align: center;"><b>📋 Plan of the section</b></p>

| Step | What we do |
|---|---|
{rows}

</div>

<div {BOX[:-1]} margin-top: 14px;">

📘 **Context and method**

{context.strip()}

</div>
""")


def sub(anchor, title, box=None):
    """Sub-section heading, with an optional blue box (a table, a 🤔 question and what we look at)."""
    text = f'<a id="sub-{anchor}"></a>\n\n---\n\n### {title}\n'
    if box:
        text += f"\n<div {BOX}>\n\n{box.strip()}\n\n</div>\n"
    md(text)


def status(key):
    """Validation status of a drafted text, shown next to its heading (V3)."""
    return "✔️ validated by Stéphane" if key in VALIDATED else "draft, to validate"


def interp(key):
    """💡 interpretation and 👉 takeaway, drafted in interpretations.py (to validate at V3)."""
    t = TEXT[key]
    takeaway = f"\n\n👉 **{t['takeaway'].strip()}**" if t.get("takeaway") else ""
    md(f"""
<div style="background-color: rgba(210, 153, 34, 0.12); border-left: 4px solid #d29922; border-radius: 4px; padding: 4px 16px; margin-top: 8px;">

💡 **Interpretation.** *{status(key)}*
{t["read"].strip()}{takeaway}

</div>
""")


def conclusion(n, number, goal, key):
    md(f"""
---

<a id="conclusion-{n}"></a>

<div style="background-color: rgba(130, 80, 223, 0.08); border-left: 6px solid #8250df; border-radius: 6px; padding: 4px 16px;">

### 🏁 {number} Conclusion

🎯 **Goal of the section**: {goal}

✅ **What we found.** *{status(key)}*
{TEXT[key]["found"].strip()}

🔗 **Link with the other sections.** {TEXT[key]["links"].strip()}

<a href="#section-{n}">⬆️ Back to the start of the section</a> · <a href="#toc">📑 Table of contents</a>

</div>
""")


# =====================================================================================================================
# Title, roadmap, parts, vocabulary, table of contents (NASA cells 0-4)
# =====================================================================================================================
md("""
<div style="background-color: rgba(235, 104, 52, 0.12); border-left: 10px solid #eb6834; border-radius: 6px; padding: 6px 20px;">

# 🇪🇺 European Technology Sovereignty Observatory

<p style="font-size: 1.5em; font-weight: 600; margin: 0 0 8px 0;">Edition 2026 · data to 2025 · exploration and indicators</p>

</div>

<div style="margin-top: 10px; padding: 0 4px;">

🎓 **Data Visualisation & BI, ING2-BDML, individual project** | 🗂️ Sources: 🚢 Trade · 🛡️ Defence · 🔬 R&D | ✍️ Stéphane Singery

</div>

<div style="background-color: rgba(130, 80, 223, 0.08); border-left: 6px solid #8250df; border-radius: 6px; padding: 4px 16px; margin-top: 14px;">

🎯 **Goal of the project.** Answer, edition after edition, one question: *is Europe's technological sovereignty strengthening or weakening, and where?* For an analyst in an EU economic-security unit who must spot the dependencies a foreign state could turn against Europe, decide which to treat first, and recommend the lever that keeps Europe's essential functions running: internal production (lever 1), independent alternatives (levers 2 and 3) or secured supply (levers 4 and 5).

🔬 **Goal of this notebook.** Follow every indicator of the edition from the raw files to its reading: what the sources contain, whether they can be trusted, then one part per watch of the Observatory. The same code writes the edition file read by the dashboard.

⚠️ **Review copy.** This notebook is used to validate the content before it is built into the portfolio dashboard. It is not part of the deliverable.

</div>

<div style="margin-top: 14px; padding: 0 4px;">

<p style="text-align: center;"><b>🗂️ The three sources of the edition</b></p>

| Name in this notebook | Official title | Publisher | Files (in `data/raw/`) | What it gives | Period used |
|---|---|---|---|---|---|
| 🚢 **Trade** | EU trade since 1988 by HS2-4-6 and CN8, dataset `DS-045409` | Eurostat, Comext database | `comext_eu27.csv`, one `comext_<member state>.csv` each (27), and 3 code lists `comext_codelist_*.xml` | Imports and exports of the EU and of each member state, by partner country and product | 2015–2025 |
| 🛡️ **Defence** | Defence Data 2025 | European Defence Agency (EDA) | `eda_defence_data_2025.xlsx` | Defence expenditure of the EU27, including research and technology; defence investment per member state | 2018–2025 (member states: 2025) |
| 🔬 **R&D** | EU Industrial R&D Investment Scoreboard, company panel | Joint Research Centre (JRC), European Commission | `scoreboard_panel_2003_2024.xlsx` | R&D of the companies that invest the most in R&D worldwide | 2011–2024 |

📌 **From here on, each source is called only by its name in the first column: Trade, Defence, R&D.** (In the project register `DATA_SOURCES.md`, they are F, P and Q.)

📚 **Official references, not data sources:** the benchmarks of the European Defence Agency (2% for R&T, 20% for defence investment), the 65% cap of the Critical Raw Materials Act, and one fact per stage and raw material on Europe's own production, from seven EU documents (`production.py`, built in [3.9](#sub-3-9), listed in [8.2](#sub-8-2)).

</div>

<div style="background-color: rgba(31, 119, 180, 0.05); border-left: 4px solid rgba(31, 119, 180, 0.55); border-radius: 4px; padding: 4px 16px; margin-top: 14px;">

📘 **Context**

🧱 The Observatory reads Stéphane's *Cartographie systémique des dépendances et de la résilience technologique européenne* (an independent work): needs and systems (Block 1), value chains (Block 2), dimensions of real independence (Block 3), levers of resilience (Block 4).

<hr style="border: none; border-top: 1px solid rgba(31, 119, 180, 0.30); margin: 10px 0;">

🔗 Three value chains are followed: **semiconductors → compute** (data centres, AI), **telecommunications**, **space**. Weapons systems are read through the raw materials they share with these chains and through defence data.

<hr style="border: none; border-top: 1px solid rgba(31, 119, 180, 0.30); margin: 10px 0;">

⚖️ The Trade source shows **exposure** (who supplies Europe, how concentrated), not **vulnerability** (whether a cut would break a function).

</div>
""")

md((ROOT / "review_nav.html").read_text())

md("""
---

### 🛣️ Roadmap

| Stage | Sections | Purpose |
|---|---|---|
| Understand the data and build the indicators | [1–3](#section-1) | Know each source, field and code; check that the data can be trusted; build each indicator step by step, with its formula and a worked example |
| Read the five watches | [4–8](#section-4) | Dependencies, chokepoints, instrumentalisation risk, levers, priorities |
| Conclude and continue | [9–10](#section-9) | What we learned, its limits, and how the next edition goes further |

**How to run.** From the repository root: `python projects/sovereignty-observatory/fetch_data.py` (about 10 minutes, downloads the raw files), `python projects/sovereignty-observatory/analyse.py` (about 20 seconds, writes the edition file), then this notebook, run from the start.

**Current scope.** The EU27 and its 27 member states, 2015–2025 for trade; three value chains whose product codes are listed in `chains.py`; edition 2026.
""")

md("""
---

### 🧭 The six parts of the notebook

| Part | Watch of the Observatory | Question | Sections |
|---|---|---|---|
| **Part 1** | — | What data do we have, and what do we measure? | [1–3](#section-1) |
| **Part 2** | Dependencies (Block 1) | On what, and for which critical systems, does Europe rely on others? | [4](#section-4) |
| **Part 3** | Chokepoints (Block 2) | At which stage of the chain is Europe's exposure greatest? | [5](#section-5) |
| **Part 4** | Instrumentalisation risk (Block 3) | Which single state could use a dependency against Europe, and is diversification real or apparent? | [6](#section-6) |
| **Part 5** | Levers (Block 4) | Is Europe building the capacity to decide for itself? | [7](#section-7) |
| **Part 6** | Priorities (all blocks) | Where must Europe act first, and with which lever? | [8](#section-8) |
""")

md(f"""
---

### 📖 Vocabulary used in this notebook

<div {BOX}>

| Term | Meaning |
|---|---|
| 🚢 **Trade** · 🛡️ **Defence** · 🔬 **R&D** | The three sources of the edition, defined in the first table. |
| 🌍 **Reporter** | The side that declares the trade: the EU as a whole (`EU27_2020`) or one member state (`FR`, `DE`…). |
| 🤝 **Partner** | The other side of the trade: a country, a Eurostat total, or a code that hides the country. |
| ↔️ **Flow** | `1` = import into the reporter, `2` = export from the reporter. |
| 🚪 **Extra-EU** | Trade between the EU27 and countries outside it. Trade between member states (intra-EU) is left out. |
| 🧮 **Eurostat total** | A partner code that adds up countries: `EXT_EU27_2020` (all non-EU partners), `INT_EU27_2020` (all EU members), `WORLD`… Never a supplier. |
| 🕶️ **Undisclosed partner** | A code that hides the country: `QZ` (secret, for commercial or military reasons) or `QW` (country not specified). |
| 🏷️ **HS / CN code** | Product code of the Harmonised System: 4 digits (heading), 6 digits (subheading); 8 digits for the EU's Combined Nomenclature. |
| 🧪 **Product** | One product code with its official meaning, e.g. rare-earth metals (`280530`), rare-earth compounds (`2846`), high-purity silicon (`280461`). A stage is a set of products ([1.4](#sub-1-4)). |
| 🔗 **Value chain** | A sequence of stages from raw material to delivered system. |
| 🔲 **Chip** | An integrated circuit: a processor, a memory… (product code 8542). In this notebook, "chips" always means integrated circuits, the stage *💻 Semiconductors → compute · Chips (integrated circuits)*. |
| 🧱 **Stage** | One step of a chain, measured as a set of product codes (our choice, `chains.py`). |
| ⚖️ **Coverage ratio** | Extra-EU exports ÷ extra-EU imports. Above 1, Europe sells more than it buys. The x axis of the exposure × coverage matrix ([3.9](#sub-3-9)); a trade balance, not production (see the production mark). |
| 🎯 **First state supplier's share** | Share of extra-EU imports supplied by the first non-EU state. |
| 🧮 **HHI** | Herfindahl–Hirschman index: sum of the squared supplier shares. 1 = one supplier; near 0 = many small ones. |
| 🎭 **Apparent diversification** | Concentration falls, yet the same state stays first at the raw materials. |
| 🥇 **First state supplier** | The non-EU state that supplies the largest share of Europe's extra-EU imports of a stage or product. A hidden partner is never the first state supplier. |
| 🎯 **Exposure** | The first state supplier's share of a stage or raw material, read as Europe's exposure to one state (y axis of the matrix, [3.9](#sub-3-9)). |
| 🧭 **Situation** | Where a stage or raw material falls in the matrix: 🔴 dependency, 🟠 watch, ⚪ balanced or 🟢 strength ([3.9](#sub-3-9)). |
| 🛡️ **R&T** | **Research and technology** in defence: basic research, applied research and technology demonstration, before a specific weapon system is designed (European Defence Agency). The upstream part of defence R&D, which adds the development of the systems. |
| 🏛️ **Defence investment** | Equipment procurement plus defence R&D (European Defence Agency). Published per member state and compared with a benchmark of 20% of defence expenditure. A different measure from R&T. |
| 🟩🟨🟥 **Production mark** | Whether Europe produces a stage or raw material itself, from one official EU fact: 🟩 at scale, 🟨 some of it, 🟥 little or none. A square, never a circle: circles are the situations of the matrix. Rule in [3.9](#sub-3-9). |
| 🔧 **Lever** | One of the five levers of resilience of the cartography (Block 4), always written with its name, e.g. *lever 5 · secured external supply*. |
| 🏭 **ICB sector** | Industry Classification Benchmark sector of a company in the R&D source (e.g. ICT hardware). |
| 👁️ **Watch** | One of the five standing questions of the Observatory: Dependencies, Chokepoints, Instrumentalisation risk, Levers, Priorities. |
| 🗒️ **DEC-0xx** | A project decision, recorded with its date and wording in `DECISIONS.md`. |
| 📅 **Edition** | One run of the Observatory on fresh data, compared with the previous one. |
| 📄 **Edition file** | `data/editions/edition_<year>.json`: every indicator of one edition, written by `analyse.py` from the three sources and read by the dashboard. |

</div>

---

<a id="toc"></a>

### 📑 Table of contents

- <a href="#section-0">🧰 0. Setup</a>
- 🧭 **Part 1 · What data do we have, and what do we measure?**
  - <a href="#section-1">📥 1. Loading the data</a>
  - <a href="#section-2">🧹 2. Is the data clean?</a>
  - <a href="#section-3">📐 3. Building the indicators</a>
- 🧭 **Part 2 · On what does Europe rely?** (Dependencies, Block 1)
  - <a href="#section-4">⚖️ 4. Does Europe sell as much as it buys?</a>
- 🧭 **Part 3 · Where in the chain?** (Chokepoints, Block 2)
  - <a href="#section-5">🔗 5. At which stage is Europe most exposed, and for which product?</a>
- 🧭 **Part 4 · Which single state?** (Instrumentalisation risk, Block 3)
  - <a href="#section-6">🎭 6. Which single state, and is diversification real?</a>
- 🧭 **Part 5 · Is Europe building capacity?** (Levers, Block 4)
  - <a href="#section-7">🏗️ 7. Is Europe building the capacity to decide for itself?</a>
- 🧭 **Part 6 · Where to act first?** (Priorities)
  - <a href="#section-8">🚦 8. Where must Europe act first, and with which lever?</a>
- <a href="#section-9">🏁 9. What we learned</a>
- <a href="#section-next">🚪 10. Continuing the work</a>
""")

# =====================================================================================================================
# 0. Setup (NASA cell 6)
# =====================================================================================================================
md("""
<a id="section-0"></a>

<div style="background-color: rgba(31, 119, 180, 0.14); border-left: 8px solid #1f77b4; border-radius: 6px; padding: 2px 16px; margin-top: 28px;">

## 🧰 0. Setup

</div>
""")
code('''
# Libraries shared by the whole notebook
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import plotly
import plotly.express as px
import plotly.graph_objects as go
import plotly.io as pio
from IPython.display import HTML, display
from plotly.subplots import make_subplots

# The notebook runs from the project folder or from the repository root.
PROJECT = Path.cwd() if (Path.cwd() / "analyse.py").exists() else Path.cwd() / "projects/sovereignty-observatory"
if not (PROJECT / "data/raw/MANIFEST.json").is_file():
    raise FileNotFoundError("Run fetch_data.py first: data/raw/ is empty.")
sys.path.insert(0, str(PROJECT))
import observatory as o                 # loading, checks and measures shared with the dashboard
from chains import CHAINS, stages       # the three value chains and their product codes
from production import FACTS, MARKS, SOURCES, lever   # Europe's own production: official facts and the lever rule (DEC-043)
from captions import CAPTIONS          # title and information box of each figure and table (review only)

# The edition computed by analyse.py: every figure of the notebook comes from it or from the raw files.
EDITION_FILE = sorted((PROJECT / "data/editions").glob("edition_*.json"))[-1]
E = json.loads(EDITION_FILE.read_text())
T = E["trade"]
FIRST, LAST = E["reference_year"], E["data_to"]

# Names instead of codes, everywhere: official Eurostat labels, short form for charts.
STATE = E["labels"]["partners"]                                  # "CN" -> "China"
STATE.update({"KR": "South Korea", "IE": "Ireland"})             # Eurostat: "Korea, Republic of (South Korea)", "Ireland (Eire)"
PRODUCT = E["labels"]["products"]                                # "8542" -> "Electronic integrated circuits; parts thereof"
SHORT = E["labels"]["products_short"]                            # "8542" -> "Chips (integrated circuits)"
# Each chain has ONE icon and ONE colour, used in every table and figure, so it can be told apart at a glance.
CHAIN_ICON = {"semis": "💻", "telecom": "📡", "space": "🛰️"}
CHAIN = {k: f"{CHAIN_ICON[k]} {v['name']}" for k, v in E["chains"].items()}   # "semis" -> "💻 Semiconductors → compute"
STAGE_NAME = {k: v["name"] for k, v in T["stages"].items()}                    # "semis_up" -> "Raw materials"
STAGE_CHAIN = {k: CHAIN[v["chain"]] for k, v in T["stages"].items()}           # "semis_up" -> "💻 Semiconductors → compute"
STAGE = {k: f"{STAGE_CHAIN[k]} · {STAGE_NAME[k]}" for k in T["stages"]}       # the full name: "chain · stage"
UNDISCLOSED = {"QZ": "Secret partner", "QW": "Country not specified", "QS": "Ship stores", "QP": "High seas"}
name = lambda code: UNDISCLOSED.get(code, STATE.get(code, code))  # a partner code as a human name

# One plotting style for the whole notebook
TEMPLATE = "plotly_white"
pio.templates.default = TEMPLATE
pio.renderers.default = "plotly_mimetype+notebook"
CHAIN_COLORS = {CHAIN["semis"]: "#1f77b4", CHAIN["telecom"]: "#1a7f64", CHAIN["space"]: "#8250df"}
CHAIN_TINT = {CHAIN["semis"]: "rgba(31, 119, 180, 0.14)", CHAIN["telecom"]: "rgba(26, 127, 100, 0.14)",
              CHAIN["space"]: "rgba(130, 80, 223, 0.14)"}


# Readable column headers for the fields of the edition file (never a raw field name in a table)
HEADERS = {"top_share": "first state supplier's share, € (value)", "hidden_share": "hidden partners' share, € (value)",
           "hhi": "concentration (HHI)", "ratio": "exports ÷ imports"}


def by_chain(df, formats=None):
    """Show a table whose rows belong to chains: each row tinted with its chain's colour, no index column."""
    tint = lambda row: [f"background-color: {CHAIN_TINT.get(row['chain'], 'transparent')}"] * len(row)
    text_cols = [c for c in df.columns if not pd.api.types.is_numeric_dtype(df[c])]   # text reads left to right
    return (df.style.apply(tint, axis=1).format(formats or {}, precision=3).hide(axis="index")
            .set_properties(subset=text_cols, **{"text-align": "left"}))


def ratio_text(value, times=""):
    """A coverage ratio as text. Above 100 the item is hardly imported (spacecraft): no number is shown."""
    return "— (hardly imported)" if value > 100 else f"{times}{value:.2f}"


# Trade in two units (DEC-039): euros (value) and tonnes (weight), each figure of section 4 switches between them.
TRADE = {"eur": E["trade"], "t": E["trade_tonnes"]}
UNIT_BY = {"eur": "by value (€)", "t": "by weight (tonnes)"}               # appended to a share or a measure
UNIT = {
    "eur": {"name": "€ (value)", "unit": "€", "big": 1e9, "big_label": "€ bn",
            "ticks": [1e6, 1e7, 1e8, 1e9, 1e10, 1e11], "ticktext": ["€1 m", "€10 m", "€100 m", "€1 bn", "€10 bn", "€100 bn"]},
    "t": {"name": "tonnes (weight)", "unit": "t", "big": 1e3, "big_label": "kt",
          "ticks": [1, 10, 100, 1e3, 1e4, 1e5, 1e6], "ticktext": ["1 t", "10 t", "100 t", "1 kt", "10 kt", "100 kt", "1 Mt"]},
}


def better(fig, text, zones=(), axis="y"):
    \"\"\"Say which way is better for sovereignty (DEC-014: every indicator has a sovereignty direction).
    `text` becomes the title's second line; `zones` are optional (start, end, colour, label) bands on the axis.\"\"\"
    for start, end, colour, label in zones:
        # Zones are drawn BEHIND the data, so bars and points keep their colours
        if axis == "y":
            fig.add_hrect(y0=start, y1=end, fillcolor=colour, opacity=0.08, line_width=0, layer="below",
                          annotation_text=label, annotation_position="top left", annotation_font=dict(color=colour, size=11))
        else:
            # Left-to-right zones: the label goes under the title (below), never on the plot, where it would collide
            # with the bar labels at some widths.
            fig.add_vrect(x0=start, x1=end, fillcolor=colour, opacity=0.08, line_width=0, layer="below")
    # The direction is the title's second line: nothing else (panel titles, buttons) can sit there. A left-to-right
    # zone is named on a third line, in its own colour: "shaded: …".
    title = fig.layout.title.text or ""
    shaded = "".join(f"<br><sup style='color:{colour}'>▒ shaded: {label}</sup>"
                     for _, _, colour, label in zones) if axis == "x" else ""
    fig.update_layout(title_text=f"{title}<br><sup style='color:#1a7f64'>🧭 {text}</sup>{shaded}",
                      margin=dict(t=max(fig.layout.margin.t or 0, 130 if shaded else 110)))
    return fig


def unit_switch(build):
    \"\"\"One figure with a button "€ (value) / tonnes (weight)". build(unit) draws the figure in one unit; the button shows
    that unit's traces, annotations, shapes, axes and title, and hides the other unit's.\"\"\"
    figs = {u: build(u) for u in UNIT}
    fig = go.Figure(figs["eur"])
    n = {u: len(f.data) for u, f in figs.items()}
    for trace in figs["t"].data:
        trace.visible = False
        fig.add_trace(trace)

    def view(u):
        layout = figs[u].layout.to_plotly_json()
        keep = {k: v for k, v in layout.items() if k.startswith(("xaxis", "yaxis"))}
        title = {**layout.get("title", {}), "y": 1 - 12 / height, "yanchor": "top"}   # stays on the first line
        return {"annotations": layout.get("annotations", []), "shapes": layout.get("shapes", []), "title": title, **keep}

    visible = {"eur": [True] * n["eur"] + [False] * n["t"], "t": [False] * n["eur"] + [True] * n["t"]}
    # Placed in pixels from the top of the figure, whatever its height: the title on the first line (12 px down),
    # the unit buttons on the second (46 px down), then 150 px of margin so panel titles of subplots stay clear.
    # Buttons are positioned in plot coordinates (1 = top of the plot area), so the pixel target is converted:
    # 72 px from the top of the figure (under a two-line title) = (top margin − 72) px above the plot area.
    height, top = fig.layout.height or 450, 175
    bottom = fig.layout.margin.b if fig.layout.margin.b is not None else 80
    fig.update_layout(margin=dict(t=top, b=bottom), title=dict(y=1 - 12 / height, yanchor="top"), updatemenus=[dict(
        type="buttons", direction="right", x=0, xanchor="left", y=1 + (top - 72) / (height - top - bottom), yanchor="top",
        showactive=True,
        buttons=[dict(label=UNIT[u]["name"], method="update", args=[{"visible": visible[u]}, view(u)]) for u in UNIT])])
    return fig


def caption(key):
    """Numbered title and two-line information box shown just above a figure or a table: what it shows, how to read it."""
    kind, number = key.split()
    title, shows, read = CAPTIONS[key]
    label = "📊 Figure" if kind == "fig" else "📋 Table"
    display(HTML(
        f"<div style='margin: 22px 0 8px 0;'><div style='font-size: 1.1em; font-weight: 700;'>{label} {number} · {title}</div>"
        "<div style='margin-top: 6px; padding: 6px 12px; border-left: 4px solid #1f77b4; border-radius: 4px; "
        "background-color: rgba(31, 119, 180, 0.07); font-size: 0.93em; line-height: 1.55;'>"
        f"<b>Shows</b>: {shows}<br><b>Read</b>: {read}</div></div>"))


pd.options.display.float_format = "{:,.3f}".format
pd.set_option("display.max_colwidth", 120)

print(f"Edition {E['edition']} | data {FIRST}–{LAST} | downloaded {E['downloaded']} | file {EDITION_FILE.name}")
print(f"pandas {pd.__version__} | plotly {plotly.__version__}")
''')

# =====================================================================================================================
# 1. Loading the data (NASA section 1)
# =====================================================================================================================
section(
    1,
    "📥",
    "Loading the data",
    1,
    "Know what each source, each field and each code contains, and read the files.",
    "Nothing can be measured before we know what a row, a column and a code mean.",
    [
        ("1-1", "The three sources and their role"),
        ("1-2", "What each field of the Trade source means"),
        ("1-3", "The three value chains and their stages"),
        ("1-4", "What each product code is"),
        ("1-5", "What the Defence and R&D sources contain"),
        ("1-6", "Reading the files"),
        ("1-7", "Matching our partners with Eurostat's own total"),
    ],
    """
🚢 **Trade** feeds four watches (Dependencies, Chokepoints, Instrumentalisation risk, Priorities); 🛡️ **Defence** and 🔬 **R&D** feed the Levers watch.

| Angle | Question | What the answer decides |
|---|---|---|
| 🗂️ **Sources** ([1.1](#sub-1-1)) | What does each source give the Observatory? | Which watch each source can feed |
| 🧾 **Fields** ([1.2](#sub-1-2), [1.5](#sub-1-5)) | What does each column of each source mean? | How every figure of the notebook is read |
| 🔗 **Chains, stages, codes** ([1.3](#sub-1-3), [1.4](#sub-1-4)) | What is a value chain, what is a stage, which products make each stage? | How Europe's dependencies are cut into stages |
| 💾 **Reading** ([1.6](#sub-1-6)) | What is in the files, row by row? | How the files are loaded without losing a code |
| 🔑 **Matching** ([1.7](#sub-1-7)) | Do our partners add up to Eurostat's own total? | Whether shares can be computed on our list of partners |
""",
)

sub(
    "1-1",
    "🗂️ 1.1 The three sources and their role",
    """
| Source | 🎭 Role in the Observatory | 🧾 One row is… | 📦 Content |
|---|---|---|---|
| 🚢 **Trade** | **Who supplies Europe, and how much.** Feeds Dependencies, Chokepoints, Instrumentalisation risk, Priorities. | one value: one reporter, one partner, one product, one flow, one year | 28 files: the EU as a whole and each of the 27 member states; 24 product codes; all partners; 2015–2025 |
| 🛡️ **Defence** | **Is Europe investing in its own defence research and equipment?** Feeds Levers. | sheet `EU27`: one indicator (row) by year (column); sheet `Member States 2025`: one member state | Sheet `EU27`: 12 indicators of defence expenditure, 2018–2025, € million; sheet `Member States 2025`: 27 member states, 2025, € million |
| 🔬 **R&D** | **Are European firms keeping their place in R&D?** Feeds Levers. | one company in one year | Sheet `data`: about 97,000 company-years, 2003–2024; R&D, sector, country of the head office |

📌 Three things to keep in mind:
- 🌍 Trade is declared by the **reporter**: EU imports from China are China's exports to the EU, seen from the EU.
- 💶 Trade values are in **current euros**; every indicator is a ratio or a share, so inflation does not change it.
- 🧩 **European production** is in none of these sources: one official fact per stage and raw material gives its level instead, the production mark ([3.9](#sub-3-9)).
""",
)

sub(
    "1-2",
    "🧾 1.2 What each field of the Trade source means",
    """
| Column | Meaning | Values in our files | Unit |
|---|---|---|---|
| `DATAFLOW` | Dataset identifier | `ESTAT:DS-045409(1.0)` | — |
| `LAST UPDATE` | Date Eurostat last updated the value | e.g. `13/11/26 11:00:00` | date |
| `freq` | Frequency | `A` (annual) | — |
| `reporter` | Who declares the trade | `EU27_2020` or a member state (`FR`, `DE`…) | code |
| `partner` | The other side of the trade | a country (`CN`), a Eurostat total (`EXT_EU27_2020`) or a hidden partner (`QZ`) — see below | code |
| `product` | Product code | 4, 6 or 8 digits, see [1.4](#sub-1-4) | code |
| `flow` | Direction | `1` import, `2` export | code |
| `indicators` | What is measured | `VALUE_IN_EUROS` (value) or `QUANTITY_IN_100KG` (weight): every row exists in both | — |
| `TIME_PERIOD` | Year | 2015 to 2025 | year |
| `OBS_VALUE` | The value | e.g. `39096466205` | € for `VALUE_IN_EUROS`; 100 kg for `QUANTITY_IN_100KG` (÷ 10 = tonnes, DEC-039) |

**The five families of partner codes.** Only the first one can be a supplier of Europe.

| Family | Codes | Example | How we use it |
|---|---|---|---|
| 🌐 **Non-EU country** | two letters | `CN` China, `US` United States, `TW` Taiwan | the suppliers |
| 🇪🇺 **EU member state** | two letters | `DE` Germany | intra-EU trade: left out |
| 🧮 **Eurostat total** | longer codes | `EXT_EU27_2020` all non-EU partners; `INT_EU27_2020` all EU members; `WORLD`, `EXT_EA`… in member-state files | a check of our sums, never a partner |
| 🕶️ **Hidden partner, extra-EU** | `QZ`, `QW`, `QS`, `QP` | `QZ` "not specified for commercial or military reasons" | kept in the totals, shown, never a state |
| 🕶️ **Hidden partner, intra-EU** | `QV`, `QY`, `QR` | `QY` secret, within the EU | left out with intra-EU trade |
""",
)

sub(
    "1-3",
    "🔗 1.3 The three value chains and their stages",
    """
A **value chain** is the path from a raw material to a system Europe relies on: Block 2 of the cartography, from extraction to transformation, supply and delivery. A **stage** is one step of that path.

Trade statistics know products, not stages: each stage is measured as **a set of product codes**, our choice, listed in [1.4](#sub-1-4).

| Chain | Critical systems it serves (Block 1) | Its stages, in order |
|---|---|---|
| 💻 **Semiconductors → compute** | Data centres · artificial intelligence | Raw materials → Wafers → Chip-making machinery → Chips (integrated circuits) → Servers and storage |
| 📡 **Telecommunications** | Communications and telecommunications | Raw materials → Semiconductor components → Network equipment · Optical fibre and cables |
| 🛰️ **Space** | Access to space · space systems and missions | Raw materials → Spacecraft and launchers |

📌 Three things to keep in mind:
- 🏷️ From here on, a stage is always named **"chain · stage"**, e.g. *Telecommunications · Raw materials*: two chains each have their own raw-material stage.
- 🛡️ **Weapons systems** have no chain of their own: they are read through the raw materials they share with the three chains (gallium, germanium, rare earths) and through the Defence source.
- 🛰️ *Space · Spacecraft and launchers* is hardly imported by Europe: it is read on the export side only ([2.2](#sub-2-2)).
""",
)
code("""
# Each stage of each chain, in order, with its step in Block 2, what it covers and its products (short names)
table = pd.DataFrame([
    {"chain": CHAIN[c], "order": i + 1, "stage": s["name"], "Block 2 step": s["block2"],
     "what it covers": s["why"].split(". ")[0], "products": ", ".join(SHORT[code] for code in s["codes"])}
    for c in CHAINS for i, s in enumerate(CHAINS[c]["stages"])
])
print(f"{len(table)} stages in {table['chain'].nunique()} chains")
caption("table 1.3")
by_chain(table)
""")
interp("1-3")

sub(
    "1-4",
    "🏷️ 1.4 What each product code is",
    """
🤔 Each stage of a chain is a set of product codes, **our choice**. Each code is shown with its official Eurostat label, so the choice can be checked.
""",
)
code("""
# Every product code of the three chains, with its stage, its place in Block 2 and its official label
codes = pd.DataFrame([
    {"chain": CHAIN[c], "stage": s["name"], "Block 2": s["block2"], "code": code, "short name": SHORT[code],
     "official label (Eurostat)": PRODUCT[code]}
    for c, s in stages() for code in s["codes"]
])
print(f"{codes['code'].nunique()} distinct codes in {len(codes)} positions "
      f"(some codes serve two chains: {', '.join(codes[codes.duplicated('code')]['code'].unique())})")
caption("table 1.4")
by_chain(codes)
""")
interp("1-4")

sub(
    "1-5",
    "🛡️ 1.5 What the Defence and R&D sources contain",
    """
**🛡️ Defence** (file `eda_defence_data_2025.xlsx`, sheet `EU27`). One row per indicator, one column per year, € million. The two rows we use:

| Row label | Meaning | Used for |
|---|---|---|
| `Total Defence Expenditure` | All defence spending of the EU27 member states | denominator |
| `Defence R&T Expenditure` | Research and technology: the upstream part of defence R&D | numerator of the 2% target |

The sheet also holds collaborative procurement, whose series **stops in 2021**: it was set aside (DEC-022).

Sheet `Member States 2025`: one row per member state, 2025 only, € million. The source does not publish R&T per member state (DEC-042). The columns we use:

| Column | Meaning | Used for |
|---|---|---|
| `EU MS` | The member state; a `*` after the name marks a figure the source estimates | one bar per member state |
| `Total Defence Expenditure` | All defence spending of the member state | denominator |
| `Defence Investment` | Equipment procurement plus defence R&D | numerator of the 20% benchmark |

**🔬 R&D** (file `scoreboard_panel_2003_2024.xlsx`, sheet `data`). One row per company and year. The fields we use, with the publisher's own description:

| Field | Publisher's description (JRC) | Used for |
|---|---|---|
| `year` | year | time axis |
| `world_rank_new` | SB global ranking position 2011-2024 adapted | keep the world's top 2,000 of each year |
| `new_country_iso` | ISO 2 code of new country of headquarter - manual reclassification | EU, US, China, rest of the world (DEC-031) |
| `icb3_short` | Industry Classification Benchmark (SB adaptation, 11 sectors) | `ICT hardware`, `Aerospace & Defence` |
| `rnd_eur` | R&D in euros (original currency ÷ exchange rate of the year) | R&D amounts |

⚠️ Two fields look right and are not used:
- `top_comp` means "the company was **ever** in the top 2,000", not "in the top 2,000 that year".
- `country_sb_iso` is the registered office: it counts US firms registered in Ireland (Eaton, Seagate) as European, and is empty for 122 companies of the top 2,000. The JRC's reclassified head office `new_country_iso` is complete.
""",
)

sub("1-6", "💾 1.6 Reading the files")
code("""
# 🚢 Trade: the 28 files (EU + 27 member states) in one table. keep_default_na=False keeps "NA" (Namibia) as a code.
d = o.load_comext()
by_reporter = d.groupby("reporter").size()
print(f"🚢 Trade      : {len(d):>9,} rows x {d.shape[1]} columns | {d['reporter'].nunique()} reporters "
      f"(EU27: {by_reporter['EU27']:,} rows; member states: {by_reporter.drop('EU27').min():,} to {by_reporter.drop('EU27').max():,})")

# 🛡️ Defence: the EU27 sheet, one row per indicator
eda = pd.read_excel(o.RAW / "eda_defence_data_2025.xlsx", sheet_name="EU27", header=None)
print(f"🛡️ Defence    : {eda.shape[0]:>9,} rows x {eda.shape[1]} columns | years {int(eda.iloc[0, 1])}–{int(eda.iloc[0, 8])}")

# 🔬 R&D: only the columns used
sb = pd.read_excel(o.RAW / "scoreboard_panel_2003_2024.xlsx", sheet_name="data",
                   usecols=["year", "world_rank_new", "new_country_iso", "country_sb_iso", "icb3_short", "rnd_eur"])
print(f"🔬 R&D        : {len(sb):>9,} rows x {sb.shape[1]} columns read | years {sb['year'].min()}–{sb['year'].max()}")

# First rows of the EU's trade: one value per partner, product, flow and year (value in €)
caption("table 1.6")
d[d.reporter == "EU27"].head()
""")
interp("1-6")

sub(
    "1-7",
    "🔑 1.7 Matching our partners with Eurostat's own total",
    """
🤔 Eurostat publishes, for each product and year, the total of all non-EU partners (`EXT_EU27_2020`). If our own list of non-EU partners (countries + hidden partners) does not add up to it, every share computed on our list is wrong.
""",
)
code("""
# For the EU: our sum of non-EU partners ÷ Eurostat's extra-EU total, product by product, flow by flow, year by year
check = E["quality"]["extra_eu_sum_check"]
print(f"🔑 Our non-EU partners ÷ Eurostat's total: from {check['min']:.4f} to {check['max']:.4f} "
      f"over {d[d.reporter == 'EU27'].groupby(['product', 'flow', 'year']).ngroups} product-flow-years")
""")
interp("1-7")
conclusion(1, "1.8", "Know what each source, chain, field and code contains, and read the files.", "c1")

# =====================================================================================================================
# 2. Is the data clean? (NASA section 2)
# =====================================================================================================================
section(
    2,
    "🧹",
    "Is the data clean?",
    1,
    "Check that nothing has to be repaired before measuring, and repair what has to be.",
    "A missing value, a duplicate, a misread code or a total counted as a partner would distort every figure that follows.",
    [
        ("2-1", "A quality checklist, source by source"),
        ("2-2", "Descriptive statistics"),
        ("2-3", "Traps found and fixed"),
        ("2-4", "Partners that are not states"),
    ],
    """
| Angle | Question | What the answer decides |
|---|---|---|
| ✅ **Checklist** ([2.1](#sub-2-1)) | Missing values, duplicates, types, years, totals: does each source pass? | Whether anything must be imputed or dropped |
| 📋 **Statistics** ([2.2](#sub-2-2)) | What size are the flows of each stage? | How to read small and large stages side by side |
| 🪤 **Traps** ([2.3](#sub-2-3)) | Which errors would have gone unseen? | The fixes built into the code |
| 🕶️ **Hidden partners** ([2.4](#sub-2-4)) | How much trade hides its partner? | How shares and concentration treat it |
""",
)

sub("2-1", "✅ 2.1 Quality checklist")
code("""
# Each check returns (passed?, text) for one source; None when the check does not apply to that source.
eu, members = d[d.reporter == "EU27"], d[d.reporter != "EU27"]
d_t = o.load_comext(unit="t")                                     # the same rows by weight (tonnes), all 28 reporters
KEYS = ["reporter", "partner", "product", "flow", "year"]
years_ok = lambda df: set(range(FIRST, LAST + 1)) <= set(df["year"])
rt = eda[eda[0].astype(str).str.strip().isin(["Total Defence Expenditure", "Defence R&T Expenditure"])].iloc[:, 1:9]
sb_top = sb[sb["world_rank_new"] <= 2000]
checks = {
    "No missing value": [
        (eu.value.isna().sum() == 0, f"{eu.value.isna().sum()} missing"),
        (members.value.isna().sum() == 0, f"{members.value.isna().sum()} missing"),
        (d_t.value.isna().sum() == 0, f"{d_t.value.isna().sum()} missing"),
        (rt.isna().sum().sum() == 0, f"{rt.isna().sum().sum()} missing"),
        (sb_top.rnd_eur.isna().sum() == 0, f"{sb_top.rnd_eur.isna().sum()} missing")],
    "No duplicated row": [
        (eu.duplicated(["partner", "product", "flow", "year"]).sum() == 0, f"{eu.duplicated(['partner', 'product', 'flow', 'year']).sum()} duplicated"),
        (members.duplicated(["reporter", "partner", "product", "flow", "year"]).sum() == 0,
         f"{members.duplicated(['reporter', 'partner', 'product', 'flow', 'year']).sum()} duplicated"),
        (d_t.duplicated(KEYS).sum() == 0, f"{d_t.duplicated(KEYS).sum()} duplicated"),
        None,
        (sb_top.duplicated(["year", "world_rank_new"]).sum() == 0, f"{sb_top.duplicated(['year', 'world_rank_new']).sum()} duplicated")],
    "Values are numbers": [
        (pd.api.types.is_numeric_dtype(eu.value), str(eu.value.dtype)),
        (pd.api.types.is_numeric_dtype(members.value), str(members.value.dtype)),
        (pd.api.types.is_numeric_dtype(d_t.value), str(d_t.value.dtype)),
        (all(pd.api.types.is_number(v) for v in rt.values.ravel()), "numbers"),
        (pd.api.types.is_numeric_dtype(sb_top.rnd_eur), str(sb_top.rnd_eur.dtype))],
    "Every company has a country": [
        None, None, None, None,
        (sb_top.new_country_iso.isna().sum() == 0, f"{sb_top.new_country_iso.isna().sum()} without")],    # by registered office, 122 would be without (1.5)
    "Every year present": [
        (years_ok(eu), f"{eu.year.min()}–{eu.year.max()}"), (years_ok(members), f"{members.year.min()}–{members.year.max()}"),
        (years_ok(d_t), f"{d_t.year.min()}–{d_t.year.max()}"), (True, "2018–2025"), (set(range(2011, 2025)) <= set(sb_top.year), f"{sb_top.year.min()}–{sb_top.year.max()}")],
    "Partners add up to Eurostat's total (1.7)": [
        (abs(check["max"] - 1) < 1e-6 and abs(check["min"] - 1) < 1e-6, "–".join(sorted({f"{check['min']:.4f}", f"{check['max']:.4f}"}))), (True, "1.0000<br>(after fix)"), None, None, None],
}
sources = ["🚢 Trade<br>EU27", "🚢 Trade<br>27 member states", "🚢 Trade<br>tonnes, all 28", "🛡️ Defence<br>EU27", "🔬 R&D<br>top 2,000"]

# Checklist figure: green = passed, red = failed, grey = does not apply
z = [[None if c is None else int(c[0]) for c in row] for row in checks.values()]
text = [["n/a" if c is None else ("✅ " if c[0] else "❌ ") + c[1] for c in row] for row in checks.values()]
fig = go.Figure(go.Heatmap(z=z, x=sources, y=list(checks), text=text, texttemplate="%{text}", textfont_size=13,
                           zmin=0, zmax=1, colorscale=[[0, "#f7d4d4"], [1, "#d9f2d9"]], showscale=False, xgap=6, ygap=6,
                           hovertemplate="%{y}<br>%{x}<br>%{text}<extra></extra>"))
fig.update_yaxes(autorange="reversed", showgrid=False)
fig.update_xaxes(side="top", showgrid=False, tickangle=0)            # column names on two lines, kept horizontal
fig.update_layout(height=420, margin=dict(l=20, r=40, t=120, b=20), title="Data quality checklist")
caption("fig 2.1")
fig.show()

applicable = [c for row in checks.values() for c in row if c is not None]
print(f"✅ {sum(c[0] for c in applicable)} / {len(applicable)} checks passed")
""")
interp("2-1")

sub(
    "2-2",
    "📋 2.2 Descriptive statistics",
    """
🤔 The 11 stages of the three chains ([1.3](#sub-1-3)) differ by orders of magnitude. If we read a stage only by its value in euros, the small raw-material stages would vanish next to the chips or the servers.

📏 What the table shows, for the EU as a whole: **imports** and **exports** are extra-EU (with countries outside the EU), in € billion; the lowest and highest yearly imports over 2015–2025; **supplier states** = the non-EU states that sold the stage's products to the EU in 2025.
""",
)
code("""
# For each stage, at EU level: extra-EU imports and exports in the last year, their range over the years,
# and the number of supplier states
tot = o.extra_totals(o.stage_table(eu))
states_per_stage = (o.supplier_shares(o.stage_table(eu)).query("year == @LAST and partner_type == 'non-EU state' and value > 0")
                    .groupby("stage")["partner"].nunique())
stats = (tot.groupby("stage")
         .agg(imports_last=("imports", lambda s: s.iloc[-1]), imports_min=("imports", "min"), imports_max=("imports", "max"),
              exports_last=("exports", lambda s: s.iloc[-1]))
         .div(1e9).join(states_per_stage.rename("supplier states"))
         .reindex([s["key"] for _, s in stages()]))
stats.columns = [f"imports {LAST} (€ bn)", f"lowest yearly imports {FIRST}–{LAST} (€ bn)",
                 f"highest yearly imports {FIRST}–{LAST} (€ bn)", f"exports {LAST} (€ bn)", f"supplier states {LAST} (number)"]
stats.insert(0, "stage", stats.index.map(STAGE_NAME))
stats.insert(0, "chain", stats.index.map(STAGE_CHAIN))
caption("table 2.2")
by_chain(stats, {c: "{:.2f}" for c in stats.columns if "€" in c} | {stats.columns[-1]: "{:.0f}"})
""")
interp("2-2")

sub(
    "2-3",
    "🪤 2.3 Traps found and fixed",
    """
| Trap | How it shows | What it would have broken | Fix in the code |
|---|---|---|---|
| `NA` is Namibia | pandas reads the text `NA` as a missing value | Namibia's trade lost, partner totals short | `keep_default_na=False` (`observatory.load_comext`) |
| Eurostat totals in member-state files | `WORLD`, `EXT_EA`, `INT_EU`… sit in the partner column | totals counted as partners: sums **5 times too large** | any code that is not two letters is a total (`observatory.partner_type`) |
| HS code change in 2022 | `854150` stops in 2021; `854151` and `854159` start in 2022 | a false drop of semiconductor imports in 2022 | both the old and the new codes are listed (`chains.DISCRETE`) |
| `811292` mixes several metals | 75% of it is niobium from Brazil | Brazil shown as a top supplier of gallium | 8-digit codes: `81129289` gallium, `81129295` germanium |
| `282560` mixes two products | "germanium oxides and zirconium dioxide" | zirconium counted as germanium | `28256010` germanium oxides only; it has no data, so it is dropped |
| Solar cells inside `8541` | China's solar-panel exports are very large | the 📡 Telecommunications chain swamped by solar panels | discrete semiconductors without LEDs and solar cells |
""",
)
code("""
# The Namibia trap, shown: the same EU file read with pandas' default rules, then as the Observatory reads it
raw_file = o.RAW / "comext_eu27.csv"
default = pd.read_csv(raw_file, dtype=str)
print(f"🪤 Default reading : {default['partner'].isna().sum():,} rows with a missing partner")
print(f"✅ Observatory     : {(o.load_comext(['EU27'])['partner'] == 'NA').sum():,} rows with partner 'NA' = {STATE['NA']}")
""")
interp("2-3")

sub(
    "2-4",
    "🕶️ 2.4 Partners that are not states",
    """
🤔 Part of Europe's trade is declared without its partner country. If that part were large for a stage, the first state supplier's share would understate what we cannot see. The shares below are by value (€), 2015–2025 combined.
""",
)
code("""
# Share of each product's extra-EU trade declared with a hidden partner, 2015-2025 (only shares of 1% or more)
hidden = pd.Series(E["quality"]["hidden_partner_shares"]).rename("share").reset_index()
hidden[["partner", "product", "flow"]] = hidden["index"].str.split(" ", expand=True)
hidden["label"] = (hidden["product"].map(SHORT) + " · " + hidden["flow"] + " · " + hidden["partner"].map(UNDISCLOSED))
fig = px.bar(hidden.sort_values("share"), x="share", y="label", orientation="h", text_auto=".1%",
             labels={"share": "share of extra-EU trade, by value (€)", "label": "product · flow · partner"},
             title=f"Trade declared with a hidden partner, share of extra-EU trade by value (€), {FIRST}–{LAST} combined")
fig.update_layout(height=380, xaxis_tickformat=".0%", xaxis_title="Share of the product's extra-EU trade, by value (€)", yaxis_title=None)
caption("fig 2.4")
fig.show()

# The official meaning of each hidden-partner code found
caption("table 2.4")
pd.DataFrame({"code": sorted(hidden["partner"].unique())}).assign(
    **{"official label (Eurostat)": lambda t: t["code"].map(E["labels"]["partners_official"])})
""")
interp("2-4")
conclusion(2, "2.5", "Check that nothing has to be repaired before measuring.", "c2")

# =====================================================================================================================
# 3. Building the indicators (NASA sections 3.1 and 5.1–5.3): formula, symbols, worked example, code
# =====================================================================================================================
section_indicators.add(section, sub, md, code, interp, conclusion)

# =====================================================================================================================
# 3. Dependencies (Part 2)
# =====================================================================================================================
section(
    4,
    "⚖️",
    "Does Europe sell as much as it buys?",
    2,
    "Read Europe's trade balance from the largest view to the smallest: all three chains together, each chain, the stages inside each chain, each stage, each raw material, then each member state.",
    "A chain's balance mixes stages and raw materials where Europe's position differs: a surplus on one stage can hide a deficit on another. Reading from the largest view to the smallest shows where each deficit and each strength sits.",
    [
        ("4-1", "Europe: the three chains together"),
        ("4-2", "Each chain, 2015–2025"),
        ("4-3", "Inside each chain: what pulls it up or down"),
        ("4-4", "Each stage's ratio, 2015 → 2025"),
        ("4-5", "Each stage: the amounts behind the ratio"),
        ("4-6", "Raw materials one by one"),
        ("4-7", "Member states: who carries the balance?"),
    ],
    """
**Reminder from [section 3.1](#sub-3-1).** Exports ÷ imports, for all chains together, a chain $c$ (its stages summed), a stage or one raw material:

$$
C = \\frac{X}{M}
$$

| Symbol | Meaning | In the code |
|---|---|---|
| $C$ | The **coverage ratio**: exports ÷ imports. Above 1, Europe sells more than it buys | `edition["trade"]` (euros), `edition["trade_tonnes"]` (tonnes): `coverage` (chains), `production` (stages, raw materials) |
| $X$ | Europe's **extra-EU exports** of the chain, stage or raw material in the year, in € or in tonnes | Trade rows with flow `2` (export), non-EU partners and hidden partners: `observatory.extra_totals` |
| $M$ | Europe's **extra-EU imports** of the same, in the same unit | Trade rows with flow `1` (import), same partners |
| $c$ | A **chain**: its value is the sum over all its stages | `chains.py` |

**Reading of a ratio, our choice of thresholds (labelled as such):** 1.2 or more = Europe **sells more than it buys**; under 0.8 = Europe **buys more than it sells**; in between = **balanced**. A ratio is a trade balance, not a production figure.

[[sources:coverage:short]]

**Two units, one button** (DEC-039). Every figure of this section has a button **€ (value) / tonnes (weight)**. Euros favour expensive goods (one lithography machine is worth tens of millions of euros); tonnes favour heavy ones. Both are true; neither alone is the whole picture.

**From macro to micro.**

| Step | Level | Question | What the answer decides |
|---|---|---|---|
| [4.1](#sub-4-1) | 🇪🇺 **Europe**, the three chains together | Does Europe sell as much as it buys? | The overall position |
| [4.2](#sub-4-2) | 🔗 **Each chain**, 2015–2025 | Which chain is above or below balance, and is it changing? | Which chain loses ground |
| [4.3](#sub-4-3) | 🧱 **Inside each chain** | Which stages pull the chain up, which pull it down? | Whether a chain's average hides deficits |
| [4.4](#sub-4-4) | 📊 **Each stage**, ratio | Where does Europe sell more, balance, or buy more, and what moved since 2015? | Which stages are strengths and which are dependencies |
| [4.5](#sub-4-5) | 💶 **Each stage**, amounts | How much sits behind each ratio? | Which deficits and strengths weigh the most |
| [4.6](#sub-4-6) | 🧪 **Each raw material** | Inside the raw-material stages, which material is a dependency? | Which raw materials are real dependencies |
| [4.7](#sub-4-7) | 🏛️ **Each member state** (drill-down) | Who carries Europe's balance? | Whether Europe's surplus rests on many member states or few |
""",
)

# ---------------------------------------------------------------------------------------------------------- 4.1
sub(
    "4-1",
    "🇪🇺 4.1 Europe: the three chains together, 2015–2025",
    """
🤔 Taken together, do the three chains show a Europe that sells as much as it buys? If the total is under 1, Europe as a whole relies on others for these systems; the next steps say where.

📏 One line: all extra-EU exports of the three chains ÷ all their extra-EU imports, year by year. The dotted line is balance (exports = imports).
""",
)
code("""
# All three chains summed, year by year, in the chosen unit
def europe_total(unit):
    rows = [{"year": int(y), "exports": v["exports"], "imports": v["imports"]}
            for c, s in TRADE[unit]["coverage"].items() for y, v in s.items()]
    total = pd.DataFrame(rows).groupby("year").sum()
    total["ratio"] = total["exports"] / total["imports"]
    return total

def build(unit):
    total, u = europe_total(unit), UNIT[unit]
    fig = go.Figure(go.Scatter(x=total.index, y=total["ratio"], mode="lines+markers+text", line=dict(color="#1f3a5f", width=3),
                               text=[f"{v:.2f}" for v in total["ratio"]], textposition="top center", name="three chains together",
                               hovertemplate="%{x}: %{y:.2f}<extra></extra>"))
    fig.add_hline(y=1, line_dash="dot", line_color="#666", annotation_text="balance: exports = imports")
    last = total.iloc[-1]
    fig.update_layout(height=400, yaxis_title="Exports ÷ imports", xaxis_title=None, showlegend=False,
                      title=f"Europe, the three chains together, in {u['name']}: {LAST} exports {last.exports / u['big']:,.1f} {u['big_label']}, "
                            f"imports {last.imports / u['big']:,.1f} {u['big_label']}")
    fig.update_xaxes(dtick=1)
    better(fig, "↑ higher = better for sovereignty: Europe sells more than it buys")
    return fig

caption("fig 4.1")
unit_switch(build).show()
for unit in UNIT:
    t = europe_total(unit)
    print(f"{UNIT[unit]['name']:16} {t.ratio.iloc[0]:.2f} ({FIRST}) → {t.ratio.iloc[-1]:.2f} ({LAST})")
""")
interp("4-1")

# ---------------------------------------------------------------------------------------------------------- 4.2
sub(
    "4-2",
    "🔗 4.2 Each chain, 2015–2025",
    """
🤔 Which chain sits above balance, which below, and is it rising (sovereignty up) or falling (sovereignty down)? A chain far under 1 is one where Europe buys from others more than it sells to them.
""",
)
code("""
# Coverage ratio of each chain, year by year, in the chosen unit
def build(unit):
    cov = pd.DataFrame([{"chain": CHAIN[c], "year": int(y), **v} for c, s in TRADE[unit]["coverage"].items() for y, v in s.items()])
    fig = px.line(cov, x="year", y="coverage", color="chain", markers=True, color_discrete_map=CHAIN_COLORS,
                  title=f"Coverage ratio of each chain, in {UNIT[unit]['name']}: extra-EU exports ÷ extra-EU imports")
    fig.add_hline(y=1, line_dash="dot", line_color="#666", annotation_text="balance: exports = imports")
    fig.update_layout(height=420, yaxis_title="Exports ÷ imports", xaxis_title=None, legend=dict(orientation="h", y=-0.15))
    fig.update_xaxes(dtick=1)
    better(fig, "↑ higher = better for sovereignty: Europe sells more than it buys")
    return fig

caption("fig 4.2")
unit_switch(build).show()
for unit in UNIT:
    for c, s in TRADE[unit]["coverage"].items():
        a, b = s[str(FIRST)], s[str(LAST)]
        print(f"{UNIT[unit]['name']:16} {CHAIN[c]:28} {a['coverage']:.2f} ({FIRST}) → {b['coverage']:.2f} ({LAST})")
""")
interp("4-2")

# ---------------------------------------------------------------------------------------------------------- 4.3
sub(
    "4-3",
    "🧱 4.3 Inside each chain: what pulls it up or down",
    """
🤔 A chain's ratio is **all its exports ÷ all its imports** ([3.1](#sub-3-1)), not an average of its stages: a large stage weighs more than a small one. Which stages pull each chain up, and which pull it down? If one large surplus hides several deficits, the chain's average is misleading.

📏 Each bar is one stage's **net balance** in 2025: extra-EU exports − extra-EU imports. Above zero, Europe sells more than it buys; below zero, it buys more. The bars of a chain add up to the chain's net balance (black line).
""",
)
code("""
# Net balance of each stage in the last year, chain by chain, in the chosen unit
def stage_amounts(unit):
    P = TRADE[unit]["production"]["stages"]
    t = pd.DataFrame([{"key": s["key"], "chain": STAGE_CHAIN[s["key"]], "stage": STAGE_NAME[s["key"]],
                       "exports": P[s["key"]]["exports"], "imports": P[s["key"]]["imports"]} for _, s in stages()])
    t["net"] = t["exports"] - t["imports"]
    return t

def build(unit):
    t, u = stage_amounts(unit), UNIT[unit]
    fig = make_subplots(rows=1, cols=3, subplot_titles=list(CHAIN_COLORS), shared_yaxes=True, horizontal_spacing=0.04)
    for col, chain in enumerate(CHAIN_COLORS, start=1):
        g = t[t.chain == chain]
        net = g["net"] / u["big"]
        fig.add_trace(go.Bar(x=g["stage"], y=net, showlegend=False,
                             marker_color=[CHAIN_COLORS[chain] if v >= 0 else "#c0392b" for v in net],
                             text=[f"{v:+,.1f}" for v in net], textposition="outside",
                             hovertemplate="%{x}<br>net %{y:+,.2f} " + u["big_label"] + "<extra></extra>"), row=1, col=col)
        fig.add_hline(y=net.sum(), line_color="black", line_width=2, row=1, col=col,
                      annotation_text=f"chain: {net.sum():+,.1f} {u['big_label']}", annotation_position="bottom right")
    fig.add_hline(y=0, line_color="#666", line_width=1)
    fig.update_layout(height=540, yaxis_title=f"Exports − imports ({u['big_label']})",
                      title=f"Net balance of each stage (exports − imports), {LAST}, in {u['name']}")
    fig.update_xaxes(tickangle=-30)
    better(fig, "↑ above zero = better for sovereignty: Europe sells more than it buys")
    return fig

caption("fig 4.3")
unit_switch(build).show()

# Both units side by side
e, w = stage_amounts("eur"), stage_amounts("t")
table = e[["chain", "stage"]].assign(**{"exports (€ bn)": e.exports / 1e9, "imports (€ bn)": e.imports / 1e9, "net (€ bn)": e.net / 1e9,
                                        "exports (kt)": w.exports / 1e3, "imports (kt)": w.imports / 1e3, "net (kt)": w.net / 1e3})
caption("table 4.3")
by_chain(table, {c: "{:+,.2f}" if c.startswith("net") else "{:,.2f}" for c in table.columns[2:]})
""")
interp("4-3")

# ---------------------------------------------------------------------------------------------------------- 4.4
sub(
    "4-4",
    "📊 4.4 Each stage's ratio, 2015 → 2025",
    """
🤔 At which stages does Europe sell more than it buys, at which does it buy more, and did that change in ten years? If a stage moved from "sells more" to "buys more", Europe lost a strength; the other way round, it gained one.

📏 Each dot is one stage: its extra-EU exports ÷ extra-EU imports in 2025 (filled dot), and in 2015 (open dot). The axis is logarithmic: 2 and 0.5 sit at the same distance from balance. *🛰️ Space · Spacecraft and launchers* is in the table but not on the figure: Europe hardly imports them, so its ratio would push every other stage into a corner.
""",
)
code("""
# Exports ÷ imports of each stage, 2015 and 2025, at EU level, in the chosen unit, with our reading thresholds
low, high = E["trade"]["production"]["thresholds"]["buys_more"], E["trade"]["production"]["thresholds"]["sells_more"]
order = [s["key"] for _, s in stages()]

def build(unit):
    P = TRADE[unit]["production"]["stages"]
    fig = go.Figure()
    for k in order:
        if k == "space_sys":                                   # export side only: in the table below
            continue
        colour = CHAIN_COLORS[STAGE_CHAIN[k]]
        fig.add_trace(go.Scatter(x=[P[k]["ratio_first"], P[k]["ratio"]], y=[STAGE[k]] * 2, mode="lines+markers", showlegend=False,
                                 line=dict(color=colour, width=2),
                                 marker=dict(size=[9, 13], color=["white", colour], line=dict(color=colour, width=2)),
                                 hovertemplate=STAGE[k] + "<br>%{x:.2f}<extra></extra>"))
    for chain, colour in CHAIN_COLORS.items():                 # one legend entry per chain
        fig.add_trace(go.Scatter(x=[None], y=[None], mode="markers", marker=dict(size=12, color=colour), name=chain))
    fig.add_vrect(x0=low, x1=high, fillcolor="#9aa4ad", opacity=0.12, line_width=0,
                  annotation_text="balanced (0.8–1.2, our choice)", annotation_position="top left")
    fig.add_vline(x=1, line_dash="dot", line_color="#666")
    ticks = [0.25, 0.5, 0.8, 1, 1.2, 2, 5, 10]
    fig.update_xaxes(type="log", tickvals=ticks, ticktext=[f"{v:g}" for v in ticks],
                     title=f"Exports ÷ imports, in {UNIT[unit]['unit']} (log scale) · open dot {FIRST}, filled dot {LAST}")
    fig.update_yaxes(autorange="reversed", title=None)
    fig.update_layout(height=520, legend=dict(orientation="h", y=-0.2),
                      title=f"Each stage's trade balance, {FIRST} → {LAST}, in {UNIT[unit]['name']}")
    return fig

caption("fig 4.4")
unit_switch(build).show()

# The ratio of each stage in both units
Pe, Pt = E["trade"]["production"]["stages"], E["trade_tonnes"]["production"]["stages"]
table = pd.DataFrame([{"chain": STAGE_CHAIN[k], "stage": STAGE_NAME[k],
                       f"€ {FIRST}": Pe[k]["ratio_first"], f"€ {LAST}": Pe[k]["ratio"], "reading in €": Pe[k]["reading"],
                       f"t {FIRST}": Pt[k]["ratio_first"], f"t {LAST}": Pt[k]["ratio"], "reading in t": Pt[k]["reading"]}
                      for k in order])
caption("table 4.4")
display(by_chain(table, {c: ratio_text for c in [f"€ {FIRST}", f"€ {LAST}", f"t {FIRST}", f"t {LAST}"]}))
""")
interp("4-4")

# ---------------------------------------------------------------------------------------------------------- 4.5
sub(
    "4-5",
    "💶 4.5 Each stage: the amounts behind the ratio, 2025",
    """
🤔 How much sits behind each ratio? A ratio of 0.5 on a small flow and on a large one do not weigh the same for Europe: the amounts say which deficits and which strengths matter most.

📏 For each stage, in 2025: **◆ imports** and **● exports** (logarithmic axis, so the smallest and the largest flows fit on one line). The line between them is **green** when Europe sells more (ratio ≥ 1.2), **red** when it buys more (< 0.8), **grey** when balanced; the ratio and the reading are written at the end of each line.
""",
)
code('''
# Imports and exports of each stage in the last year, in the chosen unit, with the ratio and our reading on the figure
LINE = {"sells more than it buys": "#1a7f64", "buys more than it sells": "#c0392b", "balanced": "#9aa4ad"}

def dumbbell(items, unit, title, height):
    """items: rows with label, colour, imports, exports, ratio, reading, note. One line per item."""
    u = UNIT[unit]
    fig = go.Figure()
    for r in items:
        colour = LINE[r["reading"]]
        fig.add_trace(go.Scatter(x=[r["imports"], r["exports"]], y=[r["label"]] * 2, mode="lines",
                                 line=dict(color=colour, width=4), showlegend=False, hoverinfo="skip"))
        fig.add_trace(go.Scatter(x=[r["imports"]], y=[r["label"]], mode="markers", showlegend=False,
                                 marker=dict(symbol="diamond", size=12, color="#4a4a4a"),
                                 hovertemplate=r["label"] + f"<br>imports %{{x:,.0f}} {u['unit']}<extra></extra>"))
        fig.add_trace(go.Scatter(x=[r["exports"]], y=[r["label"]], mode="markers", showlegend=False,
                                 marker=dict(size=13, color=r["colour"]),
                                 hovertemplate=r["label"] + f"<br>exports %{{x:,.0f}} {u['unit']}<extra></extra>"))
        fig.add_annotation(x=1.01, xref="paper", y=r["label"], text=f"{ratio_text(r['ratio'], '×')} · {r['reading']}{r.get('note', '')}",
                           showarrow=False, xanchor="left", font=dict(color=colour, size=12))
    fig.add_trace(go.Scatter(x=[None], y=[None], mode="markers", name="imports",
                             marker=dict(symbol="diamond", size=11, color="#4a4a4a")))
    fig.add_trace(go.Scatter(x=[None], y=[None], mode="markers", name="exports", marker=dict(size=11, color="#888")))
    fig.update_xaxes(type="log", tickvals=u["ticks"], ticktext=u["ticktext"])
    fig.update_yaxes(autorange="reversed", title=None)
    fig.update_layout(height=height, margin=dict(r=380), legend=dict(orientation="h", y=-0.1), title=title)
    return fig

def build(unit):
    P = TRADE[unit]["production"]["stages"]
    items = [{"label": STAGE[k], "colour": CHAIN_COLORS[STAGE_CHAIN[k]], **P[k]} for k in order]
    return dumbbell(items, unit, f"Each stage, {LAST}: Europe's imports and exports, in {UNIT[unit]['name']}", 580)

caption("fig 4.5")
unit_switch(build).show()
''')
interp("4-5")

# ---------------------------------------------------------------------------------------------------------- 4.6
sub(
    "4-6",
    "🧪 4.6 Raw materials one by one",
    """
🤔 A raw-material stage mixes materials where Europe's position differs. If one material of a stage is a European strength and another a dependency, the stage's total hides both: each raw material is read on its own.

📏 The figure reads like [4.5](#sub-4-5): for each raw material, in 2025, **◆ imports** and **● exports**; the line is **green** when Europe sells more, **red** when it buys more, **grey** when balanced. Written at the end of each line: the ratio, the reading, and **the first state supplier with its share of Europe's extra-EU imports, by value or by weight as shown**. The table below adds the chains that use each material.
""",
)
code("""
# Each raw material of the three chains, in 2025, at EU level, in the chosen unit
BY = {"eur": "by value", "t": "by weight"}   # the unit of the first state supplier's share, written on every label


def build(unit):
    R = TRADE[unit]["production"]["raw_materials"]
    items = sorted([{"label": SHORT[code], "colour": "#888", **v,
                     "note": f" · first state supplier: {name(v['top_state'])} {v['top_share']:.0%} {BY[unit]}"} for code, v in R.items()],
                   key=lambda r: -r["ratio"])
    return dumbbell(items, unit, f"Raw materials one by one, {LAST}: Europe's imports and exports, in {UNIT[unit]['name']}", 420)

caption("fig 4.6")
unit_switch(build).show()

# Table: both units, the chains that use each material
Re, Rt = E["trade"]["production"]["raw_materials"], E["trade_tonnes"]["production"]["raw_materials"]
used_by = {code: " · ".join(CHAIN[c] for c in CHAINS for s in CHAINS[c]["stages"] if code in s["codes"]) for code in Re}
raw = pd.DataFrame([{"raw material": SHORT[code], "used by the chain(s)": used_by[code],
                     "imports (€ m)": Re[code]["imports"] / 1e6, "exports (€ m)": Re[code]["exports"] / 1e6, "ratio in €": Re[code]["ratio"],
                     "imports (t)": Rt[code]["imports"], "exports (t)": Rt[code]["exports"], "ratio in t": Rt[code]["ratio"],
                     "first state supplier, € (value)": name(Re[code]["top_state"]), "first state supplier's share, € (value)": Re[code]["top_share"],
                     "first state supplier, tonnes (weight)": name(Rt[code]["top_state"]), "first state supplier's share, tonnes (weight)": Rt[code]["top_share"]}
                    for code in Re]).sort_values("ratio in €")
text_cols = [c for c in raw.columns if not pd.api.types.is_numeric_dtype(raw[c])]
caption("table 4.6")
display(raw.style.format({"imports (€ m)": "{:,.1f}", "exports (€ m)": "{:,.1f}", "ratio in €": "{:.2f}", "imports (t)": "{:,.0f}",
                          "exports (t)": "{:,.0f}", "ratio in t": "{:.2f}", "first state supplier's share, € (value)": "{:.0%}",
                          "first state supplier's share, tonnes (weight)": "{:.0%}"}).hide(axis="index")
        .set_properties(subset=text_cols, **{"text-align": "left"}))
""")
interp("4-6")

# ---------------------------------------------------------------------------------------------------------- 4.7
sub(
    "4-7",
    "🏛️ 4.7 Member states: who carries the balance?",
    """
🤔 Which member states sell more than they buy in each chain? If one or two carry the whole European surplus, Europe's surplus rests on few member states.

⚠️ A member state also counts goods that only pass through its ports (the Rotterdam effect for the Netherlands).
""",
)
code("""
# Coverage ratio of each member state in the last year (member states importing more than €100 m in the chain)
def build(unit):
    ms = pd.DataFrame(TRADE[unit]["member_states"]["coverage"])
    big = {(r["reporter"], r["chain"]) for r in E["trade"]["member_states"]["coverage"] if r["imports"] > 1e8}
    ms = ms[[(r, c) in big for r, c in zip(ms.reporter, ms.chain)]].copy()
    ms["member state"], ms["chain"] = ms["reporter"].map(STATE), ms["chain"].map(CHAIN)
    fig = px.bar(ms.sort_values("coverage"), x="coverage", y="member state", facet_col="chain", color="chain",
                 color_discrete_map=CHAIN_COLORS, orientation="h", height=640,
                 title=f"Coverage ratio by member state, {LAST}, in {UNIT[unit]['name']} (imports over €100 m)")
    fig.add_vline(x=1, line_dash="dot", line_color="#666")
    fig.update_layout(showlegend=False, xaxis_title=None)
    fig.for_each_annotation(lambda a: a.update(text=a.text.split("=")[1]) if "=" in a.text else None)
    fig.update_yaxes(title=None, matches=None, showticklabels=True)
    better(fig, "→ further right = better: the member state sells more than it buys", axis="x")
    return fig

caption("fig 4.7")
unit_switch(build).show()
ms = pd.DataFrame(E["trade"]["member_states"]["coverage"]).query("imports > 1e8")
ms["member state"], ms["chain"] = ms["reporter"].map(STATE), ms["chain"].map(CHAIN)
for chain, g in ms.groupby("chain"):
    print(f"{chain:28} {(g.coverage > 1).sum()} of {len(g)} sell more than they buy (€) | largest exporter: "
          f"{g.loc[g.exports.idxmax(), 'member state']} (€{g.exports.max()/1e9:.1f} bn)")
""")
interp("4-7")
conclusion(
    4,
    "4.8",
    "Read Europe's trade balance from all chains together down to each raw material and each member state.",
    "c4",
)

# =====================================================================================================================
# 4. Chokepoints (Part 3)
# =====================================================================================================================
section(
    5,
    "🔗",
    "At which stage is Europe most exposed, and for which product?",
    3,
    "Find, in each chain, the stage where one single non-EU state supplies the largest share of Europe's extra-EU imports, by value (€) and by weight (tonnes), then read the raw materials product by product in both units.",
    "Securing one stage does not secure the chain: each stage can hold its own dependency (Block 2). And a raw-material stage mixes products: *📡 Telecommunications · Raw materials* holds gallium, germanium, rare-earth metals and rare-earth compounds, whose suppliers differ.",
    [
        ("5-1", "First state supplier's share at each stage, by value and by weight"),
        ("5-2", "Who supplies each stage, over time"),
        ("5-3", "Raw materials one by one: who supplies them"),
        ("5-4", "Raw materials over time: who supplies each product"),
    ],
    """
**Reminder from [section 3.2](#sub-3-2).** The share of Europe's extra-EU imports of a stage, or of one product, supplied by its first state supplier, hidden partners kept in the total. It is computed **on value (€) or on weight (tonnes)**: the same formula, with $M$ in one unit or the other.

$$
S^{\\text{top}}_{i,y} = \\frac{\\max_{k \\in K} M_{i,k,y}}{M_{i,y}}
$$

| Symbol | Meaning | In the code |
|---|---|---|
| $i$ | A **stage** (a set of products) or one **product** (one product code, e.g. rare-earth metals `280530`) | `chains.py` |
| $y$ | A **year**, 2015 to 2025 | Trade column `TIME_PERIOD`, read as `year` |
| $k$, $K$ | A non-EU **state**; $K$ = all non-EU states | Partners of type "non-EU state": `observatory.partner_type` |
| $M_{i,k,y}$ | Europe's imports of $i$ from state $k$ in year $y$, **in € (value) or in tonnes (weight)** | `observatory.supplier_shares`, column `value` |
| $M_{i,y}$ | All extra-EU imports of $i$ in year $y$, **hidden partners included**, in the same unit | `observatory.supplier_shares`, column `total` |
| $\\max_{k \\in K} M_{i,k,y}$ | The imports from the **first state supplier**, the one that supplies the most | `observatory.concentration`, column `top_state` |
| $S^{\\text{top}}_{i,y}$ | The **first state supplier's share**: by value if $M$ is in €, by weight if $M$ is in tonnes | `observatory.concentration` (stages), `analyse.product_suppliers` (products) |

[[sources:top_share:short]]

**Indicator.** First state supplier's share = imports from the first non-EU state ÷ all extra-EU imports of the stage or product (hidden partners included in the total), **by value (€) and by weight (tonnes)**. **Sovereignty direction: up = weaker.** The spacecraft stage is read on the export side only (DEC-023). The two units can disagree: a state can ship most of the weight and little of the value.

| Angle | Question | What the answer decides |
|---|---|---|
| 🎯 **Stages** ([5.1](#sub-5-1)) | At which stage does one state supply the most, by value and by weight? | Where the chokepoint of each chain sits |
| 📉 **Stages over time** ([5.2](#sub-5-2)) | Did the first state supplier change, by value or by weight? | Whether a dependency shrank or only changed hands |
| 🧪 **Raw materials** ([5.3](#sub-5-3)) | For each product (high-purity silicon, gallium, germanium, rare-earth metals, rare-earth compounds, titanium), who is first, and with what share of Europe's extra-EU imports, by value (€) and by weight (tonnes)? | Which raw material holds the chokepoint |
| ⏳ **Raw materials over time** ([5.4](#sub-5-4)) | How did the suppliers of each product change between 2015 and 2025, by value (€) and by weight (tonnes)? | Whether a dependency deepened or found alternatives |
""",
)

# ---------------------------------------------------------------------------------------------------------- 5.1
sub(
    "5-1",
    "🎯 5.1 First state supplier's share at each stage, by value and by weight",
    """
🤔 At which stage does one state supply the largest share of Europe's extra-EU imports, by value (€) and by weight (tonnes)? If the most exposed stage is upstream, a small flow of material could stop a large industry; if the first state supplier differs between value and weight, one state ships the volume and another the value.

📏 Use the button to switch between **€ (value)** and **tonnes (weight)**: the title, the axis and every label say which unit is shown.
""",
)
code("""
# First state supplier's share of each stage in the last year, at EU level, in each unit
def stage_table(unit):
    sc = pd.DataFrame([{"key": k, "stage": STAGE[k], "chain": STAGE_CHAIN[k], "year": int(y), **v}
                       for k, s in TRADE[unit]["stage_concentration"].items() for y, v in s.items()])
    return sc

SHARE_OF = {"eur": "share of Europe's extra-EU imports by value (€)", "t": "share of Europe's extra-EU imports by weight (tonnes)"}

def build(unit):
    last = stage_table(unit).query("year == @LAST").sort_values("top_share")
    label = last["top_state"].map(name) + " " + (last.top_share * 100).round(0).astype(int).astype(str) + "% " + ("by value" if unit == "eur" else "by weight")
    fig = px.bar(last, x="top_share", y="stage", color="chain", color_discrete_map=CHAIN_COLORS, orientation="h", text=label,
                 category_orders={"chain": list(CHAIN_COLORS)},     # same legend order in both units
                 title=f"First state supplier's {SHARE_OF[unit]}, each stage, {LAST}")
    fig.update_traces(hovertemplate="%{y}<br>first state supplier's " + SHARE_OF[unit] + ": %{x:.1%}<extra></extra>")
    fig.update_layout(height=520, xaxis_tickformat=".0%", xaxis_title=f"First state supplier's {SHARE_OF[unit]}", yaxis_title=None,
                      legend=dict(orientation="h", y=-0.15))
    better(fig, "← lower = better for sovereignty: no state dominates the supply", axis="x", zones=[(0.25, 1.05, "#c0392b", "one state supplies ≥ 25%: concentrated (DEC-037)")])
    return fig

caption("fig 5.1")
unit_switch(build).show()

# Both units side by side
e, w = stage_table("eur").query("year == @LAST").set_index("key"), stage_table("t").query("year == @LAST").set_index("key")
keys = [s["key"] for _, s in stages() if s["key"] in e.index]
both = pd.DataFrame({"chain": [STAGE_CHAIN[k] for k in keys], "stage": [STAGE_NAME[k] for k in keys],
                     "first state supplier, € (value)": [name(e.loc[k, "top_state"]) for k in keys],
                     "first state supplier's share, € (value)": [e.loc[k, "top_share"] for k in keys],
                     "first state supplier, tonnes (weight)": [name(w.loc[k, "top_state"]) for k in keys],
                     "first state supplier's share, tonnes (weight)": [w.loc[k, "top_share"] for k in keys],
                     "hidden partners' share, € (value)": [e.loc[k, "hidden_share"] for k in keys],
                     "imports, € bn": [e.loc[k, "imports"] / 1e9 for k in keys],
                     "imports, kt": [w.loc[k, "imports"] / 1e3 for k in keys]})
caption("table 5.1")
by_chain(both, {"first state supplier's share, € (value)": "{:.1%}", "first state supplier's share, tonnes (weight)": "{:.1%}",
                "hidden partners' share, € (value)": "{:.1%}", "imports, € bn": "{:.2f}", "imports, kt": "{:,.1f}"})
""")
interp("5-1")

# ---------------------------------------------------------------------------------------------------------- 5.2
sub(
    "5-2",
    "📉 5.2 Who supplies each stage, over time",
    """
🤔 Did the first state supplier of each stage change between 2015 and 2025, by value and by weight? If a stage moved from one dominant state to another, the dependency changed form rather than shrank.

📏 Each panel stacks the suppliers' shares of Europe's extra-EU imports of one stage, year by year; the button switches between **€ (value)** and **tonnes (weight)**.
""",
)
code('''
# Yearly share of the six main suppliers of each stage (or product); other states grouped; hidden partners apart.
# One colour per state, the same in every panel and in section 6; no two states share a colour.
FIXED = {"CN": "#c0392b", "US": "#1f77b4", "TW": "#d29922", "JP": "#8250df", "KR": "#1a7f64",
         "Others": "#c8ced3", "Undisclosed": "#4a4a4a"}
palette = [c for c in px.colors.qualitative.Dark24 if c.lower() not in {"#2e91e5", "#e15f99", "#1ca71c", "#fb0d0d"}]
COLOUR = {}

def supplier_colour(who):
    label = {"Others": "Other states", "Undisclosed": "Hidden partners"}.get(who, name(who))
    if label not in COLOUR:
        free = [c for c in palette if c not in COLOUR.values()]
        COLOUR[label] = FIXED.get(who) or (free[0] if free else "#9aa4ad")
    return label, COLOUR[label]

def stacked(series_by_item, titles, unit, title, height, mark_2023=False):
    """One panel per item, the suppliers' shares stacked, in one unit. Every panel shows every year; a title that
    reads "chain · stage" is written on two lines, so neighbouring titles never run into each other."""
    keys = list(series_by_item)
    titles = [t.replace(" · ", "<br>", 1) for t in titles]
    fig = make_subplots(rows=(len(keys) + 1) // 2, cols=2, subplot_titles=titles, shared_xaxes=False,
                        vertical_spacing=0.42 / ((len(keys) + 1) // 2), horizontal_spacing=0.08)
    shown = set()
    for i, k in enumerate(keys):
        s = series_by_item[k]
        for who, values in s["series"].items():
            label, colour = supplier_colour(who)
            fig.add_trace(go.Scatter(x=s["years"], y=values, name=label, stackgroup=f"g{i}", legendgroup=label,
                                     showlegend=label not in shown, line=dict(width=0.6, color="white"),
                                     fillcolor=colour,
                                     hovertemplate=label + " %{y:.0%} " + SHARE_OF[unit] + "<extra></extra>"),
                          row=i // 2 + 1, col=i % 2 + 1)
            shown.add(label)
        if mark_2023:
            fig.add_vline(x=2023.6, line_dash="dot", line_color="#c0392b", row=i // 2 + 1, col=i % 2 + 1)
    fig.update_yaxes(tickformat=".0%", range=[0, 1])
    fig.update_xaxes(dtick=1, tickangle=-45, range=[FIRST - 0.5, LAST + 0.5])
    note = "<i>Dotted red line: China's export<br>controls on gallium and germanium,<br>August 2023</i>" if mark_2023 else ""
    fig.update_layout(height=height, title=title, legend_title_text=note)
    better(fig, "one colour taking most of a panel = one state dominates: worse for sovereignty")
    return fig

stage_keys = [k for k in T["supplier_series"] if k != "space_sys"]
def build(unit):
    S = TRADE[unit]["supplier_series"]
    return stacked({k: S[k] for k in stage_keys}, [STAGE[k] for k in stage_keys], unit,
                   f"Suppliers' shares of Europe's extra-EU imports {UNIT_BY[unit]}, stages, {FIRST}–{LAST}", 1650)

caption("fig 5.2")
unit_switch(build).show()

# First state supplier of each stage, first and last year, in both units
rows = []
for k in [s["key"] for _, s in stages() if s["key"] in stage_keys]:
    e, w = TRADE["eur"]["stage_concentration"][k], TRADE["t"]["stage_concentration"][k]
    rows.append({"chain": STAGE_CHAIN[k], "stage": STAGE_NAME[k],
                 f"first state supplier {FIRST}, € (value)": name(e[str(FIRST)]["top_state"]), f"first state supplier {LAST}, € (value)": name(e[str(LAST)]["top_state"]),
                 f"first state supplier {FIRST}, tonnes (weight)": name(w[str(FIRST)]["top_state"]), f"first state supplier {LAST}, tonnes (weight)": name(w[str(LAST)]["top_state"])})
caption("table 5.2")
by_chain(pd.DataFrame(rows))
''')
interp("5-2")

# ---------------------------------------------------------------------------------------------------------- 5.3
sub(
    "5-3",
    "🧪 5.3 Raw materials one by one: who supplies them",
    """
🤔 The three raw-material stages mix products: *💻 Semiconductors → compute · Raw materials* (high-purity silicon, gallium, germanium), *📡 Telecommunications · Raw materials* (gallium, germanium, **rare-earth metals**, **rare-earth compounds**) and *🛰️ Space · Raw materials* (titanium). Which product holds the chokepoint, and who supplies it, by value (€) and by weight (tonnes)? If one product of a stage is supplied mostly by one state, the first state supplier's share of the whole stage, by value or by weight, hides it.

📏 One bar per product: the first state supplier's share of Europe's extra-EU imports of that product in 2025, with the state named on the bar. The button switches between **€ (value)** and **tonnes (weight)**.
""",
)
code("""
# First state supplier of each raw-material product in the last year, in each unit (analyse.product_suppliers)
RAW = list(TRADE["eur"]["product_suppliers"])
used_by = {code: " · ".join(CHAIN[c] for c in CHAINS for s in CHAINS[c]["stages"] if code in s["codes"]) for code in RAW}

def build(unit):
    P = TRADE[unit]["product_suppliers"]
    d_ = pd.DataFrame([{"product": SHORT[c], "share": P[c]["by_year"][str(LAST)]["top_share"],
                        "first": name(P[c]["by_year"][str(LAST)]["top_state"])} for c in RAW]).sort_values("share")
    # Each raw material in the colour of the chain that uses it (DEC-033); used by two chains: the first chain's colour,
    # hatched with the second's
    used = {SHORT[c]: [CHAIN[k] for k in CHAINS for s in CHAINS[k]["stages"] if c in s["codes"]] for c in RAW}
    fill = [CHAIN_COLORS[used[prod][0]] for prod in d_["product"]]
    hatch = ["/" if len(used[prod]) > 1 else "" for prod in d_["product"]]
    hatch_colour = [CHAIN_COLORS[used[prod][1]] if len(used[prod]) > 1 else CHAIN_COLORS[used[prod][0]] for prod in d_["product"]]
    fig = go.Figure(go.Bar(x=d_["share"], y=d_["product"], orientation="h", showlegend=False,
                           marker=dict(color=fill, pattern=dict(shape=hatch, fgcolor=hatch_colour, solidity=0.45)),
                           text=d_["first"] + " " + (d_["share"] * 100).round(0).astype(int).astype(str) + "% " + ("by value" if unit == "eur" else "by weight"),
                           hovertemplate="%{y}<br>first state supplier's " + SHARE_OF[unit] + ": %{x:.1%}<extra></extra>"))
    for chain, colour in CHAIN_COLORS.items():           # legend: the chains, then the hatch for two chains
        fig.add_trace(go.Bar(x=[None], y=[None], name=chain, marker_color=colour, orientation="h"))
    fig.add_trace(go.Bar(x=[None], y=[None], orientation="h", name="hatched: used by two chains",
                         marker=dict(color=CHAIN_COLORS[CHAIN["semis"]], pattern=dict(shape="/", fgcolor=CHAIN_COLORS[CHAIN["telecom"]], solidity=0.45))))
    fig.update_layout(legend=dict(orientation="h", y=-0.25))
    fig.update_layout(height=420, xaxis_tickformat=".0%", xaxis_range=[0, 1.05], xaxis_title=f"First state supplier's {SHARE_OF[unit]}",
                      title=f"Raw materials: first state supplier's {SHARE_OF[unit]}, {LAST}")
    better(fig, "← lower = better for sovereignty: no state dominates the supply", axis="x", zones=[(0.25, 1.05, "#c0392b", "one state supplies ≥ 25%: concentrated (DEC-037)")])
    return fig

caption("fig 5.3")
unit_switch(build).show()

# Both units side by side, with the hidden partners' share
Pe, Pw = TRADE["eur"]["product_suppliers"], TRADE["t"]["product_suppliers"]
raw = pd.DataFrame([{"product": SHORT[c], "code": c, "used by the chain(s)": used_by[c],
                     "first state supplier, € (value)": name(Pe[c]["by_year"][str(LAST)]["top_state"]),
                     "first state supplier's share, € (value)": Pe[c]["by_year"][str(LAST)]["top_share"],
                     "first state supplier, tonnes (weight)": name(Pw[c]["by_year"][str(LAST)]["top_state"]),
                     "first state supplier's share, tonnes (weight)": Pw[c]["by_year"][str(LAST)]["top_share"],
                     "hidden partners' share, € (value)": Pe[c]["by_year"][str(LAST)]["hidden_share"],
                     "imports, € m": Pe[c]["by_year"][str(LAST)]["imports"] / 1e6, "imports, t": Pw[c]["by_year"][str(LAST)]["imports"]}
                    for c in RAW]).sort_values("first state supplier's share, € (value)", ascending=False)
text_cols = [c for c in raw.columns if not pd.api.types.is_numeric_dtype(raw[c])]
caption("table 5.3")
raw.style.format({"first state supplier's share, € (value)": "{:.1%}", "first state supplier's share, tonnes (weight)": "{:.1%}",
                  "hidden partners' share, € (value)": "{:.1%}", "imports, € m": "{:,.1f}", "imports, t": "{:,.0f}"}
                 ).hide(axis="index").set_properties(subset=text_cols, **{"text-align": "left"})
""")
interp("5-3")

# ---------------------------------------------------------------------------------------------------------- 5.4
sub(
    "5-4",
    "⏳ 5.4 Raw materials over time: who supplies each product",
    """
🤔 How did the suppliers of each raw material change between 2015 and 2025, by value (€) and by weight (tonnes)? If China's share grew, Europe's dependency deepened; if it fell, Europe found other suppliers. The effect of China's 2023 export controls on gallium and germanium is read in [6.4](#sub-6-4).

📏 One panel per product (**rare-earth metals**, **rare-earth compounds**, gallium, germanium, high-purity silicon, titanium): the suppliers' shares of Europe's extra-EU imports, stacked year by year. The button switches between **€ (value)** and **tonnes (weight)**. The table gives China's share in 2015, 2020 and 2025.
""",
)
code("""
# Supplier series of each raw-material product, in each unit; rare-earth products first
ORDER = ["280530", "2846", "81129289", "81129295", "280461", "8108"]
def build(unit):
    P = TRADE[unit]["product_suppliers"]
    return stacked({c: P[c]["series"] for c in ORDER}, [SHORT[c] for c in ORDER], unit,
                   f"Suppliers' shares of Europe's extra-EU imports {UNIT_BY[unit]}, raw materials, {FIRST}–{LAST}",
                   1100)

caption("fig 5.4")
unit_switch(build).show()

# China's share of each product, at the start, the middle and the end of the period, in both units
years = [FIRST, 2020, LAST]
china = []
for c in ORDER:
    for unit, label in [("eur", "€ (value)"), ("t", "tonnes (weight)")]:
        S = TRADE[unit]["product_suppliers"][c]["series"]
        values = dict(zip(S["years"], S["series"].get("CN", [0] * len(S["years"]))))
        china.append({"product": SHORT[c], "unit": label, **{str(y): values.get(y, 0.0) for y in years}})
caption("table 5.4")
pd.DataFrame(china).style.format({str(y): "{:.0%}" for y in years}).hide(axis="index").set_caption(
    "China's share of Europe's extra-EU imports of each product, by value (€) and by weight (tonnes)")
""")
interp("5-4")
conclusion(
    5, "5.5", "Find the stage, and the raw material, where Europe is most exposed, by value and by weight.", "c5"
)

# =====================================================================================================================
# 5. Instrumentalisation risk (Part 4)
# =====================================================================================================================
section(
    6,
    "🎭",
    "Which single state, and is diversification real?",
    4,
    "Measure concentration, test whether diversification is real or apparent, and map the footprint of each state across all chains.",
    "Diversification is not independence: several suppliers can share one point of failure (Block 3). This is the core watch (DEC-019).",
    [
        ("6-1", "Concentration of each chain (HHI)"),
        ("6-2", "Is the diversification real?"),
        ("6-3", "Single-state footprint"),
        ("6-4", "Signal: gallium and germanium"),
    ],
    """
**Reminder from [section 3.3](#sub-3-3).** Concentration of supply among states:

$$
\\text{HHI}_{s,y} = \\sum_{k \\in K} \\Big( \\frac{M_{s,k,y}}{\\sum_{j \\in K} M_{s,j,y}} \\Big)^{2}
$$

| Symbol | Meaning | In the code |
|---|---|---|
| $s$, $y$ | A stage, a year | as in [section 5](#section-5) |
| $k$, $j$, $K$ | Non-EU states ($k$ and $j$ both run over all of them); **hidden partners are left out**, because a hidden partner is not one supplier | `observatory.partner_type` |
| $M_{s,k,y}$ | Europe's imports of stage $s$ from state $k$ in year $y$, in € | `observatory.supplier_shares`, column `value` |
| $\\frac{M_{s,k,y}}{\\sum_{j} M_{s,j,y}}$ | State $k$'s share among **identified** states only | `observatory.concentration` (re-based shares) |
| $\\text{HHI}_{s,y}$ | The **concentration** of stage $s$: 1 = one supplier, near 0 = many small ones | `observatory.concentration`, column `hhi` |
| $\\text{HHI}_{c,y}$ | The concentration of **chain** $c$: its stages' HHI, each weighted by its imports | `analyse.chain_hhi` |

[[sources:hhi:short]]

**Reminder from [section 3.4](#sub-3-4).** The apparent-diversification test of a chain:

$$
\\text{apparent}_c = \\big( \\text{HHI}_{c,2025} < \\text{HHI}_{c,2015} \\big) \\textbf{ and } \\big( \\text{first}_{c,2025} = \\text{first}_{c,2015} \\textbf{ or } S^{\\text{top}}_{c,2025} \\ge S^{\\text{top}}_{c,2015} \\big)
$$

| Symbol | Meaning | In the code |
|---|---|---|
| $c$ | A chain | `chains.py` |
| $\\text{HHI}_{c,2015}$, $\\text{HHI}_{c,2025}$ | The chain's concentration in 2015 and in 2025 | `analyse.chain_hhi` |
| $\\text{first}_{c,y}$ | The **first state supplier** at the chain's raw materials in year $y$ | `observatory.concentration`, `top_state` of the raw-material stage |
| $S^{\\text{top}}_{c,y}$ | That first state supplier's share of the raw-material imports in year $y$ | `observatory.concentration`, `top_share` of the raw-material stage |
| $\\text{apparent}_c$ | **True** (🎭) when concentration fell **and** upstream the same state stayed first, or a new first state supplier holds a larger share (DEC-045) | `analyse.apparent_diversification`, field `flag` |

[[sources:apparent:short]]

**Reminder from [section 3.5](#sub-3-5).** The footprint of a state:

$$
N_k = \\#\\{ s : S_{s,k} \\ge 10\\% \\}
$$

| Symbol | Meaning | In the code |
|---|---|---|
| $k$ | A non-EU state | `observatory.partner_type` |
| $S_{s,k}$ | State $k$'s share of Europe's extra-EU imports of stage $s$ in 2025 | `analyse.footprint`, field `shares` |
| $\\#\\{\\dots\\}$ | "The number of stages $s$ for which…" | count of cells ≥ 10% in the footprint table |
| $N_k$ | The number of stages where state $k$ supplies at least 10% | computed in [6.3](#sub-6-3) |

[[sources:footprint:short]]

**Indicators.** HHI of each chain (stages weighted by their imports; hidden partners left out because they are not one supplier) · apparent-diversification test · single-state footprint. **Sovereignty direction: up = weaker.**

Of the six dimensions of real independence (Block 3), the Trade source measures **supply** and **geopolitical** exposure, and **resources** partly (the raw-material stages). Industrial, technological and logistic dependence are not measured.

| Angle | Question | What the answer decides |
|---|---|---|
| 🧮 **Concentration** ([6.1](#sub-6-1)) | Is supply getting more or less concentrated, and is the change real? | Whether diversification is real or apparent |
| 🎭 **Real or apparent** ([6.2](#sub-6-2)) | Did the first state supplier of the raw materials change, or did the same state keep its hold? | Whether falling concentration is real diversification |
| 🗺️ **Footprint** ([6.3](#sub-6-3)) | Which state holds large shares at several stages? | Which state could hit several systems at once |
| ⚡ **Signal** ([6.4](#sub-6-4)) | Did China's 2023 export controls show in the data? | Whether Europe found alternatives |
""",
)
sub(
    "6-1",
    "🧮 6.1 Concentration of each chain (HHI)",
    """
🤔 Is supplier concentration falling (diversification) or rising? If it falls, Europe buys from more states; whether that diversification is real is tested in [6.2](#sub-6-2).

📏 The button switches between concentration computed on imports **by value (€)** and **by weight (tonnes)**.
""",
)
code("""
# Import-weighted HHI of each chain, at EU level, in the chosen unit
def build(unit):
    hh = pd.DataFrame([{"chain": CHAIN[c], "year": int(y), "hhi": v} for c, s in TRADE[unit]["chain_hhi"].items() for y, v in s.items()])
    fig = px.line(hh, x="year", y="hhi", color="chain", markers=True, color_discrete_map=CHAIN_COLORS,
                  title=f"Supplier concentration of each chain (HHI), {UNIT_BY[unit]}")
    fig.add_hrect(y0=0.10, y1=0.20, fillcolor="#d29922", opacity=0.08, line_width=0,
                  annotation_text="moderately concentrated: 0.10–0.20 (EU merger guidelines)", annotation_position="top left")
    fig.update_layout(height=440, yaxis_title="HHI", xaxis_title=None, legend=dict(orientation="h", y=-0.15))
    fig.update_xaxes(dtick=1)
    better(fig, "↓ lower = better for sovereignty: supply spread over more states",
           zones=[(0.0, 0.10, "#1a7f64", "not concentrated (under 0.10)"), (0.20, 0.60, "#c0392b", "highly concentrated (over 0.20)")])
    top = max(0.30, hh["hhi"].max() + 0.03)
    fig.update_yaxes(range=[max(0.0, min(0.08, hh["hhi"].min() - 0.03)), top])   # the 0.10 band edge stays in view
    return fig

caption("fig 6.1")
unit_switch(build).show()
""")
interp("6-1")

sub(
    "6-2",
    "🎭 6.2 Is the diversification real?",
    """
🤔 Concentration fell ([6.1](#sub-6-1)): it looks like diversification. But if the **same state** stays first at the raw materials, that state keeps its leverage, and the diversification is only apparent. Did the first state supplier change?

📏 One column per chain. **Top**: the chain's concentration (HHI), 2015 → 2025. **Bottom**: each year, the state that supplies the most of the chain's raw materials, with its share of Europe's extra-EU imports; **one colour per state**. A falling line on top with **the same colour every year** below, or with a new colour at a **higher** share, means the diversification is only apparent (DEC-045). The verdict is written under each chain's name. The button switches between **€ (value)** and **tonnes (weight)**.
""",
)
code('''
# For each chain: its concentration (top) and, year by year, the state first at its raw materials (bottom)
RAW_STAGE = {c: CHAINS[c]["stages"][0]["key"] for c in CHAINS}
STATE_COLOUR = {"CN": "#c0392b", "US": "#1f77b4", "KR": "#1a7f64", "JP": "#8250df", "TW": "#d29922", "BR": "#7f8c8d"}

def build(unit):
    T_ = TRADE[unit]
    order_c = list(T_["apparent_diversification"])
    titles = [f"{CHAIN[c]}<br>{'⚠️ only apparent' if T_['apparent_diversification'][c]['flag'] else '✅ real'}" for c in order_c]
    fig = make_subplots(rows=2, cols=3, shared_xaxes=True, vertical_spacing=0.16, horizontal_spacing=0.05,
                        subplot_titles=titles + ["", "", ""])
    in_legend = set()
    for col, c in enumerate(order_c, start=1):
        hhi = T_["chain_hhi"][c]
        years = sorted(int(y) for y in hhi)
        fig.add_trace(go.Scatter(x=years, y=[hhi[str(y)] for y in years], mode="lines+markers", showlegend=False,
                                 line=dict(color=CHAIN_COLORS[CHAIN[c]], width=3),
                                 hovertemplate="%{x}: concentration (HHI) %{y:.3f}<extra></extra>"), row=1, col=col)
        first = T_["stage_concentration"][RAW_STAGE[c]]
        for k in sorted({first[str(y)]["top_state"] for y in years}):
            ys = [y for y in years if first[str(y)]["top_state"] == k]
            fig.add_trace(go.Scatter(x=ys, y=[first[str(y)]["top_share"] for y in ys], mode="markers+text", name=name(k),
                                     legendgroup=k, showlegend=k not in in_legend,
                                     marker=dict(symbol="square", size=15, color=STATE_COLOUR.get(k, "#9aa4ad")),
                                     text=[f"{first[str(y)]['top_share']:.0%}" for y in ys], textposition="top center",
                                     textfont=dict(size=9), hovertemplate=name(k) + " %{x}: %{y:.0%}<extra></extra>"),
                          row=2, col=col)
            in_legend.add(k)
    fig.update_yaxes(range=[0.0, 0.5], row=1)
    fig.update_yaxes(range=[0, 1.05], tickformat=".0%", row=2)
    fig.update_yaxes(title_text="concentration (HHI)", row=1, col=1)
    fig.update_yaxes(title_text=f"first state supplier's share of<br>raw-material imports {UNIT_BY[unit]}", row=2, col=1)
    fig.update_xaxes(dtick=2)
    fig.update_layout(height=660, legend=dict(orientation="h", y=-0.08, title_text="first at the raw materials: "),
                      title=f"Is the diversification real? Concentration (top), first state supplier upstream (bottom), {UNIT_BY[unit]}")
    better(fig, "falling line + same colour below, or a new colour at a higher share = only apparent: worse")
    return fig

caption("fig 6.2")
unit_switch(build).show()

# The verdict of each chain, in both units. Concentration down AND a new first state supplier of the raw materials = real;
# concentration down but the SAME first state supplier of the raw materials = only apparent (that state keeps its leverage)
def verdict(v):
    """The verdict of one chain in words, with the figures behind it (rule of 3.4, DEC-045)."""
    change = f"concentration {'fell' if v['hhi_last'] < v['hhi_first'] else 'rose'} ({v['hhi_first']:.3f} → {v['hhi_last']:.3f})"
    first, last = name(v["upstream_top_first"]), name(v["upstream_top_last"])
    shares = f"{v['upstream_share_first']:.0%} → {v['upstream_share_last']:.0%}"
    if v["hhi_last"] >= v["hhi_first"]:
        return f"No diversification: {change}"
    if not v["flag"]:
        return f"✅ Yes: {change}; the first state supplier of its raw materials changed ({first} → {last}) and its share fell ({shares})"
    if first == last:
        article = "the " if last.startswith(("United", "Netherlands")) else ""
        return f"⚠️ No, only apparent: {change}, but {article}{last} is still first at its raw materials ({shares})"
    return f"⚠️ No, only apparent: {change}; the first state supplier changed ({first} → {last}) but holds more ({shares})"

table = pd.DataFrame([{"chain": CHAIN[c],
                       "Is the diversification real? (by value, €)": verdict(E["trade"]["apparent_diversification"][c]),
                       "Is the diversification real? (by weight, tonnes)": verdict(E["trade_tonnes"]["apparent_diversification"][c])}
                      for c in E["trade"]["apparent_diversification"]])
caption("table 6.2")
by_chain(table)
''')
interp("6-2")

sub(
    "6-3",
    "🗺️ 6.3 Single-state footprint",
    """
🤔 Which state holds a large share at several stages, across several chains? If one state appears everywhere, a single political decision could hit several critical systems at once.

📏 Each cell: a state's share of Europe's extra-EU imports of a stage in 2025. The button switches between **€ (value)** and **tonnes (weight)**.
""",
)
code("""
# Share of each state in Europe's extra-EU imports, stage by stage, last year (12 states with the largest share)
def footprint(unit):
    f = TRADE[unit]["footprint"]
    return pd.DataFrame(f["shares"], index=[name(s) for s in f["states"]], columns=[STAGE[k] for k in f["stages"]])

def build(unit):
    fp = footprint(unit)
    fig = px.imshow(fp, text_auto=".0%", color_continuous_scale="Reds", zmin=0, zmax=0.5, aspect="auto",
                    title=f"Each state's {SHARE_OF[unit]}, by stage, {LAST}")
    fig.update_layout(height=580, coloraxis_colorbar_tickformat=".0%", coloraxis_colorbar_title="share<br>higher = worse",
                      xaxis_title=None, yaxis_title=None)
    fig.update_xaxes(tickangle=-35)
    better(fig, "darker = one state supplies more of the stage: worse for sovereignty")
    return fig

caption("fig 6.3")
unit_switch(build).show()

# Number of stages where each state supplies at least 10%, in both units
caption("table 6.3")
pd.DataFrame({f"stages where the state supplies ≥ 10% {UNIT_BY[u]}": (footprint(u) >= 0.10).sum(axis=1) for u in UNIT}).fillna(0).astype(int) \\
    .sort_values(f"stages where the state supplies ≥ 10% {UNIT_BY['eur']}", ascending=False).head(6)
""")
interp("6-3")

sub(
    "6-4",
    "⚡ 6.4 Signal: gallium and germanium",
    """
🤔 China restricted exports of gallium and germanium from August 2023 (China's Ministry of Commerce and General Administration of Customs, Announcement No. 23 of 2023, in force on 1 August 2023). Did China's share of Europe's imports move afterwards, by value and by weight? If it fell, the restriction shows in the data; if it stayed, Europe had no alternative.

📏 The button switches between China's share of Europe's extra-EU imports **by value (€)** and **by weight (tonnes)**.
""",
)
code("""
# China's share of EU extra-EU imports of unwrought gallium and germanium, year by year, in each unit
TRADE_ROWS = {"eur": d[d.reporter == "EU27"], "t": o.load_comext(["EU27"], unit="t")}

def china_share(unit):
    x = TRADE_ROWS[unit]
    gg = x[x["product"].isin(["81129289", "81129295"]) & (x.flow == o.IMPORT) & x.partner_type.isin(o.EXTRA_EU)]
    g = gg.groupby(["product", "year"]).value.sum().rename("total").reset_index()
    g = g.merge(gg[gg.partner == "CN"].groupby(["product", "year"]).value.sum().rename("china").reset_index(), how="left").fillna(0)
    g["China's share"] = g.china / g.total
    g["metal"] = g["product"].map({"81129289": "Gallium (81129289)", "81129295": "Germanium (81129295)"})
    return g

def build(unit):
    g = china_share(unit)
    fig = px.line(g, x="year", y="China's share", color="metal", markers=True,
                  labels={"China's share": f"China's share {UNIT_BY[unit]}"},
                  title=f"China's {SHARE_OF[unit]}: gallium and germanium")
    fig.add_vline(x=2023.6, line_dash="dot", line_color="#c0392b", annotation_text="China's export controls (August 2023)",
                  annotation_position="top left")
    fig.update_layout(height=440, yaxis_tickformat=".0%", xaxis_title=None, legend=dict(orientation="h", y=-0.15))
    fig.update_xaxes(dtick=1, range=[FIRST - 0.5, LAST + 0.5])     # one tick per year, 2015 to 2025 only
    better(fig, "↓ lower = better for sovereignty: Europe depends less on China")
    return fig

caption("fig 6.4")
unit_switch(build).show()

# China's share by year, in both units
caption("table 6.4")
pd.concat({UNIT_BY[u]: china_share(u).pivot(index="year", columns="metal", values="China's share") for u in UNIT}, axis=1).style.format("{:.0%}")
""")
interp("6-4")
conclusion(6, "6.5", "Find which single state could use a dependency, and whether diversification is real.", "c6")

# =====================================================================================================================
# 6. Levers (Part 5)
# =====================================================================================================================
section(
    7,
    "🏗️",
    "Is Europe building the capacity to decide for itself?",
    5,
    "Read the two levers the data can document: defence (research, then investment per member state), and the R&D of Europe's firms.",
    "Exposure says where Europe is weak; the levers say whether it is acting (Block 4).",
    [
        ("7-1", "Defence research and technology (R&T) against Europe's own 2% target"),
        ("7-2", "Member states: defence investment, 2025"),
        ("7-3", "Europe's share of the world's top R&D investors"),
        ("7-4", "Member states: who carries Europe's R&D share?"),
    ],
    """
**Reminder from [section 3.6](#sub-3-6).** The share of defence expenditure spent on research and technology, against the 2% target:

$$
R_y = \\frac{\\text{RT}_y}{D_y}
$$

| Symbol | Meaning | In the code |
|---|---|---|
| $y$ | A year, 2018 to 2025 | Defence sheet `EU27`, row 0 |
| $\\text{RT}_y$ | **Defence R&T expenditure** of the EU27 member states in year $y$, € million | Defence row `Defence R&T Expenditure` |
| $D_y$ | **Total defence expenditure** of the EU27 member states in year $y$, € million | Defence row `Total Defence Expenditure` |
| $R_y$ | The **R&T share**, compared with the target of 2% | `analyse.defence_rt`, field `share` |

[[sources:rt:short]]

**Reminder from [section 3.6](#sub-3-6), per member state.** The share of defence expenditure spent on defence investment, against the 20% benchmark:

$$
I_m = \\frac{\\text{INV}_m}{D_m}
$$

| Symbol | Meaning | In the code |
|---|---|---|
| $m$ | An EU member state | Defence sheet `Member States 2025`, column `EU MS` |
| $\\text{INV}_m$ | **Defence investment** of member state $m$ in 2025: equipment procurement + defence R&D, € million | Defence column `Defence Investment` |
| $D_m$ | **Total defence expenditure** of member state $m$ in 2025, € million | Defence column `Total Defence Expenditure` |
| $I_m$ | The **defence investment share**, compared with the benchmark of 20% | `analyse.defence_investment_2025`, field `share` |

[[sources:investment:short]]

**Reminder from [section 3.7](#sub-3-7).** The EU share of the R&D of the world's top 2,000 R&D investors, in one sector:

$$
E_{g,y} = \\frac{\\sum_{f \\in \\text{EU}} \\text{RD}_{f,y}}{\\sum_{f \\in \\text{Top}_{g,y}} \\text{RD}_{f,y}}
$$

| Symbol | Meaning | In the code |
|---|---|---|
| $g$ | A **sector**: ICT hardware, or Aerospace & Defence | R&D field `icb3_short` |
| $y$ | A year, 2011 to 2024 | R&D field `year` |
| $f$ | A **company** | one R&D row |
| $\\text{Top}_{g,y}$ | The companies of sector $g$ ranked 1 to 2,000 in the world in year $y$ | R&D field `world_rank_new` ≤ 2,000 |
| $f \\in \\text{EU}$ | A company of $\\text{Top}_{g,y}$ whose head office is in an EU member state | R&D field `new_country_iso` (DEC-031) |
| $\\text{RD}_{f,y}$ | The R&D of company $f$ in year $y$, € million | R&D field `rnd_eur` |
| $E_{g,y}$ | The **EU share** of the sector's top-2,000 R&D | `analyse.rd_shares` |

[[sources:rd_share:short]]

**Indicators.** Defence R&T ÷ defence expenditure against the 2% target of the European Defence Agency (the course comparison: actual | target | difference | % of target) · Defence investment ÷ defence expenditure per member state, against the 20% benchmark · EU share of the R&D of the world's top 2,000 R&D investors. **Sovereignty direction: up = stronger.**

**European production** (lever 1 · internal production) is not measured as a series; one official fact per stage and raw material gives its level, the production mark ([3.9](#sub-3-9), used in [8.2](#sub-8-2)).

| Angle | Question | What the answer decides |
|---|---|---|
| 🛡️ **Defence research** ([7.1](#sub-7-1)) | Do member states meet the target they set themselves? | Whether tomorrow's independent alternatives are being prepared |
| 🏛️ **Member states, defence** ([7.2](#sub-7-2)) | Does every member state put at least 20% of its defence budget into equipment and R&D? | Whether the effort is shared, or carried by a few |
| 🔬 **Industrial R&D** ([7.3](#sub-7-3)) | Do European firms keep their place in ICT hardware and in aerospace & defence? | Whether the technology of the alternatives is made in Europe |
| 🏛️ **Member states, R&D** ([7.4](#sub-7-4)) | Which member states' firms carry Europe's R&D share? | Whether Europe's capacity rests on many member states or on one |
""",
)
sub(
    "7-1",
    "🛡️ 7.1 Defence research and technology (R&T) against Europe's own 2% target",
    """
📖 **R&T (research and technology)**: in the European Defence Agency's definition, the part of defence research and development (R&D) that comes before a specific weapon system is designed: basic research, applied research and technology demonstration. R&D adds the development of the systems themselves.

🤔 Do EU member states spend 2% of their defence budget on research and technology, the benchmark they set themselves in the European Defence Agency? If the gap is closing, Europe is preparing its own alternatives.
""",
)
code("""
# Share of defence expenditure spent on R&T, EU27, against the 2% target
r = E["defence_rt"]
rt_series = pd.DataFrame([{"year": int(y), **v} for y, v in r["series"].items()])
fig = go.Figure(go.Bar(x=rt_series.year, y=rt_series.share, marker_color="#1f77b4",
                       text=(rt_series.share * 100).round(2).astype(str) + "%", textposition="outside", name="actual"))
fig.add_hline(y=r["target"], line_dash="dash", line_color="#d29922", annotation_text="collective benchmark: 2%")
fig.update_layout(title="Defence research and technology (R&T) as a share of total defence expenditure, EU27", height=420,
                  yaxis_tickformat=".1%", yaxis_range=[0, 0.025], yaxis_title="R&T (research and technology) ÷ defence expenditure")
fig.update_xaxes(dtick=1)
better(fig, "↑ higher = better for sovereignty: closer to Europe's own 2% target")
caption("fig 7.1")
fig.show()

# The comparison required by the course: actual | target | difference | % of target
first = rt_series.iloc[0]
caption("table 7.1")
pd.DataFrame([{"year": r["year"], "actual": f"{r['actual']:.2%}", "target": f"{r['target']:.0%}",
               "difference": f"{r['difference_pts']:+.2f} pts", "% of target": f"{r['pct_of_target']:.0%}",
               f"change since {int(first.year)}": f"{r['actual'] / first.share - 1:+.0%}",
               "gap": f"€{r['gap_meur'] / 1000:.1f} bn a year"}])
""")
interp("7-1")
sub(
    "7-2",
    "🏛️ 7.2 Member states: defence investment, 2025",
    """
🤔 Behind Europe's average, does every member state put a fair part of its defence budget into equipment and research? A member state far below the benchmark relies on what the others buy and develop.

📘 The Defence source does not publish research and technology (R&T, [7.1](#sub-7-1)) per member state. Per member state, it publishes **defence investment**: equipment procurement plus defence R&D. This step reads that measure, built in [3.6](#sub-3-6), against the 20% benchmark the member states set themselves in the European Defence Agency (DEC-042). It is a different measure from R&T.

📏 One bar per member state, 2025, sorted: green bars at or above the 20% benchmark, red bars below. The dashed line is the 20% benchmark; the dotted line is the EU27 as a whole. A `*` after a name marks a figure the source estimates.
""",
)
code("""
# Defence investment ÷ total defence expenditure, per member state, 2025, against the 20% benchmark
inv = E["defence_investment_2025"]
invest = pd.DataFrame(inv["member_states"]).sort_values("share")
invest["label"] = invest.member_state + invest.estimated.map({True: " *", False: ""})
fig = go.Figure(go.Bar(x=invest.share, y=invest.label, orientation="h",
                       marker_color=["#1a7f64" if s >= inv["benchmark"] else "#c0392b" for s in invest.share],
                       text=(invest.share * 100).round(1).astype(str) + "%", textposition="inside", insidetextanchor="end",
                       textfont_color="white", hovertemplate="%{y}: %{x:.1%} of defence expenditure<extra></extra>"))
# The two reference lines run under the bars; their labels sit above the plot, clear of the bars
for x, dash, colour, label, side in [(inv["benchmark"], "dash", "#d29922", f"collective benchmark: {inv['benchmark']:.0%}", "right"),
                                     (inv["eu27"]["share"], "dot", "#57606a", f"EU27: {inv['eu27']['share']:.1%}", "left")]:
    fig.add_vline(x=x, line_dash=dash, line_color=colour, line_width=2, layer="below")
    fig.add_annotation(x=x, y=1, xref="x", yref="paper", yanchor="bottom", xanchor=side, text=label,
                       showarrow=False, font=dict(color=colour, size=12))
fig.update_layout(title=f"Defence investment as a share of defence expenditure, by member state, {inv['year']}",
                  height=760, showlegend=False, yaxis_title=None,
                  xaxis=dict(tickformat=".0%", range=[0, 0.6], dtick=0.1,
                             title="defence investment (equipment + defence R&D) ÷ defence expenditure · * = estimated by the source"))
better(fig, "→ a longer bar = more of the defence budget goes to equipment and R&D: better for sovereignty")
caption("fig 7.2")
fig.show()

# The member states below the benchmark, with the EU27 as a whole for comparison
print(f"{(invest.share >= inv['benchmark']).sum()} of {len(invest)} member states at or above the {inv['benchmark']:.0%} benchmark")
table = pd.concat([invest[invest.share < inv["benchmark"]], pd.DataFrame([{"label": "EU27 (all member states)", **inv["eu27"]}])])
table = table[["label", "investment_meur", "total_meur", "share"]].rename(columns={
    "label": "member state", "investment_meur": "defence investment, € million",
    "total_meur": "defence expenditure, € million", "share": "defence investment share"})
caption("table 7.2")
table.style.format({"defence investment, € million": "{:,.0f}", "defence expenditure, € million": "{:,.0f}",
                    "defence investment share": "{:.1%}"}).hide(axis="index")
""")
interp("7-2")
sub(
    "7-3",
    "🔬 7.3 Europe's share of the world's top R&D investors",
    """
🤔 Do European firms hold a rising or falling share of the R&D spent by the world's top 2,000 R&D investors, in ICT hardware and in aerospace & defence? If it falls, the technology of the alternatives is increasingly made elsewhere.
""",
)
code("""
# Share of each region in the R&D of the world's top 2,000 investors, by sector
rows = [{"sector": sector, "region": region, "year": y, "share": s}
        for sector, v in E["rd_shares"].items() for region, values in v["shares"].items() for y, s in zip(v["years"], values)]
rd = pd.DataFrame(rows)
fig = px.line(rd[rd.region.isin(["EU", "US", "China"])], x="year", y="share", color="region", facet_col="sector", markers=True,
              color_discrete_map={"EU": "#d29922", "US": "#1f77b4", "China": "#c0392b"},
              labels={"share": "share of the top-2,000 R&D spending (€)"},
              title="Share of the R&D of the world's top 2,000 R&D investors, by region of the head office")
fig.update_layout(height=420, yaxis_tickformat=".0%", legend=dict(orientation="h", y=-0.15))
fig.for_each_annotation(lambda a: a.update(text=a.text.split("=")[1]))
fig.update_xaxes(title=None, dtick=1, tickangle=-45)       # one tick per year, 2011 to 2024
better(fig, "↑ a higher EU share = better for sovereignty")
caption("fig 7.3")
fig.show()

# First and last year, and the number of companies behind each share
companies = {sector: dict(zip(v["years"], v["companies"])) for sector, v in E["rd_shares"].items()}
table = rd[rd.year.isin([rd.year.min(), rd.year.max()]) & rd.region.isin(["EU", "US", "China"])] \\
    .pivot_table(index=["sector", "region"], columns="year", values="share")
print({s: f"{c[min(c)]} companies in {min(c)}, {c[max(c)]} in {max(c)}" for s, c in companies.items()})
caption("table 7.3")
table.style.format("{:.1%}")
""")
interp("7-3")
sub(
    "7-4",
    "🏛️ 7.4 Member states: who carries Europe's R&D share?",
    """
🤔 Europe's share of the world's top 2,000 R&D investors ([7.3](#sub-7-3)) is the sum of its member states' firms. Is it carried by many member states, or by one or two? If a single member state carries it, Europe's capacity in that sector rests on a handful of firms in one country.

📏 For each sector, each EU member state's share of the R&D spent by the world's top 2,000 R&D investors of that sector, year by year, stacked: the top of the stack is the EU share of [7.3](#sub-7-3). A company counts in the member state of its head office (JRC reclassification, DEC-031). The table gives 2024, with the number of firms behind each share.
""",
)
code("""
# Each EU member state's share of the sector's world top-2,000 R&D, year by year, stacked (the stack = the EU share)
STATE_PALETTE = px.colors.qualitative.Safe
fig = make_subplots(rows=1, cols=2, subplot_titles=list(E["rd_shares"]), shared_yaxes=True, horizontal_spacing=0.06)
colour, rows = {}, []
for col, (sector, v) in enumerate(E["rd_shares"].items(), start=1):
    ms = v["member_states"]
    order_ms = sorted(ms, key=lambda c: -ms[c]["share"].get(str(v["years"][-1]), 0))   # largest last-year share first
    for country in order_ms:
        colour.setdefault(country, STATE_PALETTE[len(colour) % len(STATE_PALETTE)])
        ys = [ms[country]["share"].get(str(y), 0) for y in v["years"]]
        fig.add_trace(go.Scatter(x=v["years"], y=ys, name=STATE.get(country, country), stackgroup=f"s{col}",
                                 legendgroup=country, showlegend=country not in [t.legendgroup for t in fig.data],
                                 line=dict(width=0.5, color=colour[country]),
                                 hovertemplate=STATE.get(country, country) + " %{x}: %{y:.1%}<extra></extra>"), row=1, col=col)
        last = str(v["years"][-1])
        rows.append({"sector": sector, "member state": STATE.get(country, country),
                     "share of the world's top-2,000 R&D, 2024": ms[country]["share"].get(last, 0),
                     "firms in the top 2,000, 2024": ms[country]["firms"].get(last, 0)})
fig.update_yaxes(tickformat=".0%", title_text="share of the world's top-2,000 R&D of the sector", row=1, col=1)
fig.update_xaxes(dtick=2)
fig.update_layout(height=460, legend=dict(orientation="h", y=-0.15),
                  title="EU member states' shares of the world's top-2,000 R&D, by sector")
better(fig, "↑ a higher stack = better for sovereignty; a stack made of one colour = Europe relies on one member state")
caption("fig 7.4")
fig.show()

table = pd.DataFrame(rows)
table = table[table["share of the world's top-2,000 R&D, 2024"] > 0].sort_values(
    ["sector", "share of the world's top-2,000 R&D, 2024"], ascending=[True, False])
caption("table 7.4")
table.style.format({"share of the world's top-2,000 R&D, 2024": "{:.1%}"}).hide(axis="index")
""")
interp("7-4")
conclusion(7, "7.5", "Read whether Europe is building capacity.", "c7")

# =====================================================================================================================
# 7. Priorities (Part 6)
# =====================================================================================================================
section(
    8,
    "🚦",
    "Where must Europe act first, and with which lever?",
    6,
    "Rank the stages by single-state exposure, then cross exposure with the coverage ratio to say, for each stage and raw material, which situation it is in and which lever fits.",
    "The analyst must decide which dependency to treat first and recommend a lever (DEC-019). Exposure alone ranks Europe's strengths with its dependencies; the coverage ratio tells them apart (DEC-036, DEC-047).",
    [("8-1", "Ranking of the stages"), ("8-2", "Exposure × coverage: where to act first, and with which lever")],
    """
**Reminder from [section 3.8](#sub-3-8).** Stages ranked by the share of their first state supplier, with the euros it supplies:

$$
V_{s} = S^{\\text{top}}_{s,2025} \\times M_{s,2025}
$$

| Symbol | Meaning | In the code |
|---|---|---|
| $s$ | A stage | `chains.py` |
| $S^{\\text{top}}_{s,2025}$ | The first state supplier's share of $s$ in 2025 ([3.2](#sub-3-2)): the **ranking key**, largest first | `analyse.priorities`, field `top_share` |
| $M_{s,2025}$ | Europe's extra-EU imports of $s$ in 2025, in € | field `imports` |
| $V_s$ | The **euros supplied by the first state supplier**: shown next to the rank, so a small flow keeps its rank | field `value_top_state` |

[[sources:ranking:short]]

**Reminder from [section 3.9](#sub-3-9).** Each stage and each raw material is placed by its **exposure** (first state supplier's share $S^{\\text{top}}$) and Europe's **coverage ratio** (its own exports ÷ imports $C$), which gives one of four situations. Its **production mark** (an official fact) then chooses the lever:

| Symbol | Meaning | In the code |
|---|---|---|
| $S^{\\text{top}}$ | **Exposure**: the first state supplier's share of the stage or raw material in 2025 ([3.2](#sub-3-2)) | `observatory.concentration`, `top_share`; raw materials: `edition["trade"]["production"]["raw_materials"]` |
| $C$ | **Coverage ratio**: Europe's own exports ÷ imports of the stage or raw material in 2025 ([3.1](#sub-3-1)) | `edition["trade"]["production"]`, field `ratio` |

| | Europe buys more than it sells ($C$ < 0.8) | Balanced (0.8 ≤ $C$ < 1.2) | Europe sells more than it buys ($C$ ≥ 1.2) |
|---|---|---|---|
| **One state supplies at least 25%** | 🔴 **Dependency** | ⚪ **Balanced**: read case by case | 🟢 **Strength**: protect it, use it as leverage |
| **Supply spread (under 25%)** | 🟠 **Watch** | ⚪ **Balanced**: read case by case | 🟢 **Strength**: protect it, use it as leverage |

| Dependency or watch, and the mark is… | 🟩 Europe produces it at scale | 🟨 Europe produces some of it | 🟥 Europe produces little or none |
|---|---|---|---|
| Lever suggested | lever 1 · internal production: buy from European producers | lever 1 · internal production: grow it | dependency: lever 4 · secured access to primary resources (raw material) or lever 3 · independent alternatives to external production (stage), + lever 5 · secured external supply; watch: lever 5 · secured external supply |

[[sources:matrix:short]]

[[sources:marks:short]]

The ranking, the thresholds (0.8, 1.2, 25%) and the mark rule are **our choice**, labelled as such; 0.8 and 1.2 are recorded in DEC-035, 25% in DEC-037, the mark and lever rule in DEC-043. The lever follows the situation **by value (€)**; the situation by weight is shown next to it (DEC-046). The lever is a suggestion: the analyst recommends (DEC-019).

⚠️ **Limit.** The coverage ratio is Europe's own trade (exports can include re-exports): it is **not measured production**. The production mark completes it with an official fact; the facts date from 2016 to 2021, depending on the document.
""",
)
sub(
    "8-1",
    "🏅 8.1 Ranking of the stages",
    """
🤔 Which stages combine a high share for one state with a meaningful flow? If the top of the ranking is upstream, Europe's first priority is its raw materials, not its finished products.
""",
)
code("""
# Stages ranked by the share of their first state supplier, last year, EU level (rule of DEC-022)
p = pd.DataFrame(T["priorities"])
p.insert(0, "rank", range(1, len(p) + 1))
p["key"] = p["stage"]                                     # the stage key, kept to look up the stage's balance
p["chain"], p["stage"], p["first state supplier"] = p["key"].map(STAGE_CHAIN), p["key"].map(STAGE_NAME), p["top_state"].map(name)
p["€ bn from the first state supplier"] = p["value_top_state"] / 1e9
P = T["production"]
p["exports ÷ imports"] = p["key"].map(lambda k: P["stages"][k]["ratio"])
p["Europe…"] = p["key"].map(lambda k: P["stages"][k]["reading"])
# The same stages by weight (tonnes): first state supplier, its share, and the balance
Tt = E["trade_tonnes"]
p["first state supplier, tonnes"] = p["key"].map(lambda k: name(Tt["stage_concentration"][k][str(LAST)]["top_state"]))
p["first state supplier's share, tonnes (weight)"] = p["key"].map(lambda k: Tt["stage_concentration"][k][str(LAST)]["top_share"])
p["exports ÷ imports, tonnes"] = p["key"].map(lambda k: Tt["production"]["stages"][k]["ratio"])
caption("table 8.1")
by_chain(p[["rank", "chain", "stage", "first state supplier", "top_share", "€ bn from the first state supplier", "exports ÷ imports", "Europe…",
            "first state supplier, tonnes", "first state supplier's share, tonnes (weight)", "exports ÷ imports, tonnes",
            "hidden_share", "hhi"]].rename(columns=HEADERS),
         {HEADERS["top_share"]: "{:.1%}", HEADERS["hidden_share"]: "{:.1%}", "first state supplier's share, tonnes (weight)": "{:.1%}",
          "€ bn from the first state supplier": "{:.2f}", "concentration (HHI)": "{:.3f}", "exports ÷ imports": "{:.2f}",
          "exports ÷ imports, tonnes": "{:.2f}"})
""")
interp("8-1")
sub(
    "8-2",
    "🧭 8.2 Exposure × coverage: where to act first, and with which lever",
    """
🤔 Once exposure is read with the coverage ratio, which items are real dependencies, which are strengths, and which lever fits each? A trade deficit does not say whether Europe can produce: the production mark does. If Europe produces little or none (🟥), the lever is secured supply; if it produces some (🟨), grow it; if European producers exist (🟩), buy from them.

📏 Each point is a stage, or a raw material read on its own (◆): its exports ÷ imports (x, log scale) and the share of its first state supplier (y). The raw-material stages are replaced by their raw materials. *🛰️ Space · Spacecraft and launchers* is hardly imported, so it has no import share: it is in the table as a strength, not on the figure.
""",
)
code("""
# The exposure × coverage matrix (rule of 3.9, `matrix_for`), drawn with its four situations, in each unit
def build(unit):
    matrix = matrix_for(unit)
    fig = go.Figure()
    x0, x1 = 0.05, 9                                          # x range of the figure (log scale)
    for (xa, xb, ya, yb, colour, label) in [
            (x0, LOW, CONC, 1, "rgba(192, 57, 43, 0.10)", "🔴 Dependency"),
            (x0, LOW, 0, CONC, "rgba(230, 126, 34, 0.10)", "🟠 Watch"),
            (LOW, HIGH, 0, 1, "rgba(154, 164, 173, 0.12)", "⚪ Balanced"),
            (HIGH, x1, 0, 1, "rgba(26, 127, 100, 0.10)", "🟢 Strength")]:
        fig.add_shape(type="rect", x0=xa, x1=xb, y0=ya, y1=yb, fillcolor=colour, line_width=0, layer="below")
        fig.add_annotation(x=np.log10((xa * xb) ** 0.5), y=0.97 if yb == 1 else 0.03, text=f"<b>{label}</b>", showarrow=False,
                           font=dict(size=12))       # zone labels on the top and bottom edges, away from the points
    fig.add_hline(y=CONC, line_dash="dot", line_color="#666", annotation_text="one state supplies 25% (our choice, DEC-037)",
                  annotation_position="bottom right")
    fig.add_hline(y=0.65, line_dash="dash", line_color="#c0392b",
                  annotation_text="65%: EU cap on one third country, strategic raw materials (CRMA, Art. 5)",
                  annotation_position="top right")

    shown = matrix[matrix["share"].notna()]
    for _, r in shown.iterrows():
        fig.add_trace(go.Scatter(
            x=[r["ratio"]], y=[r["share"]], mode="markers", showlegend=False,
            marker=dict(size=15, symbol="diamond" if r["kind"] == "raw material" else "circle",
                        color=CHAIN_COLORS.get(r["chain"], "#555555"), line=dict(color="white", width=1)),
            hovertemplate=f"{r['item']}<br>first state supplier: {r['first state supplier']} %{{y:.0%}}<br>exports ÷ imports: %{{x:.2f}}<extra></extra>"))
        ax, ay = r["offset"]                                   # a short callout, offset so close points stay readable
        fig.add_annotation(x=np.log10(r["ratio"]), y=r["share"], text=f"{r['label']} · {r['first state supplier']}", ax=ax, ay=ay,
                           showarrow=True, arrowhead=0, arrowwidth=1, arrowcolor="#9aa4ad", font=dict(size=11),
                           bgcolor="rgba(255, 255, 255, 0.75)")
    for chain, colour in CHAIN_COLORS.items():                # legend: chains, then the raw-material marker
        fig.add_trace(go.Scatter(x=[None], y=[None], mode="markers", marker=dict(size=12, color=colour), name=chain))
    fig.add_trace(go.Scatter(x=[None], y=[None], mode="markers", name="◆ raw material (dark grey: used by two chains)",
                             marker=dict(size=12, symbol="diamond", color="#555555")))
    ticks = [0.1, 0.2, 0.5, 0.8, 1, 1.2, 2, 5]
    fig.update_xaxes(type="log", range=[np.log10(x0), np.log10(x1)], tickvals=ticks, ticktext=[f"{v:g}" for v in ticks],
                     title=f"Coverage ratio: Europe's extra-EU exports ÷ imports {UNIT_BY[unit]}, 2025 (log scale)")
    fig.update_yaxes(range=[0, 1.02], tickformat=".0%", title=f"Exposure: first state supplier's {SHARE_OF[unit]}, 2025")
    fig.update_layout(height=680, title=f"Exposure × coverage, {UNIT_BY[unit]}, 2025: where to act first, with which lever",
                      legend=dict(orientation="h", y=-0.15))
    return fig

caption("fig 8.2")
unit_switch(build).show()

# The table: situation and suggested lever for every item, from where to act first to Europe's strengths
order = {"🔴 Dependency": 0, "🟠 Watch": 1, "⚪ Balanced": 2, "🟢 Strength": 3}
m_e, m_t = matrix_for("eur"), matrix_for("t").set_index("key")
table = m_e.assign(o=m_e["situation"].map(order)).sort_values(["o", "share"], ascending=[True, False])
table["situation, tonnes"] = table["key"].map(m_t["situation"])
table["first state supplier's share, tonnes (weight)"] = table["key"].map(m_t["share"])
caption("table 8.2")
by_chain(table[["chain", "item", "first state supplier", "share", "ratio", "situation", "situation, tonnes",
                "first state supplier's share, tonnes (weight)", "Europe produces it?", "lever (suggested)"]].rename(
             columns={"share": "first state supplier's share, € (value)", "ratio": "exports ÷ imports (€)", "situation": "situation (€)"}),
         {"first state supplier's share, € (value)": lambda v: "—" if pd.isna(v) else f"{v:.1%}",
          "first state supplier's share, tonnes (weight)": lambda v: "—" if pd.isna(v) else f"{v:.1%}", "exports ÷ imports (€)": ratio_text})
""")
code("""
# One official fact per item: our reading, the document's words, and where to check it (production.py, DEC-043).
# The table is long: it sits in a collapsible block, closed by default; a click on its title opens it.
def source(key):
    f, s = FACTS[key], SOURCES[FACTS[key]["source"]]
    return f"<a href='{s['url']}' target='_blank'>{s['title']}</a>, {s['publisher']}, {s['date']}, {f['where']}"

facts = table[["chain", "item", "key"]].copy()
facts["mark"] = facts["key"].map(lambda k: FACTS[k]["mark"])
facts["official fact (our reading)"] = facts["key"].map(
    lambda k: FACTS[k]["fact"] + (f" ⚠️ Not covered: {FACTS[k]['partial']}." if "partial" in FACTS[k] else ""))
facts["the document's words"] = facts["key"].map(lambda k: f"“{FACTS[k]['quote']}”")
facts["source"] = facts["key"].map(source)
caption("table 8.2b")
display(HTML(
    "<details><summary style='cursor: pointer; font-size: 1.05em; padding: 6px 0;'>"
    "<b>📚 Open or close the table</b></summary>"
    + by_chain(facts.drop(columns="key")).to_html() + "</details>"))
""")
interp("8-2")
conclusion(8, "8.3", "Say where Europe must act first, and with which lever.", "c8")

# =====================================================================================================================
# 8. What we learned, 9. Continuing the work (NASA sections 22-23)
# =====================================================================================================================
md(f"""
<a id="section-9"></a>

<div style="background-color: rgba(31, 119, 180, 0.14); border-left: 8px solid #1f77b4; border-radius: 6px; padding: 2px 16px; margin-top: 28px;">

## 🏁 9. What we learned

</div>

<div {PURPLE}>

- **Why**: The findings are spread over five watches; this is the answer of the edition and its limits, in one place.

</div>

<div {PURPLE}>

{TEXT["synthesis"]["found"].strip()}

</div>
""")
md(f"""
<a id="section-next"></a>

<div style="background-color: rgba(31, 119, 180, 0.14); border-left: 8px solid #1f77b4; border-radius: 6px; padding: 2px 16px; margin-top: 28px;">

## 🚪 10. Continuing the work

</div>

<div {PURPLE}>

{TEXT["next"]["found"].strip()}

</div>
""")


def build():
    nb = new_notebook(
        cells=cells,
        metadata={
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python"},
        },
    )
    ExecutePreprocessor(timeout=900, kernel_name="python3").preprocess(nb, {"metadata": {"path": str(ROOT)}})
    nbformat.write(nb, NOTEBOOK)
    body, _ = HTMLExporter(template_name="lab").from_notebook_node(
        nb, resources={"metadata": {"name": "European Technology Sovereignty Observatory · review"}}
    )
    # Plotly's notebook renderer adds a MathJax 3 loader to every figure; the page already runs MathJax 2 for the
    # formulas, and loading both throws console errors. The figures use no LaTeX, so the extra loader is removed.
    body = body.replace(
        '<script src="https://cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/es5/tex-svg.min.js"></script>', ""
    )
    HTML.parent.mkdir(parents=True, exist_ok=True)
    HTML.write_text(body, encoding="utf-8")
    print(f"Wrote {NOTEBOOK.name} ({len(nb.cells)} cells) and {HTML.relative_to(ROOT)}")


if __name__ == "__main__":
    build()
