"""Europe's OWN production, from official EU documents, and the lever each item points to (DEC-043).

A trade balance says whether Europe buys more than it sells; it cannot say whether Europe can produce. This module
answers that question with one official fact per stage and per raw material (11 stages, 6 raw materials), read in
eight EU documents on 20-21 Nov 2026 (full record: cartography/PRODUCTION_FACTS.md). Each item gets one production
mark, a coloured SQUARE (the coloured circles are the situations of the matrix), from one rule defined once (our choice):

    🟩  Europe produces it at scale   EU share of world production or of the world market at least 20%, or EU firms lead it
    🟨  Europe produces some of it    EU share 5% to 20%; or small quantities with under 90% of its use imported;
                                      or the fact covers only part of the product
    🟥  Europe produces little or none   EU share under 5%, or at least 90% of its use imported (import reliance)

The mark then chooses the lever, as the cartography's lever 5 says: secured external supply "especially when
European production is not conceivable".
"""

from __future__ import annotations

# ---------------------------------------------------------------------------------------------------- the rule
MARKS = {
    "🟩": "Europe produces it at scale",
    "🟨": "Europe produces some of it",
    "🟥": "Europe produces little or none",
}
MARK_RULE = {
    "🟩": "EU share of world production or of the world market at least 20%, or EU firms lead it",
    "🟨": "EU share 5% to 20%; or small quantities with under 90% of its use imported; or the fact covers only part of the product",
    "🟥": "EU share under 5%, or at least 90% of its use imported (import reliance)",
}

# The five levers of resilience of the cartography (Block 4), with the name used everywhere in the Observatory
LEVERS = {
    1: "internal production",
    2: "independent alternatives to internal production",
    3: "independent alternatives to external production",
    4: "secured access to primary resources",
    5: "secured external supply",
}

# ---------------------------------------------------------------------------------------------------- sources
SOURCES = {
    "P1": {
        "title": "A Chips Act for Europe, COM(2022) 45",
        "publisher": "European Commission",
        "date": "8 Feb 2022",
        "url": "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52022DC0045",
    },
    "P2": {
        "title": "Study on the Critical Raw Materials for the EU 2023",
        "publisher": "European Commission, DG GROW",
        "date": "2023",
        "url": "https://ec.europa.eu/docsroom/documents/54114?locale=en",
    },
    "P3": {
        "title": "Supply chain analysis and material demand forecast in strategic technologies and sectors in the EU",
        "publisher": "Joint Research Centre (JRC132889)",
        "date": "2023",
        "url": "https://publications.jrc.ec.europa.eu/repository/handle/JRC132889",
    },
    "P5": {
        "title": "Strategic dependencies and capacities, SWD(2021) 352",
        "publisher": "European Commission",
        "date": "5 May 2021",
        "url": "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52021SC0352",
    },
    "P6": {
        "title": "EU strategic dependencies and capacities: second stage of in-depth reviews, SWD(2022) 41",
        "publisher": "European Commission",
        "date": "22 Feb 2022",
        "url": "https://data.consilium.europa.eu/doc/document/ST-6506-2022-INIT/en/pdf",
    },
    "P7": {
        "title": "The future of European competitiveness, Part A (Draghi report)",
        "publisher": "European Commission",
        "date": "9 Sep 2024",
        "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en",
    },
}

