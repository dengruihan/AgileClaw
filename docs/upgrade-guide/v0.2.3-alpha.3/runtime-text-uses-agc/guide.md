---
kind: upgrade-guide
description: "Runtime diagnostics and the Web startup entry label now use the primary agc command name instead of the dsh alias."
---
# Runtime text uses the `agc` command name

English | [中文](guide.zh.md)

## Change

Diagnostics the program prints itself now name the primary command `agc` instead of its alias `dsh`. Headless runs write `agc:` where they previously wrote `dsh:`: the reasoning heading is `agc: reasoning:`, a failed turn is `agc: <code>: <message>`, and a direct-driver failure is `agc: <message>`. The Web surface publishes its entry as `agc web: <url>` instead of `dsh web: <url>`; its plain-HTTP warning, browser-open notice, startup audit label, and the unauthenticated-browser response use the same `agc web` wording. Help output and usage errors show `agc --profile ...` examples. A freshly written profile root comment reads `# agc profile root`.

The command itself is unchanged. `dsh` remains installed as an alias of `agc` and behaves identically, but it now prints these `agc` strings because both names share one entry point. JSON run events, Session data, configuration keys, environment variables, package names, and profile ids are unchanged.

## Migration

1. Match the new prefix in anything that parses diagnostics: replace `^dsh:` with `^agc:` and `dsh web: ` with `agc web: `. A supervisor that must accept output from both commands needs only `^agc:`, because both now print it. Matching either prefix is needed only while consuming the previous release's output.
2. Continue invoking `dsh` where an existing integration cannot change; it still works and still prints the `agc` prefix. Prefer `agc` for new scripts and service units.
3. Confirm the command name with `agc --version` and confirm the usage text with `agc --profile headless --help`.
