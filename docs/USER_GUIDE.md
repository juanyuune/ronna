# User guide

The same help is inside ronna, under **Handbook**.

- [Make your first figure](#make-your-first-figure)
- [Icons and credits](#icons-and-credits)
- [Membranes, DNA, plates and arrows](#membranes-dna-plates-and-arrows)
- [Pages and recent figures](#pages-and-recent-figures)
- [Data and images](#data-and-images)
- [Check and export](#check-and-export)
- [The Assistant](#the-assistant)
- [Animate a figure](#animate-a-figure)
- [Shortcuts](#shortcuts)

## Make your first figure

1. **Choose a size.** Start a new figure and pick your journal under **Set up**. The page uses real millimetres, for example 183 mm for two Nature columns.
2. **Place the panels.** Draw a frame for each panel, or let the multi-panel builder space them. Panel letters follow the journal.
3. **Fill them in.** Search the icons, draw membranes and DNA, or drop in a CSV, TIFF or SVG file.
4. **Check, then export.** Run **Figure Check**, fix what it finds, and save the format the journal asks for.

You can also open one of the lab figures on the start page as your own copy.

## Icons and credits

<img src="../img/icons.webp" width="80%" alt="The icon library" />

- The list starts on **Drawn by artists**. Stay with one collection, so the figure looks drawn by one hand.
- Turn on **No credit** to see only artwork you can use without naming the artist.
- For all other artwork, ronna writes the credit text. Find it in Figure Check, under **Credits**, and copy it into your legend.

### Change the colour of an icon

1. Click the icon on your page and choose **Colour** above it.
2. In the picture, click the part you want, such as the nucleus. A line shows what will change. Shift-click adds another part.
3. Pick a colour. Only that part changes, and its light and shade stay.

You can also choose one of the icon's colours to change it everywhere in that icon, or **Whole icon**. **Reset this part** and **Artist's colours** take you back.

## Membranes, DNA, plates and arrows

- **Membrane:** drag to draw it. Place a receptor in it and the lipids make room.
- **DNA:** drag to draw a B-DNA helix with 10.5 base pairs per turn.
- **Plates:** 6 to 384 wells, coloured by value.
- **Pathway arrows:** drag from one object to another. The line stays attached. Choose activation, inhibition, catalysis, transport or binding.

## Pages and recent figures

- **Delete a page:** open **Pages** and choose the bin beside it. Drawings on that page stay, so delete them first if you do not want them. The first page cannot be deleted.
- **Tidy the Recent list:** choose the bin beside a figure, or **Clear list**. Files saved on your computer stay. A figure you never saved as a file may exist only in this list.

## Data and images

- Drop in a CSV or TSV file to draw a bar, scatter, line or box plot. Every part can be edited.
- Place PNG or TIFF blots and microscopy images. Their proportions are locked.
- Enter the µm per pixel of an image, and its scale bar is measured, not guessed.

## Check and export

<img src="../img/check.webp" width="80%" alt="Figure Check beside a figure" />

Figure Check runs 15 checks at print size, including text and line size, image resolution, colours for colour-blind readers, overlapping labels, scale bars and credits. It cannot tell whether the science is right.

| Format | Use it for |
|---|---|
| PDF | Most journals; text stays editable |
| EPS or TIFF | Journals that ask for them |
| SVG | Illustrator or Inkscape |
| PowerPoint | Talks, with parts you can edit |
| PNG or JPEG | Web pages |

## The Assistant

The Assistant is optional and draws in the **Windows app**. The browser version copies your request, so you can paste it into Claude yourself.

It uses a program you install and sign in to on your own computer, with your own account:

| Program | Runs | Tested with ronna |
|---|---|---|
| Claude Code | Online, with your Claude account | Yes, with a real account |
| Codex | Online, with your OpenAI account | Not yet with a real account |
| Gemini CLI | Online, with your Google account | Not yet with a real account |
| Ollama | On your computer only | Not yet |

1. Install the program and sign in. The steps for Claude are in the [README](../README.md#draw-with-claude-optional).
2. Open ronna, then **Assistant**. It finds the program by itself.
3. Choose under **Sharing** what it may see: the whole figure, only the layout, or nothing.
4. Describe the figure or the change. **Cancel** stops it, and undo takes its changes back.

Check the science yourself. An assistant can get it wrong.

## Animate a figure

Choose **Animate** below the page, then start from a ready-made animation or edit the scenes. Export MP4, WebP or GIF. The printed figure does not change.

## Shortcuts

| Keys | What it does |
|---|---|
| Ctrl N | New figure |
| Ctrl S | Save |
| Ctrl Z | Undo |
| Ctrl K | Find any command |
| Ctrl I | Search icons |
| M, D, L | Membrane, DNA, pathway arrow |
| P, A | Pen, edit points |
| Ctrl 1 | View at print size |
| Ctrl Shift R | Figure Check |
| Ctrl E | Export |
