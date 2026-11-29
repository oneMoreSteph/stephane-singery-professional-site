"""Write the validated readings of the edition to a JSON file that the dashboard reads.

The readings were written from the printed figures and validated by Stéphane at V3 (DEC-050, `interpretations.py`).
The dashboard never retypes them: it shows these texts as validated, next to the figures they read.

Run after analyse.py, from the repository root:
    python projects/sovereignty-observatory/export_texts.py
"""

from __future__ import annotations

import json
from pathlib import Path

from interpretations import TEXT, VALIDATED

EDITIONS = Path(__file__).resolve().parent / "data" / "editions"


def main() -> None:
    """Export every validated text of the latest edition to data/editions/texts_<edition>.json."""
    edition_file = max(EDITIONS.glob("edition_*.json"))  # the latest edition: names sort by year
    edition = json.loads(edition_file.read_text())["edition"]
    texts = {
        key: {field: value.strip() for field, value in parts.items()} for key, parts in TEXT.items() if key in VALIDATED
    }
    out = EDITIONS / f"texts_{edition}.json"
    out.write_text(json.dumps(texts, ensure_ascii=False, indent=1) + "\n")
    print(f"wrote {out.name}: {len(texts)} validated texts")


if __name__ == "__main__":
    main()
