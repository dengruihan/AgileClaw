---
description: "SDK 家族的包映射：harness 各传输跨进程共用的按换行分帧 JSON-RPC 协议。"
kind: "package-group"
---

# sdk/：进程外传输协议

[English](README.md) | 中文

## 概述

本组持有 harness 传输跨进程边界时使用的按换行分帧 JSON-RPC 协议。其消息类型与按行传输由 Codex subagent 传输共用，协议包是本组唯一的成员：本组不定义应用、不启动子进程，也不创建开发者项目。

## 目录

- [包](#packages)
- [相关文档](#related-documentation)
- [开发备注](#dev-note)

-----

<a id="packages"></a>
## 包

| 包 | 职责 |
|---|---|
| [`protocol/`](protocol/README.zh.md) | 线上协议：按换行分帧的 JSON-RPC 传输，以及具名的请求、结果与通知类型 |

-----

<a id="related-documentation"></a>
## 相关文档

- [Codex subagent](../subagent/subagent-codex/README.zh.md)——跨进程使用该协议的 harness 传输。
- [架构](../../docs/architecture.zh.md)——SDK 各包在包图中的位置。
- [SDK 项目工具链移除](../../.agents/notes/archived/simplification/2026-08-11-remove-sdk-project-toolchain.md)——本组为何从不创建、配置或构建开发者项目。

<a id="dev-note"></a>
## 开发备注

无。
