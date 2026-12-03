---
kind: upgrade-guide
description: "下一版本移除 ACP 与 SDK 模板组合包、大部分可选实验性组合包、连接器组合包和按需 subagent 组合包，因此 profile 会删除这些选择。"
---
# 已移除的组合包从 profile 中退役

[English](guide.md) | 中文

## 变更

下一版本不再发布或随附以下组合包，v0.2.3-alpha.3 曾使它们可用：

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

列表包含每个已移除 profile 模板（`acp`、`sdk`、`sdk-minimal`）的应用程序组合包、插件管理器列出并标记为实验性的可选组合包、七个官方连接器组合包，以及两个按需 subagent 组合包。仍随附的两个实验性组合包是 `@agileclaw/dsh-experimental-session-search` 与 `@agileclaw/dsh-experimental-plugin-market-bundle`。`@agileclaw/dsh-im-bundle` 从未通过模板或列表提供；profile 通过 `agc plugin --profile <name> add` 显式安装它（`dsh plugin` 是同一命令的别名）。

profile 在 `$AGILECLAW_HOME/profiles/<name>/package.json` 的 `agileclaw.profile.bundles` 中保存选择。加载 profile 会删除每个已退役名称并重写清单，保留其他字段，且不打印任何内容。列表位于 [`RETIRED_BUNDLES`](../../../../packages/util/official-bundles/src/bundles.ts)。没有这次清理时，启动会打印 `skipping profile bundle ...`，配置 schema 诊断也会把该 profile 报告为损坏。

三个已退役模板没有替代组合包：迁移后的 `acp` 或 `sdk` profile 加载为 `[base]`，`sdk-minimal` 加载为 `[]`。`headless` profile 覆盖 SDK 组合包原先服务的脚本化运行；ACP 支持已移除。由于删除不打印任何内容，本指南是唯一提示：请显式检查这些 profile。

## 迁移

1. 由 dsh 创建的 profile 保存 `@deepseek-ai/...` 名称。按[包名迁移到 `@agileclaw`](../package-scope-rename/guide.zh.md)改写作用域；退役列表只匹配当前作用域。
2. 对于 `acp`、`sdk` 或 `sdk-minimal` profile，不要通过启动来完成迁移：模板组合包已不存在，profile 会加载为 `[base]`、`[base]` 或 `[]`。用受支持的模板重建，例如脚本化运行用 `agc --profile <name> --from-default-profile headless`，或删除该 profile；ACP 没有替代。若要保留已清空的 profile 供检查，请手动从 `agileclaw.profile.bundles` 删除退役名称。
3. 对其他受影响的 profile，用 `agc --profile <name>` 或日常启动命令启动一次。加载会删除所有已退役名称并重写 `agileclaw.profile.bundles`；由其他工具写入的 profile 目录必须自行删除这些名称。
4. 在 `$AGILECLAW_HOME/profiles/<name>/package.json` 中确认：上面任何名称都不再存在；除有意删除外，不留下 `agileclaw.profile.bundles` 为空的 profile；`acp` 或 `sdk` profile 仍列出 `@agileclaw/dsh-base` 之外的应用程序组合包，或已被替换；启动不再打印 `skipping profile bundle` 行。
