"""Official sources of every formula of the REVIEW notebook (not delivered, DEC-025).

Each formula used or suggested in the notebook is followed by the official document that states it, European first,
broader when no European one does, or "our choice" when no official source sets it. Every link was opened and the
passage read on 21 Nov 2026. Each source is defined once here; the notebook writes `[[sources:key]]` (full table, in
section 3) or `[[sources:key:short]]` (one line, in the reminders of sections 4 to 8), and `fill()` replaces it.
"""

from __future__ import annotations

import re

# ---------------------------------------------------------------------------------------------------- documents
EUROSTAT_COVER = (
    "Eurostat, Statistics Explained: *International trade in sporting goods*",
    "https://ec.europa.eu/eurostat/statistics-explained/index.php?title=International_trade_in_sporting_goods",
)
EUROSTAT_BALANCE = (
    "Eurostat, Statistics Explained: *Glossary: Trade balance*",
    "https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Glossary:Trade_balance",
)
SWD_352 = (
    "European Commission, SWD(2021) 352, *Strategic dependencies and capacities*, §2.2.1",
    "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52021SC0352",
)
MERGERS = (
    "European Commission, *Guidelines on the assessment of horizontal mergers* (2004/C 31/03), §16–20",
    "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52004XC0205%2802%29",
)  # ( ) encoded for Markdown
CRMA = (
    "Regulation (EU) 2024/1252, *Critical Raw Materials Act*, Art. 5(1)(b)",
    "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32024R1252",
)
CRM_STUDY = (
    "European Commission (DG GROW), *Study on the Critical Raw Materials for the EU 2023*, PDF p. 47",
    "https://ec.europa.eu/docsroom/documents/54114/attachments/1/translations/en/renditions/native",
)
PESCO = (
    "Council Decision (CFSP) 2017/2315 establishing PESCO, Annex, commitments 2 and 4",
    "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32017D2315",
)
JRC_2024 = (
    "JRC, *The 2024 EU Industrial R&D Investment Scoreboard*, PDF p. 21",
    "https://publications.jrc.ec.europa.eu/repository/handle/JRC140129",
)
DIGITAL_DECADE = (
    "Decision (EU) 2022/2481, *Digital Decade Policy Programme 2030*, Art. 4(1)(2)(b)",
    "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32022D2481",
)


def link(doc: tuple[str, str]) -> str:
    """Markdown link to a document: its name, clickable."""
    return f"[{doc[0]}]({doc[1]})"


def short_name(doc: tuple[str, str]) -> str:
    """The document's name for the one-line reminders: without its italic title when an official reference
    (SWD(2021) 352, 2024/1252, 2004/C 31/03…) already names it; with its title, in plain text, otherwise."""
    name = re.sub(r",? \*[^*]+\*", "", doc[0])
    has_reference = re.search(r"\d{4}/\d+|\d{4}/C|SWD\(|COM\(", name)
    return name if has_reference else doc[0].replace("*", "")


