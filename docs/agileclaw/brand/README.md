---
description: "The Linglong mascot, its palette, and every product surface that carries the brand artwork."
---

# Linglong brand artwork

English | [中文](README.zh.md)

## Summary

Linglong (玲珑) is AgileClaw's mascot: a pale-jade fox curled into a ring around a flat near-white jade pearl, drawn by the product owner and shipped exactly as delivered. [linglong-reference.png](linglong-reference.png) is the artwork. Every other file in this directory, in `apps/web/public/`, and in the Client packages is a mechanical derivative of it: a resize, a launcher corner, a maskable scale, or a keyed copy for the light ground. Nothing is redrawn.

![Linglong, the jade fox, curled around its jade pearl](preview/linglong-dark.png)

## Table of Contents

- [Character and palette](#character-and-palette)
- [Asset map](#asset-map)
- [Derivative record](#derivative-record)
- [Toolchain](#toolchain)
- [Limitations](#limitations)
- [Dev Note](#dev-note)

-----

<a id="character-and-palette"></a>
## Character and palette

The artwork is a 1024 × 1024 PNG: the fox ring centred near (523, 504), two flame-shaped tail tips in the upper left, the head in the upper right with a warm ivory muzzle nib, and the pearl at (500, 575) with radius 169. The fox carries mint-to-jade gradients along its body; the pearl is one flat fill. Gradients belong to the artwork; no rule here rewrites them.

| Token | Value | Use |
| --- | --- | --- |
| Deep ground | `#062018` | The artwork's own ground; the maskable canvas fill |
| Pale jade | `#C6EACF` | Upper-left fox |
| Jade body | `#8FC4A6` | Mid-body |
| Deep jade | `#2A745C` | Lower-right body |
| Pearl | `#E8F7ED` | The pearl, one flat fill |
| Muzzle nib | `#EBCF86` | Warm ivory under the muzzle |
| Light ground | `#A8D9BE` | Re-grounding colour for the light preview |

<a id="asset-map"></a>
## Asset map

| Surface | File | Transform from the master |
| --- | --- | --- |
| Master | `docs/agileclaw/brand/linglong-reference.png` | The artwork itself |
| Browser favicon | `apps/web/public/favicon-32.png`, `favicon-16.png` | Resize to 32 and 16 px, launcher corner clipped |
| Install icons | `apps/web/public/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | Resize to 192, 512, and 180 px; the two `icon-*.png` launcher corners are clipped, the Apple icon stays square |
| Maskable icon | `apps/web/public/icon-maskable-512.png` | Scaled to 0.82 on a `#062018` canvas |
| Sidebar mark and brand slot | `packages/client/ui-primitives/src/client/assets/linglong-badge.png` (with `@2x`, `@3x`) | Resize to 24, 48, and 72 px, launcher corner clipped |
| Wordmark | `packages/client/ui-primitives/src/client/BrandWordmark.tsx` | The 24 px badge beside the outlined lettering |
| Blank-home headline | `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` | The 24–72 px badge at 34 px; CSS tilts it on hover |
| Running status | `packages/client/ui-chat/src/client/assets/linglong-badge.png` (with `@2x`) | Resize to 28 and 56 px, launcher corner clipped |
| Dark preview | `docs/agileclaw/brand/preview/linglong-dark.png` | The master bytes, copied verbatim |
| Light preview | `docs/agileclaw/brand/preview/linglong-light.png` | Ground keyed to alpha, re-grounded on `#A8D9BE` |
| Wordmark preview | `docs/agileclaw/brand/preview/wordmark.png` | The 72 px badge beside the lettering |

Two mascot-bearing surfaces keep their existing artwork. The blank-home click decoration in `ui-brand-official` plays a whale breach from a sampled video atlas, and the onboarding screens in `ui-settings-account` are product screenshots; both are raster animations or screenshots rather than brand marks. The onboarding feature icons (`onboarding-back.svg`, `onboarding-code.svg`, `onboarding-compact.svg`, `onboarding-detailed.svg`, `onboarding-office.svg`, `onboarding-standard.svg`) draw arrows, brackets, and checklists rather than the mascot. `apps/web/assets/app-tile-macos.svg` records the 230/1024 launcher corner that the icon generator applies. The per-plugin glyph icons are functional interface symbols, not brand artwork.

<a id="derivative-record"></a>
## Derivative record

`apps/web/scripts/render-app-icons.ts` produces every raster derivative from the master and writes the badges into the packages that render them. Its transforms are the whole of the pipeline:

- **Resize**: Lanczos at four times the target edge, then Lanczos down, so the 16 px favicon keeps the artwork's shading.
- **Launcher corner**: an SVG rounded-rect mask at 230/1024 composited with `dest-in`, which leaves transparent corners on the favicons, the 192 and 512 icons, and the Client badges.
- **Maskable**: the artwork at 0.82 of the edge, centred on a canvas filled with the sampled ground `#062018`, so a platform mask never meets a seam and the emblem stays inside the 0.4-R safe circle.
- **Keying**: only `preview/linglong-light.png` needs transparency. It thresholds the ground to alpha, unpremultiplies the soft edge, and composites the result on `#A8D9BE`. At 16 and 32 px the keyed edge shows no halo, so the light preview ships; every other surface keeps the grounded badge.

The contact sheet compares each replaced surface at its shipped size.

<a id="toolchain"></a>
## Toolchain

`sharp` (libvips with librsvg) does the resizing, the corner mask, and the maskable composition; Pillow builds the animated comparison sheet and the light re-ground key. The authoring host has no `rsvg-convert`, ImageMagick, or Inkscape.

```sh
pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons
```

The command rewrites the install icons, both favicons, and the Client badge assets from `linglong-reference.png`. Replace the master and rerun it; nothing else needs editing.

<a id="limitations"></a>
## Limitations

- The artwork is raster: derivatives upscale no better than the 1024 px master, and the 16 px favicon is a thumbnail of it rather than a purpose-drawn mark.
- The badge keeps its deep-green ground, so it reads as a tile on light chrome rather than a transparent mark; that is the faithful rendering of the delivered artwork.
- The light preview is the only keyed derivative. Its 16 px edge was checked and is clean, but re-grounding recolours the soft shadow at the silhouette edge.
- Every surface derives from one PNG; a change to the artwork means replacing the master and rerunning the command, not editing any shipped file.

<a id="dev-note"></a>
## Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

Client packages keep their images under `src/client/assets/`, import them in the component, and the shared build preset emits them under `lib/assets/` behind `/plugins/<package>/assets/…` ([package assets](../../../.agents/notes/implemented/architecture/2026-10-19-client-plugin-package-assets.md)). The badges follow that route: `LinglongMark` renders an `<img>` with a 1x/2x/3x `srcSet`, `BrandWordmark` places the same badge beside the outlined lettering, and `RunningLinglongTail` animates the badge image with the Web Animations API, guarded by `prefers-reduced-motion`.

`EmptyHero` needs no badge asset of its own: it renders `LinglongMark` at 34 px inside the hero hitbox, and `HeroShell.module.css` tilts that image on hover.

The install icons and favicons share one PNG source with the badges, so a stale icon is a stale master. `render-app-icons.ts` is the only writer.

</details>