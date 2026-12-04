---
kind: upgrade-guide
description: "The next release removes the ACP and SDK template bundles, most optional experimental bundles, the connector bundles, and the on-demand subagent bundles, so profiles drop their selections."
---
# Removed bundles are retired from profiles

English | [中文](guide.zh.md)

## Change

The next release publishes and ships none of these packages, which v0.2.3-alpha.3 made available:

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

The list holds the removed templates' application bundles (`acp`, `sdk`, `sdk-minimal`), the optional bundles the installation shipped with the Experimental badge, the seven official connector bundles, and the two on-demand subagent bundles. Neither `@agileclaw/dsh-cua-mcp` nor `@agileclaw/dsh-experimental-tool-worktree` had a Plugins page card. Two experimental bundles remain: `@agileclaw/dsh-experimental-session-search` and `@agileclaw/dsh-experimental-plugin-market-bundle`. `@agileclaw/dsh-im-bundle` was never offered through a template or list; profiles installed it explicitly with `agc plugin --profile <name> add` (`dsh plugin` is the alias).

A profile stores its selection in `agileclaw.profile.bundles` in `$AGILECLAW_HOME/profiles/<name>/package.json`. Loading a profile removes every retired name and rewrites the manifest, keeping the other fields, and prints nothing. The list lives in [`RETIRED_BUNDLES`](../../../../packages/util/official-bundles/src/bundles.ts). Without the removal, startup prints `skipping profile bundle ...` and the config-schema diagnostics report the profile as broken.

The three retired templates have no replacement: a migrated `acp` or `sdk` profile loads as `[base]`, and `sdk-minimal` as `[]`. A hand-made `cua-mcp` profile with only `@agileclaw/dsh-cua-mcp` empties to `[]` too. The `headless` profile covers the scripted runs the SDK bundles served; ACP support is removed. Because removal prints nothing, this guide is the only notice: check those profiles explicitly.

## Migration

1. A profile created by dsh stores `@deepseek-ai/...` names. Rewrite them to the `@agileclaw` scope as [Package names move to `@agileclaw`](../package-scope-rename/guide.md) describes; the retired list matches the current scope only.
2. For an `acp`, `sdk`, or `sdk-minimal` profile, do not migrate by starting it: the retired template bundle is gone, and the profile loads as `[base]`, `[base]`, or `[]`. Recreate it with a supported template, for example `agc --profile <name> --from-default-profile headless` for scripted runs, or delete it; ACP has no replacement. `--from-default-profile` replaces the whole profile directory, `cordis.patch.yml` included.
3. For every other affected profile, start it once with `agc --profile <name>` or its usual launch command. Loading drops every retired name and rewrites `agileclaw.profile.bundles`; a profile directory that another tool writes must remove the names itself. A bundle installed into the profile keeps its `dependencies` entry: remove each retired name there with `agc plugin --profile <name> remove <package>` (`dsh plugin` is the alias), or delete it by hand.
4. Confirm in `$AGILECLAW_HOME/profiles/<name>/package.json`: `agileclaw.profile.bundles` lists no name above and is not empty unless you meant to delete the profile (`sdk-minimal` and a hand-made `cua-mcp` profile end at `[]`); `dependencies` lists no name above; an `acp` or `sdk` profile lists an application bundle beyond `@agileclaw/dsh-base` or was replaced; startup prints no `skipping profile bundle` line.
