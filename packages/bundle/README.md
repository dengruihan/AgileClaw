---
description: "Ready-made AgileClaw profile bundles for the shared core, browser GUI, and one-shot task surfaces."
kind: "package-group"
---

# bundle/ — profile plugin bundles

English | [中文](README.zh.md)

## Summary

This group maps the installable patch layers used by `agc --profile`. Each package declares `agileclaw.bundle.patch`; the launcher stacks those patch documents to assemble a named profile. The `web` and `headless` profiles build on `dsh-base`. Domain packages can declare additional layers outside this directory.

## Table of Contents

- [Packages](#packages)
- [Related documentation](#related-documentation)
- [Dev Note](#dev-note)

<a id="packages"></a>
## Packages

| Package | Role | ctx key |
|---|---|---|
| [`base`](base/README.md) | Shared core for base-backed profiles | — (patch only) |
| [`web-app`](web-app/README.md) | Browser application layer over base | mounts Web rows |
| [`headless`](headless/README.md) | One-shot command-line task application over base | `headless-runner` |

In-box bundles resolve from the AgileClaw installation; out-of-tree bundles install into a profile through `agc plugin --profile <name> add <package>`.

<a id="related-documentation"></a>
## Related documentation

- [AgileClaw app](../../apps/cli/README.md) — the `agc` command that starts a profile.
- [app-boot](../boot/app-boot/README.md) — how profiles are resolved, layered, and customized.
- [Profile plugin bundles note](../../.agents/notes/implemented/architecture/2026-08-05-profile-plugin-bundles.md) — the profile and bundle composition design.
- [Generated composition graph](../../apps/cli/composition.md) — the exact composition each shipped profile uses.

<a id="dev-note"></a>
## Dev Note

None.
