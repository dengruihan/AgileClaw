---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-11-30-sdk-source-removal

English | [中文](2026-11-30-sdk-source-removal.zh.md)

## Summary

Removes the SDK server prompt source: the JSON-RPC server package is deleted, so a user or developer message no longer carries the SDK-specific source variant it declared.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-11-30-sdk-source-removal
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-11-24-todo-reminder-source"
    after: "ccba8e501b137ffa1df59690aa5ac03e41946373bbb3b429dbb40f4aad38b30c"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-24-todo-reminder-source"
    after: "1d1a3f0b4a41883a2b22379c4f7548e2ab320891ec3d601a89991b5494a6bf09"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-24-todo-reminder-source"
    after: "27ec68b76d761579d24e7b9b1aa98caf29997bcbd4762a838cd570aedbd0c932"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-24-todo-reminder-source"
    after: "bd668e658046d6ef4e9ba7da6cbee243dd2b09889ceb77831675f984d0f87703"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Only the removed variant disappears; every remaining source variant keeps its discriminator and fields, so existing Session logs still decode unchanged and no written log loses data. A reader that predates this change accepts a log written here because the removed variant never appears in it. SESSION_FORMAT_VERSION does not change.

<a id="verification"></a>
## Verification

pnpm run verify-persistence-changes passes against the current schema history, and pnpm run build:check plus pnpm run test:snapshot cover source decoding for the remaining variants.

<a id="dev-note"></a>
## Dev Note

None.
