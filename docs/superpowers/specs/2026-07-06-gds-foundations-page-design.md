# GDS Foundations Showcase Page — Design

**Date:** 2026-07-06
**Status:** Approved

## Purpose

A self-contained, dependency-free HTML page (`~/gds-foundations.html`) that renders
the GDSM foundations with live, exact values. Companion to the existing
`gds-typography.html`. All data is sourced verbatim from the GDS MCP (`gds-docs`
server), which is the source of truth.

## Scope

Five foundation sections, in order:

1. **Color** — palette grouped by category (primary, secondary, tertiary, dark-mode,
   structural, inventory) plus a modal overlay. Each swatch shows token name + hex.
   White/light swatches get a border for visibility; the overlay is shown over a
   checkerboard.
2. **Spacing** — 10-step venue scale, lounge (4px) → field (88px), each rendered as a
   live-width bar with token name + px value. Noted as sitting on the 8px baseline grid.
3. **Radius** — none/sm/md/lg/pill, each shown as a live box (pill as a stadium shape).
   Flagged as `draft` (GDS-523); only `sm` confirmed.
4. **Elevation** — 5 levels (level-0 Canvas → level-4 Overlay), each a card with its
   exact box-shadow applied, plus level names from the doc.
5. **Grid** — table of the 4 responsive presets (range/columns/gutter/margin) plus the
   three breakpoints. Noted as "Figma-only, not yet built in code."

## Data (from GDS foundation docs via gds-docs MCP, captured 2026-07-06)

All values sourced verbatim from `GDSM/foundations/*.md` — the docs the MCP serves,
not the token-summary endpoints (those diverged: they included a `giant` spacing step
and omitted `Package`/overlay, which the foundation docs do not).

### Colors
Primary: Neptune #024DDF, Neutron #2A55D9
Secondary: Cosmos #121212, Granite #646464, Spotlight #FFFFFF
Tertiary: Earth #048851, Mars #EB0000, Jupiter #FFB932, Callisto #A733FF,
Ganymede #21FFF2, Titan #FBFF2C
Dark mode: Neptune Bright #3074FE, Mars Bright #FF3838, Callisto Bright #BD66FF
Structural: Slate #949494, Moonrock #BFBFBF, Ammonite #D6D6D6, Diatomite #EBEBEB,
Lunar #F6F6F6
Inventory: Resale #D0006F, Package #F36C0E
Overlay: Cosmos 70 rgba(18,18,18,0.7)

### Spacing (8px baseline grid; no `giant` in the foundation doc)
lounge 4, club 8, hall 12, auditorium 16, theatre 20, amphitheatre 24, arena 32,
stadium 48, dome 64, field 88 (px)

### Radius
none 0, sm 4, md 8, lg 16, pill 9999 (px)

### Elevation
level-0 canvas (no shadow); level-1 0 1px 4px 0 rgba(18,18,18,.15);
level-2 0 2px 8px 0 rgba(18,18,18,.15); level-3 0 3px 12px 0 rgba(18,18,18,.18);
level-4 0 8px 20px 0 rgba(18,18,18,.35)

### Grid
Small 4-col 320–512px, gutter 16, margin 16; Medium 8-col 512–1024px, gutter 16,
margin 32; Large 12-col 1024–1680px, gutter 32, margin 64; XLarge 12-col 1680px+,
gutter 32, margin 96 (max container 1920px, auto margins).
Breakpoints: small 512, medium 1024, large 1680.

## Visual style

Match `gds-typography.html`: max-width 960px page, blue eyebrow (#0057ff), grouped
sections with uppercase `.grp` labels + bottom border, monospace token names in blue,
monospace grey specs. No JS, no external fonts required (system stack; Averta only if
inherited).

## Footer

Notes source of truth (GDS MCP `gds-docs`) and cross-links to `gds-typography.html`.

## Out of scope

- Typography (already covered by `gds-typography.html`)
- Interactivity, copy-to-clipboard, theming toggles
- Dark-mode rendering (dark-mode colors are shown as swatches only)
