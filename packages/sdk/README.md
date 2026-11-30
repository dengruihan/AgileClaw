---
description: "Package map for the SDK family: the newline-delimited JSON-RPC wire protocol shared by harness transports."
kind: "package-group"
---

# sdk/ — the out-of-process wire protocol

English | [中文](README.zh.md)

## Summary

This group holds the newline-delimited JSON-RPC wire protocol that harness transports speak across a process boundary. Its message types and line transport are shared by the Codex subagent transport, and the protocol package is the only member: the group defines no application, launches no subprocess, and creates no developer project.

## Table of Contents

- [Packages](#packages)
- [Related documentation](#related-documentation)
- [Dev Note](#dev-note)

-----

<a id="packages"></a>
## Packages

| Package | Role |
|---|---|
| [`protocol/`](protocol/README.md) | Wire protocol: the newline-delimited JSON-RPC transport and the named request, result, and notification types |

-----

<a id="related-documentation"></a>
## Related documentation

- [Codex subagent](../subagent/subagent-codex/README.md) — the harness transport that speaks this protocol across a process boundary.
- [Architecture](../../docs/architecture.md) — where the SDK packages sit in the package map.
- [SDK project toolchain removal](../../.agents/notes/archived/simplification/2026-08-11-remove-sdk-project-toolchain.md) — why this group never creates, configures, or builds developer projects.

<a id="dev-note"></a>
## Dev Note

None.
