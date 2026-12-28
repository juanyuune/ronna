<p align="center">
  <a href="https://juanyuune.github.io/ronna/"><img src="img/banner.jpg" width="100%" alt="ronna: biology figures, drawn at the size they print. A 3D scene of green T cells holding on to an amber cancer cell." /></a>
</p>

<p align="center">
  <strong><a href="https://juanyuune.github.io/ronna/app/">Use it in your browser</a></strong>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <strong><a href="https://github.com/juanyuune/ronna/releases/download/v0.4.1/ronna_0.4.1_x64-setup.exe">Download for Windows</a></strong>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <strong><a href="https://juanyuune.github.io/ronna/">Website</a></strong>
</p>

ronna is a free figure editor for biology papers. Draw pathways, mechanisms and multi-panel figures, check them, and export them for your journal. There is no sign-up, and your figures stay on your own computer.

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

Windows may say "Windows protected your PC", because the installer has no paid signing certificate yet. Choose **More info**, then **Run anyway**. The [release page](https://github.com/juanyuune/ronna/releases/tag/v0.4.1) lists the SHA-256 of the file, so you can check it.

## Draw with Claude (optional)

<img src="img/claude.webp" width="60%" alt="A MAPK pathway drawn by the Assistant" />

Everyone uses their own Claude account. ronna has no shared account and never asks for your password.

1. Install the ronna Windows app.
2. Install Claude Code: open PowerShell and run `irm https://claude.ai/install.ps1 | iex`
3. Type `claude` in a new window and sign in with your own account. A paid plan or a Console account is needed.
4. Open ronna, then **Assistant**. It should say "Connected".

When you press Send, your request and the open figure go to Anthropic under your account. Under **Sharing** you can hold back text and data, or turn it off.

## What is in this repository

The finished website and browser app, as served at <https://juanyuune.github.io/ronna/>. The Windows installer is under [Releases](https://github.com/juanyuune/ronna/releases/tag/v0.4.1).

Found a problem or missing an icon? [Open an issue](https://github.com/juanyuune/ronna/issues).

## Credits and licence

ronna is based on [FigSmith](https://github.com/jameshyojaelee/FigSmith) 0.3.0 by James Lee (Bio for Humanity), under the [MIT License](LICENSE.txt). Icon sources and their licences are in the [notices](THIRD_PARTY_NOTICES.txt); some icons need a credit when you publish.

The cells on the home page are schematic: grown by code and drawn to one scale. The 3D receptor joins three published structures from the Protein Data Bank: [3NJP](https://doi.org/10.1128/MCB.00742-10), [2M20](https://doi.org/10.1016/j.cell.2012.12.032) and [2GS6](https://doi.org/10.1016/j.cell.2006.05.013). The lipids, the links between the structures and their placing are schematic.

**Bioinformatics Lab**<br />
Computer Science and Engineering, Yuan Ze University
