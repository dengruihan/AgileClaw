---
kind: upgrade-guide
description: "Every diagnostic the launcher and the Host print now uses the primary agc command name instead of the dsh alias, and the plugin compatibility warning names AgileClaw."
---
# Runtime text uses the `agc` command name

English | [中文](guide.zh.md)

## Change

Every diagnostic the launcher and the Host print now names `agc` instead of the alias `dsh`. Headless runs write `agc:`: the reasoning heading is `agc: reasoning:`, a failed turn is `agc: <code>: <message>`, and a direct-driver failure is `agc: <message>`. The launcher writes `agc:` for startup failures, an unknown profile, and skipped profile bundles; the plugin command writes it for its own failures and warnings; an invalid profile name reports `agc: invalid profile name "<name>"` from either command. The Web surface publishes `agc web: <url>`; its plain-HTTP warning, browser-open notice, browser-open failure diagnostic, and unauthenticated-browser response use `agc web`. Help output and usage errors show `agc --profile ...` examples.

Services inside the Host write `agc:` as well. Profile-bundle resolution reports `agc: cannot resolve profile bundle ... from the AgileClaw installation ...`; compatibility admission reports `agc: disabling profile plugin ...`; package operations report `agc:` lines for installation rejection, pnpm timeouts and cut-off output, stale run records, and profile initialization; a failed diagnostic delivery logs `agc plugin-manager: operation diagnostic delivery failed`; HMR and the config editor pass `agc` for reload and read failures. The plugin compatibility warning names AgileClaw and its runtime, keeps the plugin name, version, unmet requirements, and exemption status, and tells the user to retry the installation or restart `agc`. A fresh profile root comment reads `# agc profile root`, and its `cordis.patch.yml` header reads `# Your patch layer for this agc profile`.

This change alters text only. `dsh` remains installed as an alias of `agc` and behaves identically, but it now prints these `agc` strings. JSON run events, Session data, configuration keys, environment variables, manifest keys, and profile ids do not depend on the command name.

## Migration

1. Update every parser and log filter that matched `dsh:` to match `agc:`: headless stderr and the launcher's lines (some arrive as `Error: agc: ...`), profile-bundle resolution and compatibility denials, package-operation output, HMR and config-editor failures, and the invalid-profile-name line. Replace `dsh web: ` with `agc web: ` on the Web startup line. A supervisor needs only the `agc` forms; both prefixes matter only while consuming the previous release's output.
2. Update matchers for the plugin compatibility warning: it now says `incompatible with AgileClaw <version>`, names the AgileClaw runtime, and tells the user to retry the installation or restart `agc`. The plugin name, version, requirements, and exemption facts are unchanged.
3. Continue invoking `dsh` where an existing integration cannot change; it still works and still prints the `agc` prefix on these surfaces. Prefer `agc` for new scripts and service units.
4. Confirm both names resolve with `agc --version` and `dsh --version`, and confirm the usage text with `agc --profile headless --help`.
