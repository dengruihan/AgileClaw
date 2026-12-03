---
description: "Official sidebar branding and the default click-triggered Linglong badge on the home page."
kind: "package-reference"
---

# @agileclaw/dsh-client-ui-brand-official

English | [中文](README.zh.md)

## Summary

This package supplies a click-triggered Linglong badge on the blank home and gives an `official` client build AgileClaw sidebar artwork. The shipped Web and Desktop compositions load it by default. Other build profiles retain their existing branding. The hero mark stays on the Conversation shell's animated Linglong fallback. The decoration is the shipped badge artwork moved only by CSS, and it adds no model requests.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

The shipped Web and Desktop compositions already mount this plugin. Home feedback needs no extra installation or enablement; an `official` client build also registers the AgileClaw sidebar artwork.

### Choosing the profile

`DSH_CLIENT_BUILD_PROFILE` selects which brand renders. An `official` build shows the official sidebar mark and name; any other value leaves the shell fallbacks — the Linglong mark and the local-build label — in place. The conversation hero shows the animated Linglong mark from `dsh-client-ui-conversation` regardless of profile, because that fallback is already the official mark. The plugin still loads and validates in both cases; only the sidebar artwork registration is profile-gated; the home decoration is shared across build profiles.

### Home feedback

The default home stays clear until a primary click on empty space floats the Linglong badge up once. The badge rises from 36 px below its resting place, holds at full size for the middle of the 1.6-second motion, then fades as it drifts 42 px above it. A click during the motion is ignored, and the next blank click after it ends starts another pass. The frame layer classifies clicks: blank space inside its frame triggers the motion, including margins beside the input card, while input fields, controls, the input card, portaled overlays, and a click that ends a text selection never do. The badge takes neither focus nor pointer events; the frame receives the clicks. Reduced-motion preference disables the decoration, and leaving the blank home removes it.

The decoration is the shipped Linglong badge, resized with the launcher corner clipped, so it keeps its own deep-green ground on light and dark chrome. CSS animates only the layer's opacity and transform and draws a soft neutral drop shadow; nothing is redrawn, recoloured, or decoded at runtime. The badge sits at negative `z-index`, which the frame contract places above the Conversation background and below all Conversation content, so a click on a control still belongs to that control. It never changes the composer or conversation state.

The artwork values are fixed and the row takes no configuration. This is built-in presentation, without a separately installed bundle or Plugins-page toggle.

### Replacing the brand

A deployment with its own identity leaves this package out and composes another package that occupies the sidebar slots and the `conversation.hero.frame` layer — and the hero-mark slot, which this package leaves on its fallback. Occupying a slot is the only composition route; the artwork identity is not configurable.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The two occupants install as one declaration-aware registration set: nested `ctx.slots.inject()` calls wait on the sidebar declaration, so the set works whether this row activates before or after the declarer, withdraws both occupants when the declaration collapses, and leaves no partial brand mix during HMR. The independent `conversation.hero.frame` layer renders the badge and waits for its declaration through `ctx.slots.inject()`. While `hero` is true it shows the badge stage at negative `z-index`, which the frame contract places above the Conversation background and below all Conversation content. A primary click that reaches its own frame outside controls and the composer card starts the CSS motion; clicks from portaled overlays and clicks that end a text selection inside the frame are ignored, and so is every click while the motion runs. `animationend` returns the layer to idle, so no timer owns the playback. The stage is inert to pointer events and assistive technology. The browser half is [`src/client/index.ts`](src/client/index.ts); the node half is an empty Loader seat. The [badge artwork](src/client/assets/linglong-decoration.png) comes from `apps/web/scripts/render-app-icons.ts`: a 384 px resize of the master with the 230/1024 launcher corner clipped. The browser title is a build-environment concern (`DSH_CLIENT_TITLE`), outside the slot system.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when the brand surface is not enough. They move from the slots this package occupies to the shell that renders them.

- [ui-sidebar](../ui-sidebar/README.md) — declares `sidebar.brand.mark` and `sidebar.brand.name` and renders their fallbacks.
- [ui-conversation](../ui-conversation/README.md) — declares `conversation.hero.brand.mark` in the hero and the `conversation.hero.frame` layer this package occupies.
- [Web client architecture](../../../docs/subsystems/web-client.md) — how browser plugin rows load and register slots.

-----

<a id="model-experience"></a>
## Model Experience

None, as the package contributes browser presentation only; nothing here reaches a model request.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits define how brand presentation is supplied. They are current package constraints, not a brand-design comparison or a task backlog.

- **One occupant set** — alternative presentation belongs in another Cordis package occupying the same slots.
- **The decoration is CSS motion over a static image** — reduced-motion preference leaves the home clear, and there is no alternate renderer.
- **The browser title is independent** — `DSH_CLIENT_TITLE` selects title text at build time rather than through a UI slot.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
