---
description: "The Linglong mascot, its palette, and every product surface that carries the redrawn brand artwork."
---

# Linglong brand artwork

English | [中文](README.zh.md)

## Summary

Linglong (玲珑) is AgileClaw's mascot: a pale-jade fox curled into a ring around a flat near-white jade pearl, in the spirit of the Firefox mark. The fox carries mint-to-jade gradients along its body; the pearl is one solid fill. The mark, the favicons and the small placements reduce the same drawing to a single colour with the pearl left as negative space.

![Linglong, the jade fox, curled around its jade pearl](preview/linglong-dark.png)

## Table of Contents

- [Character and palette](#character-and-palette)
- [Asset map](#asset-map)
- [Emblem record](#emblem-record)
- [Toolchain](#toolchain)
- [Limitations](#limitations)
- [Dev Note](#dev-note)

-----

<a id="character-and-palette"></a>
## Character and palette

[linglong-reference.png](linglong-reference.png) is the canonical artwork: a 1024 × 1024 emblem with the fox ring centred near (523, 504), two flame-shaped tail tips in the upper left, the head in the upper right with a warm ivory muzzle nib, and the pearl at (500, 575) with radius 169. Everything else in this directory is derived from it.

The emblem is one hue: mint through jade, over a deep green ground. Gradients inside that family are part of the drawing; no other hue appears except the ivory muzzle nib.

| Token | Value | Use |
| --- | --- | --- |
| Deep ground | `#062018` | Master ground, dark preview |
| Pale jade | `#C6EACF` | Upper-left fox, light end of the body gradient |
| Jade body | `#8FC4A6` | Mid-body |
| Deep jade | `#2A745C` | Lower-right body, ring shadow |
| Pearl | `#E8F7ED` | The pearl, one flat fill |
| Muzzle nib | `#EBCF86` | Warm ivory under the muzzle |
| Mark ink | `#000` / `#fff` | Browser favicon on light and dark |
| Light tile | `#A8D9BE` | Install-icon ground, light preview |

<a id="asset-map"></a>
## Asset map

| Surface | File | Rendering |
| --- | --- | --- |
| Browser favicon | `apps/web/public/favicon.svg`, `favicon-dark.svg` | Monochrome ring, `fill="#000"` on light and `fill="#fff"` on dark, selected by `prefers-color-scheme` |
| Install icons | `apps/web/public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | 192, 512, 512, and 180 px of the tile |
| Icon tile source | `apps/web/assets/app-tile.svg` | 1024-unit tile: mint ground, the emblem with its gradients and the solid pearl; `render-app-icons.ts` rounds it and scales the maskable variant |
| Sidebar mark and official brand slot | `packages/client/ui-primitives/src/client/LinglongMark.tsx` | `currentColor`, the ring with the pearl knocked out |
| Wordmark | `packages/client/ui-primitives/src/client/BrandWordmark.tsx` | "AgileClaw" outlines beside the mark, 144 × 24 (116 × 24 without the mark) |
| Blank-home headline | `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` | 34 × 34, the emblem rocks on hover |
| Running status | `running-linglong@2x.png` in the ui-chat package assets | 28 × 28 alpha APNG, 60 frames of 50 ms, used as a CSS mask |
| Vector master | `docs/agileclaw/brand/linglong.svg` | The emblem on a 1024-unit canvas with the ground in its own layer |
| Compact mark | `docs/agileclaw/brand/linglong-mark.svg` | The 1024-unit ring path that the favicon and the React components ship |

Two mascot-bearing surfaces keep their existing artwork. The blank-home click decoration in `ui-brand-official` plays a whale breach from a sampled video atlas, and the onboarding screens in `ui-settings-account` are product screenshots; both are raster animations or screenshots rather than drawn brand marks, so redrawing them is a separate art task. The onboarding feature icons (`onboarding-back.svg`, `onboarding-code.svg`, `onboarding-compact.svg`, `onboarding-detailed.svg`, `onboarding-office.svg`, `onboarding-standard.svg`) draw arrows, brackets, and checklists rather than the mascot. `apps/web/assets/app-tile-macos.svg` only supplies the 230/1024 corner radius that the icon generator reads. The per-plugin glyph icons are functional interface symbols, not brand artwork.

<a id="emblem-record"></a>
## Emblem record

The master is a hand-authored trace of the canonical image, not a redraw: one closed path for the fox ring, one flat disc for the pearl, gradients and clipped shading bands for the light. The [contact sheet](contact-sheet.png) compares every surface before and after.

Two monochrome treatments were drawn and compared at 96, 24, and 16 px:

| Mark | Shape | Result |
| --- | --- | --- |
| Pearl knocked out | The fox ring alone; the pearl stays negative space | **Ships.** At 16 px the ring, the flame tail and the head spike all survive, and the pearl reads as the hole the fox has curled around |
| Pearl as a solid dot | The ring plus a `currentColor` disc at the pearl | Rejected. The disc closes most of the hollow, so the mark collapses into a blob at 24 px and loses the pearl at 16 px |

The choice is visible on the contact sheet, where both variants sit side by side.

<a id="toolchain"></a>
## Toolchain

The artwork is hand-authored SVG: cubic paths, in-hue gradients, and blurred highlight bands clipped to the ring. The authoring host has no `rsvg-convert`, ImageMagick, or Inkscape: `sharp` (libvips with librsvg) rasterized every PNG and renders the install icons; Pillow assembled the animated PNG and the [contact sheet](contact-sheet.png); the `AgileClaw` lettering is Quicksand Bold (SIL OFL).

Regenerate the install icons after editing the tile:

```sh
pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons
```

`render-app-icons.ts` draws the tile at four times the target edge and downsamples with Lanczos. The rounded variants clip a 230/1024 corner; the maskable variant keeps the ground to the edges and scales the artwork to 0.82 so it stays inside the platform's safe circle.

<a id="limitations"></a>
## Limitations

- The master approximates a soft-lit render with one body gradient and a few blurred bands, so the tonal falloff is gentler than the canonical image.
- On the pale ground the fox's brightest tail is only a little lighter than the ground; the light preview uses a deeper mint ground than the pearl so the pearl never vanishes.
- The monochrome mark is the ring alone. The pearl is negative space, so it disappears on any ground the mark is filled with.
- The master JPEG-era reference is gone; `linglong-reference.png` is the only source artwork.

<a id="dev-note"></a>
## Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

The [contact sheet](contact-sheet.png) compares every replaced asset against the master file it replaces, at its shipped pixel size with a large preview and the file path labelled.

`LinglongMark.tsx` keeps the path in master-canvas units and crops the viewBox to the artwork bounds (`148 120 756 767`), so the mark fills its box without a margin. `BrandWordmark.tsx` maps the same path into the 24-unit slot beside the lettering with `scale(24 / 767) translate(-148 -120)`. `EmptyHero.tsx` rocks the whole emblem around `526 503.5` on hover, and `RunningLinglongTail.tsx` crops the same bounds with `viewBox="148 120 756 767"` for the 28 px APNG.

The master keeps the ground in `<g id="ground">`, so a light-ground variant swaps one rect instead of redrawing the emblem.

</details>