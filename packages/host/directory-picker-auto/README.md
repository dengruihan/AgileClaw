---
description: "Chooser of the directory-picker seam: mounts the browse backend and its browser half for the web GUI host."
kind: "package-reference"
---

# @deepseek-ai/dsh-host-directory-picker-auto

English | [中文](README.zh.md)

## Summary

`dsh-host-directory-picker-auto` mounts the directory-picking interaction the web GUI host offers: the [browse backend](../directory-picker-browse/README.md) together with its browser half, as real Loader entries in the in-memory root tree. Both arrive as ordinary entries, so the surface is discovered exactly as a config row's would be and one row still swaps both faces. The mounted capability stays stable for the service lifetime, as the seam requires.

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

Compose this plugin instead of the backend pair when a composition should own the directory-flow rows itself. The chooser mounts the browse backend and its client surface as entries in the in-memory root tree — never persisted to a config file, because the root tree's `commit(change)` is a no-op.

### What you get

The mounted interaction arrives as an ordinary Loader entry: the backend registers `ctx.directoryPicker`, and its browser half is discovered by the client module table exactly as a config row's would be, so the seam's one-row-swaps-both-faces invariant holds. Unloading the chooser removes the entry, unloading both faces with it.

### Pinning an interaction

Pinning is not a config field here: compose the `-browse` row directly instead of this one — that is the seam's documented swap point. Mounting the chooser and a backend row together fails loud (duplicate `directoryPicker` service, duplicate client flow in the `single` holes).

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

### Design concept

The chooser is a mount: `apply` creates the backend and surface packages as real Loader entries in the in-memory root tree. The effect's disposer removes both entries and joins their fibers' teardown, so unloading returns only after both faces of the mounted interaction quiesced.

### Source map

| File | Role |
|---|---|
| [`src/index.ts`](src/index.ts) | Plugin entry: the backend and surface specifiers, `apply` mount and unmount |

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these when the chooser's contract is not enough: the seam definition first, then the interaction it mounts.

- [Directory-picker seam](../directory-picker/README.md) — the capability contract the chooser composes.
- [Directory-picker capability seam decision](../../../.agents/notes/archived/architecture/2026-07-28-directory-picker-capability-seam.md) — why backends differ in interaction shape.
- [Browse backend](../directory-picker-browse/README.md) — the interaction mounted for every client.

-----

<a id="model-experience"></a>
## Model Experience

None, as the GUI host's directory-selection chooser only mounts a backend row and registers nothing model-facing.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

These limits define what this composition does not offer. They are current package constraints, not a task backlog.

- **One interaction only** — the chooser mounts the in-app browser, which works for local and remote clients alike. A host-display chooser is a separate backend a composition mounts directly instead of this row.
- **Boot-time only** — one mount serves every client of the boot; per-client adaptivity would need a per-client capability and the wire advertisement the seam does not carry, and waits for a deployment that needs it.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>