---
kind: upgrade-guide
description: "裁剪后的骨架移除了 ACP、SDK、连接器、按需与实验性组合包，因此 profile 会删除已退役的选择。"
---
# 已移除的组合包从 profile 中退役

[English](guide.md) | 中文

## 变更

v0.2.3-alpha.3 通过 profile 模板、可选与按需列表和连接器目录提供以下组合包；下一版本不再发布或随附其中任何一个：

```text
@agileclaw/dsh-acp-app
@agileclaw/dsh-sdk-app
@agileclaw/dsh-sdk-minimal
@agileclaw/dsh-cua-bundle
@agileclaw/dsh-cua-mcp
@agileclaw/dsh-timeline
@agileclaw/dsh-office-frame-forwarding-bundle
@agileclaw/dsh-experimental-ralph-bundle
@agileclaw/dsh-experimental-terminal-bundle
@agileclaw/dsh-experimental-badge-skill-bundle
@agileclaw/dsh-experimental-session-titles-bundle
@agileclaw/dsh-experimental-voice-input-bundle
@agileclaw/dsh-read-aloud-bundle
@agileclaw/dsh-experimental-cot-translation-bundle
@agileclaw/dsh-experimental-auto-review
@agileclaw/dsh-experimental-inspector-profile
@agileclaw/dsh-experimental-liveshare
@agileclaw/dsh-experimental-tool-worktree
@agileclaw/dsh-experimental-forge-bundle
@agileclaw/dsh-deepseek-chat-import
@agileclaw/dsh-client-ui-connectors
@agileclaw/dsh-im-bundle
@agileclaw/dsh-feishu
@agileclaw/dsh-wecom
@agileclaw/dsh-dingtalk
@agileclaw/dsh-tencent-meeting
@agileclaw/dsh-notion
@agileclaw/dsh-tencent-docs
@agileclaw/dsh-linear
@agileclaw/dsh-subagent-claude-code
@agileclaw/dsh-subagent-codex
```

profile 在 `agileclaw.profile.bundles` 中保存组合包选择。现在加载 profile 会删除每个已退役名称并重写 `package.json`，其余清单字段保持不变。列表位于 [`RETIRED_BUNDLES`](../../../../packages/util/official-bundles/src/bundles.ts)。没有这次清理时，启动会打印 `skipping profile bundle "<name>": ... cannot resolve profile bundle`，配置 schema 诊断也会把该 profile 报告为损坏。

## 迁移

1. 由 dsh 创建的 profile 仍保存 `@deepseek-ai/...` 名称。按[包名迁移到 `@agileclaw`](../package-scope-rename/guide.zh.md)改写作用域；退役列表只匹配当前作用域。
2. 用 `agc --profile <name>` 或该 profile 的日常启动命令把它启动一次。加载会删除所有已退役名称并重写 `agileclaw.profile.bundles`。由其他工具写入的 profile 目录必须自行删除这些名称。
3. 确认：`agileclaw.profile.bundles` 不再列出上面任何名称，且启动不再为该 profile 打印 `skipping profile bundle` 行。