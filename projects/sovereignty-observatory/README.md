# European Technology Sovereignty Observatory

EFREI · Data Visualisation & BI · BDML2 individual project · Stéphane Singery

An Observatory that answers one question, edition after edition: _Is Europe's technological sovereignty strengthening
or weakening, and where?_ It is built for an analyst in an EU economic-security unit who must spot the dependencies a
foreign state could turn against Europe, decide which to treat first, and recommend the lever that keeps Europe's
essential functions running. It is a dashboard in the portfolio, `/courses/sovereignty-observatory`, published as an
**edition** (Edition 2026 · data to 2025).

## Tool versions

| Tool    | Version used                          | For                                                       |
| ------- | ------------------------------------- | --------------------------------------------------------- |
| Node.js | 25.6.1 (`package.json` requires ≥ 22) | the site                                                  |
| npm     | 11.9.0                                | the site                                                  |
| Python  | 3.11.13                               | the pipeline                                              |
| uv      | 0.8.22                                | runs the pipeline with the packages of `requirements.txt` |

## Run

**Pipeline**, from `projects/sovereignty-observatory/`:

```bash
uv run --no-project --python 3.11 --with-requirements requirements.txt python fetch_data.py      # about 10 minutes
uv run --no-project --python 3.11 --with-requirements requirements.txt python analyse.py         # edition_<year>.json
uv run --no-project --python 3.11 --with-requirements requirements.txt python export_texts.py    # texts_<year>.json
uv run --no-project --python 3.11 --with-requirements requirements.txt python build_notebook.py  # review notebook (DEC-025)
```

Without uv: `python3.11 -m pip install -r requirements.txt`, then `python3.11 <script>` in the same order.

**Site**, from the repository root:

```bash
npm ci            # the exact versions of package-lock.json
npm run build
npm run preview   # http://localhost:8901/courses/sovereignty-observatory
```

## Refresh an edition

1. `fetch_data.py` downloads every source again and records the download date in `data/raw/MANIFEST.json`.
2. `analyse.py` writes `data/editions/edition_<year>.json`, the year being the download year.
3. The readings in `interpretations.py` quote the figures of edition 2026: reread them against the new figures and
   have Stéphane validate them, then run `export_texts.py`, which writes `data/editions/texts_<year>.json`.
4. In `app/sections/courses/sovereignty-observatory/edition.ts`, point the two imports to the new year.
5. `npm run build`. Keep the previous edition files in `data/editions/`.

## Folder map

```
projects/sovereignty-observatory/          the pipeline
├── fetch_data.py          downloads the raw files into data/raw/, with MANIFEST.json (URL, size, SHA-256, date)
├── chains.py              the three value chains: stages and their HS product codes, each with its reason
├── observatory.py         loading, quality checks and measures shared by the scripts
├── production.py          Europe's own production: one official fact per item, and the lever rule (DEC-043)
├── analyse.py             computes the edition → data/editions/edition_<year>.json
├── interpretations.py     the readings validated by Stéphane (DEC-050)
├── export_texts.py        exports the validated readings → data/editions/texts_<year>.json
├── data/raw/              the downloads, kept out of the repository (DEC-023)
├── data/editions/         the data contract: edition_<year>.json, texts_<year>.json
├── build_notebook.py      the review notebook (DEC-025), with captions.py, section_indicators.py,
│                          formula_sources.py and review_nav.html → Observatory_SINGERY_2026_BDML2.ipynb
├── reports/               analytical_notebook.html, the review notebook as a web page
├── requirements.txt       the exact Python packages
└── pyproject.toml         code style (ruff, line length 120)

app/sections/courses/sovereignty-observatory/   the dashboard
├── page.tsx               route module: meta, styles, the cockpit
├── edition.ts             the data contract: typed interfaces of the two edition files
├── constants.ts           watches, chains, situations, thresholds, labels
├── cockpit/               layout, watch tiles, priority list, detail panel, decision board, formulas,
│                          hover bubbles, concepts, guided tour
├── components/            zoomable stage, line icons, boxes, flags, € / tonnes switch
├── hooks/                 cockpit state ↔ URL, zoom
├── scenes/                the SVG scenes and their drawing kit
├── story/                 the steps of the analysis as views of the cockpit
├── utils/                 pure functions: formats, scales, KPIs, colour ranges
├── observatory.css        scene styles
└── cockpit.css            cockpit styles
```

The route is declared in `app/routes.ts`; the page is listed in `app/sections/courses/catalogue.ts`.

## Data contract

