<p align="center">
  <a href="https://juanyuune.github.io/ronna/"><img src="img/banner.jpg" width="100%" alt="ronna: biology figures, ready for your journal. A 3D scene of green T cells holding on to an amber cancer cell." /></a>
</p>

<p align="center">
  <strong><a href="https://juanyuune.github.io/ronna/app/">Use it in your browser</a></strong>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <strong><a href="https://github.com/juanyuune/ronna/releases/download/v0.4.3/ronna_0.4.3_x64-setup.exe">Download for Windows</a></strong>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <strong><a href="https://juanyuune.github.io/ronna/">Website</a></strong>
</p>

ronna is a free figure editor for biology papers. Draw pathways, mechanisms and multi-panel figures with icons made by scientific artists, check them against your journal's size, and export the files it asks for. There is no sign-up, and your figures stay on your own computer.

[User guide](docs/USER_GUIDE.md) · [Changes](CHANGELOG.md) · [Security and privacy](SECURITY.md) · [Validation](docs/VALIDATION.md) · [Credits and licences](THIRD_PARTY_NOTICES.md)

<img src="img/editor.webp" width="100%" alt="The ronna editor with a two-column figure about ATP sites in receptor kinases" />

## What it does

- **Real print sizes.** Choose a journal page; text and lines are set in points and millimetres.
- **5,109 icons drawn by artists**, from Servier Medical Art, NIAID BioArt, Bioicons, SciDraw, Reactome and Health Icons. Another 55,320 computer-drawn diagrams and chemical structures sit in their own list.
- **Search that knows biology.** "RBC", "erythrocyte" and "red blood cell" find the same cells.
- **Figure Check.** Text size, line width, picture resolution, colours for colour-blind readers and missing credits.
- **Export** to PDF, SVG, EPS, PNG, TIFF, PowerPoint and video. Credits for the icons you used are written for you.

| Find an icon | Check the figure | Export it |
|---|---|---|
| <img src="img/icons.webp" alt="The icon library" /> | <img src="img/check.webp" alt="Figure Check beside a figure" /> | <img src="img/export.webp" alt="The export window" /> |

## Browser or Windows

| | In your browser | Windows app |
|---|---|---|
| To start | Nothing to install; the first visit loads about 135 MB | One 137 MB installer, no administrator needed |
| Works on | An up-to-date Edge, Chrome, Firefox or Safari on a computer | Windows 10 or 11, 64-bit |
| Without internet | Needs the website | Works, apart from the Assistant |
| Claude | Copies your request for you to paste | Draws and changes the figure for you |

Windows may say "Windows protected your PC", because the installer has no paid signing certificate yet. Choose **More info**, then **Run anyway**. The [release page](https://github.com/juanyuune/ronna/releases/tag/v0.4.3) lists the SHA-256 of the file, so you can check it.

## Draw with Claude (optional)

<img src="img/claude.webp" width="60%" alt="A MAPK pathway drawn by the Assistant" />

Everyone uses their own Claude account. ronna has no shared account and never asks for your password.

1. Install the ronna Windows app.
2. Install Claude Code: open PowerShell and run `irm https://claude.ai/install.ps1 | iex`
3. Type `claude` in a new window and sign in with your own account. A paid plan or a Console account is needed.
4. Open ronna, then **Assistant**. It should say "Connected".

When you press Send, your request and the open figure go to Anthropic under your account. Under **Sharing** you can hold back text and data, or turn it off.

Codex, Gemini CLI and Ollama can be connected too, but have not been tested with real accounts. See the [user guide](docs/USER_GUIDE.md#the-assistant).

## Documents

| | |
|---|---|
| [User guide](docs/USER_GUIDE.md) | Drawing, icons, checking, exporting and shortcuts |
| [Changes](CHANGELOG.md) | What is new in each version |
| [Validation](docs/VALIDATION.md) | What was tested, and what was not |
| [Security and privacy](SECURITY.md) | Where your data goes, and how to report a problem privately |
| [Third-party notices](THIRD_PARTY_NOTICES.md) | FigSmith, icons, fonts, code and structures |
| [Icon credits](ICON_CREDITS.md) | Every artist, by name |
| [Library licences](THIRD_PARTY_LICENSES.txt) | The licence text of every code library |

This repository holds the finished website and browser app, as served at <https://juanyuune.github.io/ronna/>. The Windows installer is under [Releases](https://github.com/juanyuune/ronna/releases/tag/v0.4.3). The source code is not published here.

Found a problem or missing an icon? See [how to help](CONTRIBUTING.md).

## Cite ronna

Choose **Cite this repository** at the top right of this page on GitHub. Credit the icon artists as well; ronna writes that text for you.

## Credits and licence

ronna is based on [FigSmith](https://github.com/jameshyojaelee/FigSmith) 0.3.0 by James Lee (Bio for Humanity), and is free under the [MIT License](LICENSE.txt). The icons, fonts and libraries keep their own licences, listed in the [third-party notices](THIRD_PARTY_NOTICES.md).

The cells on the website are schematic: generated by code and drawn to one scale. The 3D receptor joins three published structures; its lipids, links and placing are schematic.

**Bioinformatics Lab**<br />
Computer Science and Engineering, Yuan Ze University
