---
kind: upgrade-guide
description: "The default workspace parent becomes <Documents>/agileclaw, and the primary command is agc with dsh kept as an alias."
---
# Default workspace parent and the `agc` command

English | [中文](guide.zh.md)

## Change

Two externally visible defaults changed together. The first-run workspace now lives under `<Documents>/agileclaw/default-workspace` instead of `<Documents>/deepseek-harness/default-workspace`, so a fresh install creates a different directory and does not pick up the previous one. The published command is `agc`: it boots profiles, manages plugins, and prints help exactly as before. `dsh` stays installed as an alias of the same entry point and behaves identically, including `--version`, `--help`, and every profile flag.

## Migration

1. Update scripts, service units, containers, and documentation that invoke `dsh` to invoke `agc`. Keep `dsh` only where a third-party integration cannot change yet; both names ship in the same package.
2. Keep an existing workspace by selecting it once from the Web UI; its absolute path is unchanged and registered workspaces still open. To keep the old first-run default for new machines, rename or move `<Documents>/deepseek-harness` to `<Documents>/agileclaw` before first launch, or create the workspace at the old path and select it.
3. Confirm the command name with `agc --version` and confirm both names share one version with `dsh --version`.
