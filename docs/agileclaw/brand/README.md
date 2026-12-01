---
description: "The Linglong mascot, its palette, and every product surface that carries the redrawn brand artwork."
---

# Linglong brand artwork

English | [中文](README.zh.md)

## Summary

Linglong (玲珑) is AgileClaw's mascot: a translucent jade-crystal fox with luminous pale-green edges, large pointed ears, a curled fluffy tail, seated on a dark ground. The Web client, the sidebar brand slots, and the chat running status all draw this artwork. This page maps each file to the surface that renders it and records how the artwork is drawn and rasterized.

![Linglong, the jade-crystal fox, over a dark ground](preview/linglong-dark.png)

## Table of Contents

- [Character and palette](#character-and-palette)
- [Asset map](#asset-map)
- [Toolchain](#toolchain)
- [Limitations](#limitations)
- [Dev Note](#dev-note)

-----

<a id="character-and-palette"></a>
## Character and palette

[linglong-reference.jpg](linglong-reference.jpg) is the only source art: a 128 × 128 photograph of the character. It stays in this directory as the visual reference; no vector original exists. The drawing works silhouette-first: the compact mark carries only the two ears, the head, the shoulders, and the tail crescent, so it stays legible at 16 px, while crystal facets, rim light, and eyes appear only where the artwork renders above 96 px.

The palette is fixed to the reference photograph.

| Token | Value | Use |
| --- | --- | --- |
| Deep ground | `#07261D` | Body shadow, dark-ground preview |
| Jade body | `#156349` | Main silhouette fill |
| Crystal light | `#2E946E` | Upper-left body highlight |
| Rim light | `#9BF2C9` | Luminous outer edge |
| Highlight | `#EEFFF7` | Eyes, facet strokes |

<a id="asset-map"></a>
## Asset map

| Surface | File | Rendering |
| --- | --- | --- |
| Browser favicon | `apps/web/public/favicon.svg`, `favicon-dark.svg` | Monochrome mark, `fill="#000"` on light and `fill="#fff"` on dark, selected by `prefers-color-scheme` |
| Install icons | `apps/web/public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | 192, 512, 512, and 180 px from the tile |
| Icon tile source | `apps/web/assets/app-tile.svg` | 1024-unit tile; `render-app-icons.ts` crops the rounded and maskable variants |
| Sidebar mark and official brand slot | `packages/client/ui-primitives/src/client/LinglongMark.tsx` | `currentColor`, 24 × 24 |
| Wordmark | `packages/client/ui-primitives/src/client/BrandWordmark.tsx` | "AgileClaw" outlines beside the mark, 144 × 24 (116 × 24 without the mark) |
| Blank-home headline | `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` | 34 × 34, the tail wags on hover |
| Running status | `running-linglong@2x.png` in the ui-chat package assets | 28 × 28 alpha APNG, 60 frames of 50 ms, used as a CSS mask |
| Vector master | `docs/agileclaw/brand/linglong.svg` | Full character on a 24-unit grid, rendered at 1024 px |
| Compact mark | `docs/agileclaw/brand/linglong-mark.svg` | The 24-unit mark that the favicon and the React components ship |

Two mascot-bearing surfaces keep their existing artwork. The blank-home click decoration in `ui-brand-official` plays a whale breach from a sampled video atlas, and the onboarding screens in `ui-settings-account` are product screenshots; both are raster animations or screenshots rather than drawn brand marks, so redrawing them is a separate art task. The onboarding feature icons (`onboarding-back.svg`, `onboarding-code.svg`, `onboarding-compact.svg`, `onboarding-detailed.svg`, `onboarding-office.svg`, `onboarding-standard.svg`) draw arrows, brackets, and checklists rather than the mascot. `apps/web/assets/app-tile-macos.svg` only supplies the 230/1024 corner radius that the icon generator reads. The per-plugin glyph icons are functional interface symbols, not brand artwork.

<a id="toolchain"></a>
## Toolchain

The artwork is hand-authored SVG paths on a 24-unit grid. The authoring host has no `rsvg-convert`, ImageMagick, or Inkscape: `sharp` (libvips with librsvg) rasterized every PNG, Pillow assembled the animated PNG and the [contact sheet](contact-sheet.png), and the `AgileClaw` lettering is Quicksand Bold (SIL OFL) converted to outlines with fontkit. Bailian image generation was attempted for a richer hero and is unavailable on the current account (HTTP 400), so the vector master is the only artwork source.

Regenerate the install icons after editing the tile:

```sh
pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons
```

<a id="limitations"></a>
## Limitations

- The hero is flat vector art. It approximates the faceted translucency of the reference photograph without matching it pixel for pixel.
- The mark is a silhouette. Facet detail does not survive below roughly 96 px, which is intentional.

<a id="dev-note"></a>
## Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

The [contact sheet](contact-sheet.png) compares each replaced asset from the pre-redraw commit against the current file at its shipped size, with large previews and the file paths labelled. Palettes, silhouettes, and the compact-versus-hero split are recorded above; the drawing itself lives in the SVGs, which are the editable source.

</details>