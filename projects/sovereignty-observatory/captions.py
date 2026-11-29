"""Titles and information boxes of the REVIEW notebook's figures and tables (not delivered, DEC-025).

Each figure and each table gets, right above it, a numbered title and a two-line box:
  Shows   what is drawn or listed: the measure, its unit, the period, the button if any
  Read    how to read it: what is better or worse for sovereignty, or what to compare

Key: "fig <step>" or "table <step>", with a letter when a step has two tables of the same kind.
The notebook calls caption(key) just before the output; the number shown is the step's.
"""

CAPTIONS = {
    # ------------------------------------------------------------------------------------------------ 1. Loading
    "table 1.3": (
        "The three chains, stage by stage",
        "each of the 11 stages in chain order: its step in Block 2, what it covers, and its products.",
        "top to bottom, a chain goes from its raw materials to the system Europe relies on.",
    ),
    "table 1.4": (
        "Every product code and its official label",
        "the 24 product codes in their 27 positions (three codes serve two chains), with the stage, the Block 2 step and the official Eurostat label.",
        "check that each official label is the product we mean: a stage is the set of its codes.",
    ),
    "table 1.6": (
        "First rows of the Trade source for the EU",
        "five rows of the EU file as the Observatory reads it: reporter, partner, product, flow (1 import, 2 export), year, value in €, partner type.",
        "one row is one value; the partner type says whether the partner can be a supplier (a non-EU state) or not.",
    ),
    # ------------------------------------------------------------------------------------------------ 2. Quality
    "fig 2.1": (
        "Data quality checklist",
        "each check (row) for each source (column): green passed, red failed, grey does not apply; each cell gives the figure checked.",
        "all green = nothing to impute or drop before measuring.",
    ),
    "table 2.2": (
        "Size of each stage's trade, EU level",
        "per stage: extra-EU imports and exports in 2025 (€ bn), the lowest and highest yearly imports 2015–2025, and the number of non-EU states that supplied it in 2025.",
        "compare sizes before reading shares: a small raw-material flow can matter as much as a large one.",
    ),
    "fig 2.4": (
        "Trade declared with a hidden partner, by product",
        "the share of each product's extra-EU trade, by value (€), declared without its partner country, 2015–2025 combined (shares of 1% or more).",
        "a longer bar = more trade that cannot be attributed to a state; it stays in the totals, never as a supplier.",
    ),
    "table 2.4": (
        "The hidden-partner codes found",
        "each hidden-partner code met in the data, with its official Eurostat label.",
        "QZ hides the country for commercial or military reasons; QW leaves it unspecified.",
    ),
    # ------------------------------------------------------------------------------------------------ 3. Indicators
    "table 3.1": (
        "Coverage ratio of the 📡 Telecommunications stages, 2025",
        "per stage of the chain: extra-EU imports and exports (€ bn) and their ratio, exports ÷ imports.",
        "1.2 or more = Europe sells more than it buys; under 0.8 = it buys more; in between, balanced (our thresholds).",
    ),
    "table 3.2": (
        "Who supplies Europe's rare-earth metals, 2025",
        "the five first partners of the product rare-earth metals (280530): imports (€ m) and share of Europe's extra-EU imports by value.",
        "the first row is the first state supplier's share: the higher it is, the more one state holds the supply.",
    ),
    "table 3.3": (
        "The HHI of rare-earth metals, step by step, 2025",
        "each state's share among states, and its square; the HHI is the sum of the squares.",
        "a dominant state's square makes most of the HHI. Bands (EU): under 0.10 not concentrated, 0.10 to 0.20 moderately, above 0.20 highly.",
    ),
    "table 3.4": (
        "The apparent-diversification test, chain by chain",
        "per chain: its HHI in 2015 and 2025, whether it fell, the first state supplier at its raw materials in both years, and the verdict.",
        "apparent = True when concentration fell while the same state stayed first, or a new first state supplier holds a larger share.",
    ),
    "table 3.5": (
        "China's share at each stage, 2025",
        "China's share of Europe's extra-EU imports by value (€), at the 10 stages Europe imports.",
        "count the stages at 10% or more: that count is China's footprint.",
    ),
    "table 3.8": (
        "The first four ranks of the ranking, 2025",
        "the four stages with the highest first state supplier's share: their first state supplier, its share by value, and the € bn it supplies.",
        "rank 1 = the highest share of one state; the € bn says how much trade sits behind it.",
    ),
    "table 3.9": (
        "The three worked examples of the matrix",
        "rare-earth metals, high-purity silicon and network equipment: first state supplier and its share, exports ÷ imports, situation, production mark, suggested lever.",
        "the situation comes from the share and the ratio; the production mark (square) chooses the lever.",
    ),
    "table 3.10": (
        "Every indicator recomputed, against the edition file",
        "per indicator: how many values were recomputed from the raw files, and the largest difference with the edition file.",
        "a largest difference of 0.000 = the code and the edition file agree.",
    ),
    # ------------------------------------------------------------------------------------------------ 4. Dependencies
    "fig 4.1": (
        "Europe, the three chains together, 2015–2025",
        "all extra-EU exports of the three chains ÷ all their extra-EU imports, year by year; button € (value) / tonnes (weight).",
        "above the dotted line (1), Europe sells more than it buys: higher = better for sovereignty.",
    ),
    "fig 4.2": (
        "Coverage ratio of each chain, 2015–2025",
        "each chain's extra-EU exports ÷ imports, year by year, one colour per chain; button € / tonnes.",
        "above 1, Europe sells more than it buys; a falling line = the chain loses ground.",
    ),
    "fig 4.3": (
        "Net balance of each stage, 2025",
        "each stage's extra-EU exports − imports, one panel per chain; the black line is the chain's total; button € / tonnes.",
        "bars above zero pull the chain up, bars below pull it down.",
    ),
    "table 4.3": (
        "Exports, imports and net balance of each stage, both units, 2025",
        "per stage: exports, imports and net, in € bn and in kt.",
        "a stage can be positive in euros and negative in tonnes: read both.",
    ),
    "fig 4.4": (
        "Each stage's trade balance, 2015 → 2025",
        "each stage's exports ÷ imports in 2015 (open dot) and 2025 (filled dot), log scale; the band is balanced (0.8 to 1.2); button € / tonnes.",
        "right of the band, Europe sells more; left of it, Europe buys more; the move between the dots is the change since 2015.",
    ),
    "table 4.4": (
        "Each stage's ratio, both units, 2015 and 2025",
        "exports ÷ imports by value (€) and by weight (t), in 2015 and 2025, with our reading.",
        "the reading uses our thresholds 0.8 and 1.2; the units can disagree.",
    ),
    "fig 4.5": (
        "Each stage, 2025: the amounts behind the ratio",
        "◆ imports and ● exports of each stage, log scale; the line is green (sells more), red (buys more) or grey (balanced); button € / tonnes.",
        "a long red line on a large amount = a deficit that weighs.",
    ),
    "fig 4.6": (
        "Raw materials one by one, 2025",
        "◆ imports and ● exports of each raw material, log scale, with its ratio and its first state supplier; button € / tonnes.",
        "a red line = Europe buys more than it sells; the first state supplier's share says who holds the supply.",
    ),
    "table 4.6": (
        "Each raw material, both units, 2025",
        "imports, exports and ratio in € and in tonnes, the first state supplier and its share in each unit, and the chains that use it.",
        "compare the units: a material can be balanced in euros and bought more in tonnes.",
    ),
    "fig 4.7": (
        "Coverage ratio of each member state, 2025",
        "each member state's exports ÷ imports in each chain (member states importing more than €100 m in it); button € / tonnes.",
        "right of 1, the member state sells more than it buys; figures include goods in transit (Rotterdam effect).",
    ),
    # ------------------------------------------------------------------------------------------------ 5. Chokepoints
    "fig 5.1": (
        "First state supplier's share at each stage, 2025",
        "per stage, the share of Europe's extra-EU imports supplied by its first state supplier, named on the bar; dotted line at 25%; button € / tonnes.",
        "a longer bar = one state holds more of the supply: worse for sovereignty; 25% or more = concentrated.",
    ),
    "table 5.1": (
        "First state supplier at each stage, both units, 2025",
        "the first state supplier and its share by value and by weight, the hidden partners' share, and the imports in € bn and kt.",
        "a different first state supplier by value and by weight = one ships the value, the other the volume.",
    ),
    "fig 5.2": (
        "Who supplies each stage, 2015–2025",
        "one panel per stage: each supplier's share of Europe's extra-EU imports, stacked year by year (six main suppliers, others grouped, hidden partners apart); button € / tonnes.",
        "one colour taking most of a panel = one state dominates: worse for sovereignty.",
    ),
    "table 5.2": (
        "First state supplier of each stage, 2015 and 2025, both units",
        "the first state supplier in 2015 and in 2025, by value and by weight.",
        "a new name = the dependency changed hands; it did not necessarily shrink.",
    ),
    "fig 5.3": (
        "Raw materials one by one: first state supplier's share, 2025",
        "per raw material, the share of Europe's extra-EU imports supplied by its first state supplier, named on the bar; button € / tonnes.",
        "a longer bar = one state holds more of the supply; 25% or more = concentrated.",
    ),
    "table 5.3": (
        "First state supplier of each raw material, both units, 2025",
        "per product: its code, the chains that use it, the first state supplier and its share by value and by weight, the hidden partners' share, the imports.",
        "the product with the highest share holds the chokepoint of its stage.",
    ),
    "fig 5.4": (
        "Who supplies each raw material, 2015–2025",
        "one panel per product: each supplier's share of Europe's extra-EU imports, stacked year by year; button € / tonnes.",
        "one colour taking most of a panel = one state dominates: worse for sovereignty; a colour growing over the years = a deepening dependency.",
    ),
    "table 5.4": (
        "China's share of each raw material, 2015, 2020 and 2025",
        "China's share of Europe's extra-EU imports of each product, by value and by weight.",
        "compare 2015 with 2025: a rise = a deepening dependency on China; the 2023 export controls are read in 6.4.",
    ),
    # ------------------------------------------------------------------------------------------------ 6. Instrumentalisation risk
    "fig 6.1": (
        "Supplier concentration of each chain, 2015–2025",
        "each chain's HHI, its stages weighted by their imports; bands under 0.10, 0.10 to 0.20, above 0.20 (EU, DEC-044); button € / tonnes.",
        "lower = supply spread over more states: better for sovereignty.",
    ),
    "fig 6.2": (
        "Is the diversification real? Concentration and first state supplier, 2015–2025",
        "per chain, top: its HHI; bottom: each year, the first state supplier at its raw materials and its share, one colour per state; button € / tonnes.",
        "a falling line on top with the same colour every year below, or a new colour at a higher share = only apparent: worse for sovereignty.",
    ),
    "table 6.2": (
        "The verdict of each chain, both units",
        "per chain: whether concentration fell, and whether the first state supplier of its raw materials changed with a smaller share, by value and by weight.",
        "✅ real, ⚠️ only apparent.",
    ),
    "fig 6.3": (
        "Each state's share of each stage, 2025",
        "a heat map: rows are the 12 states with the largest shares, columns the 10 stages Europe imports, cells their share of Europe's extra-EU imports; button € / tonnes.",
        "darker = one state supplies more of the stage; a dark row = one state present across several systems.",
    ),
    "table 6.3": (
        "Footprint: stages where a state supplies at least 10%, 2025",
        "for the six states with the largest footprint, the number of stages where each supplies 10% or more, by value and by weight.",
        "the higher the count, the more systems one decision of that state could hit.",
    ),
    "fig 6.4": (
        "China's share of gallium and germanium, 2015–2025",
        "China's share of Europe's extra-EU imports of unwrought gallium and germanium, year by year; dotted red line: August 2023; button € / tonnes.",
        "lower = Europe depends less on China; a fall after the line = other suppliers found.",
    ),
    "table 6.4": (
        "China's share of gallium and germanium, year by year, both units",
        "the values behind the figure, by value and by weight.",
        "read 2023 against 2024 and 2025.",
    ),
    # ------------------------------------------------------------------------------------------------ 7. Levers
    "fig 7.1": (
        "Defence R&T as a share of defence expenditure, EU27, 2018–2025",
        "defence research and technology ÷ total defence expenditure, each year; the dashed line is the 2% benchmark.",
        "higher = closer to Europe's own 2% target: better for sovereignty.",
    ),
    "table 7.1": (
        "The course comparison, 2025",
        "actual, target, difference, % of target, change since 2018, and the yearly gap in €.",
        "under 100% of target = the target is missed; the gap is what reaching 2% would cost each year.",
    ),
    "fig 7.2": (
        "Defence investment share by member state, 2025",
        "each member state's defence investment (equipment + defence R&D) ÷ defence expenditure; dashed line: 20% benchmark; dotted line: EU27; * = estimated by the source.",
        "a longer bar = more of the defence budget goes to equipment and R&D: better for sovereignty; green at or above 20%, red below.",
    ),
    "table 7.2": (
        "Member states below the 20% benchmark, and the EU27",
        "per member state: defence investment and defence expenditure (€ million), and the share.",
        "a share is not an amount: read both columns.",
    ),
    "fig 7.3": (
        "Share of the top-2,000 R&D by region of the head office, 2011–2024",
        "the share of the R&D of the world's top 2,000 R&D investors held by EU, US and Chinese firms, one panel per sector.",
        "a higher EU line = better for sovereignty.",
    ),
    "table 7.3": (
        "Region shares, first and last year",
        "the EU, US and Chinese shares in 2011 and in 2024, per sector.",
        "the change between the two columns is the trend.",
    ),
    "fig 7.4": (
        "EU member states' shares of the top-2,000 R&D, 2011–2024",
        "per sector, each member state's share, stacked year by year; the top of the stack is the EU share of 7.3.",
        "a higher stack = better for sovereignty; a stack made of one colour = Europe relies on one member state.",
    ),
    "table 7.4": (
        "Member states' shares and firms, 2024",
        "per sector: each member state's share of the top-2,000 R&D, and its number of firms.",
        "few firms behind a large share = a share one company can move.",
    ),
    # ------------------------------------------------------------------------------------------------ 8. Priorities
    "table 8.1": (
        "Ranking of the stages by their first state supplier's share, 2025",
        "rank, first state supplier and its share by value, the € bn it supplies, the balance and its reading, the same in tonnes, the hidden partners' share, the HHI.",
        "rank 1 = one state holds the largest share; read the balance next to it: a high rank can be a strength.",
    ),
    "fig 8.2": (
        "Exposure × coverage, 2025",
        "each stage, or raw material (◆), by its exports ÷ imports (x, log scale) and its first state supplier's share (y); four zones, four situations; button € / tonnes.",
        "top left = dependency, act first; bottom left = watch; middle = balanced; right = strength.",
    ),
    "table 8.2": (
        "Situation, production mark and lever of every item",
        "per item: first state supplier and its share, ratio, situation by value and by weight, production mark (🟩🟨🟥) and suggested lever, from where to act first to the strengths.",
        "the situation says how urgent; the production mark says which lever.",
    ),
    "table 8.2b": (
        "The official fact behind each production mark",
        "per item, in the order of the table above: its mark, our one-line reading of the fact, the document's own words, and the source with its page.",
        "the table is closed: click the line below to open it.",
    ),
}