# ---------------------------------------------------------------------------------------------------- the facts
# Key: a stage key of chains.py, or a raw material's product code. "fact" is our one-line reading; "quote" is verbatim
# ("figure" = read on a figure of the document); "partial" says what the fact does not cover.
FACTS = {
    # 💻 Semiconductors → compute
    "semis_up": {
        "mark": "🟨",
        "source": "P3",
        "where": "§2.6, PDF p. 71",
        "fact": "Small EU production: about 5% of the world's silicon metal; gallium and germanium in small quantities.",
        "quote": "A few companies in the EU are still able to produce small quantities of high purity gallium, germanium",
    },
    "semis_wafer": {
        "mark": "🟨",
        "source": "P1",
        "where": "§2.3, Figure 2",
        "fact": "Europe holds 14% of the world market for silicon wafers and raw materials.",
        "quote": "Raw material / Silicon wafers — EU: 14% (figure)",
        "partial": "the Commission counts wafers and raw materials as one segment",
    },
    "semis_equip": {
        "mark": "🟩",
        "source": "P3",
        "where": "§2.11, PDF p. 108",
        "fact": "Europe holds 20% of the world market for chip-making equipment, and 92% for optical exposure (lithography) equipment (2021).",
        "quote": "In 2021 the EU had 20% of the total semiconductor manufacturing equipment market",
    },
    "semis_ic": {
        "mark": "🟨",
        "source": "P1",
        "where": "§2.3, Figure 2",
        "fact": "Europe has about 7% of world chip-making capacity.",
        "quote": "Semiconductor manufacturing — EU: 7% (figure)",
    },
    "semis_server": {
        "mark": "🟥",
        "source": "P3",
        "where": "§2.10.2, PDF p. 95",
        "fact": "Europe assembles under 1% of the world's servers and storage equipment.",
        "quote": "its production share is only marginal at the assembly and super-assembly levels (<1%)",
    },
    # 📡 Telecommunications
    "tel_up": {
        "mark": "🟥",
        "source": "P3",
        "where": "§2.9, Figure 56, PDF p. 88",
        "fact": "Europe supplies 3% of the raw materials that telecom networks use.",
        "quote": "The domestic EU supply of raw materials is just 3%.",
    },
    "tel_comp": {
        "mark": "🟨",
        "source": "P5",
        "where": "§5.5",
        "fact": "European chipmakers hold about 6% of world revenues for computing and communication chips.",
        "quote": "~6% for the computing and communication segments",
    },
    "tel_net": {
        "mark": "🟩",
        "source": "P7",
        "where": "Chapter 4, PDF p. 59",
        "fact": "European vendors (Ericsson, Nokia) are among the world's main suppliers of telecom network equipment.",
        "quote": "top EU vendors are well positioned in the global supply of telecoms equipment",
    },
    "tel_fibre": {
        "mark": "🟨",
        "source": "P3",
        "where": "§2.9, PDF p. 90",
        "fact": "Europe leads world submarine cable production (over 60%, Italy and France).",
        "quote": "submarine cable production … led by the EU (Italy and France together with more than 60% production share)",
        "partial": "submarine cables only; no EU share is given for other fibre cables",
    },
    # 🛰️ Space
    "space_up": {
        "mark": "🟥",
        "source": "P3",
        "where": "§2.15.2, PDF p. 134",
        "fact": "No EU production of titanium sponge; EU firms make ingots and semi-finished products from imported sponge.",
        "quote": "the EU is 100% reliant on aerospace-grade titanium sponge (primary metal stage)",
    },
    "space_sys": {
        "mark": "🟩",
        "source": "P3",
        "where": "Figure 79, PDF p. 134",
        "fact": "EU firms build all of Europe's satellites and two thirds of its launchers (ArianeGroup, Avio, Airbus, Thales Alenia Space, OHB).",
        "quote": "only EU space manufacturing industry is included in the scope (figure note)",
        "partial": "shares of the EU's own supply, not of world production",
    },
    # Raw materials, one by one
    "280461": {
        "mark": "🟨",
        "source": "P2",
        "where": "Figure 6, PDF p. 32",
        "fact": "Europe produces about 5% of the world's silicon metal (France 4%, Spain 1%, 2016-2020).",
        "quote": "Silicon metal 130 000 t (4%) (figure, France)",
    },
    "81129289": {
        "mark": "🟥",
        "source": "P2",
        "where": "Figure 6, PDF p. 32; Annex 10, PDF p. 121",
        "fact": "EU production is close to zero (0.8 t a year in Germany); 98% of Europe's use is imported.",
        "quote": "Gallium 98% (import reliance, processing)",
    },
    "81129295": {
        "mark": "🟨",
        "source": "P2",
        "where": "Annex 10, PDF p. 121",
        "fact": "Europe refines part of its own germanium, in small quantities: 42% of its use is imported.",
        "quote": "Germanium 42% (import reliance, processing)",
        "partial": "no EU share of world production is given",
    },
    "280530": {
        "mark": "🟥",
        "source": "P6",
        "where": "PDF p. 14 and 28",
        "fact": "Europe does not mine rare earths and refines marginal amounts (Silmet, Estonia); 100% of its use is imported.",
        "quote": "marginal production of refined rare earths for magnets in Estonia's Silmet",
        "partial": "the sources do not separate rare-earth metals from compounds",
    },
    "2846": {
        "mark": "🟥",
        "source": "P6",
        "where": "PDF p. 27-28",
        "fact": "A small processing base remains (Solvay, La Rochelle; Silmet, Estonia), but 100% of Europe's use is imported.",
        "quote": "some European companies still produce different REE products",
        "partial": "the sources do not separate rare-earth metals from compounds",
    },
    "8108": {
        "mark": "🟥",
        "source": "P2",
        "where": "Annex 10, PDF p. 121",
        "fact": "No EU production of titanium sponge: 100% of Europe's use is imported.",
        "quote": "Titanium metal 100% (import reliance, processing)",
    },
}


# ---------------------------------------------------------------------------------------------------- the lever
def lever_name(number: int) -> str:
    """A lever is always written with its name, never as a number alone (monkey proof)."""
    return f"lever {number} · {LEVERS[number]}"


def lever(situation: str, mark: str, kind: str) -> str:
    """The lever suggested for one item (DEC-043): the trade situation says how urgent, the production mark says which.

    situation  "🔴 Dependency", "🟠 Watch", "⚪ Balanced" or "🟢 Strength" (rule of the exposure × coverage matrix)
    mark       "🟩", "🟨" or "🟥" (MARKS)
    kind       "stage" or "raw material"
    """
    name = lever_name
    if situation == "🟢 Strength":
        return "protect it, use it as leverage"
    if situation == "⚪ Balanced":
        return "read case by case"
    if mark == "🟩":  # Europe buys more, yet European producers exist
        return f"{name(1)}: buy from European producers"
    if mark == "🟨":  # Europe produces some: grow it
        return f"{name(1)}: grow it"
    if situation == "🟠 Watch":  # supply already spread, Europe cannot produce
        return name(5)
    first = name(4) if kind == "raw material" else name(3)  # one state supplies at least 25%
    return f"{first} + {name(5)}"
