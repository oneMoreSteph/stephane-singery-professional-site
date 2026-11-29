"""The three value chains followed by the Observatory (decision DEC-020).

Backbone, Block 2: a value chain runs from extraction to transformation, supply and delivery, and each stage can hold
its own dependency. Trade statistics know products, not stages, so each stage is written here as a set of HS
(Harmonised System) product codes.

These codes are OUR CHOICE. They are listed in one place, each with the reason it was chosen, so anyone can challenge
them. Every code was checked against its official label in the Comext code list (validation point V2, DEC-023).
"""

from __future__ import annotations

# --------------------------------------------------------------------------------------------------------------------
# Discrete semiconductors (transistors, diodes, thyristors, crystals), WITHOUT LEDs and solar cells.
#
# Why a list of 6-digit codes instead of the 4-digit heading 8541:
#   - 8541 also contains solar cells. Their imports from China are so large that they would swamp the telecom chain.
#   - The HS nomenclature changed in 2022: "other semiconductor devices" (854150) was split into 854151 + 854159,
#     and LEDs and solar cells (854140) into 854141-854149. Codes that do not exist in a given year simply return no
#     rows, so listing both the old and the new codes gives ONE comparable series over 2015-2025.
# --------------------------------------------------------------------------------------------------------------------
DISCRETE = [
    "854110",  # diodes (excluding LEDs and photosensitive diodes)
    "854121",
    "854129",  # transistors, below and above 1 W
    "854130",  # thyristors, diacs and triacs
    "854150",  # other semiconductor devices, until 2021
    "854151",
    "854159",  # the same devices, split in two from 2022
    "854160",  # mounted piezoelectric crystals
    "854190",  # parts (this code also holds parts of LEDs: a minor, stated imprecision)
]

# --------------------------------------------------------------------------------------------------------------------
# The chains. Each stage carries:
#   key     unique identifier used in every computed table and in the edition file read by the dashboard
#   name    the stage as shown to the reader
#   block2  where the stage sits in Block 2 of the backbone
#   codes   the HS product codes summed to measure the stage
#   why     the reason for these codes, shown to the reader
# --------------------------------------------------------------------------------------------------------------------
CHAINS = {
    # Semiconductors → compute: the chain behind data centres and artificial intelligence (two critical systems, N2).
    "semis": {
        "name": "Semiconductors → compute",
        "systems": ["Data centres", "Artificial intelligence"],
        "stages": [
            {
                "key": "semis_up",
                "name": "Raw materials",
                "block2": "Extraction and transformation",
                # 8-digit codes on purpose: the 6-digit code 811292 also holds niobium (75% from Brazil), which would
                # have hidden China's weight in gallium and germanium. Germanium oxides (28256010) exist in the code
                # list but carry no data in this dataset, so they are left out.
                "codes": ["280461", "81129289", "81129295"],
                "why": "High-purity silicon (280461); unwrought gallium (81129289) and germanium (81129295). 8-digit codes: "
                "the 6-digit 811292 also holds niobium, mostly from Brazil. Germanium oxides (28256010) have no "
                "data in this dataset.",
            },
            {
                "key": "semis_wafer",
                "name": "Wafers",
                "block2": "Transformation",
                "codes": ["3818"],
                "why": "Chemical elements doped for electronics, in discs or wafers.",
            },
            {
                "key": "semis_equip",
                "name": "Chip-making machinery",
                "block2": "Transformation (equipment)",
                # Kept as a stage of its own: Europe is a major exporter of this machinery, so this is where the
                # dependency may run the other way (others depend on Europe).
                "codes": ["8486"],
                "why": "Machines to make semiconductors and wafers: a stage where Europe is itself a supplier.",
            },
            {
                "key": "semis_ic",
                "name": "Chips (integrated circuits)",
                "block2": "Supply",
                "codes": ["8542"],
                "why": "Chips: processors, memories and other integrated circuits.",
            },
            {
                "key": "semis_server",
                "name": "Servers and storage",
                "block2": "Delivery",
                # Processing and storage units only: laptops and desktops (other 8471 codes) are consumer goods,
                # not the building blocks of a data centre.
                "codes": ["847150", "847170"],
                "why": "Processing units and storage units: the building blocks of data centres.",
            },
        ],
    },
    # Telecommunications: the chain behind communications and telecommunications (one critical system, N2).
    "telecom": {
        "name": "Telecommunications",
        "systems": ["Communications and telecommunications"],
        "stages": [
            {
                "key": "tel_up",
                "name": "Raw materials",
                "block2": "Extraction and transformation",
                "codes": ["81129289", "81129295", "280530", "2846"],
                "why": "Unwrought gallium (81129289) and germanium (81129295); rare-earth metals (280530) and compounds (2846).",
            },
            {
                "key": "tel_comp",
                "name": "Semiconductor components",
                "block2": "Supply",
                "codes": ["8542"] + DISCRETE,
                "why": "Chips (integrated circuits) and discrete semiconductors (transistors, diodes), without LEDs and "
                "solar cells.",
            },
            {
                "key": "tel_net",
                "name": "Network equipment",
                "block2": "Delivery",
                # Network equipment only (switching, routing, base stations): phones are consumer goods.
                "codes": ["851762"],
                "why": "Machines to receive, convert and transmit data: switches, routers, base stations.",
            },
            {
                "key": "tel_fibre",
                "name": "Optical fibre and cables",
                "block2": "Delivery",
                "codes": ["900110", "854470"],
                "why": "Optical fibres and optical fibre cables.",
            },
        ],
    },
    # Space: the chain behind access to space and space systems (two critical systems, N2).
    # Space components (radiation-hardened chips, sensors) sit inside 8542 and cannot be isolated: a stated limit.
    "space": {
        "name": "Space",
        "systems": ["Access to space and space transport", "Space systems and missions"],
        "stages": [
            {
                "key": "space_up",
                "name": "Raw materials",
                "block2": "Extraction and transformation",
                "codes": ["8108"],
                "why": "Titanium and articles of titanium, used in launchers and spacecraft structures.",
            },
            {
                "key": "space_sys",
                "name": "Spacecraft and launchers",
                "block2": "Delivery",
                # Europe hardly imports spacecraft: this stage is read on the export side only (DEC-023, rule 2).
                "codes": ["880260"],
                "why": "Spacecraft, including satellites, and launch vehicles. Components are inside 8542 and "
                "cannot be separated.",
            },
        ],
    },
}

