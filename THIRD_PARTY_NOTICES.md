# Third-party notices

ronna is built from other people's open work. This page says what is inside, who made it and which licence it has.

| Part | Licence | Full details |
|---|---|---|
| FigSmith 0.3.0, the project ronna is based on | MIT | [Below](#figsmith) |
| 5,109 drawings by artists | CC BY, CC0, MIT or public domain | [Every artist and licence](ICON_CREDITS.md) |
| 55,320 computer-drawn diagrams and chemical structures | CC0 | [Below](#icons) |
| 382 code libraries | MIT, Apache-2.0, BSD, ISC, MPL-2.0 and similar | [Every library and licence text](THIRD_PARTY_LICENSES.txt) |
| 3 font families | SIL OFL 1.1 | [Below](#fonts) |
| 3 protein structures on the website | CC0 | [Below](#protein-structures) |

Nothing comes from BioRender. Artwork under share-alike, non-commercial or no-derivatives licences is left out.

## FigSmith

ronna is a modified copy of [FigSmith](https://github.com/jameshyojaelee/FigSmith) 0.3.0, Copyright (c) 2026 James Lee (Bio for Humanity), under the MIT License. Its licence text comes with every copy of ronna. FigSmith's author does not run or endorse ronna.

## Icons

Each drawing keeps its artist, licence, link to the original and list of changes. When you export a figure, ronna writes the credit line for the drawings that need one.

| Collection | Drawings | Licence | Credit when you publish |
|---|---|---|---|
| [Servier Medical Art](https://smart.servier.com), from the copies on Bioicons | 1,356 | CC BY 3.0 | Yes |
| [NIAID BioArt](https://bioart.niaid.nih.gov) | 1,028 | Public domain; 10 drawings CC BY 4.0 | For those 10; a "Courtesy of NIAID" is welcome for the rest |
| [Bioicons](https://bioicons.com) | 1,106 | CC BY 4.0, CC BY 3.0, CC0 or MIT, by drawing | By drawing |
| [Reactome Icon Library](https://reactome.org/icon-lib) | 647 | CC BY 4.0 | Yes |
| [SciDraw](https://scidraw.io) | 488 | CC BY 4.0 or CC0, by drawing | By drawing |
| [Health Icons](https://healthicons.org) | 484 | CC0 | No |
| Diagrams and chemical structures made for FigSmith | 55,320 | CC0 | No |

## Fonts

| Font | Used for | Copyright |
|---|---|---|
| Arimo | Text in figures | Copyright 2026 The Arimo Project Authors (https://github.com/googlefonts/Arimo) |
| STIX Two Math | Greek letters and formulas in figures | Copyright 2001-2021 The STIX Fonts Project Authors (https://github.com/stipub/stixfonts), with Reserved Font Name "TM Math". STIX Fonts™ is a trademark of The Institute of Electrical and Electronics Engineers, Inc. |
| Inter, Latin letters only | Buttons and menus | Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter) |

All three are under the SIL Open Font License 1.1. The licence texts are beside the font files, in `app/fonts` of the website.

## Code libraries

[THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt) lists every library built into the browser version or the Windows app, with its licence text. The main ones are React, Lucide, Tauri, resvg and usvg, krilla, kurbo and ruzstd.

- **krilla-svg:** ronna's PDF export is derived from krilla-svg 0.8.1, Copyright (c) Laurenz Stampfl and contributors, under MIT or Apache-2.0.
- **MPL-2.0:** five libraries in the Windows app (cssparser, cssparser-macros, dtoa-short, selectors and option-ext) are used unchanged. Their source code is on [crates.io](https://crates.io).
- There is no GPL, LGPL or AGPL code in ronna.

## Protein structures

The 3D receptor on the website joins three structures from the [Protein Data Bank](https://www.rcsb.org), whose data files are CC0.

| Structure | Paper |
|---|---|
| 3NJP | [10.1128/MCB.00742-10](https://doi.org/10.1128/MCB.00742-10) |
| 2M20 | [10.1016/j.cell.2012.12.032](https://doi.org/10.1016/j.cell.2012.12.032) |
| 2GS6 | [10.1016/j.cell.2006.05.013](https://doi.org/10.1016/j.cell.2006.05.013) |

## Names

Nature, Science, Cell, Adobe Illustrator, PowerPoint, Claude and other names belong to their owners. ronna is independent and not endorsed by them.
