# Vendored package rescope

English | [中文](rescope.zh.md)

The Cordis framework and its foundation libraries are vendored under [`vendor/`](../vendor/README.md) and published under the `@agileclaw` scope, because every harness package declares the framework as a peer dependency: publishing the harness publishes this layer with it, and under the upstream names that publication would squat them on the registry. This page is the name mapping; the decision and its consequences live in the [rescope Agent Note](../.agents/notes/archived/process/2026-08-10-vendor-package-rescope.md), and the upstream commits in [`vendor/README.md`](../vendor/README.md).

## Name mapping

| Directory | Upstream name | Published name | Upstream version | Role |
|---|---|---|---|---|
| `vendor/cordis/` | `cordis` | `@agileclaw/cordis` | 4.0.0-rc.12 | Framework core: `Context`, `Service`, `Fiber`, events |
| `vendor/cosmokit/` | `cosmokit` | `@agileclaw/cosmokit` | 1.8.1 | Shared utilities the framework and Schemastery build on |
| `vendor/schemastery/` | `schemastery` | `@agileclaw/schemastery` | 3.18.0 | Config schemas (`Schema`) behind every plugin's `Config` |
| `vendor/loader/` | `@cordisjs/plugin-loader` | `@agileclaw/cordis-plugin-loader` | 1.0.0-rc.8 | `cordis.yml` loading, plugin resolution, repository cache |
| `vendor/include/` | `@cordisjs/plugin-include` | `@agileclaw/cordis-plugin-include` | 1.1.1 | Config includes and patch overlays |
| `vendor/group/` | `@cordisjs/plugin-group` | `@agileclaw/cordis-plugin-group` | 1.0.0 | Nested plugin groups |
| `vendor/timer/` | `@cordisjs/plugin-timer` | `@agileclaw/cordis-plugin-timer` | 1.1.4 | Disposal-aware timers on `ctx` |
| `vendor/logger-console/` | `@cordisjs/plugin-logger-console` | `@agileclaw/cordis-plugin-logger-console` | 1.0.0 | Console logger exporter |
| `vendor/fetch-file/` | `@cordisjs/fetch-file` | `@agileclaw/cordis-fetch-file` | 1.0.3 | File URL resource fetching |
| `vendor/http/` | `@cordisjs/http` | `@agileclaw/cordis-plugin-http` | 1.6.0 | HTTP and WebSocket client |

Subpath exports keep their path: `@cordisjs/plugin-loader/repository` becomes `@agileclaw/cordis-plugin-loader/repository`.

## What the rename does not touch

- **Directory names and upstream source versions.** The table records the upstream version of each pinned source snapshot, so the manifest reads as an upstream snapshot; the vendored `package.json`'s own `version` field is the harness's released manifest version, which `pnpm run release:vendor` bumps and a re-sync restores to the upstream version.
- **Dependency ranges.** Renaming changes dependency keys without changing ranges. Workspace manifests use the `workspace:` protocol; [repository rules](../AGENTS.md#conventions) distinguish exact AgileClaw references from vendor/native tilde ranges.
- **The Loader's `cordis:` builtin prefix.** `cordis:include` and `cordis:group` are a protocol prefix, not a package name.
- **The `cordis.yml` configuration family**, including `*.cordis.yml`, `*.cordis.snapshot.yml`, and `cordis.patch.yml`.
- **Harness packages whose own names contain the word**, such as `@agileclaw/dsh-tool-bash`.
- **Upstream runtime identifiers**, such as Schemastery's `Symbol.for('schemastery')` and its `vendor:` metadata field.
- **Product identifiers.** Files in `GENERIC_SKIPS` keep preset IDs, event names, directory group names, and locale or input-source keys for the listed upstream name. Source imports, exports, module declarations and JSDoc import types still change in both directions, including in JavaScript/TypeScript fences. YAML plugin `name:` values also change. Other string uses of the listed name stay intact; other library names remain checked.
- **Rewrite fixtures.** `scripts/rescope-vendor.spec.ts` and `scripts/gen-third-party-notices.spec.ts` keep both package spellings as test data.
- **Prose outside `docs/`.** `vendor/*/README.md`, package READMEs, and Agent Notes keep the names they were written with; a bare `cordis` there can also be an agent-preset id or ordinary prose. Inside `docs/`, prose and Markdown fences follow the token rule except for the audited identifiers above.

## What your code has to change

| Site | Before | After |
|---|---|---|
| Module import | `import { Context } from 'cordis'` | `import { Context } from '@agileclaw/cordis'` |
| Typed-event merge | `declare module 'cordis'` | `declare module '@agileclaw/cordis'` |
| `cordis.yml` plugin entry | `name: '@cordisjs/plugin-include'` | `name: '@agileclaw/cordis-plugin-include'` |

## Applying, verifying, and reverting

[`scripts/rescope-vendor.ts`](../scripts/rescope-vendor.ts) owns the mapping above and performs the rename, so no reference is renamed by hand:

```sh
pnpm run rescope-vendor            # report what would change
pnpm run rescope-vendor --apply    # rewrite every reference
pnpm run rescope-vendor:check      # assert the post-state; runs in the hygiene gate
pnpm run rescope-vendor --apply --reverse   # return to the upstream names
```

Re-apply it after an upstream sync ([procedure](../vendor/README.md)), and follow it with the regeneration it prints: `pnpm install` for the lockfile, `pnpm run gen-third-party-notices`, and `pnpm run verify-translation-pairing --write` for the bilingual pairs it touched.
