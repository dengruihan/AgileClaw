---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-12-01-experimental-source-removal

English | [中文](2026-12-01-experimental-source-removal.zh.md)

## Summary

Removes the experimental capability sources: the CUA, hook-bridge, and Timeline packages are deleted, so a user message no longer carries their source variants, event roots owned only by hooks disappear, and the source compatibility policy drops their entries.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-12-01-experimental-source-removal
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-11-30-im-source-removal"
    after: "62f90c6556081ce2118cccc8907f87a34b911e9f668159b3d4b224b89ea3c1d8"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-30-im-source-removal"
    after: "9746ccef6ec8607764d2376d45e4f0ad56a26cbf5aaeecb2801b384a7955861c"
    decision: same-version
  - root: "event:hook/invoked"
    previous: "2026-09-11-initial"
    after: null
    decision: same-version
  - root: "event:hook/result"
    previous: "2026-09-11-initial"
    after: null
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-30-im-source-removal"
    after: "99adff93a216faec213b10a8a1616e4c037392258e458b3bb16a23e2cc0f8450"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-30-im-source-removal"
    after: "7e5a9bf90ee5285d494c14c37ae4ef39b995fdaa1b1b549ea9b95c06f967e696"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Only the removed variants disappear; every remaining source variant keeps its discriminator and fields, so existing Session logs still decode unchanged and no written log loses data. A reader that predates this change accepts a log written here because the removed variants never appear in it. SESSION_FORMAT_VERSION does not change.

<a id="verification"></a>
## Verification

pnpm run gen-persistence-catalog and pnpm run verify-persistence-changes pass against the current schema history; the full unit suite covers decoding of the remaining variants.

<a id="dev-note"></a>
## Dev Note

None.
