"""Interpretations of the REVIEW notebook (not delivered, DEC-025).

Written by Claude from the printed figures, submitted at validation point V3 (DEC-022), and validated by Stéphane on
21 Nov 2026 (DEC-050). The validated texts are built into the dashboard; section 9's answer is his own, at V4.

Naming rule (monkey proof): chains and stages are named only as defined in step 1.3, each chain with its icon:
💻 Semiconductors → compute · 📡 Telecommunications · 🛰️ Space; a stage is always "chain · stage".
"""

SC, TC, SP = "💻 Semiconductors → compute", "📡 Telecommunications", "🛰️ Space"

# Keys Stéphane has validated at V3: 7-2 first, then the whole notebook (DEC-050)

TEXT = {
    # ------------------------------------------------------------------------------------------------ 1. Loading
    "1-3": {
        "read": f"""
- 🔗 **11 stages in 3 chains**; every chain starts with its raw materials.
- 🏭 Two stages are expected to be European strengths, *{SC} · Chip-making machinery* and *{SP} · Spacecraft and launchers*: [section 4](#section-4) measures every stage.
- 🛰️ *{SP}* has only two measurable stages: its components sit inside chips (integrated circuits) and cannot be separated.
""",
        "takeaway": 'From here on, every figure is read stage by stage, each stage named "chain · stage".',
    },
    "1-4": {
        "read": """
- 🏷️ **24 distinct product codes in 27 positions**: gallium, germanium and chips (8542, integrated circuits) each serve two chains.
- 🔎 Each code matches its official label: e.g. `81129289` "Unwrought gallium; gallium powders", `880260` "Spacecraft, incl. satellites, and suborbital and spacecraft launch vehicles".
- 🧪 The raw-material stages use **8-digit codes**: their 6-digit parent `811292` mixes niobium, vanadium and indium with gallium and germanium ([2.3](#sub-2-3)).
""",
        "takeaway": "Every stage can be traced to codes whose official meaning is the product we mean.",
    },
    "1-6": {
        "read": """
- 🚢 **Trade: 631,816 rows**: 55,721 for the EU as a whole, and from 6,665 (smallest member state) to 40,886 per member state.
- 🛡️ **Defence is small: 21 rows by 9 columns**, one indicator per row, 2018 to 2025.
- 🔬 **R&D holds 96,836 company-years**, 2003 to 2024; we keep the top 2,000 of each year from 2011.
- 🧾 A Trade row is **one value**: one reporter, one partner, one product, one flow, one year, in euros (`VALUE_IN_EUROS`) or in 100 kg (`QUANTITY_IN_100KG`).
""",
        "takeaway": "Three sources of very different size and shape, all readable without loss.",
    },
    "1-7": {
        "read": """
- 🔑 Our non-EU partners add up to Eurostat's extra-EU total **exactly (ratio 1.0000)** for all 492 product-flow-years of the EU.
- ✅ No partner is missing and no Eurostat total is counted as a partner.
""",
        "takeaway": "Shares can be computed on our list of partners: the denominator is Eurostat's own.",
    },
    "c1": {
        "found": """
- 🗂️ **Three sources**: 🚢 Trade feeds four watches; 🛡️ Defence and 🔬 R&D feed the Levers watch.
- 🔗 **Three chains, 11 stages**, each stage a set of product codes, each code checked against its official label.
- 🧾 **Trade fields**: a value is one reporter × partner × product × flow × year, in euros or in 100 kg; partners come in five families, and only non-EU countries can be suppliers.
- 🔑 **Totals match** Eurostat's extra-EU total exactly.
""",
        "links": "[Section 2](#section-2) checks the data and shows the traps fixed; the chains of [1.3](#sub-1-3) are measured from [section 4](#section-4) on.",
    },
    # ------------------------------------------------------------------------------------------------ 2. Quality
    "2-1": {
        "read": """
- ✅ **All applicable checks pass**, for the three sources (Trade checked for the EU, for the member states and in tonnes): no missing value, no duplicate, numeric values, every year present.
- 🔑 The Trade totals match Eurostat's own totals, for the EU and for each member state.
- 🏢 Every company of the R&D top 2,000 has a head-office country once the JRC's reclassified country is used (the registered office is empty for 122).
""",
        "takeaway": "Nothing has to be imputed or dropped: the data can be measured as it is.",
    },
    "2-2": {
        "read": f"""
- 📏 **The largest stage imports about 290 times more than the smallest.** In 2025, Europe imported €44.0 bn for *{TC} · Semiconductor components*, and only €0.15 bn for *{SC} · Raw materials* (the raw materials of chips) and €0.15 bn for *{TC} · Raw materials*.
- 🌐 **Few suppliers upstream**: 19 states sold to Europe for *{SC} · Raw materials* and 30 for *{TC} · Raw materials*, against 170 for the chips themselves, *{SC} · Chips (integrated circuits)*.
- 🛰️ *{SP} · Spacecraft and launchers* is **hardly imported** (close to €0) while Europe exports €1.7 bn: the stage is read on the export side only.
""",
        "takeaway": "A stage's weight in euros says nothing about how critical it is: the ranking must keep small raw-material flows in view.",
    },
    "2-3": {
        "read": """
- 🪤 Read with pandas' default rules, **209 rows of the Trade file for the EU (`comext_eu27.csv`) lose their partner**: Namibia (`NA`) becomes a missing value.
- 🛠️ Six traps are fixed in the code itself, so every edition applies the same fixes.
- 🧪 Without the 8-digit codes, **Brazil would appear as a main supplier of gallium**: it is niobium.
""",
        "takeaway": "The traps would have produced false suppliers and false drops; each one is fixed where the data is read.",
    },
    "2-4": {
        "read": """
- 🕶️ **9.9% of Europe's extra-EU imports of rare-earth metals by value (€), 2015–2025 combined, come from a secret partner** ("not specified for commercial or military reasons"), and 2.1% of its imports of rare-earth compounds by value.
- 🛰️ **25.9% of Europe's extra-EU exports of spacecraft and launchers by value (€) go to a country not specified**, and 17.7% of its exports of optical fibre cables by value.
- ✅ Elsewhere, hidden partners stay under 3% of the trade by value.
""",
        "takeaway": "Secrecy is highest where the goods are most strategic: it is kept in the totals and shown, never read as a state.",
    },
    "c2": {
        "found": """
- ✅ **All applicable checks pass** for the three sources, Trade in euros and in tonnes.
- 📏 **The largest stage imports about 290 times more than the smallest**: value is not criticality.
- 🪤 **Six traps fixed** in the code: Namibia, Eurostat totals, the 2022 code change, mixed metal codes, mixed oxide code, solar cells.
- 🕶️ **Hidden partners**: up to 9.9% of Europe's extra-EU imports of rare-earth metals by value (€), 2015–2025 combined.
""",
        "links": "The hidden shares reappear next to each stage in [section 5](#section-5); the small raw-material flows are kept in view by the ranking of [section 8](#section-8).",
    },
    # ------------------------------------------------------------------------------------------------ 3. Dependencies
    "3-10": {
        "read": """
- ✅ **Every indicator recomputed from the raw files matches the edition file**: the coverage ratio of each chain, the first state supplier's share and HHI of each stage, the HHI of each chain, every year, the defence R&T share, and the defence investment share of each member state.
- 🧮 The examples of [3.1](#sub-3-1) to [3.9](#sub-3-9) are the same figures the watches read from section [4](#section-4) on.
""",
        "takeaway": "One formula per indicator, built by hand, applied in code, identical in the edition file the dashboard reads.",
    },
    "c3": {
        "found": """
- ⚖️ **Coverage ratio** $C = X / M$, read with our thresholds 0.8 and 1.2: 📡 Telecommunications 2025 = 51.9 ÷ 78.1 = 0.66.
- 🎯 **First state supplier's share**: China supplies 78.4% of Europe's extra-EU imports of the product rare-earth metals (`280530`) by value (€); 44.4% by value of the whole stage *📡 Telecommunications · Raw materials*, where four products are mixed.
- 🧮 **HHI**: 0.625 for rare-earth metals, China alone 0.614; only 0.241 for their stage, because mixing products hides concentration; 0.142 for the chain 📡 Telecommunications, weighted by imports.
- 🎭 **Apparent diversification**: concentration down, while upstream the same state stays first or a new one holds more; all three chains are flagged.
- 🗺️ **Footprint**: China supplies at least 10% of Europe's extra-EU imports by value (€) at 9 of 10 stages.
- 🛡️ **Defence R&T**: 1.57% against 2%, 78% of the target, a gap of €1.8 bn.
- 🔬 **R&D share**: EU firms hold 10.1% of the ICT hardware R&D of the top 2,000.
- 🧭 **Exposure × coverage**: four situations; the production mark chooses the lever. Rare-earth metals: 🔴 dependency, mark 🟥 (lever 4 + lever 5); high-purity silicon: 🟢 strength; network equipment: 🔴 dependency, yet mark 🟩 (lever 1: buy from European producers).
- ✅ **Applied in code**: every value matches the edition file.
""",
        "links": "Each watch, from [section 4](#section-4) to [section 8](#section-8), opens with a reminder of the formula it reads.",
    },
    "4-1": {
        "read": """
- 💶 **In euros: 0.81 (2015) → 0.87 (2025).** Across the three chains, Europe buys more than it sells every year: €156.3 bn of imports against €136.6 bn of exports in 2025.
- ⚖️ **In tonnes: 0.66 → 0.62.** By weight the gap is wider, and it widens: 485.8 kt imported against 300.6 kt exported in 2025.
- 🔎 The two units differ because Europe exports expensive goods (machines, spacecraft) and imports heavier, cheaper ones (materials, network equipment): [4.3](#sub-4-3) shows it stage by stage.
""",
        "takeaway": "Taken together, Europe buys more than it sells in these three chains, in value and even more in weight.",
    },
    "4-2": {
        "read": f"""
- {SC}: **0.89 → 1.08 in euros, 0.78 → 1.01 in tonnes**: near balance in both units by 2025.
- {TC}: **0.71 → 0.66 in euros, 0.61 → 0.49 in tonnes**: under balance every year, and falling in both units.
- {SP}: **1.31 → 1.16 in euros, but 0.48 → 0.40 in tonnes**: a surplus in value, a deficit in weight. Spacecraft are light and expensive; the titanium Europe imports is heavy.
- ⚠️ A chain near balance can hide stages far from it: [4.3](#sub-4-3) opens each chain into its stages.
""",
        "takeaway": f"{TC} is under balance and slipping in both units; {SP} depends on the unit: it sells value and buys weight.",
    },
    "4-3": {
        "read": f"""
- 💶 **In euros**, inside {SC}, **+€25.4 bn for *Chip-making machinery*** offsets **−€10.9 bn for *Chips (integrated circuits)*** and **−€9.0 bn for *Servers and storage***: the chain ends at **+€6.1 bn**. In {TC}, every large stage is below zero (−€15.5 bn network equipment, −€10.7 bn components): **−€26.2 bn**. {SP}: +€1.7 bn spacecraft against −€1.3 bn titanium.
- ⚖️ **In tonnes**, the deficits are heavier: *{TC} · Network equipment* **−105 kt**, *{SP} · Raw materials* (titanium) **−35.4 kt**, *{TC} · Semiconductor components* **−30.3 kt**, *{SC} · Servers and storage* **−15.8 kt**; machinery stays positive (+10.5 kt) and so does high-purity silicon (+16.3 kt).
""",
        "takeaway": f"In {SC}, one large strength, chip-making machinery, hides two deficits, chips and servers; in {TC}, no stage compensates, in euros or in tonnes.",
    },
    "4-7": {
        "read": f"""
- {SC}: **7 of 19** member states sell more than they buy; the Netherlands is the largest exporter (€34.9 bn).
- {TC}: **9 of 22**; Germany is the largest exporter (€13.9 bn).
- {SP}: **3 of 4** importing member states export more than they import; France is the largest exporter (€1.1 bn).
- ⚠️ Member-state figures include goods in transit (the Rotterdam effect).
""",
        "takeaway": "In 💻 and 📡, fewer than half of the member states sell more than they buy; the largest exporters are the Netherlands, Germany and France.",
    },
    "4-4": {
        "read": f"""
- 📤 **Sells more than it buys, in both units**: *{SC} · Chip-making machinery* (**2.62 → 5.62 in euros**, but only **1.47 → 1.62 in tonnes**: Europe sells expensive machines, not heavier ones), *{SC} · Raw materials* (5.18 in euros, 2.67 in tonnes: high-purity silicon, see [4.6](#sub-4-6)), *{SP} · Spacecraft and launchers* (table: Europe hardly imports them).
- ⚖️ **Balanced in euros, buying more in tonnes**: *{SC} · Wafers* (0.97 in €, 0.65 in t) and *{TC} · Raw materials* (1.00 in €, 0.44 in t): Europe exports less weight but more value.
- 📥 **Buys more than it sells, in both units**: *{TC} · Network equipment* (**0.66 → 0.52 in €, 0.45 → 0.39 in t**, the largest fall), *{SC} · Chips (integrated circuits)* (0.72 in €, 0.60 in t), *{SC} · Servers and storage* (0.70 in €, 0.80 in t), *{TC} · Semiconductor components* (0.76 in €, 0.44 in t), *{SP} · Raw materials* (0.37 in €, 0.40 in t, titanium).
""",
        "takeaway": "Europe sells more than it buys for chip-making machinery, high-purity silicon and spacecraft; it buys more for network equipment, chips, servers, semiconductor components and titanium, in both units.",
    },
    "4-5": {
        "read": f"""
- 💶 **In euros, the largest deficits**: *{TC} · Network equipment* (**−€15.5 bn**), *{SC} · Chips (integrated circuits)* (**−€10.9 bn**), *{TC} · Semiconductor components* (**−€10.7 bn**), *{SC} · Servers and storage* (**−€9.0 bn**); the one large strength is *{SC} · Chip-making machinery* (**+€25.4 bn**).
- ⚖️ **In tonnes, the largest deficits**: *{TC} · Network equipment* (**−105 kt**), *{SP} · Raw materials* (titanium, **−35.4 kt**), *{TC} · Semiconductor components* (**−30.3 kt**).
- 🔎 **Large ratios, small amounts**: *{SC} · Raw materials* is only €0.8 bn of exports against €0.15 bn of imports; *{SP} · Spacecraft and launchers* is €1.7 bn against about €3 m.
""",
        "takeaway": "Network equipment is the largest deficit in both units; titanium weighs far more in tonnes than in euros.",
    },
    "4-6": {
        "read": """
- 💪 **High-purity silicon is a European strength in both units**: ×6.11 in euros, ×2.68 in tonnes. The first state supplier is the United States by value (73%) but China by weight (75%).
- 📥 **Rare-earth metals**: ×0.19 in euros, **×0.07 in tonnes**; China supplies 78% by value and **96% by weight**.
- 📥 **Gallium**: ×0.66 in euros, ×0.34 in tonnes; China 77% of Europe's extra-EU imports by value (€), 77% by weight (tonnes).
- 📥 **Titanium**: ×0.37 in euros, ×0.40 in tonnes; the United States first (39% by value, 28% by weight).
- ⚖️ **Germanium**: balanced in euros (1.18), Europe buys more than it sells in tonnes (0.78).
- ⚖️ **Rare-earth compounds**: balanced in euros (1.08), Europe buys more than it sells in tonnes (0.46).
""",
        "takeaway": "Europe buys far more than it sells of rare-earth metals, gallium and titanium, in both units; germanium and rare-earth compounds are balanced in euros but bought more by weight; high-purity silicon is a strength.",
    },
    "c4": {
        "found": f"""
- 🚨 **Alert: the averages hide the deficits.** {SC} looks balanced, even in surplus (1.08, +€6.1 bn), and {SP} too (1.16, +€0.3 bn). But of the 11 stages, 3 are balanced, and **of the 8 that are not, 5 are stages where Europe buys clearly more than it sells**: *Chips (integrated circuits)*, *Servers and storage*, *Semiconductor components*, *Network equipment* and *{SP} · Raw materials* (titanium), **−€47.4 bn together** in 2025. Inside {SC}, the +€25.4 bn of chip-making machinery hides −€19.9 bn on chips and servers. Across the three chains, Europe buys more than it sells (exports €136.6 bn, imports €156.3 bn, ratio 0.87). A chain's ratio must never be read without its stages ([4.2](#sub-4-2), [4.4](#sub-4-4)).
- ⚖️ **In tonnes the picture is darker**: overall 0.62 instead of 0.87; {SP} turns from a surplus in euros (1.16) to a deficit in tonnes (0.40); rare-earth compounds and germanium, balanced in euros, are bought more than sold by weight.
- ⚖️ **{SC} in balance** (1.08), thanks to its stage *Chip-making machinery*; **{TC} in deficit** (0.66) and worsening; **{SP}** in surplus in euros (1.31 → 1.16), in deficit in tonnes (0.48 → 0.40).
- 🏛️ **Member states**: in {SC} and {TC}, fewer than half sell more than they buy; the largest exporters are the Netherlands ({SC}), Germany ({TC}) and France ({SP}).
- 🏭 **Stage by stage**: Europe's strengths are *{SC} · Chip-making machinery*, high-purity silicon and spacecraft; it buys more than it sells for chips, servers, semiconductor components, network equipment and titanium.
- 🧪 **Raw materials**: Europe buys far more than it sells of rare-earth metals (0.19), gallium (0.66) and titanium (0.37); germanium and rare-earth compounds are balanced in euros but bought more by weight; high-purity silicon is a strength (6.11).
""",
        "links": "[Section 5](#section-5) looks inside each chain for the stage where one state supplies the most; [section 8](#section-8) uses the balances of [4.4](#sub-4-4) and [4.6](#sub-4-6) to rank the dependencies.",
    },
    # ------------------------------------------------------------------------------------------------ 4. Chokepoints
    "5-1": {
        "read": f"""
- 🧪 **The first state supplier's share is highest at the raw-material stages**, in both units:
  - *{SC} · Raw materials* (high-purity silicon, gallium, germanium): the **United States 62.5% by value (€)**, but **China 74.7% by weight (tonnes)**. The value is mostly American high-purity silicon, which Europe exports six times more than it imports ([4.6](#sub-4-6)): not a dependency; the weight is Chinese silicon ([5.4](#sub-5-4)).
  - *{TC} · Raw materials* (gallium, germanium, rare-earth metals, rare-earth compounds): **China 44.4% by value, 46.8% by weight**. Read product by product in [5.3](#sub-5-3), this stage hides rare-earth metals: China 78% by value, 96% by weight.
  - *{SP} · Raw materials* (titanium): the **United States 39.2% by value, 27.6% by weight**.
- ⚖️ **By weight, China is first almost everywhere**: *{SC} · Chips (integrated circuits)* (Taiwan 21.6% by value, **China 29.5% by weight**), *{SC} · Servers and storage* (United States 19.2% by value, **China 40.9% by weight**), *{TC} · Semiconductor components* (Taiwan 19.9% by value, **China 54.4% by weight**), *{TC} · Network equipment* (China 31.8% by value, **46.4% by weight**). China ships the volume; Taiwan and the United States the most expensive parts.
- 💶 The raw-material flows are small: €0.15 bn, €0.15 bn and €2.1 bn in 2025.
""",
        "takeaway": "By value, Taiwan and the United States lead several stages; by weight, China is first at most of them: the two units must always be read together.",
    },
    "5-2": {
        "read": f"""
- 🔄 **By value (€), the first state supplier changed at four stages**: *{SC} · Raw materials* (South Korea → United States), *{SC} · Servers and storage* (China → United States), *{TC} · Optical fibre and cables* (United States → China), *{TC} · Semiconductor components* (Malaysia → Taiwan).
- 🔄 **By weight (tonnes), it changed at four stages too, and every change went to China**: *{SC} · Raw materials* (South Korea → China), *{SC} · Chips (integrated circuits)* (United Kingdom → China), *{TC} · Raw materials* (United States → China), *{TC} · Semiconductor components* (United Kingdom → China).
- 🧱 It stayed the same, in both units, at *{TC} · Network equipment* (China), *{SC} · Chip-making machinery* (United States), *{SC} · Wafers* (Japan) and *{SP} · Raw materials* (United States).
""",
        "takeaway": "By value the dependency changes hands; by weight it moves towards China.",
    },
    "5-3": {
        "read": """
- 🇨🇳 **Rare-earth metals**: China supplies **78.4% of Europe's extra-EU imports by value (€) and 95.6% by weight (tonnes)**. Inside *📡 Telecommunications · Raw materials* (China 44.4% by value, 46.8% by weight), this is the product that holds the chokepoint.
- 🇨🇳 **Gallium**: China **76.7% by value, 77.4% by weight**.
- 🇨🇳 **Germanium**: China **56.4% by value, 53.0% by weight**.
- 🇨🇳 **Rare-earth compounds**: China **36.6% by value, 44.1% by weight**: less concentrated than the metals.
- ⚖️ **High-purity silicon: the first state supplier differs by unit**: the **United States by value (73.3%)**, **China by weight (74.7%)**. Europe buys expensive American silicon and a large tonnage of cheaper Chinese silicon.
- 🛰️ **Titanium**: the United States **39.2% by value, 27.6% by weight**.
- 🕶️ Hidden partners are almost absent in 2025: 0.1% at most by value, 0.03% at most by weight (titanium).
""",
        "takeaway": "Product by product, the chokepoint of the raw materials is rare-earth metals: China supplies 78% of Europe's extra-EU imports by value and 96% by weight.",
    },
    "5-4": {
        "read": """
- ⬆️ **Rare-earth metals: China's hold tightened.** By value 56% (2015) → **78% (2025)**; by weight 89% → **96%**. No alternative appeared: the next state, Viet Nam, supplies 8% by value and 2% by weight in 2025.
- ↕️ **Rare-earth compounds: down by value, up by weight.** China by value 56% (2015) → **37% (2025)**, by weight 24% → **44%**. The other suppliers in 2025: Norway (17% by value), Malaysia (12% by value, 24% by weight) and Russia (9% by value, 27% by weight); the United States, first by weight in 2015 (46%), fell to 1%.
- ↔️ **Germanium: back near its 2015 level.** China by value 61% (2015) → **56% (2025)**, by weight 53% → **53%**, after a peak in between; Japan and the United States supply most of the rest. The effect of the 2023 export controls is read in [6.4](#sub-6-4).
- ⬆️ **Gallium: China's share rose.** By value 62% (2015) → **77% (2025)**, by weight 64% → **77%**, after a peak of 97% by value in 2022; Canada supplies 11% by value in 2025. The 2023 export controls are read in [6.4](#sub-6-4).
- ⬆️ **High-purity silicon: a sudden Chinese surge by weight.** China's share by weight jumped from 7% (2015) to **75% (2025)**, most of it in 2024–2025, while it reached only 14% by value.
- ⬆️ **Titanium**: China grew from 5% to 11% by value and from 7% to 17% by weight; the United States stays first.
- *Arrows: China's share ⬆️ rose, ↕️ moved in opposite directions by value and by weight, ↔️ about the same.*
""",
        "takeaway": "Over ten years, China tightened its hold on rare-earth metals and gallium, and on high-purity silicon by weight; germanium is back near its 2015 level.",
    },
    "c5": {
        "found": f"""
- 🧪 **By stage**, the first state supplier's share of Europe's extra-EU imports is highest at the raw materials: by value the United States 62.5% ({SC}), China 44.4% ({TC}), the United States 39.2% ({SP}); by weight China 74.7% ({SC}) and 46.8% ({TC}).
- 🎯 **By product, the chokepoint is rare-earth metals**: China supplies 78% of Europe's extra-EU imports by value and 96% by weight; then gallium (China 77% by value, 77% by weight), germanium (China 56% by value, 53% by weight), rare-earth compounds (China 37% by value, 44% by weight).
- ⚖️ **By weight, China is first at most stages** (chips, servers, semiconductor components, network equipment), where Taiwan and the United States lead by value.
- ⏳ **Over ten years**, China's share rose for rare-earth metals (56% → 78% by value), gallium (62% → 77%) and high-purity silicon by weight (7% → 75%); germanium is back near its 2015 level (61% → 56% by value). The 2023 export controls are read in [6.4](#sub-6-4).
""",
        "links": "[Section 6](#section-6) asks whether the same states recur across stages and chains.",
    },
    # ------------------------------------------------------------------------------------------------ 5. Instrumentalisation
    "6-1": {
        "read": f"""
- 📉 **By value (€)**, concentration fell slightly in all three chains between 2015 and 2025: {SC} 0.152 → 0.142, {TC} 0.146 → 0.142, {SP} 0.240 → 0.216. With the EU bands (0.10 and 0.20), {SC} and {TC} are **moderately concentrated**, {SP} **highly concentrated** (above 0.20).
- 📈 The concentration of {TC} rose to 0.225 in 2020, highly concentrated that year, before falling back; {SP} has risen again since 2021 (0.179 → 0.216).
- ⚖️ **By weight (tonnes)**, supply is more concentrated: {SC} 0.308 → 0.231 and {TC} 0.339 → 0.257, both **highly concentrated**; {SP} 0.164 → 0.158, **moderately concentrated**.
""",
        "takeaway": "On the face of it, supply is slightly more spread out than ten years ago; 6.2 tests whether that is real.",
    },
    "6-2": {
        "read": f"""
- ⚠️ **All three chains: only apparent, by value and by weight.** Concentration fell in each, yet at the raw materials one state keeps its hold, or a new one takes a larger hold (DEC-045).
- ⚠️ **{TC}**: by value, **China is first at its raw materials every year from 2015 to 2025** (between 36% and 60%); by weight, the first state supplier changed from the United States (43%) to **China, with more (47%)**.
- ⚠️ **{SP}**: **the United States is first for titanium every year** (by value 42% → 39%, by weight 23% → 28%).
- ⚠️ **{SC}**: the first state supplier changed, but **the new one holds more**: South Korea 38% → **the United States 62%** by value, South Korea 40% → **China 75%** by weight. By value, the United States is first in 9 of the 11 years (China in 2018).
""",
        "takeaway": "Concentration fell in all three chains, yet at the raw materials one state keeps, or takes, a larger hold: the diversification is only apparent everywhere.",
    },
    "6-3": {
        "read": f"""
- 🇨🇳 **China supplies at least 10% of Europe's extra-EU imports by value (€) at 9 of the 10 stages** measured, and is first at *{TC} · Raw materials* (44% by value), *{TC} · Optical fibre and cables* (33% by value) and *{TC} · Network equipment* (32% by value).
- 🇺🇸 **The United States supplies at least 10% by value at 6 stages**, and is first at *{SC} · Raw materials* (62% by value, mostly silicon, which Europe exports far more than it imports), *{SP} · Raw materials* (39% by value, titanium) and *{SC} · Chip-making machinery* (43% by value, a stage where Europe sells five times more than it buys).
- 🇹🇼 **Taiwan supplies at least 10% by value at 5 stages**, and is first at *{SC} · Chips (integrated circuits)* and *{TC} · Semiconductor components* (about 20% by value each).
""",
        "takeaway": "Two states, China and the United States, hold a footprint across several critical systems; at 5 of China's 9 stages, Europe buys more than it sells.",
    },
    "6-4": {
        "read": """
- 🧪 **Gallium**: China supplied 97% of Europe's extra-EU imports by value (€) in 2022, 85% in 2023, 68% in 2024 and **77% in 2025**; Canada appears (11% by value).
- 🧪 **Germanium**: China fell from 88% (2023) to **56% (2025)** by value; Japan (21% by value) and the United States (20% by value) took the rest.
- 💶 The flows are tiny (€8.2 m and €20.2 m in 2025): their weight is in what they enable.
""",
        "takeaway": "After China's export controls, Europe diversified germanium, and gallium partly.",
    },
    "c6": {
        "found": f"""
- 🎭 **Apparent diversification in all three chains**, by value and by weight: upstream, the same state stays first ({TC}: China by value; {SP}: the United States) or a new one holds more ({SC}; {TC} by weight).
- 🗺️ **China at 9 stages, the United States at 6**, with at least 10% each of Europe's extra-EU imports by value (€).
- ⚡ **The signal**: after 2023, germanium diversified (China 88% → 56% by value) and gallium partly (China 97% → 77% by value, 2022 → 2025).
""",
        "links": "[Section 7](#section-7) checks whether Europe is building the capacity to answer; [section 8](#section-8) ranks where to act first.",
    },
    # ------------------------------------------------------------------------------------------------ 6. Levers
    "7-1": {
        "read": """
- 🛡️ **1.57% in 2025 against the 2% target: 78% of the target**, a gap of 0.43 points, about **€1.8 bn a year**.
- 📈 The share rose by 88% since 2018 (0.84%), while total defence expenditure rose from €174 bn to €418 bn.
""",
        "takeaway": "Europe is closing its defence research gap, but still misses its own target by €1.8 bn a year.",
    },
    "7-2": {
        "read": """
- ✅ **23 of 27 member states put at least 20% of their defence expenditure into equipment and R&D** in 2025. The EU27 as a whole is at **32.2%** (€134.3 bn of €417.6 bn).
- 🔝 Highest among the figures the source does not estimate: **Poland 50.7%**, **Lithuania 46.0%** and **Finland 44.0%**, three member states that border Russia.
- ❌ **Below the benchmark: Estonia 19.9%, Ireland 16.7%, Belgium 13.4% and Malta 13.4%.** Portugal is exactly at 20.0% (estimated).
- ⚠️ A share is not an amount: Malta's 13.4% is €17 m, Poland's 50.7% is €20.2 bn. Nine of the 27 figures are estimates (*).
""",
        "takeaway": "Most member states put at least a fifth of their defence budget into equipment and R&D; four do not.",
    },
    "7-3": {
        "read": """
- 💻 **ICT hardware: the EU share fell from 18.1% (2011) to 10.1% (2024)**, while China rose from 4.7% to 20.0% and the United States from 39.7% to 45.3%.
- ✈️ **Aerospace & defence: the EU holds 41.6%** (43.7% in 2011), now behind the United States (45.4%, from 38.1%).
- ⚠️ Aerospace & defence counts few companies (36 in 2024): one company can move the share.
""",
        "takeaway": "Europe keeps its weight in aerospace & defence research and loses it in ICT hardware.",
    },
    "7-4": {
        "read": """
- ✈️ **Aerospace & defence: two member states carry almost all of Europe's 41.6%** in 2024: **France 27.7%** (5 firms) and **Italy 10.1%** (1 firm), then Germany 2.9% (4 firms) and Sweden 1.0% (1 firm).
- 💻 **ICT hardware: Europe's 10.1% is spread thin**: Germany 3.1% (9 firms), the Netherlands 2.3% (6 firms), Sweden 1.4% and Finland 1.4% (2 firms each), France 0.9%, Italy 0.6%.
- ⚠️ With so few firms, one company's R&D budget can move a member state's share, and Europe's.
""",
        "takeaway": "Europe's strength in aerospace & defence research rests on France and Italy, and on a handful of firms; in ICT hardware no member state carries much.",
    },
    "c7": {
        "found": """
- 🛡️ **Defence R&T at 78% of the 2% target**, rising.
- 🏛️ **Defence investment: 23 of 27 member states at or above 20%** in 2025 (EU27 32.2%); Estonia, Ireland, Belgium and Malta below.
- 🔬 **European R&D holds in aerospace & defence (41.6%) and falls in ICT hardware (10.1%).**
- 🏭 **European production** is not measured as a series; one official fact per stage and raw material gives its level, the production mark ([3.9](#sub-3-9), [8.2](#sub-8-2)).
""",
        "links": "The levers answer the exposures of [sections 5](#section-5) and [6](#section-6); [section 8](#section-8) puts them in order.",
    },
    # ------------------------------------------------------------------------------------------------ 8. Priorities
    "8-1": {
        "read": f"""
- ⚠️ **Ranked by one state's share alone, the list mixes Europe's strengths with its dependencies.** The first three ranks are *{SC} · Raw materials* (mostly silicon, Europe sells 5.18 times what it buys), *{TC} · Raw materials* (balanced) and *{SC} · Chip-making machinery* (Europe sells 5.62 times what it buys).
- 📥 The first stage where Europe buys more than it sells comes only fourth: *{SP} · Raw materials* (titanium, United States 39.2%).
- 💶 The largest flows in one state's hands sit further down the chains: **€10.3 bn** for *{TC} · Network equipment* (China), €8.7 bn for *{TC} · Semiconductor components* and €8.5 bn for *{SC} · Chips (integrated circuits)* (Taiwan).
""",
        "takeaway": "Exposure alone cannot say where to act first: the coverage ratio is needed as a second axis ([8.2](#sub-8-2)).",
    },
    "8-2": {
        "read": f"""
- 🔴 **Four dependencies, where Europe must act first:**
  - **rare-earth metals** (China 78.4% by value, 95.6% by weight; Europe sells 0.19 of what it buys) and **gallium** (China 76.7% by value, 0.66): Europe produces little or none of them (🟥: 100% and 98% of its use imported) → **lever 4 · secured access to primary resources + lever 5 · secured external supply**;
  - **titanium** (United States 39.2% by value, 0.37): no EU production of titanium sponge (🟥) → the same two levers;
  - *{TC} · Network equipment* (China 31.8% by value, 0.52, €10.3 bn from China): yet European vendors (Ericsson, Nokia) are among the world's main suppliers (🟩) → **lever 1 · internal production: buy from European producers**.
- 🟠 **Three stages to watch**, where supply is spread but Europe buys more than it sells: *{SC} · Chips (integrated circuits)* (Taiwan 21.6% by value, 0.72; 🟨 about 7% of world capacity) and *{TC} · Semiconductor components* (Taiwan 19.9%, 0.76; 🟨 about 6% of world revenues) → **lever 1 · internal production: grow it**; *{SC} · Servers and storage* (United States 19.2%, 0.70; 🟥 under 1% of world assembly) → **lever 5 · secured external supply**.
- 🟢 **Three strengths to protect and use as leverage**: high-purity silicon (6.11, though Europe makes only about 5% of the world's silicon metal, 🟨), *{SC} · Chip-making machinery* (5.62, 🟩) and *{SP} · Spacecraft and launchers* (exported, 🟩).
- ⚪ **Four balanced items**, read case by case: *{SC} · Wafers*, *{TC} · Optical fibre and cables*, germanium, rare-earth compounds.
- ⚖️ **By weight, the three stages to watch are dependencies on China**: chips (China 29.5% by weight), semiconductor components (54.4%), servers and storage (40.9%). The lever stays the one chosen by value (DEC-046).
- 💡 **The production mark changes one decision**: network equipment is a trade dependency, not a production gap.
""",
        "takeaway": "Secure the supply of rare-earth metals, gallium and titanium, which Europe hardly produces; buy network equipment from European producers; grow chips and semiconductor components; protect silicon, chip-making machinery and spacecraft.",
    },
    "c8": {
        "found": f"""
- ⚠️ **Ranked by one state's share alone**, the first three stages are European strengths or balanced.
- 🔴 **Where to act first**: rare-earth metals, gallium, titanium (lever 4 + lever 5: Europe produces little or none of them) and *{TC} · Network equipment* (lever 1: European producers exist).
- 🟠 **To watch**: chips and semiconductor components (lever 1: grow it), servers (lever 5); by weight, all three are dependencies on China.
- 🟢 **To protect and use as leverage**: high-purity silicon, chip-making machinery, spacecraft.
- ⚠️ The coverage ratio is Europe's own trade, not measured production; the production mark completes it with one official fact per item (2016–2021). The thresholds (0.8, 1.2, 25% of imports by value) and the mark rule are our choice.
""",
        "links": "[Section 9](#section-9) brings the five watches together.",
    },
    # ------------------------------------------------------------------------------------------------ 9-10
    "synthesis": {
        "found": f"""
*(draft: the answer, the three insights and the two recommendations are written by Stéphane at V4)*

**The answer of the edition.** Europe's technological sovereignty is **weakening in {TC} and on the raw materials Europe buys far more than it sells**, and holds real strengths upstream. **Where to act first, and with which lever:**
- 🔴 **rare-earth metals** (China supplies 78% of Europe's imports by value, 96% by weight), **gallium** (China 77% by value and by weight) and **titanium** (United States 39% by value, 28% by weight): **lever 4 · secured access to primary resources + lever 5 · secured external supply**, because Europe sells far less than it buys (0.19, 0.66 and 0.37 of what it buys) and produces little or none of them;
- 🔴 **network equipment** (China 32%, €10.3 bn a year): **lever 1 · internal production: buy from European producers**, because Europe buys about twice what it sells (0.52) while European vendors are among the world's main suppliers;
- 🟠 **chips and semiconductor components**: supply is spread, Europe buys more than it sells and produces some: **lever 1 · internal production: grow it**; **servers**: **lever 5 · secured external supply**; by weight, all three are dependencies on China;
- 🟢 **strengths to protect and use as leverage**: high-purity silicon, chip-making machinery, spacecraft.

The levers move unevenly: defence research rises (78% of Europe's 2% target), industrial R&D in ICT hardware falls (10.1% of the world's top 2,000).

| Finding | Evidence | Decision |
|---|---|---|
| Four real dependencies, three levers | rare-earth metals 78% / 0.19, gallium 77% / 0.66, titanium 39% / 0.37, network equipment 32% / 0.52 (first state supplier's share / exports ÷ imports) | lever 4 + lever 5 for the three raw materials; lever 1 (buy from European producers) for network equipment ([8.2](#sub-8-2)) |
| A trade deficit is not a production gap | network equipment: Europe sells 0.52 of what it buys, yet European vendors are among the world's main suppliers | the production mark is read with the trade balance (DEC-043) |
| Europe has strengths upstream | high-purity silicon 6.11, chip-making machinery 5.62, spacecraft exported | protect them, use them as leverage |
| Averages hide deficits | 💻 Semiconductors → compute at 1.08, yet 5 of the 8 unbalanced stages are deficits: −€47.4 bn together; across the three chains Europe buys more (0.87) | a chain is never read without its stages ([4.2](#sub-4-2), [4.4](#sub-4-4)) |
| Exposure alone misleads | the first three ranks by one state's share are strengths or balanced ([8.1](#sub-8-1)) | exposure is always read with the coverage ratio (DEC-036) |
| Diversification is only apparent, in all three chains | concentration down in each; upstream the same first state supplier ({TC}: China, {SP}: the United States) or a new one with more ({SC}: South Korea 38% → the United States 62% by value) | read concentration with the first state supplier and its share, never alone (DEC-045) |
| Two states hold a footprint across systems | China ≥ 10% of imports by value at 9 stages, United States at 6 | the analyst watches both |
| {TC} loses ground | coverage ratio 0.71 → 0.66 | {TC} flagged as weakening |
| Defence research is below Europe's own target | 1.57% vs 2% (78%), gap €1.8 bn a year | the course comparison |
| European R&D falls in ICT hardware | 18.1% → 10.1% (2011–2024) | a lever weakening |
| Defence investment is broad | 23 of 27 member states at or above 20% of defence expenditure (EU27 32.2%), 2025 ([7.2](#sub-7-2)) | the effort is shared; four member states below |
| European R&D rests on few firms | aerospace & defence: France 27.7% and Italy 10.1% (one firm) of the world's top-2,000 R&D; ICT hardware: no member state above 3.1% (2024, [7.4](#sub-7-4)) | one company can move Europe's share |

**Limits.**
- The Trade source shows **exposure**, not vulnerability, intent or damage.
- The **coverage ratio** is Europe's own trade (exports can include re-exports), not measured production; the production mark is one official fact per item, dated 2016–2021, not a series. The thresholds 0.8, 1.2 and 25% of imports by value, and the mark rule, are our choice.
- Components inside imported equipment are invisible; product codes mix civil and military uses.
- Of the six dimensions of real independence, only supply and geopolitical are measured; resources partly.
- Member-state figures include goods in transit.
""",
    },
    "next": {
        "found": """
**Publishing the next edition.** Run `fetch_data.py`, then `analyse.py`: a new edition file is written. Comparing it with this one, so that the changes become the signals of the dashboard, is still to build (idea 6).

**Ideas to go further**, ordered by expected gain:
1. **Measure European production as a series** (lever 1): a production source (Eurostat Prodcom or another) would turn the production mark into a figure, edition after edition.
2. **Add the magnets of weapons systems**: permanent magnets (`850511`) between rare earths and weapons.
3. **Read launch services**: Europe's access to space is bought as a service, absent from goods trade.
4. **Map the member states**: the drill-down drawn on the map of the EU27.
5. **Automate the refresh**: a scheduled run that publishes each edition with its data date.
6. **Compare two editions**: write what changed between two edition files, indicator by indicator, as the signals of the dashboard.
""",
    },
}

# V3 closed on 21 Nov 2026: every reading and conclusion is validated (DEC-050)
VALIDATED = set(TEXT)
