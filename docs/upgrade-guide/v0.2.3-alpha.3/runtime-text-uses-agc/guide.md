---
kind: upgrade-guide
description: "Headless stderr diagnostics and the Web startup entry label now use the primary agc command name instead of the dsh alias; diagnostics written by services inside the Host process keep dsh for now."
---
# Headless and Web runtime text use the `agc` command name

English | [中文](guide.zh.md)

## Change

The headless app and the Web surface now name the primary command `agc` instead of its alias `dsh`. Headless runs write `agc:` where they previously wrote `dsh:`: the reasoning heading is `agc: reasoning:`, a failed turn is `agc: <code>: <message>`, and a direct-driver failure is `agc: <message>`. The Web surface publishes its entry as `agc web: <url>` instead of `dsh web: <url>`; its plain-HTTP warning, browser-open notice, browser-open failure diagnostic, and the unauthenticated-browser response now use `agc web` instead of `dsh web`. Help output and usage errors show `agc --profile ...` examples, and a freshly written profile root comment reads `# agc profile root`. One plugin-manager line moved with them: a failed diagnostic delivery logs `agc plugin-manager: operation diagnostic delivery failed`.

The prefix of the other diagnostics depends on which code writes the line. Lines the launcher writes already name `agc`, because the launcher passes its own command name: startup failures, profile lookup, profile bundles skipped during boot, and the plugin command's own failures and warnings. Lines that services inside the Host process write keep the `dsh:` prefix in this release: the plugin manager's own diagnostics, HMR, and the config editor; the plugin compatibility warning still names `dsh` in its text. A follow-up release completes that rename and updates this guide.

The command itself is unchanged. `dsh` remains installed as an alias of `agc` and behaves identically, but it now prints these `agc` strings because both names share one entry point. JSON run events, Session data, configuration keys, environment variables, package names, and profile ids are unchanged.

## Migration

1. Update the parsers for the changed surfaces: replace `^dsh:` with `^agc:` for headless stderr, for the lines the launcher writes, and for the plugin-manager failed-delivery line, and replace `dsh web: ` with `agc web: ` for the Web startup line. Keep matching `dsh:` for the lines that services inside the Host process write until the follow-up release completes that rename. A supervisor that must accept both commands needs only `^agc:` for these surfaces, because both names print it; matching either prefix is needed only while consuming the previous release's output.
2. Continue invoking `dsh` where an existing integration cannot change; it still works and still prints the `agc` prefix on these surfaces. Prefer `agc` for new scripts and service units.
3. Confirm both names resolve with `agc --version` and `dsh --version`, and confirm the usage text with `agc --profile headless --help`.
