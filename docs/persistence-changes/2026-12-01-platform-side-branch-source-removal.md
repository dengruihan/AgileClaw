---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-12-01-platform-side-branch-source-removal

English | [中文](2026-12-01-platform-side-branch-source-removal.zh.md)

## Summary

Removes the message-source variants declared by the deleted platform-side-branch and external-subagent packages: the SSH, LSP, terminal, PowerShell, and Codex/Claude Code integrations no longer contribute source kinds, so a user, developer, or forwarded message carries only the remaining variants and the source compatibility policy drops their entries.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-12-01-platform-side-branch-source-removal
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-12-01-experimental-source-removal"
    after: "333842210235501f86d755ba459af422c3a2fb32569558c3b61557a15b7ae187"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-12-01-experimental-source-removal"
    after: "9cc5f0f7cc297237fe53f5ab5eafd963ac6b5b6668376f45182e5ffd52c6bce1"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-12-01-experimental-source-removal"
    after: "d0f525055191234b623b7041c2acd4fc488054c99f6eaa5fb18f328e63a3fcd4"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-12-01-experimental-source-removal"
    after: "a0c04e1050f1a29b8393078f8c5b29c7cd9f72edc9c53efef81057e20f6a8270"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Only the removed variants disappear; every remaining source variant keeps its discriminator and fields, so existing Session logs still decode unchanged and no written log loses data. A reader that predates this change accepts a log written here because the removed variants never appear in it. SESSION_FORMAT_VERSION does not change.

<a id="verification"></a>
## Verification

pnpm run verify-persistence-changes passes against the current schema history, and pnpm run build:check plus pnpm run test:snapshot cover source decoding for the remaining variants.

<a id="dev-note"></a>
## Dev Note

None.
