# Agent Note: One `agc` launcher for application profiles

Status: implemented

English | [中文](2026-08-22-single-dsh-application-launcher.zh.md)

## Problem

AgileClaw application processes need one owner for composition, plugin resolution, environment discovery, shutdown, and user customization. A dedicated app bin with a complete `cordis.yml` creates a second lifecycle beside profile launch: plugins installed into a profile do not reach it, behavior drifts from `dsh-base`, and callers learn arbitrary process argv instead of the product's composition model.

The earlier Python SDK distributed a native executable through four platform wheels. Its packaged process used the same profile launcher while preserving the closed VFS dependency tree, native sidecars, and installed-wheel evidence.

## Decision

### Launch scope

Every supported Node application starts through the `agc` CLI and one named profile. The shipped profiles are `web` and `headless`, selected with `agc --profile <name>` or `agc <name>`. `plugin` names the management command; a profile with that name requires `--profile plugin`.

Vendor CLIs, build-only and test-only executables, and direct in-process plugin mounting are outside the application-launch inventory. A package app bin or root demo that launches a package entry is not an accepted extension point.

### Profile applications

`web` composes `@agileclaw/dsh-base` with `@agileclaw/dsh-web-app`, which adds the browser application; `headless` composes `@agileclaw/dsh-base` with `@agileclaw/dsh-headless`, which adds a one-shot runner with no server. Both adopt the base model, tools, persistence, settings, policy, and environment behavior; `web` uses the base credentials, authorization, and account rows, while `headless` disables those interactive rows and uses launch-time credentials for its one-shot run. The earlier `@agileclaw/dsh-sdk-app` and `@agileclaw/dsh-acp-app` bundles are no longer part of the installation, so no shipped profile starts an SDK or ACP protocol application; the [standalone sdk-minimal profile](../../archived/architecture/2026-08-24-standalone-sdk-minimal-profile.md) records that retired alternative.

The `dsh-base` bundle inserts the `hmr` row enabled when the launcher supplies `profileContext`, with `root: []`: profile configuration reloads, while source-module roots stay opt-in. `web` inherits that base row; the `headless` bundle disables the row for its one-shot run. A profile that needs source-module replacement configures the row's module roots before launch, and a composition without HMR applies changes on restart.

Full-profile model-visible tool and persistence defaults come from `dsh-base`, including its [default editor selection](../../../../packages/bundle/base/README.md). Runnable snapshots own the assembled application outputs.

### TypeScript SDK customization

The TypeScript SDK client runtime is not shipped in this repository; see the git history for its former client and launch contract.

### Python runtime

The Python SDK runtime is not shipped in this repository; see the git history for its former wheel and launcher contract.

### Enforcement

`verify-application-entrypoints` scans application/package manifests, executable sources, and root demo scripts. The allowlist classifies the `agc` product bin, vendor-excluded scope, and test support. An unclassified shebang, a new package bin, or a demo wrapper that bypasses `apps/cli/src/bin.ts` fails hygiene and the primary/static CI aggregates.

## Existing decisions and supersession

The [CLI reference](../../../../apps/cli/reference/README.md) documents shorthand for every profile; this note retains authority over application composition and lifecycle ownership.

This decision supersedes the application-launch and package-name facts in [profile plugin bundles](2026-08-05-profile-plugin-bundles.md). The archived [TypeScript SDK client and subagent backend](../../archived/feature/2026-07-27-typescript-sdk-and-sdk-subagent-backend.md), [remove the SDK project toolchain](../../archived/simplification/2026-08-11-remove-sdk-project-toolchain.md), and [single-file Python SDK runtime distribution](../../archived/architecture/2026-07-10-single-file-executable-sdk-runtime-distribution.md) notes record the former client, tooling, and native-packaging designs and are history, not current authority.

The archived [ACP automation-only protocol](../../archived/simplification/2026-07-23-acp-automation-only-protocol.md) note records the retired protocol's wire and interaction scope, and the archived [standalone sdk-minimal profile](../../archived/architecture/2026-08-24-standalone-sdk-minimal-profile.md) note records the former base-free SDK composition. The [adding-a-package cookbook](../../../../docs/cookbook/adding-a-package.md) owns role-based package names. This note retains launcher ownership, and no active note is fully superseded or eligible for archival.

## Alternatives considered

**Keep direct bins and state that profiles are preferred.** Rejected: documentation cannot make profiles own plugin installation, environment loading, shutdown, and tests while a supported executable bypasses them.

**Keep forwarding compatibility bins.** Rejected: a forwarding executable remains another public launch name and compatibility promise. The pre-release repository can move callers directly to profiles.

**Put caller-supplied complete Cordis trees behind profile wrappers.** Rejected: that centralizes argv without centralizing application composition. Full profiles use `dsh-base` plus thin app bundles so shared policy has one owner. A repository-owned, versioned standalone bundle is allowed only when an explicit roster is the product behavior, as [sdk-minimal](../../archived/architecture/2026-08-24-standalone-sdk-minimal-profile.md) records.

**Accept inline plugins or a complete `cordis.yml` in the TypeScript constructor.** Rejected: the SDK would become another package installer and application composer. Named profiles and patch files already provide persistent and per-launch customization through one resolution model.

**Resolve `agc` only from `PATH`.** Rejected: ordinary Node processes do not reliably inherit a project-local `.bin` path. A same-version package dependency provides a deterministic runtime.

**Enable source-module HMR in `dsh-base` and make unsafe profiles disable it.** Rejected: the shared base also underlies custom profiles, so an enabled default would make every new application remember to opt out of source-module replacement. The shipped base enables `hmr` only with `root: []`, which keeps configuration watches and makes source-module roots an explicit profile addition.

**Hot-reload protocol profiles.** Rejected: replacing a protocol server or its dependencies can invalidate pending frames and SDK-owned agents. Process restart is the adoption boundary for SDK and ACP configuration changes.

**Move the Python executable through profiles without a separate packaging proof.** Rejected: the native VFS closure, four platform wheels, profile assets, ripgrep and spawn-helper sidecars, and clean-install behavior require their own migration evidence.

## Verification

- Bundle configuration tests pin the `hmr` row's empty module roots in `dsh-base`; the HMR suite covers profile configuration watches and module reloads.
- Focused unit suites cover profile launch resolution, profile initialization, and config reload.
- The real-API configuration defaults file parallelism to four, and `DSH_E2E_MAX_WORKERS` overrides it; one profile e2e file can own several complete `agc` subprocess trees, so the bounded pool keeps that resource under control.
- `verify-application-entrypoints` includes invalid fixtures for package bins, executable sources, package-launching demo wrappers, and unclassified demos.

## Consequences

- A user changes an application's plugin composition through a named profile and ordered patches, using the same installation and resolution model as every other AgileClaw application.
- A profile receives configuration reloads through the base `hmr` row and opts into source-module replacement by adding module roots.
- `web` and `headless` share the base model, tools, persistence, and policy rows; `web` additionally runs the interactive credentials, authorization, and account rows that `headless` disables, and snapshots present the intentional assembled differences.