# ---------------------------------------------------------------------------------------------------- per formula
# One row per source: (document or None, what it states, how it relates to our formula)
OUR_CHOICE = "**our choice**: no official source sets it"
SOURCES = {
    "coverage": [
        (
            EUROSTAT_COVER,
            'the "cover ratio (exports/imports)", read like ours: "exports 3.7 times higher than imports"',
            "the same ratio, $C = X / M$",
        ),
        (
            SWD_352,
            (
                'extra-EU imports ÷ total EU exports, total exports being "a proxy for the EU internal production '
                'capacity"; above 1, the EU cannot substitute its imports'
            ),
            "the inverse of $C$, with intra-EU exports added to the exports",
        ),
        (
            EUROSTAT_BALANCE,
            "the trade balance = exports − imports, positive when exports exceed imports",
            "the net balance of [4.3](#sub-4-3)",
        ),
        (None, "the reading thresholds 0.8 and 1.2", OUR_CHOICE + " (DEC-035)"),
    ],
    "top_share": [
        (
            SWD_352,
            'the HHI is built on "the market share of the extra EU supplying country i in EU\'s imports"',
            "the same share of one state; the first state supplier's share is the largest of them",
        ),
        (
            CRMA,
            (
                "no third country should account for more than 65% of the Union's annual consumption of a strategic "
                "raw material"
            ),
            "the same idea, one country's share of EU supply, measured on consumption, not imports",
        ),
        (None, "hidden partners kept in the total ([2.4](#sub-2-4))", OUR_CHOICE),
    ],
    "hhi": [
        (
            SWD_352,
            (
                "the Herfindahl-Hirschman Index of the shares of the extra-EU supplying countries in EU imports; "
                "dependent above 0.4"
            ),
            "the same formula, $\\text{HHI}_{i,y}$, on the same data",
        ),
        (
            MERGERS,
            (
                'the HHI "is calculated by summing the squares of the individual market shares"; EU bands at '
                "1000 and 2000, i.e. 0.10 and 0.20"
            ),
            "the same formula on a market; **the bands we use** (chosen by Stéphane)",
        ),
        (
            None,
            "the chain's HHI, its stages weighted by their imports; the band names (not, moderately, highly concentrated)",
            OUR_CHOICE,
        ),
    ],
    "apparent": [
        (
            None,
            "the test: HHI down, and upstream the same first state supplier or a first state supplier with a larger share (DEC-045)",
            OUR_CHOICE,
        ),
    ],
    "footprint": [
        (None, "counting the stages where one state supplies at least 10%", OUR_CHOICE),
    ],
    "rt": [
        (
            PESCO,
            (
                '"increasing the share of expenditure allocated to defence research and technology with a view to '
                'nearing the 2 % of total defence spending (collective benchmark)"'
            ),
            "the same ratio, $R_y$, and target",
        ),
    ],
    "investment": [
        (
            PESCO,
            '"defence investment expenditure to 20 % of total defence spending (collective benchmark)"',
            "the same ratio, $I_m$, and benchmark",
        ),
    ],
    "rd_share": [
        (
            JRC_2024,
            (
                '"EU-headquartered companies accounted for 18.7% of total R&D investment" of the world\'s top 2,000 '
                "R&D investors in 2023"
            ),
            "the same share, all sectors together; we compute it per sector",
        ),
    ],
    "ranking": [
        (None, "ranking by the first state supplier's share, with the euros it supplies (DEC-022)", OUR_CHOICE),
    ],
    "matrix": [
        (
            SWD_352,
            "products are dependent when their extra-EU imports are concentrated (HHI) and exceed EU exports",
            "the same two axes, concentration and imports against exports, with other thresholds",
        ),
        (
            MERGERS,
            "below a 25% market share, a concentration is presumed not to impede competition (§18)",
            "a related threshold, not the same measure, for our 25% (DEC-037)",
        ),
        (CRMA, "no third country above 65% of the Union's annual consumption", "the EU's own cap, far higher than 25%"),
        (
            None,
            "the four situations, the thresholds 0.8, 1.2 and 25%, the levers",
            OUR_CHOICE + " (DEC-036, DEC-037, DEC-043)",
        ),
    ],
    "marks": [
        (
            DIGITAL_DECADE,
            (
                "the EU target: cutting-edge semiconductors produced in the Union at least 20% of world "
                "production in value"
            ),
            "an official anchor for the 20% of 🟩",
        ),
        (
            CRM_STUDY,
            "import reliance = net imports ÷ (domestic production + net imports)",
            "the import reliance of 🟨 and 🟥 (90%)",
        ),
        (None, "the three marks and their thresholds 20%, 5% and 90%", OUR_CHOICE + " (DEC-043)"),
    ],
}


# What a block of sources is about: a formula, except for the production mark (DEC-043)
SUBJECT = {"marks": "the production mark"}


def table(key: str) -> str:
    """The full table of sources of one formula (section 3)."""
    rows = "\n".join(
        f"| {link(doc) if doc else '—'} | {states} | {relation} |" for doc, states, relation in SOURCES[key]
    )
    return f"🔗 **Sources of {SUBJECT.get(key, 'this formula')}**\n\n| Source | What it states | Relation to our formula |\n|---|---|---|\n{rows}"


def line(key: str) -> str:
    """One line of sources (the reminders of sections 4 to 8): the official documents, then our choices."""
    docs = [f"[{short_name(doc)}]({doc[1]})" for doc, _, _ in SOURCES[key] if doc]
    ours = [states for doc, states, _ in SOURCES[key] if doc is None]
    text = " · ".join(docs) if docs else "no official source"
    if ours:
        text += f"; our choice: {', '.join(ours)}"
    return f"🔗 **Sources{' of ' + SUBJECT[key] if key in SUBJECT else ''}**: {text}."


def fill(text: str) -> str:
    """Replace every [[sources:key]] by its table and every [[sources:key:short]] by its line."""

    def one(m: re.Match) -> str:
        return line(m.group(1)) if m.group(2) else table(m.group(1))

    return re.sub(r"\[\[sources:(\w+)(:short)?\]\]", one, text)