| File                  | Written by        | Content                                                                                                                                                                                              |
| --------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `edition_<year>.json` | `analyse.py`      | every indicator of the edition: chains, quality checks, `trade` (in €), `trade_tonnes` (in tonnes), priorities matrix, defence R&T, defence investment, production facts, R&D shares; shares are 0–1 |
| `texts_<year>.json`   | `export_texts.py` | the 40 validated readings, keyed by analysis step (`"1-3"`), with `read` and `takeaway`                                                                                                              |

`edition.ts` imports both files at build time, with their TypeScript types. The dashboard never fetches a source and
never recomputes an indicator. A field is added on both sides in the same change.

## Dashboard dependencies

| Package              | Version | Why                                                                       |
| -------------------- | ------- | ------------------------------------------------------------------------- |
| `katex`              | 0.19.1  | formulas typeset as mathematics, each symbol explained on hover (DEC-058) |
| `country-flag-icons` | 1.6.20  | the drawn flag of every member state and supplier state (DEC-062)         |

## Indicators

| Watch                    | Indicator                                                                                                                                        | Good for Europe | Source |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- | ------ |
| Dependencies             | **coverage ratio** per chain: extra-EU exports ÷ extra-EU imports                                                                                | higher          | F      |
| Chokepoints              | **first state supplier's share** at the most exposed stage of each chain                                                                         | lower           | F      |
| Instrumentalisation risk | supplier concentration (HHI) per chain, first state supplier's share, apparent-diversification test (DEC-045), single-state footprint            | lower           | F      |
| Levers                   | defence R&T ÷ defence expenditure, against the EDA 2% target                                                                                     | higher          | P      |
| Levers                   | defence investment ÷ defence expenditure per member state, against the EDA 20% benchmark (DEC-042)                                               | higher          | P      |
| Levers                   | EU share of the R&D of the world's top 2,000 R&D investors, ICT hardware and aerospace & defence                                                 | higher          | Q      |
| Priorities               | stages and raw materials ranked by situation (Dependency, Watch, Balanced, Strength), then by first state supplier's share (DEC-052, our choice) | —               | F      |

- **Extra-EU**: trade between the EU and countries outside the EU27; trade between member states is left out.
- **First state supplier**: the non-EU state Europe buys the most from. Its share of Europe's extra-EU imports is the
  first state supplier's share.

## Sources

|     | Source                                                                                                                                                                                    | Download                                                                                                                                                                        |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F   | Eurostat Comext, EU trade since 1988 by HS2-4-6 and CN8 (`DS-045409`), [data.europa.eu entry](https://data.europa.eu/data/datasets/vt5w0kors8bqhl2kizqga), through its SDMX API (DEC-009) | `https://ec.europa.eu/eurostat/api/comext/dissemination/sdmx/2.1/data/DS-045409/A.{reporter}..{products}.1+2.VALUE_IN_EUROS+QUANTITY_IN_100KG?startPeriod=2015&format=SDMX-CSV` |
| P   | European Defence Agency, [Defence Data](https://eda.europa.eu/publications-and-data/defence-data) 2025                                                                                    | `https://eda.europa.eu/docs/default-source/documents/defence-data/final-defence-data-2025-1.xlsx`                                                                               |
| Q   | JRC, [EU Industrial R&D Investment Scoreboard](https://knowledge4policy.ec.europa.eu/iri/data_en), company panel                                                                          | `https://knowledge4policy.ec.europa.eu/sites/default/files/Scoreboard_panel_2003_2024_v2_0.xlsx`                                                                                |

P and Q are taken outside the three catalogues of the brief, by decision (DEC-013). `fetch_data.py` holds every URL.

## Data quality decisions

- **Undisclosed partners** (QZ secret, QW not specified) stay in the extra-EU total; their share is shown; they are left
  out of the concentration index (DEC-023).
- **Space**: Europe hardly imports spacecraft; the system stage is read on the export side only, and the space
  dependency is measured upstream (titanium). Launch services are not goods and are absent.
- **Values in current euros**, weights in tonnes. Every indicator is a ratio or a share, so inflation does not affect it.
- **Value ≠ criticality.** Upstream materials weigh a few hundred million euros against tens of billions for chips; the
  ranking keeps them visible.
- **Fixed traps**: 'NA' is Namibia, not a missing value; Eurostat totals inside member-state files are not partners; the
  2022 change of code 8541 is bridged with comparable codes; code 811292 is replaced by its gallium and germanium
  8-digit codes because it also holds niobium.

## Limits of the data

- Trade data show **exposure**, not vulnerability, intent or damage.
- **European production** has no dataset in this edition (DEC-022): the production mark of each item comes from one
  official EU document (DEC-043), not from data.
- Components inside imported equipment are invisible; product codes mix civil and military uses.
- Of the six independence dimensions, only supply and geopolitical are measured; resources partly; industrial,
  technological and logistic are not.
