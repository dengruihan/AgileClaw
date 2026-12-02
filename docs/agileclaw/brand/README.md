---
description: "The Linglong mascot, its palette, and every product surface that carries the redrawn brand artwork."
---

# Linglong brand artwork

English | [中文](README.zh.md)

## Summary

Linglong (玲珑) is AgileClaw's mascot: a stylized jade fox in the spirit of the Firefox mark, seated with its plume curled around a pale jade bead. It is drawn as flat vector paths in a single hue: solid fills only, no gradients, transparency, facets, or fur texture. This page maps each file to the surface that renders it and records the composition exploration behind the drawing.

![Linglong, the jade fox, holding its jade bead](preview/linglong-light.png)

## Table of Contents

- [Character and palette](#character-and-palette)
- [Asset map](#asset-map)
- [Concept record](#concept-record)
- [Toolchain](#toolchain)
- [Limitations](#limitations)
- [Dev Note](#dev-note)

-----

<a id="character-and-palette"></a>
## Character and palette

[linglong-reference.jpg](linglong-reference.jpg) is the source photograph: a 128 × 128 image of the character. The drawing keeps its anatomy — tall pointed ears, a long muzzle, a broad plume — and reduces every surface to a flat fill. Two shapes carry the whole mark: the fox, and the bead it cradles. The fox is one path for the head and body plus one path for the tail, so the tail can move without redrawing the silhouette.

The palette is one hue at three values.

| Token | Value | Use |
| --- | --- | --- |
| Deep jade | `#156349` | The fox; the whole mark in `currentColor` |
| Pale jade | `#9BF2C9` | The bead |
| Ground | `#EEFFF7` | Light ground, install tile |
| Deep ground | `#0C3A2B` | Dark-ground preview |
| Mark ink | `#000` / `#fff` | Browser favicon on light and dark |

<a id="asset-map"></a>
## Asset map

| Surface | File | Rendering |
| --- | --- | --- |
| Concept sheet | `concept-sheet.png` | Every explored composition at 1024 / 64 / 32 / 16 px |
| Browser favicon | `apps/web/public/favicon.svg`, `favicon-dark.svg` | Monochrome mark, `fill="#000"` on light and `fill="#fff"` on dark, selected by `prefers-color-scheme` |
| Install icons | `apps/web/public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | 192, 512, 512, and 180 px of the tile |
| Icon tile source | `apps/web/assets/app-tile.svg` | 1024-unit tile: solid pale-jade ground and the fox artwork; `render-app-icons.ts` rounds it and scales the maskable variant |
| Sidebar mark and official brand slot | `packages/client/ui-primitives/src/client/LinglongMark.tsx` | `currentColor`, 24 × 24 |
| Wordmark | `packages/client/ui-primitives/src/client/BrandWordmark.tsx` | "AgileClaw" outlines beside the mark, 144 × 24 (116 × 24 without the mark) |
| Blank-home headline | `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` | 34 × 34, the tail wags on hover |
| Running status | `running-linglong@2x.png` in the ui-chat package assets | 28 × 28 alpha APNG, 60 frames of 50 ms, used as a CSS mask |
| Vector master | `docs/agileclaw/brand/linglong.svg` | Fox and bead on a 24-unit grid, rendered at 1024 px |
| Compact mark | `docs/agileclaw/brand/linglong-mark.svg` | The 24-unit mark that the favicon and the React components ship |

Two mascot-bearing surfaces keep their existing artwork. The blank-home click decoration in `ui-brand-official` plays a whale breach from a sampled video atlas, and the onboarding screens in `ui-settings-account` are product screenshots; both are raster animations or screenshots rather than drawn brand marks, so redrawing them is a separate art task. The onboarding feature icons (`onboarding-back.svg`, `onboarding-code.svg`, `onboarding-compact.svg`, `onboarding-detailed.svg`, `onboarding-office.svg`, `onboarding-standard.svg`) draw arrows, brackets, and checklists rather than the mascot. `apps/web/assets/app-tile-macos.svg` only supplies the 230/1024 corner radius that the icon generator reads. The per-plugin glyph icons are functional interface symbols, not brand artwork.

<a id="concept-record"></a>
## Concept record

Four compositions were drawn on the same 24-unit grid before choosing one. The [concept sheet](concept-sheet.png) shows each at 1024 px and at 64, 32, and 16 px.

| Composition | Shape | Why it was not chosen |
| --- | --- | --- |
| A — fox cradling a jade bead | Seated fox, plume wrapped around a pale bead | **Selected.** Two solid tones, a wrapped sphere, and a silhouette that keeps its ears, muzzle, and tail at 32 px |
| B — geometric fox head | Head only: long muzzle, two tall ears, cheek flare | Cleanest at 16 px, but carries no body, tail, or bead, so the icon and the mark would diverge |
| C — tail closing into a ring | The plume curls back into the body around the bead | Reads as a ring before it reads as a fox |
| D — seated fox, tail across feet | Upright profile with the plume swept over the feet | No sphere, and the heavy base turns static when it is scaled down |

A wins because it is the only composition that keeps the Firefox relationship — a bold animal wrapped around a sphere — while staying legible as one dark shape on a light ground. The bead stays pale jade rather than white so the second tone belongs to the same hue. No raster reference was traced: the earlier rendered hero was rejected, and the text-to-image service was offline during this pass, so every path here is hand-drawn.

<a id="toolchain"></a>
## Toolchain

The artwork is hand-authored SVG paths on a 24-unit grid. The authoring host has no `rsvg-convert`, ImageMagick, or Inkscape: `sharp` (libvips with librsvg) rasterized every PNG and renders the install icons; Pillow assembled the animated PNG, the concept sheet, and the [contact sheet](contact-sheet.png); the `AgileClaw` lettering is Quicksand Bold (SIL OFL).

Regenerate the install icons after editing the tile:

```sh
pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons
```

`render-app-icons.ts` draws the tile at four times the target edge and downsamples with Lanczos. The rounded variants clip a 230/1024 corner; the maskable variant keeps the ground to the edges and scales the artwork to 0.82 so it stays inside the platform's safe circle.

<a id="limitations"></a>
## Limitations

- The mark is one flat colour. The bead disappears from the monochrome favicon and the `currentColor` sidebar mark, which keep the fox alone.
- The tail is a separate path from the body so the hero hover can rotate it; at 1024 px the joint reads as a small shoulder, invisible at every shipped size.
- 16 px keeps the ears and the body mass, not the muzzle or the bead.

<a id="dev-note"></a>
## Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

The [contact sheet](contact-sheet.png) compares every replaced asset against the master file it replaces, at its shipped pixel size with a large preview and the file path labelled.

`LINGLONG_MARK_PATHS` order is load-bearing: index 0 is the tail plume, which `EmptyHero.tsx` rotates around `8.8 18.8` for the hover wag, and which `RunningLinglongTail.tsx` crops with `viewBox="1.5 2 7.4 17.7"` for the 28 px APNG. Index 1 is the head and body. A new tail shape must keep its base overlapping the body, or the wag opens a gap.

The paths are plain cubic curves: `M` runs to a corner, then `C` segments that were fitted through a closed Catmull-Rom spline. Editing a control point moves one edge; adding an anchor means splitting the segment either side of it.

</details>