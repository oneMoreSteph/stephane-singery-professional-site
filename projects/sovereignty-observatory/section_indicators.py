"""Section 3 of the REVIEW notebook: "📐 Building the indicators" (not delivered, DEC-025).

Same order as the NASA reference (sections 3.1 and 5.1–5.3): for each indicator, one plain sentence, the formula, a
symbol table, a worked example with this edition's figures, then the code that computes it with a preview.
Called by build_notebook.py, which provides the cell helpers.
"""


def add(section, sub, md, code, interp, conclusion):
    section(
        3,
        "📐",
        "Building the indicators",
        1,
        "Build every indicator of the edition step by step: what it measures, its formula, its symbols, a worked example with this edition's figures, and the code that computes it.",
        "An indicator must be understood before it is read. Each watch, from section 4 on, uses these formulas and recalls where they were built.",
        [
            ("3-1", "Coverage ratio, and how a balance is read"),
            ("3-2", "First state supplier's share"),
            ("3-3", "Supplier concentration (HHI)"),
            ("3-4", "Apparent diversification"),
            ("3-5", "Single-state footprint"),
            ("3-6", "Defence: research and technology (R&T) against 2%, defence investment against 20%"),
            ("3-7", "EU share of the R&D of the world's top 2,000"),
            ("3-8", "Ranking rule"),
            ("3-9", "Exposure × coverage matrix"),
            ("3-10", "Applying them in code"),
        ],
        r"""
**Products and stages.** An indicator is computed on a **product** (one product code, with its official meaning) or on a **stage** (a set of products, [1.3](#sub-1-3)). The three raw-material stages are made of these products:

| Raw-material stage | Its products (code) |
|---|---|
| *💻 Semiconductors → compute · Raw materials* | high-purity silicon (`280461`), gallium (`81129289`), germanium (`81129295`) |
| *📡 Telecommunications · Raw materials* | gallium (`81129289`), germanium (`81129295`), **rare-earth metals** (`280530`), **rare-earth compounds** (`2846`) |
| *🛰️ Space · Raw materials* | titanium (`8108`) |

Every indicator is computed by `analyse.py` from the three sources and written to the edition file. This section builds each one by hand on one example, then [3.10](#sub-3-10) recomputes them all in code and checks they match the edition file.

| Indicator | Watch | What it measures | Sovereignty direction |
|---|---|---|---|
| ⚖️ Coverage ratio ([3.1](#sub-3-1)) | Dependencies | exports ÷ imports of a chain, a stage or a raw material | up = stronger |
| 🎯 First state supplier's share ([3.2](#sub-3-2)) | Chokepoints | the slice of a stage's imports supplied by its first state supplier | up = weaker |
| 🧮 Concentration, HHI ([3.3](#sub-3-3)) | Instrumentalisation risk | few large suppliers or many small ones | up = weaker |
| 🎭 Apparent diversification ([3.4](#sub-3-4)) | Instrumentalisation risk | concentration falls, the same state stays first upstream | flag |
| 🗺️ Single-state footprint ([3.5](#sub-3-5)) | Instrumentalisation risk | at how many stages one state supplies at least 10% | up = weaker |
| 🛡️ Defence R&T share ([3.6](#sub-3-6)) | Levers | defence research ÷ defence spending, against 2% | up = stronger |
| 🏛️ Defence investment share ([3.6](#sub-3-6)) | Levers | per member state: equipment + defence R&D ÷ defence spending, against 20% | up = stronger |
| 🔬 EU share of top-2,000 R&D ([3.7](#sub-3-7)) | Levers | European firms' slice of the world's top industrial R&D | up = stronger |
| 🚦 Ranking ([3.8](#sub-3-8)) | Priorities | which stage to treat first | — |
| 🧭 Exposure × coverage ([3.9](#sub-3-9)) | Priorities | situation of each stage and raw material | — |
| 🟩🟨🟥 Production mark ([3.9](#sub-3-9)) | Priorities | whether Europe produces the item itself, from an official fact; it chooses the lever | 🟩 = stronger |
""",
    )

    # ------------------------------------------------------------------------------------------------ 3.1 coverage
    sub(
        "3-1",
        "⚖️ 3.1 Coverage ratio, and how a balance is read",
        r"""
The **coverage ratio** compares what Europe sells to the rest of the world with what it buys from it. For a chain $c$ in year $y$, all its stages are summed:

$$
C_{c,y} = \frac{\sum_{s \in c} X_{s,y}}{\sum_{s \in c} M_{s,y}}
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $c$ | A value chain: 💻 Semiconductors → compute, 📡 Telecommunications or 🛰️ Space | `chains.py` ([1.3](#sub-1-3)) |
| $s \in c$ | A stage of chain $c$: a set of products | `chains.py`: the product codes of the stage ([1.4](#sub-1-4)) |
| $y$ | A year, 2015 to 2025 | Trade column `TIME_PERIOD` |
| $X_{s,y}$ | Extra-EU **exports** of stage $s$ in year $y$, in € | Trade rows with reporter `EU27_2020`, flow `2`, a non-EU partner (state or hidden), the stage's products; summed |
| $M_{s,y}$ | Extra-EU **imports** of stage $s$ in year $y$, in € | The same rows with flow `1` |
| $C_{c,y}$ | The coverage ratio | Not in the file: we compute it |

The same formula, with one stage instead of a chain, gives a **stage's balance** ([4.4](#sub-4-4)); with one product code, a **raw material's balance** ([4.6](#sub-4-6)).

**How a ratio is read** (thresholds **our choice**, labelled as such):

| Ratio | Reading |
|---|---|
| C ≥ 1.2 | Europe **sells more than it buys** |
| 0.8 ≤ C < 1.2 | **balanced** |
| C < 0.8 | Europe **buys more than it sells** |

[[sources:coverage]]

✏️ **Example: 📡 Telecommunications in 2025.** Europe exported $X = €51.9$ bn and imported $M = €78.1$ bn:

$$
C = \frac{51.9}{78.1} = 0.66 < 0.8 \quad\Rightarrow\quad \text{Europe buys more than it sells}
$$

✏️ **Example: the product high-purity silicon (`280461`) in 2025**, one of the products of *💻 Semiconductors → compute · Raw materials*. Europe exported €765.5 m and imported €125.2 m:

$$
C = \frac{765.5}{125.2} = 6.11 \ge 1.2 \quad\Rightarrow\quad \text{Europe sells more than it buys}
$$
""",
    )
    md("**💻 Applying it in code**")
    code(r"""
# Extra-EU imports and exports of each stage, at EU level (observatory.extra_totals)
tot = o.extra_totals(o.stage_table(eu))

# Chain = sum of its stages; coverage = exports ÷ imports
tel = tot[(tot.chain == "telecom") & (tot.year == LAST)][["stage", "imports", "exports"]]
X, M = tel.exports.sum(), tel.imports.sum()
print(f"📡 Telecommunications {LAST}: X = €{X/1e9:.1f} bn, M = €{M/1e9:.1f} bn, C = {X/M:.2f}")

# One raw material: the same formula on one product code
si = eu[(eu["product"] == "280461") & (eu.year == LAST) & eu.partner_type.isin(o.EXTRA_EU)].groupby("flow").value.sum()
print(f"{SHORT['280461']} {LAST}: X = €{si[o.EXPORT]/1e6:.1f} m, M = €{si[o.IMPORT]/1e6:.1f} m, C = {si[o.EXPORT]/si[o.IMPORT]:.2f}")

# Preview: the stages of the chain, with their own ratio
preview = pd.DataFrame({"stage": tel.stage.map(STAGE), "imports (€ bn)": tel.imports / 1e9,
                        "exports (€ bn)": tel.exports / 1e9, "exports ÷ imports": tel.exports / tel.imports})
caption("table 3.1")
preview.style.format(precision=2).hide(axis="index")
""")

    # ------------------------------------------------------------------------------------------------ 3.2 first state supplier's share
    sub(
        "3-2",
        "🎯 3.2 First state supplier's share",
        r"""
The **first state supplier's share** is the slice of Europe's extra-EU imports of a product, or of a stage, supplied by its first non-EU state:

$$
S^{\text{top}}_{i,y} = \frac{\max_{k \in K} M_{i,k,y}}{M_{i,y}}
\qquad\text{with}\qquad
M_{i,y} = \sum_{k \in K \cup H} M_{i,k,y}
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $i$ | A **product** (one product code, e.g. rare-earth metals `280530`) or a **stage** (a set of products) | Trade column `product`; `chains.py` for stages |
| $K$ | The non-EU **states** | Trade partners of two letters, not EU members ([1.2](#sub-1-2)) |
| $H$ | The **hidden partners**: `QZ` secret partner, `QW` country not specified, `QS`, `QP` | Trade partners `Q…` ([2.4](#sub-2-4)) |
| $M_{i,k,y}$ | Imports of $i$ from partner $k$ in year $y$, in € | Trade rows with flow `1` |
| $M_{i,y}$ | All extra-EU imports of $i$, **hidden partners included** | Sum over $K \cup H$ |
| $S^{\text{top}}_{i,y}$ | The share of the first state supplier | Not in the file: we compute it |

- 🕶️ Hidden partners stay in the denominator: no state's share is inflated by trade we cannot see, but a hidden partner is never "the first state supplier".

[[sources:top_share]]

✏️ **Example: the product rare-earth metals (`280530`) in 2025.** Europe imported €11.3 m of rare-earth metals from outside the EU; China supplied €8.8 m of it (no hidden partner that year):

$$
S^{\text{top}} = \frac{8.8}{11.3} = 78.4\%
$$

At stage level, the same formula gives 44.4% for China at *📡 Telecommunications · Raw materials* (gallium, germanium, rare-earth metals, rare-earth compounds): mixing four products dilutes China's weight in rare-earth metals.
""",
    )
    md("**💻 Applying it in code**")
    code(r"""
# The product rare-earth metals (280530): Europe's extra-EU imports by partner in the last year, hidden partners included
re_metals = eu[(eu["product"] == "280530") & (eu.year == LAST) & (eu.flow == o.IMPORT) & eu.partner_type.isin(o.EXTRA_EU)]
M = re_metals.value.sum()
first = re_metals[re_metals.partner_type == "non-EU state"].sort_values("value", ascending=False).iloc[0]
print(f"{SHORT['280530']} (280530) {LAST}: M = €{M/1e6:.1f} m, first state supplier {name(first.partner)} €{first.value/1e6:.1f} m, "
      f"S_top = {first.value / M:.1%}")

# Every stage: each partner's share of the stage's extra-EU imports (observatory.supplier_shares), used from here on
sh = o.supplier_shares(o.stage_table(eu))

# Preview: the five largest suppliers of rare-earth metals
preview = pd.DataFrame({"partner": re_metals.partner.map(name), "imports (€ m)": re_metals.value / 1e6,
                        "share of Europe's extra-EU imports": re_metals.value / M}).sort_values("imports (€ m)", ascending=False)
caption("table 3.2")
preview.head(5).style.format({"imports (€ m)": "{:.2f}", "share of Europe's extra-EU imports": "{:.1%}"}).hide(axis="index")
""")

    # ------------------------------------------------------------------------------------------------ 3.3 HHI
    sub(
        "3-3",
        "🧮 3.3 Supplier concentration (HHI)",
        r"""
**Concentration** says whether the imports of a product, or of a stage, come from many small suppliers or from a few large ones. The Herfindahl–Hirschman index (HHI) adds up the squared shares of the suppliers:

$$
\text{HHI}_{i,y} = \sum_{k \in K} \left( \frac{M_{i,k,y}}{\sum_{j \in K} M_{i,j,y}} \right)^{2}
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $i$ | A product or a stage | [3.2](#sub-3-2) |
| $K$ | The non-EU states that supply $i$ | Trade partners ([1.2](#sub-1-2)) |
| $\frac{M_{i,k,y}}{\sum_{j \in K} M_{i,j,y}}$ | Share of state $k$, **among states only** | Computed |
| $\text{HHI}_{i,y}$ | From close to 0 (many small suppliers) to 1 (one single supplier) | Not in the file: we compute it |

- 🕶️ **Hidden partners are left out of the HHI**: a code such as `QZ` can hide several countries, so it is not one supplier. Their share is shown next to the HHI instead.
- 📏 **Reading bands**: under 0.10 not concentrated, 0.10 to 0.20 moderately concentrated, above 0.20 highly concentrated. The thresholds are the HHI levels of the EU's own merger guidelines (1000 and 2000, §19–20), chosen by Stéphane; the three names are our labels. The EU's Critical Raw Materials Act also uses the HHI to measure concentration of supply (Regulation (EU) 2024/1252, Annex II).

For a **chain**, the HHI of its stages are averaged, each weighted by the stage's imports, so a large stage counts more than a small one:

$$
\text{HHI}_{c,y} = \frac{\sum_{s \in c} \text{HHI}_{s,y} \, M_{s,y}}{\sum_{s \in c} M_{s,y}}
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $c$ | A **chain** | `chains.py` |
| $s \in c$ | Each **stage** $s$ of chain $c$ (the spacecraft stage excluded: read on the export side only) | `chains.py` |
| $\text{HHI}_{s,y}$ | The concentration of stage $s$ in year $y$ (formula above, with $i = s$) | Computed |
| $M_{s,y}$ | Europe's extra-EU imports of stage $s$ in year $y$, in €: the **weight** of the stage | Trade rows with flow `1` |
| $\text{HHI}_{c,y}$ | The concentration of the chain: its stages' HHI, each weighted by its imports | Not in the file: we compute it |

[[sources:hhi]]

✏️ **Example: the product rare-earth metals (`280530`) in 2025.** 20 states supplied it:

| State | Share among states | Share squared |
|---|---|---|
| China | 0.784 | 0.614 |
| Viet Nam | 0.083 | 0.007 |
| United States | 0.037 | 0.001 |
| Japan | 0.035 | 0.001 |
| Thailand | 0.033 | 0.001 |
| 15 other states, 0.029 together | — | 0.000 |
| **HHI** | **1.000** | **0.625** |

Rare-earth metals are **highly concentrated**, and **China alone brings 0.614 of the 0.625**.

The stage *📡 Telecommunications · Raw materials*, which holds four products (gallium, germanium, rare-earth metals, rare-earth compounds), has an HHI of only 0.241: putting products together hides how concentrated one of them is. This is why raw materials are also read product by product ([4.6](#sub-4-6)).

✏️ **Example: the chain 📡 Telecommunications in 2025.** Its four stages, weighted by their imports (€ bn): *Raw materials* (the four products above, HHI 0.241), *Semiconductor components* (0.120), *Network equipment* (0.170), *Optical fibre and cables* (0.170):

$$
\text{HHI}_c = \frac{0.241 \times 0.15 + 0.120 \times 44.0 + 0.170 \times 32.5 + 0.170 \times 1.4}{0.15 + 44.0 + 32.5 + 1.4} = 0.142
$$

The small raw-material stage is the most concentrated, but weighs little in the chain's average: this is why each stage is also read on its own (section [6](#section-6)).
""",
    )
    md("**💻 Applying it in code**")
    code(r"""
# HHI of the product rare-earth metals: shares among states only, squared, summed
x = re_metals[re_metals.partner_type == "non-EU state"].copy()
x["share among states"] = x.value / x.value.sum()
x["share squared"] = x["share among states"] ** 2
print(f"{SHORT['280530']} (280530) {LAST}: {len(x)} states, HHI = {x['share squared'].sum():.3f}")

# The stage that holds it, and the chain (observatory.concentration does it for every stage and year)
conc = o.concentration(sh)
stage = conc[(conc.stage == "tel_up") & (conc.year == LAST) & (conc.reporter == "EU27")].iloc[0]
print(f"{STAGE['tel_up']} (gallium, germanium, rare-earth metals, rare-earth compounds) {LAST}: HHI = {stage.hhi:.3f}")
c = conc[(conc.chain == "telecom") & (conc.year == LAST) & (conc.reporter == "EU27")]
print(f"{CHAIN['telecom']} {LAST}: weighted HHI = {(c.hhi * c.imports).sum() / c.imports.sum():.3f}")

# Preview: the five largest states of rare-earth metals
preview = x.sort_values("value", ascending=False).head(5).assign(state=lambda t: t.partner.map(name))
caption("table 3.3")
preview[["state", "share among states", "share squared"]].style.format(precision=3).hide(axis="index")
""")

    # ------------------------------------------------------------------------------------------------ 3.4 apparent diversification
    sub(
        "3-4",
        "🎭 3.4 Apparent diversification",
        r"""
Diversification is not independence (backbone, Block 3). A chain's diversification is **apparent** when its concentration falls, yet at its raw materials the same state stays first, or a new first state supplier holds a larger share than the old one (DEC-045). It is **real** only when the first state supplier changes **and** its share falls:

$$
\text{apparent}_c = \Big( \text{HHI}_{c,2025} < \text{HHI}_{c,2015} \Big) \;\textbf{and}\; \Big( \text{first}_{c,2025} = \text{first}_{c,2015} \;\textbf{or}\; S^{\text{top}}_{c,2025} \ge S^{\text{top}}_{c,2015} \Big)
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $\text{HHI}_{c,y}$ | Concentration of chain $c$ in year $y$ | [3.3](#sub-3-3) |
| $\text{first}_{c,y}$ | The first state supplier of the chain's **raw-material stage** (its products, listed at the start of this section) in year $y$ | [3.2](#sub-3-2), first stage of the chain |
| $S^{\text{top}}_{c,y}$ | That first state supplier's share of Europe's extra-EU imports of the raw-material stage in year $y$ | [3.2](#sub-3-2) |
| $\text{apparent}_c$ | True or false | Not in the file: we compute it |

[[sources:apparent]]

✏️ **Example: 📡 Telecommunications.** Its HHI fell from 0.146 (2015) to 0.142 (2025), and China was first at its raw materials (gallium, germanium, rare-earth metals, rare-earth compounds) in both years: the chain is **flagged** 🎭.

✏️ **Example: 💻 Semiconductors → compute.** Its HHI fell too (0.152 → 0.142), and the first state supplier at its raw materials changed, South Korea → United States. But the new first state supplier holds more than the old one: $S^{\text{top}}$ rose from 38.0% to 62.5%. One state holds more of the raw materials than before: the chain is **flagged** 🎭.

Diversification would be real if a new first state supplier held a smaller share than the old one. No chain meets it in this edition, by value or by weight ([6.2](#sub-6-2)).
""",
    )
    md("**💻 Applying it in code**")
    code(r"""
# The conditions, chain by chain (analyse.apparent_diversification writes them in the edition file)
caption("table 3.4")
pd.DataFrame([{"chain": CHAIN[c], f"HHI {FIRST}": v["hhi_first"], f"HHI {LAST}": v["hhi_last"],
               "HHI falls": v["hhi_last"] < v["hhi_first"],
               f"first state supplier {FIRST}": name(v["upstream_top_first"]), f"first state supplier {LAST}": name(v["upstream_top_last"]),
               f"its share {FIRST}": f"{v['upstream_share_first']:.1%}", f"its share {LAST}": f"{v['upstream_share_last']:.1%}",
               "same first state supplier": v["upstream_top_first"] == v["upstream_top_last"],
               "first state supplier's share rose": v["upstream_share_last"] >= v["upstream_share_first"], "apparent": v["flag"]}
              for c, v in T["apparent_diversification"].items()])
""")

    # ------------------------------------------------------------------------------------------------ 3.5 footprint
    sub(
        "3-5",
        "🗺️ 3.5 Single-state footprint",
        r"""
The **footprint** of a state is its share at every stage of the three chains in 2025, read across: a state with large shares at many stages could hit several critical systems with one decision.

$$
N_k = \#\big\{ s \;:\; S_{s,k,2025} \ge 10\% \big\}
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $S_{s,k,2025}$ | Share of state $k$ in the extra-EU imports of stage $s$, in 2025 (same share as [3.2](#sub-3-2)) | Computed |
| $10\%$ | The threshold above which a state counts at a stage: **our choice** | — |
| $N_k$ | The number of stages where state $k$ supplies at least 10% | Not in the file: we compute it |

*🛰️ Space · Spacecraft and launchers* is left out: Europe hardly imports them, so the footprint covers the 10 other stages.

[[sources:footprint]]

✏️ **Example: China in 2025.** Its shares are at least 10% at 9 of the 10 stages, all but *💻 Semiconductors → compute · Chip-making machinery* (2.3%): $N_{\text{China}} = 9$.
""",
    )
    md("**💻 Applying it in code**")
    code(r"""
# China's share at each stage, and the count of stages at 10% or more
f = T["footprint"]
china = pd.Series(f["shares"][f["states"].index("CN")], index=[STAGE[k] for k in f["stages"]], name="China's share")
print(f"N_China = {(china >= 0.10).sum()} of {len(china)} stages")
caption("table 3.5")
china.to_frame().style.format("{:.1%}")
""")

    # ------------------------------------------------------------------------------------------------ 3.6 defence R&T
    sub(
        "3-6",
        "🛡️ 3.6 Defence: research and technology (R&T) against 2%, defence investment against 20%",
        r"""
📖 **R&T (research and technology)**: in the European Defence Agency's definition, the part of defence research and development (R&D) that comes before a specific weapon system is designed: basic research, applied research and technology demonstration. R&D adds the development of the systems themselves.

The share of defence spending that goes to **research and technology** (R&T), compared with the 2% target the member states of the European Defence Agency set themselves. This is the comparison required by the course: actual, target, difference, % of target.

$$
R_y = \frac{\text{RT}_y}{D_y}
\qquad
\Delta_y = R_y - 2\%
\qquad
\text{share of target}_y = \frac{R_y}{2\%}
\qquad
\text{gap}_y = (2\% - R_y) \times D_y
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $\text{RT}_y$ | Defence R&T expenditure of the EU27, € million | Defence, sheet `EU27`, row `Defence R&T Expenditure` |
| $D_y$ | Total defence expenditure of the EU27, € million | Defence, sheet `EU27`, row `Total Defence Expenditure` |
| $R_y$ | The R&T share | Computed |
| $\Delta_y$ | The difference to the target, in percentage points | Computed |
| $\text{gap}_y$ | What reaching 2% would have cost that year, in € | Computed |

[[sources:rt]]

✏️ **Example: 2025.** The EU27 spent €6,548 m on defence R&T out of €417,623 m of defence expenditure:

$$
R = \frac{6\,548}{417\,623} = 1.57\%
\qquad
\Delta = 1.57 - 2 = -0.43 \text{ pts}
\qquad
\frac{1.57}{2} = 78\%
\qquad
\text{gap} = (2\% - 1.57\%) \times 417.6 \text{ bn €} \approx 1.8 \text{ bn €}
$$

In 2018 it was $\frac{1\,449}{173\,516} = 0.84\%$.
""",
    )
    md("**💻 Applying it in code**")
    code(r"""
# The two rows of the Defence sheet, and the four figures of the comparison
labels = eda[0].astype(str).str.strip()
years = [int(v) for v in eda.iloc[0, 1:9]]
row = lambda label: dict(zip(years, pd.to_numeric(eda[labels == label].iloc[0, 1:9], errors="coerce")))
RT, D = row("Defence R&T Expenditure"), row("Total Defence Expenditure")
R = RT[LAST] / D[LAST]
print(f"{LAST}: R = {RT[LAST]:,.0f} ÷ {D[LAST]:,.0f} = {R:.2%} | Δ = {(R - 0.02) * 100:+.2f} pts | "
      f"% of target = {R / 0.02:.0%} | gap = €{(0.02 - R) * D[LAST] / 1000:.2f} bn")
print(f"2018: R = {RT[2018]:,.0f} ÷ {D[2018]:,.0f} = {RT[2018] / D[2018]:.2%}")
""")

    md(r"""
**🏛️ The same source, per member state: the defence investment share (2025).** The Defence source does not publish R&T per member state (DEC-042). Per member state, it publishes **defence investment**: equipment procurement plus defence R&D. The member states set themselves a benchmark in the European Defence Agency: 20% of defence expenditure. It is a different measure from R&T, and it is never called R&T.

$$
I_m = \frac{\text{INV}_m}{D_m}
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $m$ | An EU member state | Defence, sheet `Member States 2025`, column `EU MS` (a `*` marks a figure the source estimates) |
| $\text{INV}_m$ | Defence investment of member state $m$ in 2025: equipment procurement + defence R&D, € million | column `Defence Investment` |
| $D_m$ | Total defence expenditure of member state $m$ in 2025, € million | column `Total Defence Expenditure` |
| $I_m$ | The **defence investment share**, compared with the 20% benchmark | Computed |

[[sources:investment]]

✏️ **Example: Belgium and Poland, 2025.**

$$
I_{\text{Belgium}} = \frac{1\,716}{12\,806} = 13.4\% \;<\; 20\%
\qquad
I_{\text{Poland}} = \frac{20\,159}{39\,748} = 50.7\% \;>\; 20\%
$$

For the EU27 as a whole: $\frac{134\,294}{417\,623} = 32.2\%$.
""")
    md("**💻 Applying it in code**")
    code(r"""
# The Member States 2025 sheet: one row per member state; a "*" after the name marks the source's estimates
ms = pd.read_excel(o.RAW / "eda_defence_data_2025.xlsx", sheet_name="Member States 2025 ").rename(columns=lambda c: str(c).strip())
ms = ms[pd.to_numeric(ms["Year"], errors="coerce").notna()]          # drops the footnote lines
names = ms["EU MS"].astype(str).str.strip().str.rstrip("*").str.strip()
INV = dict(zip(names, ms["Defence Investment"] / ms["Total Defence Expenditure"]))
for m in ("Belgium", "Poland"):
    print(f"{m}: I = {INV[m]:.1%} ({'below' if INV[m] < 0.20 else 'at or above'} the 20% benchmark)")
""")

    # ------------------------------------------------------------------------------------------------ 3.7 R&D share
    sub(
        "3-7",
        "🔬 3.7 EU share of the R&D of the world's top 2,000",
        r"""
The **EU share** of a sector is the R&D of European firms divided by the R&D of all the firms of that sector in the world's top 2,000 R&D investors of the year:

$$
E_{g,y} = \frac{\sum_{f \in \text{EU}} \text{RD}_{f,y}}{\sum_{f \in \text{Top}_{g,y}} \text{RD}_{f,y}}
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $g$ | A sector: `ICT hardware` or `Aerospace & Defence` | R&D column `icb3_short` |
| $\text{Top}_{g,y}$ | The firms of sector $g$ ranked 1 to 2,000 in year $y$ | R&D column `world_rank_new` ≤ 2,000 |
| $f \in \text{EU}$ | A firm of $\text{Top}_{g,y}$ whose head office is in an EU member state | R&D column `new_country_iso` (DEC-031) |
| $\text{RD}_{f,y}$ | R&D of firm $f$ in year $y$, € million | R&D column `rnd_eur` |
| $E_{g,y}$ | The EU share | Computed |

[[sources:rd_share]]

✏️ **Example: ICT hardware in 2024.** 396 firms of the top 2,000 belong to the sector; 36 have their head office in the EU. Their R&D is €32.2 bn out of €318.2 bn:

$$
E = \frac{32.2}{318.2} = 10.1\%
$$
""",
    )
    md("**💻 Applying it in code**")
    code(r"""
# Firms of the sector in the top 2,000 of the year; EU firms by reclassified head office
top = sb[(sb.world_rank_new <= 2000) & (sb.icb3_short == "ICT hardware") & (sb.year == 2024)]
in_eu = top.new_country_iso.isin(o.EU27)
print(f"ICT hardware 2024: {len(top)} firms, {in_eu.sum()} in the EU | "
      f"E = €{top[in_eu].rnd_eur.sum()/1000:.1f} bn ÷ €{top.rnd_eur.sum()/1000:.1f} bn = {top[in_eu].rnd_eur.sum() / top.rnd_eur.sum():.1%}")
""")

    # ------------------------------------------------------------------------------------------------ 3.8 ranking
    sub(
        "3-8",
        "🚦 3.8 Ranking rule",
        r"""
The Priorities watch ranks the stages by the share of their first state supplier in 2025 (DEC-022, **our choice**), and shows the euros that state supplies, so a small raw-material flow keeps its rank:

$$
\text{rank}(s) \text{ by } S^{\text{top}}_{s,2025} \text{ from largest to smallest}
\qquad
V_{s} = S^{\text{top}}_{s,2025} \times M_{s,2025}
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $S^{\text{top}}_{s,2025}$ | First state supplier's share of stage $s$ | [3.2](#sub-3-2) |
| $M_{s,2025}$ | Extra-EU imports of stage $s$ | [3.1](#sub-3-1) |
| $V_{s}$ | Euros supplied by the first state supplier | Computed |

⚠️ Ranked by exposure alone, the list mixes Europe's strengths with its dependencies ([8.1](#sub-8-1)). The coverage ratio is therefore added as a second axis (DEC-036): the exposure × coverage matrix of [3.9](#sub-3-9), read in [8.2](#sub-8-2).

[[sources:ranking]]

✏️ **Example: *📡 Telecommunications · Network equipment* in 2025.** China's share is 31.8% of €32.5 bn of imports:

$$
V = 31.8\% \times 32.5 \text{ bn €} = 10.3 \text{ bn €}
$$
""",
    )
    md("**💻 Applying it in code**")
    code(r"""
# The ranking of the edition file (analyse.priorities), with the euros from the first state supplier recomputed
p = pd.DataFrame(T["priorities"])
preview = pd.DataFrame({"rank": range(1, len(p) + 1), "stage": p.stage.map(STAGE), "first state supplier": p.top_state.map(name),
                        "first state supplier's share": p.top_share, "€ bn from the first state supplier": p.top_share * p.imports / 1e9})
caption("table 3.8")
preview.head(4).style.format({"first state supplier's share": "{:.1%}", "€ bn from the first state supplier": "{:.2f}"}).hide(axis="index")
""")

    # ------------------------------------------------------------------------------------------------ 3.9 matrix
    sub(
        "3-9",
        "🧭 3.9 Exposure × coverage matrix",
        r"""
The **exposure × coverage matrix** crosses how concentrated an item's supply is with Europe's trade balance, its coverage ratio (DEC-047). It gives each item one of four situations (DEC-036). Europe's own production, read in official EU documents, then chooses the lever (DEC-043). An item is a stage, or a raw material read on its own: the raw-material stages are replaced by their raw materials ([4.6](#sub-4-6)).

$$
\text{situation} =
\begin{cases}
\text{strength} & \text{if } C \ge 1.2 \\
\text{balanced} & \text{if } 0.8 \le C < 1.2 \\
\text{dependency} & \text{if } C < 0.8 \text{ and } S^{\text{top}} \ge 25\% \\
\text{watch} & \text{if } C < 0.8 \text{ and } S^{\text{top}} < 25\%
\end{cases}
$$

| Symbol | Meaning | Where it is in the data |
|---|---|---|
| $C$ | **Coverage ratio** of the item: Europe's extra-EU exports ÷ imports, 2025 | [3.1](#sub-3-1); edition file `trade.production` |
| $S^{\text{top}}$ | **Exposure**: share of the item's first state supplier in Europe's extra-EU imports, 2025 | [3.2](#sub-3-2) |
| 0.8, 1.2 | Reading thresholds of a balance: **our choice** | [3.1](#sub-3-1) |
| 25% | One state supplies at least a quarter: "concentrated", **our choice**, validated by Stéphane (DEC-037) | — |

**Europe's own production: one mark per item** (DEC-043). A trade balance cannot tell "Europe cannot produce it" from "Europe produces it and buys more". One official fact per stage and per raw material answers it, from seven EU documents (the Commission, the Joint Research Centre, the Draghi report), listed with each fact in [8.2](#sub-8-2). The mark is a coloured **square**, so it is never confused with the coloured circles of the situations. It follows one rule, **our choice**:

| Mark | Meaning | Rule |
|---|---|---|
| 🟩 | Europe produces it at scale | EU share of world production or of the world market at least 20%, or EU firms lead it |
| 🟨 | Europe produces some of it | EU share 5% to 20%; or small quantities with under 90% of its use imported; or the fact covers only part of the product |
| 🟥 | Europe produces little or none | EU share under 5%, or at least 90% of its use imported (import reliance) |

**The five levers of resilience** (cartography, Block 4), each always written with its name:

| Lever | Name | What it means |
|---|---|---|
| lever 1 | internal production | produce in Europe |
| lever 2 | independent alternatives to internal production | a second source when one European producer could fail |
| lever 3 | independent alternatives to external production | several foreign suppliers instead of one |
| lever 4 | secured access to primary resources | mines, refining and supply agreements for raw materials |
| lever 5 | secured external supply | secured purchases and stocks, "especially when European production is not conceivable" |

**The lever of each item** (a suggestion; the analyst recommends, DEC-019): the situation says how urgent, the mark says which lever. The situation that chooses the lever is the one **by value (€)**; the situation by weight is shown next to it, and a stage that is a dependency only by weight is named in the reading (DEC-046).

| Situation | 🟩 Europe produces it at scale | 🟨 Europe produces some of it | 🟥 Europe produces little or none |
|---|---|---|---|
| 🔴 **Dependency** | lever 1 · internal production: buy from European producers | lever 1 · internal production: grow it | stage: lever 3 · independent alternatives to external production + lever 5 · secured external supply; raw material: lever 4 · secured access to primary resources + lever 5 · secured external supply |
| 🟠 **Watch** | lever 1 · internal production: buy from European producers | lever 1 · internal production: grow it | lever 5 · secured external supply |
| ⚪ **Balanced** | read case by case | read case by case | read case by case |
| 🟢 **Strength** | protect it, use it as leverage | protect it, use it as leverage | protect it, use it as leverage |

For reference, the EU's own cap for strategic raw materials is far higher: no third country should supply more than **65%** (Critical Raw Materials Act, Regulation (EU) 2024/1252, Art. 5(1)(b)).

⚠️ The coverage ratio is Europe's own trade (exports can include re-exports): it is **not measured production**. The production mark is the official fact that completes it.

[[sources:matrix]]

[[sources:marks]]

✏️ **Example: the product rare-earth metals (`280530`).** China supplies $S^{\text{top}} = 78.4\% \ge 25\%$ of Europe's imports, and Europe sells $C = 0.19 < 0.8$ of what it buys: **🔴 dependency**. Europe does not mine rare earths and imports 100% of its use: mark **🟥**. It is a raw material: **lever 4 · secured access to primary resources + lever 5 · secured external supply**.

✏️ **Example: the product high-purity silicon (`280461`).** The United States supplies $S^{\text{top}} = 73.3\%$ of Europe's imports, but Europe sells $C = 6.11 \ge 1.2$ times what it buys: **🟢 strength**. The imports are small next to Europe's own exports: protect it, use it as leverage.

✏️ **Example: *📡 Telecommunications · Network equipment*.** China supplies 31.8% ≥ 25%, and $C = 0.52 < 0.8$: **🔴 dependency**. Yet European vendors (Ericsson, Nokia) are among the world's main suppliers: mark **🟩**. The lever is **lever 1 · internal production: buy from European producers**. The trade balance alone would have missed it.
""",
    )
    md("**💻 Applying it in code**")
    code(r'''
# The exposure × coverage matrix: every stage (raw-material stages replaced by their raw materials) and every raw material
P = T["production"]
LOW, HIGH = P["thresholds"]["buys_more"], P["thresholds"]["sells_more"]   # 0.8 and 1.2, our choice
CONC = 0.25                                                                # one state supplies at least 25%: our choice (DEC-037)


def situation(ratio, share):
    if ratio >= HIGH:
        return "🟢 Strength"
    if ratio >= LOW:
        return "⚪ Balanced"
    return "🔴 Dependency" if share >= CONC else "🟠 Watch"


# Where each label sits on the figure of 8.2 (offset in pixels from the point), so that close points do not overlap
OFFSET = {"280530": (75, 12), "81129289": (30, -26), "81129295": (85, 0), "280461": (-95, 0), "semis_equip": (-70, -26),
          "8108": (0, -24), "tel_net": (-95, 8), "2846": (90, -4), "semis_wafer": (-45, -58), "tel_fibre": (75, 22),
          "semis_ic": (-110, -4), "semis_server": (-125, 26), "tel_comp": (100, 34)}
raw_stages = {s["key"] for _, s in stages() if s["block2"].startswith("Extraction")}
def matrix_for(unit):
    """The exposure × coverage table in one unit ("eur" or "t"): every stage (raw-material stages replaced by their raw
    materials) and every raw material, with its situation and suggested lever. One rule for both units."""
    T_ = TRADE[unit]
    P_ = T_["production"]
    rows = []
    for k in [s["key"] for _, s in stages() if s["key"] not in raw_stages]:
        c = T_["stage_concentration"].get(k, {}).get(str(LAST))           # none for spacecraft: hardly imported
        rows.append({"kind": "stage", "key": k, "item": STAGE[k], "label": STAGE_NAME[k], "chain": STAGE_CHAIN[k],
                     "first state supplier": name(c["top_state"]) if c else "—", "share": c["top_share"] if c else np.nan,
                     "ratio": P_["stages"][k]["ratio"]})
    for code_, v in P_["raw_materials"].items():
        chains = [CHAIN[c] for c in CHAINS for s in CHAINS[c]["stages"] if code_ in s["codes"]]
        rows.append({"kind": "raw material", "key": code_, "item": f"{SHORT[code_]} (raw material, {' · '.join(chains)})",
                     "label": SHORT[code_], "chain": chains[0] if len(chains) == 1 else " · ".join(chains),
                     "first state supplier": name(v["top_state"]), "share": v["top_share"], "ratio": v["ratio"]})
    m = pd.DataFrame(rows)
    m["situation"] = [situation(r, s) for r, s in zip(m["ratio"], m["share"].fillna(0))]
    m["Europe produces it?"] = m["key"].map(lambda k: f"{FACTS[k]['mark']} {MARKS[FACTS[k]['mark']]}")
    m["lever (suggested)"] = [lever(s, FACTS[k]["mark"], kind) for s, k, kind in zip(m["situation"], m["key"], m["kind"])]
    m["offset"] = m["key"].map(OFFSET).apply(lambda v: v if isinstance(v, tuple) else (0, -24))
    return m

matrix = matrix_for("eur")

# Preview: the three worked examples
examples = matrix[matrix["key"].isin(["280530", "280461", "tel_net"])]
caption("table 3.9")
examples[["item", "first state supplier", "share", "ratio", "situation", "Europe produces it?", "lever (suggested)"]].style.format(
    {"share": "{:.1%}", "ratio": "{:.2f}"}).hide(axis="index")
''')

    # ------------------------------------------------------------------------------------------------ 3.9 all in code
    sub(
        "3-10",
        "💻 3.10 Applying them in code",
        """
🤔 The examples above were computed one by one. If `analyse.py` applied a formula differently, the figures of the edition file would differ: every indicator is recomputed here, for every stage, chain and year, and compared with the edition file.
""",
    )
    code(r"""
# Recompute every trade indicator from the raw Trade files and compare with the edition file read by the dashboard
checks = []

# Coverage ratio of each chain, every year
cov = tot.groupby(["chain", "year"])[["imports", "exports"]].sum()
for (c, y), r in cov.iterrows():
    checks.append(("coverage ratio", abs(r.exports / r.imports - T["coverage"][c][str(y)]["coverage"])))

# First state supplier's share and HHI of each stage, every year (EU level)
for _, r in conc[conc.reporter == "EU27"].iterrows():
    if r.stage == "space_sys":
        continue
    e = T["stage_concentration"][r.stage][str(int(r.year))]
    checks.append(("first state supplier's share", abs(r.top_share - e["top_share"])))
    checks.append(("HHI of a stage", abs(r.hhi - e["hhi"])))

# HHI of each chain, every year
c = conc[(conc.reporter == "EU27") & (conc.stage != "space_sys")]
for (ch, y), g in c.groupby(["chain", "year"]):
    checks.append(("HHI of a chain", abs((g.hhi * g.imports).sum() / g.imports.sum() - T["chain_hhi"][ch][str(int(y))])))

# Defence R&T share, every year
for y in years:
    if pd.notna(RT[y]):
        checks.append(("defence R&T share", abs(RT[y] / D[y] - E["defence_rt"]["series"][str(y)]["share"])))

# Defence investment share of each member state, 2025
for r in E["defence_investment_2025"]["member_states"]:
    checks.append(("defence investment share", abs(INV[r["member_state"]] - r["share"])))

result = pd.DataFrame(checks, columns=["indicator", "difference"]).groupby("indicator").difference.agg(["count", "max"])
result.columns = ["values compared", "largest difference"]
print("✅ Every indicator matches the edition file" if (result["largest difference"] < 1e-5).all() else "⚠️ A difference, see the table")
caption("table 3.10")
result
""")
    interp("3-10")
    conclusion(3, "3.11", "Build every indicator step by step, and check it in code.", "c3")
