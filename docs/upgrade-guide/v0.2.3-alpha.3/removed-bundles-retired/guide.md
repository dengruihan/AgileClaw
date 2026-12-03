---
kind: upgrade-guide
description: "The trimmed backbone removes the ACP, SDK, connector, on-demand, and experimental bundles, so profiles drop their retired selections."
---
# Removed bundles are retired from profiles

English | [中文](guide.zh.md)

## Change

v0.2.3-alpha.3 offered these bundle packages through its profile templates, optional and on-demand lists, and connector catalog; the next release publishes and ships none of them:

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

A profile stores its selection in `agileclaw.profile.bundles`. Loading a profile now removes every retired name and rewrites `package.json`, keeping the other manifest fields. The list lives in [`RETIRED_BUNDLES`](../../../../packages/util/official-bundles/src/bundles.ts). Without the removal, startup prints `skipping profile bundle "<name>": ... cannot resolve profile bundle`, and the config-schema diagnostics report the profile as broken.

## Migration

1. A profile created by dsh still stores `@deepseek-ai/...` names. Rewrite them to the `@agileclaw` scope as [Package names move to `@agileclaw`](../package-scope-rename/guide.md) describes; the retired list matches the current scope only.
2. Start each affected profile once with `agc --profile <name>` or its usual launch command. Loading drops every retired name and rewrites `agileclaw.profile.bundles`. A profile directory that another tool writes must remove the names itself.
3. Confirm: `agileclaw.profile.bundles` lists no name above, and startup prints no `skipping profile bundle` line for the profile.