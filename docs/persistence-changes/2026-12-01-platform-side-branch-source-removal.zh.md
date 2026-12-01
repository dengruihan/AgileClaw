---
description: "记录持久化类型更改及其兼容性确认。"
kind: persistence-change
---

# 2026-12-01-platform-side-branch-source-removal

[English](2026-12-01-platform-side-branch-source-removal.md) | 中文

## 概述

移除已删除的平台旁支与外部子 agent 包所声明的消息来源变体：SSH、LSP、终端、PowerShell 与 Codex/Claude Code 集成不再贡献 source 类型，因此用户、开发者与转发消息只携带其余变体，来源兼容策略同时删除对应条目。

## 目录

- [声明](#declaration)
- [兼容性](#compatibility)
- [验证](#verification)
- [开发备注](#dev-note)

<a id="declaration"></a>
## 声明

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
## 兼容性

仅消失的是被删除的变体；其余每个 source 变体保留其判别标签与字段，因此既有 Session 日志仍可原样解码，新写日志也不会丢失数据。早于本次变更的读取器可以接受此处写入的日志，因为这些被删除的变体不会出现在其中。SESSION_FORMAT_VERSION 不变。

<a id="verification"></a>
## 验证

pnpm run verify-persistence-changes 针对当前 schema 历史通过；pnpm run build:check 与 pnpm run test:snapshot 覆盖其余变体的 source 解码。

<a id="dev-note"></a>
## 开发备注

无。
