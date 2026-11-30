---
description: "记录持久化类型更改及其兼容性确认。"
kind: persistence-change
---

# 2026-12-01-experimental-source-removal

[English](2026-12-01-experimental-source-removal.md) | 中文

## 概述

删除实验能力来源：CUA、hook 桥与 Timeline 包已删除，因此用户消息不再携带它们的来源变体，仅由 hooks 拥有的事件根消失，来源兼容策略也删除对应条目。

## 目录

- [声明](#declaration)
- [兼容性](#compatibility)
- [验证](#verification)
- [开发备注](#dev-note)

<a id="declaration"></a>
## 声明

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
## 兼容性

只移除消失的变体；其余来源变体保留各自的判别字段与字段，因此已有 Session 日志仍可原样解码，写入的日志不丢失数据。旧于本变更的读取方可以接受这里写出的日志，因为被删变体不会出现。SESSION_FORMAT_VERSION 不变。

<a id="verification"></a>
## 验证

pnpm run gen-persistence-catalog 与 pnpm run verify-persistence-changes 针对当前 schema 历史通过；完整单测覆盖其余变体的解码。

<a id="dev-note"></a>
## 开发备注

无。
