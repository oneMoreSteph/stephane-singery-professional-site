"""Download the raw data of one edition of the European Technology Sovereignty Observatory.

Run from any directory:  python projects/sovereignty-observatory/fetch_data.py   (about 10 minutes)

Every file is saved UNCHANGED in data/raw/. data/raw/MANIFEST.json records, for each file, the URL it came from, its
size and its SHA-256 fingerprint, plus the download date: anyone can check that an edition was computed from these
exact files. Running this script again later is how a new edition starts (the "living refresh", DEC-014).

Sources (README.md, "Sources"):
  F  Eurostat Comext, EU trade since 1988 by HS2-4-6 and CN8 (dataset DS-045409), through its SDMX API (DEC-009)
  P  European Defence Agency, Defence Data 2025, one Excel file (DEC-013)
  Q  JRC, EU Industrial R&D Investment Scoreboard, company panel 2003-2024, one Excel file (DEC-013)
"""

from __future__ import annotations

import datetime as dt
import hashlib
import json
import ssl
import time
import urllib.request
from pathlib import Path

from chains import stages

# The certificates the downloads trust: certifi's bundle when it is installed (requirements.txt). Some Pythons, such
# as the one uv installs on macOS, lack the certificate Eurostat's chain needs and stop with CERTIFICATE_VERIFY_FAILED;
# without certifi, the system's certificates.
try:
    import certifi

    TLS = ssl.create_default_context(cafile=certifi.where())
except ImportError:
    TLS = ssl.create_default_context()

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "data" / "raw"

# --------------------------------------------------------------------------------------------------------------------
# Comext SDMX query. The key reads  FREQ.REPORTER.PARTNER.PRODUCT.FLOW.INDICATOR :
#   A                 annual data
#   {reporter}        EU27_2020 (the EU as a whole) or one member state (FR, DE, ...)
#   (empty partner)   every partner: countries, Eurostat totals and undisclosed codes; sorted out in observatory.py
#   {products}        product codes joined by "+"
#   1+2               flow 1 = imports, flow 2 = exports
#   VALUE_IN_EUROS    value in current euros
#   QUANTITY_IN_100KG weight in units of 100 kg (the only volume published for our product codes; DEC-039)
# startPeriod=2015 gives ten years of history, the reference year of the Observatory being 2015.
# --------------------------------------------------------------------------------------------------------------------
COMEXT = (
    "https://ec.europa.eu/eurostat/api/comext/dissemination/sdmx/2.1/data/DS-045409/"
    "A.{reporter}..{products}.1+2.VALUE_IN_EUROS+QUANTITY_IN_100KG?startPeriod=2015&format=SDMX-CSV"
)

# Every product code of the three chains, read from chains.py so the chains are defined in one place only.
# A code shared by two chains (gallium, integrated circuits) is downloaded once.
PRODUCTS = sorted({code for _, stage in stages() for code in stage["codes"]})

# The 27 member states, each downloaded as a reporter of its own: they are the drill-down of every watch (DEC-015).
MEMBER_STATES = [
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

# Official Comext code lists, so every code is shown with its Eurostat label (never a code alone):
# partners (countries, Eurostat totals, undisclosed codes), product nomenclature (HS/CN), flows.
CODELISTS = {
    "comext_codelist_partners.xml": "CXT_FREE_ISO",
    "comext_codelist_products.xml": "CXT_NC",
    "comext_codelist_flows.xml": "CXT_EU_FLUX",
}
CODELIST_URL = "https://ec.europa.eu/eurostat/api/comext/dissemination/sdmx/2.1/codelist/ESTAT/{id}/latest"

# Sources P and Q: one file each, published at a fixed address.
FILES = {
    "eda_defence_data_2025.xlsx": "https://eda.europa.eu/docs/default-source/documents/defence-data/final-defence-data-2025-1.xlsx",
    "scoreboard_panel_2003_2024.xlsx": "https://knowledge4policy.ec.europa.eu/sites/default/files/Scoreboard_panel_2003_2024_v2_0.xlsx",
}


def get(url: str, retries: int = 3) -> bytes:
    """Download one URL and return its bytes. A public API can fail now and then: wait 5 s and try again,
    up to `retries` times, then let the error stop the script (a partial edition must never be computed)."""
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "sovereignty-observatory/1.0"})
            with urllib.request.urlopen(req, timeout=300, context=TLS) as r:  # redirects are followed automatically
                return r.read()
        except Exception:
            if attempt == retries - 1:
                raise
            time.sleep(5)
    raise RuntimeError(url)  # not reached: the loop either returns or raises


def save(name: str, url: str, manifest: dict) -> None:
    """Download `url` into data/raw/`name`, unchanged, and record its URL, size and fingerprint in the manifest."""
    data = get(url)
    (RAW / name).write_bytes(data)
    manifest[name] = {"url": url, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
    print(f"{name}: {len(data):,} bytes")


def main() -> None:
    RAW.mkdir(parents=True, exist_ok=True)
    manifest = {"downloaded": dt.date.today().isoformat(), "files": {}}
    products = "+".join(PRODUCTS)

    # 1. Source F, the EU as a whole: the level of every headline indicator.
    save("comext_eu27.csv", COMEXT.format(reporter="EU27_2020", products=products), manifest["files"])

    # 2. Source F, member state by member state: the drill-down (one request each keeps every file small).
    for ms in MEMBER_STATES:
        save(f"comext_{ms}.csv", COMEXT.format(reporter=ms, products=products), manifest["files"])

    # 3. The labels of the Comext codes.
    for name, codelist in CODELISTS.items():
        save(name, CODELIST_URL.format(id=codelist), manifest["files"])

    # 4. Sources P and Q.
    for name, url in FILES.items():
        save(name, url, manifest["files"])

    # 5. The manifest is written last: it only exists if every download succeeded.
    (RAW / "MANIFEST.json").write_text(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
