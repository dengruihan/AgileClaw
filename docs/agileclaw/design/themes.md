---
description: "Three proposed AgileClaw UI themes — DeepSeek blue, Codex monochrome, and Linglong jade — with the current token inventory, light and dark token tables, WCAG contrast ratios, rendered mockups, and an implementation plan."
---

# Three UI themes and the token specification

English | [中文](themes.zh.md)

Status: research and design proposal v1 (2026-12-02). The default-palette question was settled the same day: the shipped DeepSeek style stays the default (PRD item AG-38). This page changes no product code; the theme switch is a later mission.

## Summary

The Web client uses a DeepSeek-derived palette: blue links, a near-black send button, and a pale-blue user bubble. The product owner asked for three deliberately different looks instead — DeepSeek blue/black/white, Codex black/white, and Linglong green — and for the page design, not only the colors, to be researched. This page audits where the current tokens live, defines each theme in light and dark, and supplies the numbers a later implementation needs: token values, WCAG contrast ratios, a type scale, radii, elevation, density, and six rendered mockups of the main chat screen. It ends with a staged implementation plan and the remaining decisions the owner must settle.

## Table of Contents

- [Current theming inventory](#current-theming-inventory)
- [Theme A — DeepSeek blue, black, white](#theme-a)
- [Theme B — Codex monochrome](#theme-b)
- [Theme C — Linglong jade](#theme-c)
- [Complete token tables](#token-tables)
- [Type scale, radius, elevation, density](#type-radius-elevation-density)
- [Mockups](#mockups)
- [Implementation plan](#implementation-plan)
- [Open questions](#open-questions)

-----

<a id="current-theming-inventory"></a>
## Current theming inventory

The color system is centralized and healthy; the typing and density systems are not. Colors already flow through semantic aliases, which is why three palettes can reuse one component tree. Typography is the exception: most UI text sets a literal pixel size, so a theme that changes density cannot do it from tokens alone.

### Where the tokens live

| Sheet | Owns | Path |
| --- | --- | --- |
| `design-platform.css` | The static color scale and every `--dsw-alias-*` semantic mapping for both schemes | `packages/client/ui-theme/src/styles/design-platform.css` |
| `base.css` | Font stacks, the radius scale, settings-card material aliases, automatic-focus suppression | `packages/client/ui-theme/src/styles/base.css` |
| `gradient-shadow-text.css` | Markdown type ladder, shadow scale, the three elevation composites, content-size deltas | `packages/client/ui-theme/src/styles/gradient-shadow-text.css` |
| `shiki.css` | Syntax colors for fenced code | `packages/client/ui-theme/src/styles/shiki.css` |
| `scrollbar.css` | Scrollbar thumb rebinding for l1 and l2 surfaces | `packages/client/ui-theme/src/styles/scrollbar.css` |
| `focus.css` | The shared `:focus-visible` ring | `packages/client/ui-theme/src/styles/focus.css` |
| `corner-shape.css` | The superellipse curve applied to every rounded element | `packages/client/ui-theme/src/styles/corner-shape.css` |
| `onboarding.css` | Onboarding accent and card colors | `packages/client/ui-theme/src/styles/onboarding.css` |

`ui-theme` owns the sheets. `ui-primitives` owns the components that consume them; it defines no global theme of its own. Feature packages use `--dsw-alias-*` semantic tokens and CSS Modules. The enforced rule is the ui-theme color-token test: feature stylesheets may not reference `--dsw-static-*` steps or write literal colors, except in masks, box shadows, alpha-zero values, and the five listed artwork or pre-theme files.

### How light and dark switch

A user preference of `light`, `dark`, or `system` is stored in the `ui-theme` settings namespace. `ThemeRuntime` resolves `system` through `prefers-color-scheme` and publishes an immutable `ThemeSnapshot`; `ui-layout`'s presenter writes `html { color-scheme }` and adds or removes `body[data-ds-dark-theme]`. The same presenter writes `data-ds-theme-source` for diagnostics. Before any application script runs, the Host embeds the saved preference into the index response, and a body bootstrap writes the dark attribute plus font sizes and font lists, so the first paint already uses the stored palette. Components branch on `active.colorScheme`, never on the preference or the theme id.

### How much is hardcoded

| Measure | Current value |
| --- | --- |
| Client packages | 73 |
| CSS Modules | 219 |
| Stylesheets consuming `--dsw-*` | 210 |
| Semantic alias declarations across both schemes | 273 |
| CSS Modules containing a hex literal | 13, all masks, shadows, comments, or the pre-theme boot page |
| Unapproved feature color literals | 0; the color-token test passes |
| `font-size` declarations in CSS Modules | 636 |
| Literal-pixel `font-size` declarations | 539 |
| Declarations consuming the content-size variable | 73 |
| `border-radius` declarations | 475, of which about 375 use a shared radius token |

The color layer therefore supports three palettes. The type layer is not: 135 CSS Modules carry literal sizes, and the Markdown ladder is the only tokenized typography. Theme B's denser typography and Theme C's softer hierarchy are the expensive part of the migration.

### How third-party plugin UI is styled

Client stylesheets are global by default. An external or built-in plugin can opt into style isolation with `__unstable_enable_client_isolation: style` on its Loader entry; the renderer then wraps that package's sheets in a native `@scope`. Dependency sheets keep their own settings, and the theme still reaches isolated content through inherited custom properties.

A third-party theme registers through `ctx.theme.register({ id, colorScheme, tokens })`. `tokens` holds alias-name overrides; every entry must supply both a light and a dark value, and layers fold in registration order. A definition also carries one `colorScheme`, so a complete custom palette needs two registrations, one per scheme. The service rejects duplicate ids and unknown token names, but it has no completeness check: a partial override set inherits everything it omitted. `ThemeDefinition.icons` can also replace product icon symbols. External plugin CSS is outside the repository's color-token test, so a third-party plugin can still paint literal colors.

-----

<a id="theme-a"></a>
## Theme A — DeepSeek blue, black, white

This is the shipped look. The static scale names its blue steps `--dsw-static-deepseek-*`, and the page chrome follows DeepSeek's pattern: white canvas, a faintly blue-grey sidebar, 0.5px neutral hairlines, pale-blue user bubbles, blue links and focus rings, and a near-black primary action rather than a blue one. Blue marks information and selection; black marks the primary action.

| Role | Light | Dark | Source |
| --- | --- | --- | --- |
| Canvas | `#FFFFFF` | `#151517` | `--dsw-alias-bg-base` |
| Sidebar | `#F9FAFB` | `#1B1B1C` | `--dsw-specific-sidebar-fill` |
| Primary text | `#0F1115` | `#F9FAFB` | `--dsw-alias-label-primary` |
| Secondary text | `#61666B` | `#CFD3D6` | `--dsw-alias-label-secondary` |
| Blue accent | `#4176E6` | `#7AAAFF` | `--dsw-static-deepseek-500` / `-400` |
| User bubble | `#EDF3FE` | `#2C2C2E` | `--dsw-specific-bubble` |
| Send button | `#0F1115` with white ink | `#F9FAFB` with `#353436` ink | `--dsw-alias-brand-primary` / `--dsw-alias-label-primary-inverted` |

Chrome and typography: a 280px default sidebar, a 76px conversation header, a 748px reading column, a 28px composer radius with the soft elevation tier, 14px/24px conversation text, 13px/22px secondary text, and 11px code. Weight 500 sets controls; Markdown headings jump to 700. The layout is spacious and product-oriented rather than terminal-oriented.

Contrast caveats in the shipped palette: the blue `#4176E6` is 4.23:1 on white, below the 4.5:1 AA threshold for normal text, and white ink on that blue is also 4.23:1. Success `#22C55E` (2.28:1) and warning `#DD8629` (2.79:1) are safe as dots and fills but not as text. The token table below keeps the shipped fills and proposes only the minimum text fixes: link `#3A6BDC` (4.87:1) and light hover `#2E5FC9` (5.84:1 with white).

-----

<a id="theme-b"></a>
## Theme B — Codex monochrome

Codex is not a blue product with a neutral option; it is a neutral product whose only color appears where code semantics demand it. The evidence is consistent across the CLI, the desktop app, and the rebrand.

- Codex CLI renders primary transcript text in the terminal's default foreground and reserves `tui.theme` for syntax highlighting, which is why a user filed a request for configurable semantic UI colors and received agreement rather than a documented color system ([openai/codex#21130](https://github.com/openai/codex/issues/21130)); the official CLI page shows the same monochrome ASCII banner and `›` composer ([Codex CLI](https://developers.openai.com/codex/cli)).
- Codex CLI's theme engine is syntect with 32 bundled syntax themes and `.tmTheme` support, so color is scoped to fenced code and diffs ([Codex CLI TUI customisation](https://codex.danielvaughan.com/2026/05/05/codex-cli-tui-customisation-keymaps-themes-status-lines/)).
- The desktop app's Appearance settings expose base theme, accent, background, foreground, UI font, and code font as separate controls, and the left sidebar stays neutral even when accent and foreground change ([Codex dark-mode guide](https://www.dexthemes.com/guides/codex-dark-mode), [openai/codex#21841](https://github.com/openai/codex/issues/21841)). That is a foreground/background token architecture, not a hue-led one.
- OpenAI's 2025 identity replaced a pile of fonts and colors with OpenAI Sans and a typography-led, near-monochrome system ([Wallpaper*](https://www.wallpaper.com/tech/openai-has-undergone-its-first-ever-rebrand-giving-fresh-life-to-chatgpt-interactions), [rebrand.gallery](https://rebrand.gallery/rebrand/openai)).

Translated into a product theme: black and white provide the hierarchy; borders do the separating work that shadows do in Theme A; radii shrink; density rises; metadata moves to the monospace face. The palette is a five-step grey ramp per scheme, with the accent equal to the primary text color. Primary buttons invert: near-black with white ink in light, near-white with near-black ink in dark.

Chrome and typography: a 264px sidebar, a 56px header, a 720px reading column, a 12px composer radius with a 1px border and no shadow, 13px/20px UI text with slightly negative tracking, 14px/22px conversation text, and 11px mono metadata. Menus keep exactly one shadow tier; the rest of the page is flat. Success, warning, and danger stay as small status dots and diff colors, never as chrome.

-----

<a id="theme-c"></a>
## Theme C — Linglong jade

Linglong's brand palette is already a complete value ladder: deep ground `#07261D`, jade body `#156349`, crystal light `#2E946E`, rim light `#9BF2C9`, and highlight `#EEFFF7` ([brand artwork](../brand/README.md#character-and-palette)). The theme reuses it instead of inventing a second green: ground becomes the dark canvas, jade becomes the light-mode primary fill, crystal becomes the dark-mode fill, rim light becomes the dark-mode link and focus color, and highlight becomes dark-mode text and light-mode ink on jade.

The light scheme is a mint-tinted paper, not white: `#F5FAF7` canvas, white cards, `#EAF3EE` nested surfaces, and a `#EAF4EF` sidebar. The dark scheme sits on the actual brand ground `#07261D`, with raised surfaces at `#0C2E24` and `#12402F`. The primary action is jade in both schemes, but its ink flips: `#EEFFF7` on `#156349` in light, and the near-black ground `#04120E` on `#2E946E` in dark, because highlight ink on crystal green reaches only 3.64:1.

Chrome and typography: a 280px sidebar, a 68px header with a very soft ground-to-surface gradient, a 748px reading column, a 32px composer radius, 14px/24px body text, 13px/22px secondary text, and 11px/19px code. Radii are one step softer than Theme A, elevation is a 0.5px jade-tinted stroke plus a low-alpha green shadow, and headings may use the bundled Montserrat 600 while body text stays on the system stack. The layout is calm and slightly formal; it should not become a high-saturation green terminal look.

### WCAG AA contrast, Theme C

Ratios use the WCAG 2.x relative-luminance formula; the AA column applies the 4.5:1 threshold for normal text. Borders are non-text decoration here and are not claimed as 3:1 UI boundaries.

| Pair | Light | Dark | AA |
| --- | --- | --- | --- |
| Primary text on canvas | 15.98:1 | 15.55:1 | Pass |
| Primary text on surface | 16.86:1 | 14.16:1 | Pass |
| Primary text on surface-2 | 14.90:1 | 11.27:1 | Pass |
| Muted text on canvas | 5.57:1 | 9.00:1 | Pass |
| Muted text on surface | 5.88:1 | 8.20:1 | Pass |
| Subtle text on surface | 4.51:1 | 6.39:1 | Pass |
| Link on canvas | 6.83:1 | 12.22:1 | Pass |
| Link on surface | 7.21:1 | 11.13:1 | Pass |
| Ink on accent fill | 6.96:1 | 5.08:1 | Pass |
| Ink on accent hover | 9.62:1 | 5.80:1 | Pass |
| Success on canvas | 5.05:1 | 8.78:1 | Pass |
| Warning on canvas | 5.62:1 | 9.00:1 | Pass |
| Danger on canvas | 6.19:1 | 7.05:1 | Pass |
| Primary text on code block | 15.23:1 | 16.68:1 | Pass |
| Primary text on sidebar | 15.00:1 | 16.67:1 | Pass |
| Muted text on sidebar | 5.23:1 | 9.64:1 | Pass |

-----

<a id="token-tables"></a>
## Complete token tables

The tables are the proposed specification, not a dump of today's file. Theme A keeps the shipped fills and adopts the two text-safe blue adjustments noted above. Values are sRGB hex; `surface-2` is the nested fill, `border-strong` the focused or selected hairline, `link` the accent used as text, and `code` the fenced-code and inline-code ground.

### Theme A — DeepSeek

| Token | Light | Dark |
| --- | --- | --- |
| `bg` | `#FFFFFF` | `#151517` |
| `surface` | `#FFFFFF` | `#232324` |
| `surface-2` | `#F5F7FA` | `#2C2C2E` |
| `sidebar` | `#F9FAFB` | `#1B1B1C` |
| `sidebar-active` | `#EBEEF2` | `#2C2C2E` |
| `border` | `#E5E7EB` | `#303034` |
| `border-strong` | `#D6D8DC` | `#454547` |
| `text` | `#0F1115` | `#F9FAFB` |
| `text-muted` | `#61666B` | `#CFD3D6` |
| `text-subtle` | `#81858C` | `#ADB2B8` |
| `accent` | `#4176E6` | `#7AAAFF` |
| `accent-hover` | `#2E5FC9` | `#5C8DF5` |
| `on-accent` | `#FFFFFF` | `#0F1115` |
| `link` | `#3A6BDC` | `#7AAAFF` |
| `success` | `#22C55E` | `#22C55E` |
| `warn` | `#9A6700` | `#F59E0B` |
| `danger` | `#EC1313` | `#F25A5A` |
| `code` | `#F9FAFB` | `#1B1B1C` |

### Theme B — Codex

| Token | Light | Dark |
| --- | --- | --- |
| `bg` | `#FFFFFF` | `#0D0D0D` |
| `surface` | `#FFFFFF` | `#161616` |
| `surface-2` | `#F5F5F5` | `#1E1E1E` |
| `sidebar` | `#FAFAFA` | `#0A0A0A` |
| `sidebar-active` | `#EFEFEF` | `#1E1E1E` |
| `border` | `#E4E4E4` | `#2A2A2A` |
| `border-strong` | `#D0D0D0` | `#3A3A3A` |
| `text` | `#0A0A0A` | `#F2F2F2` |
| `text-muted` | `#6E6E6E` | `#A0A0A0` |
| `text-subtle` | `#757575` | `#8A8A8A` |
| `accent` | `#0A0A0A` | `#F2F2F2` |
| `accent-hover` | `#262626` | `#FFFFFF` |
| `on-accent` | `#FFFFFF` | `#0A0A0A` |
| `link` | `#0A0A0A` | `#F2F2F2` |
| `success` | `#1A7F37` | `#3FB950` |
| `warn` | `#9A6700` | `#D29922` |
| `danger` | `#CF222E` | `#F85149` |
| `code` | `#F6F8FA` | `#131313` |

### Theme C — Linglong

| Token | Light | Dark |
| --- | --- | --- |
| `bg` | `#F5FAF7` | `#07261D` |
| `surface` | `#FFFFFF` | `#0C2E24` |
| `surface-2` | `#EAF3EE` | `#12402F` |
| `sidebar` | `#EAF4EF` | `#061F18` |
| `sidebar-active` | `#DCEEE4` | `#103A2C` |
| `border` | `#CFE2D8` | `#23503F` |
| `border-strong` | `#B3D2C2` | `#2F624E` |
| `text` | `#0A211A` | `#EEFFF7` |
| `text-muted` | `#4C6B5E` | `#A8C9BB` |
| `text-subtle` | `#5F7D70` | `#8FB3A4` |
| `accent` | `#156349` | `#2E946E` |
| `accent-hover` | `#0E4C37` | `#3AAE83` |
| `on-accent` | `#EEFFF7` | `#04120E` |
| `link` | `#156349` | `#9BF2C9` |
| `success` | `#1B7A4F` | `#5BD68E` |
| `warn` | `#8A5A00` | `#F2B84B` |
| `danger` | `#B3261E` | `#FF8A80` |
| `code` | `#EEF5F1` | `#051F18` |

-----

<a id="type-radius-elevation-density"></a>
## Type scale, radius, elevation, density

### Type scale

| Role | A — DeepSeek | B — Codex | C — Linglong |
| --- | --- | --- | --- |
| UI label | 14/22, 400 | 13/20, 400, -0.006em | 14/22, 400 |
| Conversation body | 14/24, 400 | 14/22, 400 | 14/24, 400 |
| Secondary | 13/22, 400 | 12/18, 400 | 13/22, 400 |
| Small | 12/20, 400 | 11/16, 400 | 12/20, 400 |
| Caption | 11/18, 400 | 11/16, 400 | 11/18, 400 |
| Heading 1 | 21/30, 700 | 18/24, 600 | 22/32, 600 |
| Heading 2 | 19/28, 700 | 16/22, 600 | 18/28, 600 |
| Heading 3 | 18/26, 700 | 14/20, 600 | 16/24, 600 |
| Code | 11/18 | 12/20 | 11/19 |
| UI font | System stack | System stack, tighter tracking | System stack |
| Brand font | Montserrat | None (OpenAI Sans is proprietary) | Montserrat 600 for headings |

### Radius and shape

| Role | A — DeepSeek | B — Codex | C — Linglong |
| --- | --- | --- | --- |
| Chip or keycap | 4px | 2px | 6px |
| Compact control | 8px | 4px | 10px |
| Standard control | 12px | 6px | 14px |
| Card | 16px | 8px | 18px |
| Message bubble | 20px | 8px | 24px |
| Composer or dialog | 28px | 12px | 32px |
| Shape | Superellipse 1.5 | Superellipse 1.5 | Superellipse 1.5, softer |

### Elevation and density

| Property | A — DeepSeek | B — Codex | C — Linglong |
| --- | --- | --- | --- |
| Card separation | 0.5px hairline plus a 1–3px soft shadow | 1px neutral border, no shadow | 0.5px jade-tinted stroke plus a green-tinted shadow |
| Composer | Soft elevation, 0.5px stroke | 1px border, flat | 0.5px stroke, 6px/20px green shadow |
| Menu | 40px backdrop blur, 70%/64% opaque fill | 1px border, one 24px shadow, no blur | 24px backdrop blur, jade rim |
| Control height | 32–36px | 28–32px | 34–36px |
| Sidebar row | 32px | 28px | 34px |
| Conversation flow gap | 44px | 36px | 48px |
| Page padding | 28px | 20px | 28px |
| Reading column | 748px | 720px | 748px |
| Sidebar and header | 280px / 76px | 264px / 56px | 280px / 68px |

-----

<a id="mockups"></a>
## Mockups

Each PNG renders the same main chat screen — sidebar, header, a user turn, an assistant turn with one tool card, and the composer — at 1440 × 900. The HTML sources and the Playwright renderer sit beside the images in [`mockups/`](mockups/), so a token change can be re-rendered rather than redrawn.

### Theme A — DeepSeek

![Theme A, light](mockups/theme-a-light.png)

![Theme A, dark](mockups/theme-a-dark.png)

### Theme B — Codex

![Theme B, light](mockups/theme-b-light.png)

![Theme B, dark](mockups/theme-b-dark.png)

### Theme C — Linglong

![Theme C, light](mockups/theme-c-light.png)

![Theme C, dark](mockups/theme-c-dark.png)

-----

<a id="implementation-plan"></a>
## Implementation plan

### Token architecture

The token sheets live in `ui-theme`, not `ui-primitives`; `ui-primitives` is the component layer that consumes them. Keep that ownership and add a palette axis rather than a second theme system.

1. Split `design-platform.css` into a shared semantic skeleton and three palette sheets, one per theme, each declaring its static scale and alias values for both schemes.
2. Select with `body[data-ds-palette='deepseek'|'codex'|'linglong'][data-ds-dark-theme]`. Keep `data-ds-theme-source` and `html { color-scheme }` as they are.
3. Extend the `ui-theme` settings schema with `palette`, defaulting to `deepseek` so existing installations do not change appearance. Keep the existing `light`/`dark`/`system` preference as the orthogonal scheme control.
4. Extend `ThemeSnapshot.active` with the palette id and let the presenter write the attribute. The pre-plugin bootstrap must write both the palette and the scheme before the first paint.
5. Leave `ctx.theme.register` as the third-party override layer. Document that a registered theme composes over the active built-in palette and must supply both modes.

### Theme switcher

Replace the current three-card Appearance row with two groups: a three-card palette picker (DeepSeek, Codex, Linglong) and the existing light/dark/system control. Palette cards show three swatches — canvas, text, accent — instead of product icons. Add the palette copy to the eight `settings.theme` locale dictionaries. The preview should apply immediately and persist through the existing Host settings write path.

### Migration order

| Step | Packages | Work |
| --- | --- | --- |
| 1 | `ui-theme` | Palette sheets, semantic skeleton, token tests per palette, third-party contract docs |
| 2 | `ui-layout` | Presenter writes the palette attribute; bootstrap and head CSS cover both axes |
| 3 | `ui-theme` settings | Palette picker, locale keys, settings-store tests |
| 4 | `ui-primitives` | Replace literal sizes with type tokens, starting with Button, Menu, Input, Tooltip, CodeBlock |
| 5 | `ui-sidebar`, `ui-layout` chrome | Sidebar fill, rows, header height per density |
| 6 | `ui-conversation`, `ui-chat` | Composer radius and elevation, transcript spacing, tool cards |
| 7 | `ui-tool`, `ui-trajectory`, `ui-settings-*`, `ui-plugin-*` | Remaining literal sizes, shadows, and radii |
| 8 | `ui-theme` + `ui-primitives` | Three Shiki palettes, one per theme, each with light and dark |
| 9 | `snapshots/` | Re-record the transcript-bearing session snapshots for each palette |

### Effort

| Work | Estimate |
| --- | --- |
| Palette sheets and token tests | 3 engineer-days |
| Settings schema, bootstrap, presenter | 1.5 engineer-days |
| Palette picker, locales, tests | 2 engineer-days |
| Type tokenization in `ui-primitives` | 4 engineer-days |
| Package sweep for density and shadows | 5 engineer-days |
| Shiki palettes | 1 engineer-day |
| Snapshot re-record and review | 2 engineer-days |
| Total | about 18–19 engineer-days, or four weeks for one engineer |

The package sweep can run in parallel after step 4. Treat the estimate as sizing, not a commitment; the literal font sizes are the largest unknown.

### Risks

- Theme A's shipped blue fails AA for normal text at 4.23:1; the spec fixes the link and hover, but any component that still paints `--dsw-static-deepseek-500` as text needs review.
- Theme C's dark primary action needs dark ink. Any component that assumes `on-accent` is white will fail there.
- 539 literal font sizes make a real density switch expensive; tokenizing only controls and conversation roles first keeps the first release bounded.
- External plugin CSS is outside the color gate, and third-party themes can register incomplete overrides.
- Theme B's flat chrome depends on border contrast; on low-quality displays a 1px `#2A2A2A` border on `#0D0D0D` is nearly invisible, so the dark theme should keep the surface step as the primary separator.
- Recorded-session snapshots encode layout-sensitive text; expect broad but mechanical churn.

-----

<a id="open-questions"></a>
## Open questions

1. **Settled.** The launch default keeps the shipped DeepSeek style: the other two palettes are not ideal and the frontend adjustments are laborious, so theme work resumes after the remaining features work (owner decision 2026-12-02, PRD item AG-38); the multi-palette work remains a Later PRD item.
2. Are these three full themes — palette plus typography, radius, elevation, and density — or three palettes over the current geometry? The mockups show full themes; choosing palettes only cuts roughly 40% of the effort.
3. Does the owner accept the AA fixes in Theme A (link `#3A6BDC`, light hover `#2E5FC9`), or preserve the shipped blue exactly?
4. For Codex, should the product bundle an open geometric sans such as Inter, or stay on the system stack with tighter tracking? OpenAI Sans cannot be shipped.
5. For Linglong, should headings use the bundled Montserrat 600, or stay on the system stack?
6. Is the palette a per-browser preference only, or an account setting that syncs between Web and Desktop?
7. Should density be a fourth independent control (comfortable/compact), or follow the palette as the mockups show?
8. May a third-party theme override a built-in palette, and must it provide every token before registration succeeds?
