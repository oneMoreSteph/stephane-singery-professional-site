# 🇪🇺 European Technology Sovereignty Observatory

**Is Europe's technological sovereignty strengthening or weakening, and where?**

My individual project for the **Data Visualisation & BI** course at EFREI (BDML2): an Observatory that answers this question, edition after edition, from official EU datasets. It is built for an analyst in an EU economic-security unit who must spot the dependencies a foreign state could turn against Europe, decide which to treat first, and recommend the lever that keeps Europe's essential functions running. It is a dashboard in my portfolio, `/courses/sovereignty-observatory`, published as an **edition** (Edition 2026 · data to 2025).

🎬 [Demo video](https://efrei.cloud.panopto.eu/Panopto/Pages/Viewer.aspx?id=9ef6ac8c-b9c3-4651-a69e-b512015bf50f&start=0) (10:32, EFREI Panopto; 💡 play it at 1.5× speed, about 7 minutes; also in the ZIP: `video/Videofile.mp4`) · 🧭 [Decision Support / Recommendations](http://127.0.0.1:8901/courses/sovereignty-observatory?panel=decision) · 🚀 [The portfolio's README](../../README.md)

> 🧭 The Decision Support / Recommendations link opens once the site runs ([Review it in five minutes](#review-it-in-five-minutes)): the answer of the edition, three key insights, two recommendations and one limitation, each pointing to the view that holds its evidence.

---

<a id="review-it-in-five-minutes"></a>

## 🧑‍🏫 Review it in five minutes

The edition's data is in the repository, so the dashboard runs without the pipeline. You need **Node.js 22 or later** with npm.

📦 **From the ZIP**: unzip it and open a terminal in the unzipped folder (the one that holds `package.json`). Then run these three commands, in this order. `npm ci` comes first: it installs the site's tools, and the build cannot run without them.

```bash
npm ci            # installs the exact package versions of package-lock.json
npm run build     # every page rendered to HTML
npm run preview   # serves the built site
```

The ZIP also holds the demo video: `video/Videofile.mp4`.

🐙 **From GitHub**: get the code, then run the same three commands from the repository's root folder (the one that holds `package.json`):

```bash
git clone https://github.com/oneMoreSteph/stephane-singery-professional-site.git
cd stephane-singery-professional-site
npm ci            # installs the exact package versions of package-lock.json
npm run build     # every page rendered to HTML
npm run preview   # serves the built site
```

### 🧭 From the site to the dashboard

1. Open <http://127.0.0.1:8901>: the site opens on its cockpit.
2. Click **Courses →**, beside the EFREI logo under the introduction: the Courses page opens on **Data Visualisation & BI**, its projects shown.
3. Click the first project, **European Technology Sovereignty Observatory**: the dashboard opens on its main view, under its welcome card.
4. **Take the tour** on the welcome card, or **Tour** in the top bar: ten stops walk through the dashboard, the welcome card, the question, how to read a screen, the five watches, the decision support, the tools.
5. **Decision** in the top bar: the decision support, where to act, then the recommendations.

Or open a page directly:

| Page                               | Address                                                                                                        |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 📊 **The Observatory**             | [http://127.0.0.1:8901/courses/sovereignty-observatory](http://127.0.0.1:8901/courses/sovereignty-observatory) |
| 🧭 **The systemic cartography**    | [http://127.0.0.1:8901/courses/cartography](http://127.0.0.1:8901/courses/cartography)                         |
| 📚 **The course and its projects** | [http://127.0.0.1:8901/courses](http://127.0.0.1:8901/courses)                                                 |

> ✅ Checked from a fresh clone of the public repository on 29 Nov 2026: `npm ci` and `npm run build` take about 10 seconds together, and every page above answers.

---

## 🎯 What the brief asks, and where it is

| The brief                                         | In the dashboard                                                                                                                                                                                                                                    |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 👤 A decision-maker and the decisions it supports | The welcome card, the tour's first stop: an analyst in an EU economic-security unit; spot the dependencies, decide which to treat first, recommend the lever                                                                                        |
| ❓ At least 3 analytical questions                | Five standing **watches**, each a question: Dependencies, Chokepoints, Instrumentalisation risk, Levers, Priorities                                                                                                                                 |
| 📈 At least 5 KPIs                                | The five watch tiles under the title, each with its value and whether it is better or worse for Europe; four also draw their trend over the years (see [Indicators](#indicators))                                                                   |
| 🖥️ An executive overview first                    | The main view: the five tiles, the priority matrix played from 2015 to 2025, and the priority list beside it                                                                                                                                        |
| ⚖️ A comparison: actual, benchmark, gap, change   | The Levers watch (defence R&T against the EDA 2% target, investment against the 20% benchmark), and the "Actual against benchmark" table of every item's detail: Actual · Benchmark · Gap · Since 2015                                              |
| 🔎 Drill-down and filters                         | EU27 → any member state (every figure with member-state data turns to it), € ↔ tonnes, the list's filters by situation and by chain, an item's detail, whose charts flip to their table with a CSV export; the priority list exports what it shows  |
| 🧭 A Decision Support / Recommendations page      | **Decision** in the top bar, two views: _Where to act_ (act first, protect, signals, Europe's own effort, limits) and _Recommendations_ (3 key insights, 2 recommendations, 1 limitation); each line opens the item or view that shows its evidence |
| 🧪 What-if, labelled as a simulation              | "What if it is missing?" in an item's detail, and on each "Act first" card, opens the systemic cartography's What if, cut on that item. It traces dependencies through the cartography's links; it never forecasts losses                           |
| 🧹 Data sourcing, cleaning and quality            | [Sources](#sources), [Data quality decisions](#data-quality-decisions), [Limits of the data](#limits-of-the-data), and the Method view in the top bar                                                                                               |

---

## 🏗️ Engineering quality

| The brief           | In the project                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🧱 Code structure   | The pipeline: one script per step, `fetch_data.py` → `analyse.py` → `export_texts.py`; the shared rules in `observatory.py` (load, check, measure), `chains.py` (the three value chains) and `production.py` (Europe's own production and its levers). The dashboard: its parts by role, `cockpit/`, `scenes/`, `components/`, `hooks/`, `utils/` ([Project structure](#folder-map)). Python checked with ruff; the site with TypeScript, ESLint and Prettier |
| 🗃️ Caching          | Streamlit's `st.cache_data` is replaced by computing once: `analyse.py` computes every indicator and writes the edition file, and the dashboard only reads it, it never recomputes. A member state's file (27, about 120 KB each) loads only when it is picked, once. The downloads stay in `data/raw/`, each with its size and SHA-256 in `MANIFEST.json`, so `analyse.py` reruns offline                                                                    |
| 🏎️ Performance      | Every page is prerendered to HTML with its figures, and the code is split by page. No interaction computes anything: Lighthouse on this page, 29 Nov 2026, Total Blocking Time 0 ms and layout shift 0.01 (desktop), Best Practices 100. Performance 78 on desktop and 55 on a simulated slow phone network, measured on the local server, which does not compress files: the first download weighs 1.9 MB (the formulas' typesetting and the styles)         |
| 🔁 Reproducibility  | Python 3.11 and every package pinned; each download fingerprinted; a rebuild from a fresh clone gave the same edition, figure for figure ([Run](#run))                                                                                                                                                                                                                                                                                                        |
| 📌 requirements.txt | The exact versions: the pipeline's packages, then the review notebook's                                                                                                                                                                                                                                                                                                                                                                                       |
| 📖 README           | This file: run, checks, project structure, data contract, indicators, sources, data quality and limits                                                                                                                                                                                                                                                                                                                                                        |

---

## 🧭 Explore the dashboard

| Part                         | What it does                                                                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 🚦 **Watch tiles** (top)     | A tile opens its watch and the reading of its chart                                                                                                                                                                |
| 🗂️ **Views**                 | Each watch has several; the ‹ › arrows of the view bar, or the ← → keys, step through them                                                                                                                         |
| ⚖️ **€ ↔ tonnes**            | The same indicators by value or by weight                                                                                                                                                                          |
| 🏳️ **EU27 ↔ a member state** | The picker in the top bar; the banner says which state is shown                                                                                                                                                    |
| 📋 **Priority list** (right) | Sort, filter, open an item's detail: its situation and figures, the recommended lever, Europe's own production, the benchmark, its path since 2015, who supplies it, and for a stage the member states that buy it |
| 📊 **Chart ↔ table**         | In an item's detail, each chart (its path since 2015, who supplies it, the member states that buy it) flips to its table, with a CSV export. The priority list exports what it shows as a CSV                      |
| 📐 **Method**                | The question, the sources, the quality checks and how each indicator is computed, with its formula                                                                                                                 |
| 🧭 **Decision**              | The decision support board                                                                                                                                                                                         |
| 🔍 **Full screen** and zoom  | On the chart; in full screen, the € / tonnes switch and the member-state picker close the view bar. The matrix has its player of the years, 2015 to 2025                                                           |

---

## 🧰 Tools

| Tool       | Version                             | Used for                                                  |
| ---------- | ----------------------------------- | --------------------------------------------------------- |
| 🟢 Node.js | 22 or later (developed with 25.6.1) | The site                                                  |
| 📦 npm     | 10 or later (developed with 11.9.0) | Packages and scripts                                      |
| 🐍 Python  | 3.11 (developed with 3.11.13)       | The pipeline                                              |
| ⚡ uv      | 0.8.22                              | Runs the pipeline with the packages of `requirements.txt` |
| 🌐 Chrome  | Any recent version                  | `npm test`                                                |
| ☕ Java    | 11 or later                         | `npm run validate:html`                                   |

---

<a id="run"></a>

## ⚡ Run

**Pipeline**, from its folder, `projects/sovereignty-observatory/`:

```bash
cd projects/sovereignty-observatory   # from the repository's root folder (the one that holds `package.json`)
uv run --no-project --python 3.11 --with-requirements requirements.txt python fetch_data.py      # 1 to 10 minutes, with the connection
uv run --no-project --python 3.11 --with-requirements requirements.txt python analyse.py         # edition_<year>.json
uv run --no-project --python 3.11 --with-requirements requirements.txt python export_texts.py    # texts_<year>.json
uv run --no-project --python 3.11 --with-requirements requirements.txt python build_notebook.py  # review notebook (DEC-025)
```

Without uv, from the same folder: `python3.11 -m pip install -r requirements.txt`, then `python3.11 <script>` in the same order.

**Site**, from the repository's root folder (the one that holds `package.json`):

```bash
npm ci            # the exact versions of package-lock.json
npm run build
npm run preview   # http://127.0.0.1:8901/courses/sovereignty-observatory
```

> 💡 The pipeline is optional to view the dashboard: its output, `data/editions/`, is in the repository. Run it to rebuild the edition from the official sources.

Checked from a fresh clone on 29 Nov 2026: `fetch_data.py` then `analyse.py` ran in about a minute. `edition_2026.json` came out identical to the committed one, figure for figure; only its download date changed. The 27 member-state files and `texts_2026.json` came out byte-identical.

---

## ✅ Checks

From the repository's root folder (the one that holds `package.json`), after `npm ci`:

| Gate         | Command                 | What it checks                                                                |
| ------------ | ----------------------- | ----------------------------------------------------------------------------- |
| 🧹 Code      | `npm run check`         | TypeScript types, ESLint and Prettier on the whole site                       |
| 🏗️ Build     | `npm run build`         | Every page renders to HTML                                                    |
| 🏷️ HTML      | `npm run validate:html` | Every built page against the W3C Nu HTML Checker, offline (needs Java 11+)    |
| 🧪 Behaviour | `npm test`              | Playwright: pages, the journey, the courses, accessibility (axe, WCAG 2.2 AA) |

> 💡 `npm test` reads the built site: run `npm run build` first. It uses the installed Google Chrome.

---

## 🛟 Troubleshooting

- **Port 8901 already in use**: from the repository's root folder (the one that holds `package.json`), `node scripts/serve.mjs 8902`, then use port 8902 in the addresses above.
- **`npm ci` refuses to run**: check `node --version` (22 or later).
- **No Python 3.11**: `uv` installs it on the fly with the commands above ([install uv](https://docs.astral.sh/uv/getting-started/installation/)).
- **`CERTIFICATE_VERIFY_FAILED` while downloading**: some Pythons lack the certificate Eurostat's chain needs. `fetch_data.py` uses `certifi`'s certificates, installed by `requirements.txt`; with your own Python, install it (`python3.11 -m pip install certifi`).

---

## 🔄 Refresh an edition

<details>
<summary><b>Open the five steps</b></summary>

1. `fetch_data.py` downloads every source again and records the download date in `data/raw/MANIFEST.json`.
2. `analyse.py` writes `data/editions/edition_<year>.json`, the year being the download year.
3. The readings in `interpretations.py` quote the figures of edition 2026: reread them against the new figures and have Stéphane validate them, then run `export_texts.py`, which writes `data/editions/texts_<year>.json`.
4. In `app/sections/courses/sovereignty-observatory/edition.ts`, point the two imports and the member-state folder (`members_<year>/`) to the new year.
5. `npm run build`, from the repository's root folder (the one that holds `package.json`). Keep the previous edition files in `data/editions/`.

</details>

---

<a id="folder-map"></a>

## 🗂️ Project structure

<details>
<summary><b>Open the folder map</b></summary>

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
├── data/editions/         the data contract: edition_<year>.json, texts_<year>.json, members_<year>/ (one file per
│                          member state)
├── data/context/          the defence motives of each member state, gathered by hand from official texts (draft)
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
├── CardPicture.tsx        the Observatory's picture on the Courses page (GroupPicture.tsx: the project group's)
├── observatory.css        scene styles
└── cockpit.css            cockpit styles
```

The route is declared in `app/routes.ts`; the page is listed in `app/sections/courses/catalogue.ts`.

</details>

---

## 📜 Data contract

| File                     | Written by        | Content                                                                                                                                                                                              |
| ------------------------ | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 📊 `edition_<year>.json` | `analyse.py`      | Every indicator of the edition: chains, quality checks, `trade` (in €), `trade_tonnes` (in tonnes), priorities matrix, defence R&T, defence investment, production facts, R&D shares; shares are 0–1 |
| 📝 `texts_<year>.json`   | `export_texts.py` | The 40 validated readings, keyed by analysis step (`"1-3"`), with `read` and `takeaway`                                                                                                              |
| 🏳️ `members_<year>/`     | `analyse.py`      | One file per member state: its trade in € and in tonnes and its priority matrix, loaded when a reader picks the state                                                                                |

`edition.ts` imports both files at build time, with their TypeScript types. The dashboard never fetches a source and never recomputes an indicator. A field is added on both sides in the same change.

---

## 📦 Dashboard dependencies

| Package                 | Version | Why                                                                       |
| ----------------------- | ------- | ------------------------------------------------------------------------- |
| ➗ `katex`              | 0.19.1  | Formulas typeset as mathematics, each symbol explained on hover (DEC-058) |
| 🏳️ `country-flag-icons` | 1.6.20  | The drawn flag of every member state and supplier state (DEC-062)         |

---

<a id="indicators"></a>

## 📐 Indicators

| Watch                       | Indicator                                                                                                                                        | Good for Europe | Source |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- | ------ |
| 🔗 Dependencies             | **Coverage ratio** per chain: extra-EU exports ÷ extra-EU imports                                                                                | higher          | F      |
| 🎯 Chokepoints              | **First state supplier's share** at the most exposed stage of each chain                                                                         | lower           | F      |
| ⚠️ Instrumentalisation risk | Supplier concentration (HHI) per chain, first state supplier's share, apparent-diversification test (DEC-045), single-state footprint            | lower           | F      |
| 🛠️ Levers                   | Defence R&T ÷ defence expenditure, against the EDA 2% target                                                                                     | higher          | P      |
| 🛠️ Levers                   | Defence investment ÷ defence expenditure per member state, against the EDA 20% benchmark (DEC-042)                                               | higher          | P      |
| 🛠️ Levers                   | EU share of the R&D of the world's top 2,000 R&D investors, ICT hardware and aerospace & defence                                                 | higher          | Q      |
| 🚩 Priorities               | Stages and raw materials ranked by situation (Dependency, Watch, Balanced, Strength), then by first state supplier's share (DEC-052, our choice) | —               | F      |

- **Extra-EU**: trade between the EU and countries outside the EU27; trade between member states is left out.
- **First state supplier**: the non-EU state Europe buys the most from. Its share of Europe's extra-EU imports is the first state supplier's share.

---

<a id="sources"></a>

## 📚 Sources

|     | Source                                                                                                                                                                                    | Download                                                                                                                                                                        |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F   | Eurostat Comext, EU trade since 1988 by HS2-4-6 and CN8 (`DS-045409`), [data.europa.eu entry](https://data.europa.eu/data/datasets/vt5w0kors8bqhl2kizqga), through its SDMX API (DEC-009) | `https://ec.europa.eu/eurostat/api/comext/dissemination/sdmx/2.1/data/DS-045409/A.{reporter}..{products}.1+2.VALUE_IN_EUROS+QUANTITY_IN_100KG?startPeriod=2015&format=SDMX-CSV` |
| P   | European Defence Agency, [Defence Data](https://eda.europa.eu/publications-and-data/defence-data) 2025                                                                                    | `https://eda.europa.eu/docs/default-source/documents/defence-data/final-defence-data-2025-1.xlsx`                                                                               |
| Q   | Joint Research Centre (JRC, European Commission), [EU Industrial R&D Investment Scoreboard](https://knowledge4policy.ec.europa.eu/iri/data_en), company panel                             | `https://knowledge4policy.ec.europa.eu/sites/default/files/Scoreboard_panel_2003_2024_v2_0.xlsx`                                                                                |

P and Q are taken outside the three catalogues of the brief, by decision (DEC-013). `fetch_data.py` holds every URL.

---

<a id="data-quality-decisions"></a>

## 🧹 Data quality decisions

- **Undisclosed partners** (QZ secret, QW not specified) stay in the extra-EU total; their share is shown; they are left out of the concentration index (DEC-023).
- **Space**: Europe hardly imports spacecraft; the system stage is read on the export side only, and the space dependency is measured upstream (titanium). Launch services are not goods and are absent.
- **Values in current euros**, weights in tonnes. Every indicator is a ratio or a share, so inflation does not affect it.
- **Value ≠ criticality.** Upstream materials weigh a few hundred million euros against tens of billions for chips; the ranking keeps them visible.
- **Fixed traps**: 'NA' is Namibia, not a missing value; Eurostat totals inside member-state files are not partners; the 2022 change of code 8541 is bridged with comparable codes; code 811292 is replaced by its gallium and germanium 8-digit codes because it also holds niobium.

---

<a id="limits-of-the-data"></a>

## ⚠️ Limits of the data

- Trade data show **exposure**, not vulnerability, intent or damage.
- **European production** has no dataset in this edition (DEC-022): the production mark of each item comes from one official EU document (DEC-043), not from data.
- Components inside imported equipment are invisible; product codes mix civil and military uses.
- Of the six independence dimensions, only supply and geopolitical are measured; resources partly; industrial, technological and logistic are not.