# A short name for each product code, for charts and tables. The full official label comes from Eurostat's code list
# (edition file, labels.products); these short forms only shorten it, they never change its meaning.
PRODUCT_SHORT = {
    "280461": "High-purity silicon",
    "81129289": "Gallium, unwrought",
    "81129295": "Germanium, unwrought",
    "280530": "Rare-earth metals",
    "2846": "Rare-earth compounds",
    "8108": "Titanium",
    "3818": "Doped wafers",
    "8486": "Chip-making machinery",
    "8542": "Chips (integrated circuits)",
    "854110": "Diodes",
    "854121": "Transistors under 1 W",
    "854129": "Transistors of 1 W or more",
    "854130": "Thyristors, diacs and triacs",
    "854150": "Other semiconductor devices (until 2021)",
    "854151": "Semiconductor transducers (from 2022)",
    "854159": "Other semiconductor devices (from 2022)",
    "854160": "Mounted piezoelectric crystals",
    "854190": "Parts of semiconductor devices",
    "847150": "Processing units (servers)",
    "847170": "Storage units",
    "851762": "Network equipment",
    "900110": "Optical fibres",
    "854470": "Optical fibre cables",
    "880260": "Spacecraft and launchers",
}

# Materials found at the top of several chains. They also feed weapons systems (radars, guidance, magnets), which is
# how the sixth critical system, weapons systems, is read without a chain of its own (DEC-020).
SHARED_UPSTREAM = {
    "81129289": "Gallium",
    "81129295": "Germanium",
    "280530": "Rare-earth metals",
    "2846": "Rare-earth compounds",
}


def stages():
    """Every stage of every chain, as a flat list of (chain key, stage) pairs, in reading order."""
    return [(c, s) for c, chain in CHAINS.items() for s in chain["stages"]]
