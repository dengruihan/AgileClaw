---
description: "记录持久化类型更改及其兼容性确认。"
kind: persistence-change
---

# 2026-11-30-sdk-source-removal

[English](2026-11-30-sdk-source-removal.md) | 中文

## 概述

移除 SDK 服务端提示来源：JSON-RPC 服务端包已删除，因此 user 与 developer 消息不再携带它声明的 SDK 专用来源变体。

## 目录

- [声明](#declaration)
- [兼容性](#compatibility)
- [验证](#verification)
- [开发备注](#dev-note)

<a id="declaration"></a>
## 声明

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
## 兼容性

只有被移除的变体消失；其余来源变体保留各自的判别标记与字段，因此既有 Session 日志仍按原样解码，已写入的日志不丢失数据。先于本变更的读取器仍接受此处的日志，因为被移除的变体从不出现在其中。SESSION_FORMAT_VERSION 不变。

<a id="verification"></a>
## 验证

pnpm run verify-persistence-changes 对当前 schema 历史通过；pnpm run build:check 与 pnpm run test:snapshot 覆盖其余变体的来源解码。

<a id="dev-note"></a>
## 开发备注

无。
