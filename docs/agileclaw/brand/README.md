---
description: "The Linglong mascot, its palette, and every product surface that carries the redrawn brand artwork."
---

# Linglong brand artwork

English | [中文](README.zh.md)

## Summary

Linglong (玲珑) is AgileClaw's mascot: a translucent jade-crystal fox with luminous pale-green edges, tall pointed ears, a curled fluffy tail, seated on a dark ground. A [rendered hero](linglong-hero-dark.png) carries the character; the Web client, the sidebar brand slots, and the chat running status draw a silhouette reduction of the same proportions. This page maps each file to the surface that renders it and records how the artwork is generated and rasterized.

![Linglong, the jade-crystal fox, over a dark ground](linglong-hero-dark.png)

## Table of Contents

- [Character and palette](#character-and-palette)
- [Asset map](#asset-map)
- [Generation record](#generation-record)
- [Toolchain](#toolchain)
- [Limitations](#limitations)
- [Dev Note](#dev-note)

-----

<a id="character-and-palette"></a>
## Character and palette

[linglong-reference.jpg](linglong-reference.jpg) is the only source art: a 128 × 128 photograph of the character. The hero renders at 1024 px are that character through a text-to-image model: [linglong-hero-dark.png](linglong-hero-dark.png) keeps the photographed dark ground, [linglong-hero-light.png](linglong-hero-light.png) mats the same render onto the pale ground, and [linglong-hero-cutout.png](linglong-hero-cutout.png) drops the ground for the install icons. The vector marks reduce the same proportions to one flat colour, so the compact mark carries only the two ears, the head, the shoulders, and the tail plume and stays legible at 16 px; crystal facets, rim light, and eyes appear only where the artwork renders above 96 px.

The palette is fixed to the reference photograph.

| Token | Value | Use |
| --- | --- | --- |
| Deep ground | `#07261D` | Hero ground, install tile, dark-ground preview |
| Jade body | `#156349` | Main silhouette fill |
| Crystal light | `#2E946E` | Upper-left body highlight |
| Rim light | `#9BF2C9` | Luminous outer edge, install tile halo |
| Highlight | `#EEFFF7` | Eyes, facet strokes |

<a id="asset-map"></a>
## Asset map

| Surface | File | Rendering |
| --- | --- | --- |
| Hero, dark ground | `linglong-hero-dark.png` | 1024 px render of the reference character |
| Hero, light ground | `linglong-hero-light.png` | The same render matted onto the pale ground |
| Hero cutout | `linglong-hero-cutout.png` | Transparent 916 × 928 px; the install-icon artwork |
| Candidate sheet | `generated/candidates.png` | Every generated candidate beside the reference |
| Browser favicon | `apps/web/public/favicon.svg`, `favicon-dark.svg` | Monochrome mark, `fill="#000"` on light and `fill="#fff"` on dark, selected by `prefers-color-scheme` |
| Install icons | `apps/web/public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | 192, 512, 512, and 180 px: the hero cutout over the jade tile |
| Icon tile source | `apps/web/assets/app-tile.svg` | 1024-unit jade ground; `render-app-icons.ts` rounds it, composes the hero, and crops the maskable variant |
| Sidebar mark and official brand slot | `packages/client/ui-primitives/src/client/LinglongMark.tsx` | `currentColor`, 24 × 24 |
| Wordmark | `packages/client/ui-primitives/src/client/BrandWordmark.tsx` | "AgileClaw" outlines beside the mark, 144 × 24 (116 × 24 without the mark) |
| Blank-home headline | `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` | 34 × 34, the tail wags on hover |
| Running status | `running-linglong@2x.png` in the ui-chat package assets | 28 × 28 alpha APNG, 60 frames of 50 ms, used as a CSS mask |
| Vector master | `docs/agileclaw/brand/linglong.svg` | Full character on a 24-unit grid, rendered at 1024 px |
| Compact mark | `docs/agileclaw/brand/linglong-mark.svg` | The 24-unit mark that the favicon and the React components ship |

Two mascot-bearing surfaces keep their existing artwork. The blank-home click decoration in `ui-brand-official` plays a whale breach from a sampled video atlas, and the onboarding screens in `ui-settings-account` are product screenshots; both are raster animations or screenshots rather than drawn brand marks, so redrawing them is a separate art task. The onboarding feature icons (`onboarding-back.svg`, `onboarding-code.svg`, `onboarding-compact.svg`, `onboarding-detailed.svg`, `onboarding-office.svg`, `onboarding-standard.svg`) draw arrows, brackets, and checklists rather than the mascot. `apps/web/assets/app-tile-macos.svg` only supplies the 230/1024 corner radius that the icon generator reads. The per-plugin glyph icons are functional interface symbols, not brand artwork.

<a id="generation-record"></a>
## Generation record

Eight candidates went through the `text-generate-image` MCP server (Bailian `qwen-image` text-to-image and image edit) on 2026-12-02. The first prompts asked for a jade-crystal fox without the reference; later ones fixed the framing the marks need.

The prompts, verbatim:

```text
C1 — gen: A small jade crystal fox mascot, translucent pale-green translucent jade sculpture with luminous rim light, very tall pointed ears, curled fluffy tail, seated centered on a dark ground, soft glow, full body, clean dark background
C2 — gen: A translucent jade-crystal fox spirit mascot, full body seated upright and centered, body of pale mint-green faceted crystal glowing from within, bright luminous rim light along every edge, two very tall pointed ears with visible crystal facets, narrow glowing eyes, a large fluffy tail curling in a spiral up beside its hip, seated on a dark reflective ground, deep dark green background, studio photograph of a glass jade sculpture, soft glow, symmetrical, high detail, no text
C3 — edit on C1: Make the body translucent green jade crystal with visible internal facets and strong pale mint rim light, and give it a large curled fluffy tail spiralling beside the body.
C4 — gen: A translucent jade crystal fox mascot seated upright, head turned three quarters to its left, big fluffy tail curling as a huge spiral plume on its left side, very tall pointed ears with pale-green crystal facets, narrow luminous eyes, thick white-mint chest ruff, glowing rim light along every facet edge, seated on a dark reflective ground, deep dark green background, studio product photograph of a glass jade sculpture, soft volumetric glow, full body centered, high detail, no text
C5 — gen (selected): A translucent jade crystal fox mascot statue sitting frontally, centered in frame with even margins, both tall pointed ears upright, calm narrow glowing mint eyes looking at the viewer, thick white-mint chest ruff, body of pale green faceted crystal with luminous rim light along every edge, a large fluffy plume tail curling in a spiral around its left hip, seated on a dark reflective ground, deep dark green background, studio product photograph of a carved jade sculpture, soft glow, symmetrical composition, full body, high detail, no text
C6 — gen: the C5 prompt with the plume "around its right hip"
C7 — gen: A chubby translucent jade crystal fox spirit seated on a dark floor, frontal view, very tall pointed ears with green inner facets, narrow glowing eyes, short snout, faceted crystal fur all over the body, an enormous fluffy plume tail sweeping up and curling on its left side, bright white-mint rim light on every edge, deep emerald green shadows, dark green background, glowing green reflection on the floor, ethereal, high detail, full body centered, no text
```

C5 is the shipped hero. It is the only candidate that satisfies all three constraints together: a front-facing, horizontally centred full body that survives a square icon crop; the tail plume on the same side as the reference; and a faceted crystal body with a rim light on every edge rather than the painted-stone or fibre-optic surfaces the other prompts produced. C4 has the strongest crystal and the reference's plume, but its profile head cannot anchor a symmetric mark. C2 and C6 put the plume on the right, contradicting the reference. C1 and C3 read as opaque carved stone. C7 matches the reference silhouette but renders as fibre-optic fur without facets. The full comparison is [generated/candidates.png](generated/candidates.png).

<a id="toolchain"></a>
## Toolchain

The hero comes from the text-to-image MCP server; the art-directable marks are hand-authored SVG paths on a 24-unit grid, traced to the hero's proportions. The authoring host has no `rsvg-convert`, ImageMagick, or Inkscape: `sharp` (libvips with librsvg) rasterized every PNG and composites the install icons, Pillow assembled the animated PNG, the candidate sheet, and the [contact sheet](contact-sheet.png), and the `AgileClaw` lettering is Quicksand Bold (SIL OFL).

Regenerate the install icons after the tile or the hero changes:

```sh
pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons
```

`render-app-icons.ts` draws the tile at four times the target edge, composites `linglong-hero-cutout.png` over it at a fixed optical scale, and downsamples with Lanczos. The rounded variants clip a 230/1024 corner; the maskable variant keeps the tile to the edges and scales the hero to 0.75 so it stays inside the platform's safe circle.

<a id="limitations"></a>
## Limitations

- The hero is a 1024 px raster. It is the reference fidelity, but it does not scale above that edge without softening; the vector master is the sharp medium.
- The cutout is matted from luminance, so its dark crystal interior keeps partial alpha. On the pale ground the character reads more transparent than the photographed sculpture.
- The mark is a silhouette. Facet detail does not survive below roughly 96 px, which is intentional.

<a id="dev-note"></a>
## Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

The [contact sheet](contact-sheet.png) compares every replaced asset against the master file it replaces, at its shipped pixel size with a large preview and the file path labelled.

The tail sits on the viewer's left in the reference and in the hero, so the compact mark, the favicon, and the running indicator carry it on that side; the pre-redraw marks drew it on the right. `LINGLONG_MARK_PATHS` order is load-bearing: index 0 is the tail plume, which `EmptyHero.tsx` rotates around the plume base at `12.9 22.2` for the hover wag. `RunningLinglongTail.tsx` crops the same plume with `viewBox="4.2 8 9.2 14.8"`, and `running-linglong@2x.png` renders that crop at 28 px across 60 frames.

`image_edit` accepts a public image URL only, so the 128 px reference never reached the model directly. A data URL is rejected with `InvalidParameter`; the generated candidates' Bailian URLs worked until the account stopped serving edit and fusion requests mid-session (`当前MCP未开通订单` and request timeouts). A later pass with an available reference URL could drive the edit and fusion paths against the reference itself.

</details>