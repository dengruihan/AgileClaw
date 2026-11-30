---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-11-30-im-source-removal

English | [中文](2026-11-30-im-source-removal.zh.md)

## Summary

Removes the IM automation sources: the IM channel package is deleted, so a user or developer message no longer carries the IM-specific source variants it declared, and the source compatibility policy drops their entries.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-11-30-im-source-removal
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-11-30-sdk-source-removal"
    after: "450769713d196a095fbee8d31a6600dd202365de275ed059d46d63d429282fc5"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-30-sdk-source-removal"
    after: "b3c2d7684ca00889222318b6490bf9fe29e44297ac6372c451269fc1932a8090"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-30-sdk-source-removal"
    after: "3f48339ed417c8ef4017213d7e38d7c708ab3fb6f8dc387aaa0c95da7bffdbc8"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-30-sdk-source-removal"
    after: "5f631150c50f8a8d3cba5ce105e646972c884da295d5382f0fc6291c87a4ef13"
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
