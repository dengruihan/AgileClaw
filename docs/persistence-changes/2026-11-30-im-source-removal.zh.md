---
description: "记录持久化类型更改及其兼容性确认。"
kind: persistence-change
---

# 2026-11-30-im-source-removal

[English](2026-11-30-im-source-removal.md) | 中文

## 概述

移除 IM 自动化来源：IM 通道包已删除，因此 user 与 developer 消息不再携带它声明的 IM 专用来源变体，来源兼容策略也删除对应条目。

## 目录

- [声明](#declaration)
- [兼容性](#compatibility)
- [验证](#verification)
- [开发备注](#dev-note)

<a id="declaration"></a>
## 声明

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
## 兼容性

只有被移除的变体消失；其余来源变体保留各自的判别标记与字段，因此既有 Session 日志仍按原样解码，已写入的日志不丢失数据。先于本变更的读取器仍接受此处的日志，因为被移除的变体从不出现在其中。SESSION_FORMAT_VERSION 不变。

<a id="verification"></a>
## 验证

pnpm run verify-persistence-changes 对当前 schema 历史通过；pnpm run build:check 与 pnpm run test:snapshot 覆盖其余变体的来源解码。

<a id="dev-note"></a>
## 开发备注

无。
