# Keeping and discarding the dsh backbone

English | [中文](keep-discard.zh.md)

Status: v0.4 (2026-12-01). This document answers one question: of the separable units in this dsh copy, which enter AgileClaw, which are discarded outright, and which need the owner to decide. Section 5 fixes the deletion order and each step is executed as its own piece of work; steps ①②③ ran in M14, step ④ ran in M15, steps ⑤ and ⑥ ran in M16, and their execution status is at the end of this document.

Basis: [the product requirements document](../prd/PRD.md) (the PRD below) section 4 tiers, section 7 MVP roadmap, 8.1 decisions D1 to D7, and appendices A and B; the four reports under `docs/agileclaw/survey/`, of which section 5 of `community-plugin-scan-2026-11-30.txt` names the services and packages the compatibility layer must keep. The reference version is tag `dsh-v0.2.3-alpha.3`.

## Summary

The inventory covers every separable unit: 421 packages under `packages/**`, 17 under `vendor/**`, and 6 applications under `apps/**`, 444 units in total. Together they hold 762,193 lines of production code in 4,423 source files, excluding tests, fixtures, `lib/`, and `dist/`.

| Verdict | Units | Production LOC | Meaning |
|---|---|---|---|
| KEEP | 295 | 484,823 | Enters the AgileClaw backbone |
| DISCARD | 134 | 267,781 | Deleted from the new repository; restored from git history if ever needed |
| UNSURE | 15 | 9,589 | The owner decides; each row carries a recommended default |

Three conclusions are worth stating up front:

- Most of the KEEP set is required by the AG-37 compatibility contract and by kernel needs rather than by an individual Must feature: the ten Cordis services and seven Web-side packages named in PRD appendix B and in section 5 of the scan, the `dsh.*` manifest keys and `engines.dsh`, the `dsh` command and the `DSH_HOME` alias, keep the core and the Web console almost whole.
- The DISCARD set concentrates in three places: 72 of the 79 packages under `packages/experimental` (only the browser provider, Webhook, session search, side conversations, and the Discover index remain), all 9 packages under `packages/connector`, and all three desktop applications.
- One conflict with the PRD is resolved in the PRD's favor and recorded here: the mission wording says every Later-only capability is discarded, while section 4 of the PRD defines Later as "retained but not scheduled". Every Later capability that is already mounted in the default web profile and imported by kept package source (goals, plan mode, todos, teams, workflows, PTC) is therefore kept; appendix A records what removing the groups wholesale would take.

## The yardstick

| Rule | Criterion | Evidence |
|---|---|---|
| R1 | A Must feature depends on it (any Must row among AG-01 to AG-37) | PRD section 4 ID plus the importing units |
| R2 | A Should feature depends on it | PRD section 4 ID |
| R3 | The AG-37 contract requires it: service names, `dsh.*` manifest keys, `engines.dsh`, the `dsh` command, `DSH_HOME`, the `@deepseek-ai/*` runtime resolution entries, and the seams the adopted community plugins inject | PRD section 4 compatibility table and AG-37; section 5 of the scan |
| R4 | Kernel: imported by a kept package, or needed to boot, persist, and test the kept surface | The importer column of the full table |
| R5 | Serves only Later or Won't features and is separable (its own bundle or package, not mounted by the default profile) | PRD section 4 tiers and appendix A; the bundle tables |
| R6 | Evidence is thin or the choice is the owner's | Listed as UNSURE |

References come in two kinds that are handled differently. A **source import** either flips a discard candidate to KEEP or names the refactor; a **registry or patch entry** (`cordis.patch.yml`, the `official-bundles` tables, the `apps/web` end-to-end lists, the CLI profile names) is only a row to delete alongside the package. The importer column counts textual occurrences and therefore overstates: it includes tests, manifests, and comments.

## The full table

Verdicts are per package; the importer count is the number of units whose files mention the package name, outside the package itself. The grouping only orders the reading and does not affect any verdict.

### Apps and compositions (12 units: 5 KEEP, 4 DISCARD, 3 UNSURE)

| Unit | Directory | Prod LOC | Importers | Verdict | Basis |
|---|---|---|---|---|---|
| `dsh` | `apps/cli` | 1098 | 12 | KEEP | Launcher and home of the `dsh` alias command (AG-37(d), AG-01) |
| `dsh-desktop` | `apps/desktop` | 24475 | 2 | DISCARD | Desktop shell ruled out by D6 (D6, AG-12) |
| `dsh-desktop-host` | `apps/desktop-host` | 959 | 2 | DISCARD | Desktop host process (D6, AG-12) |
| `dsh-desktop-publisher` | `apps/desktop-publisher` | 2278 | 2 | DISCARD | Desktop release publishing (D6, AG-12) |
| `dsh-plugin-market-generator` | `apps/plugin-market-generator` | 1453 | 0 | UNSURE | Plugin index generator, needed only for our own index (AG-37) |
| `dsh-web-frontend` | `apps/web` | 914 | 2 | KEEP | Web console frontend shell (AG-11, AG-03) |
| `dsh-acp-app` | `packages/bundle/acp-app` | 48 | 4 | DISCARD | ACP composition goes with ACP (AG-34) |
| `dsh-base` | `packages/bundle/base` | 9 | 10 | KEEP | The default backbone composition (AG-11, AG-37) |
| `dsh-headless` | `packages/bundle/headless` | 978 | 6 | KEEP | The headless smoke profile (MVP-0) |
| `dsh-sdk-app` | `packages/bundle/sdk-app` | 62 | 5 | UNSURE | SDK composition follows the SDK decision (AG-34) |
| `dsh-sdk-minimal` | `packages/bundle/sdk-minimal` | 9 | 4 | UNSURE | Minimal SDK composition (AG-34) |
| `dsh-web-app` | `packages/bundle/web-app` | 428 | 11 | KEEP | Web console composition (AG-11) |

### Kernel and runtime (113 units: 100 KEEP, 10 DISCARD, 3 UNSURE)

| Unit | Directory | Prod LOC | Importers | Verdict | Basis |
|---|---|---|---|---|---|
| `dsh-app-boot` | `packages/boot/app-boot` | 5681 | 50 | KEEP | Manifest keys, engines gate, runtime resolution (AG-37(a,b,c,f)) |
| `dsh-cmdline` | `packages/boot/cmdline` | 239 | 13 | KEEP | Command-line parsing (AG-37(d)) |
| `dsh-config-editor` | `packages/boot/config-editor` | 291 | 12 | KEEP | Config read and write (AG-02) |
| `dsh-hmr` | `packages/boot/hmr` | 1747 | 14 | KEEP | Plugin hot-replace, needed while adapting community plugins (AG-37) |
| `dsh-plugin-manager` | `packages/boot/plugin-manager` | 4338 | 17 | KEEP | Plugin install and version exemptions (AG-37) |
| `dsh-plugin-market` | `packages/boot/plugin-market` | 2088 | 6 | KEEP | Plugin index reading (AG-37) |
| `dsh-command-compact` | `packages/compaction/command-compact` | 109 | 7 | KEEP | Compaction command (AG-13) |
| `dsh-compaction` | `packages/compaction/compaction` | 514 | 16 | KEEP | Compaction service definition (AG-13) |
| `dsh-compaction-basic` | `packages/compaction/compaction-basic` | 1806 | 8 | KEEP | Basic compaction implementation (AG-13) |
| `dsh-compaction-image-offload` | `packages/compaction/compaction-image-offload` | 197 | 9 | KEEP | Image offload (AG-13) |
| `dsh-compaction-tool-result-pruner` | `packages/compaction/compaction-tool-result-pruner` | 303 | 7 | KEEP | Tool-result pruning (AG-13) |
| `dsh-agent-instructions` | `packages/context/agent-instructions` | 2114 | 6 | KEEP | Workspace instruction injection (AG-16) |
| `dsh-file-reference` | `packages/context/file-reference` | 112 | 8 | KEEP | File reference service definition (AG-16) |
| `dsh-file-reference-local` | `packages/context/file-reference-local` | 523 | 4 | KEEP | Local file reference implementation (AG-16) |
| `dsh-harness-dev-context` | `packages/context/harness-dev-context` | 173 | 2 | DISCARD | Injects DeepSeek Harness checkout context (AG-03) |
| `dsh-session-reference` | `packages/context/session-reference` | 1012 | 6 | KEEP | Session reference (AG-13) |
| `dsh-time-context` | `packages/context/time-context` | 374 | 5 | KEEP | Time context (AG-11) |
| `dsh-tmux-context` | `packages/context/tmux-context` | 272 | 2 | DISCARD | tmux context, an operations side branch (AG-34) |
| `dsh-agent` | `packages/core/agent` | 1846 | 154 | KEEP | The `ctx.agents` service (AG-37) |
| `dsh-agent-default-model` | `packages/core/agent-default-model` | 113 | 8 | KEEP | The `ctx.agentDefaultModel` service (AG-37) |
| `dsh-agent-loop` | `packages/core/agent-loop` | 2145 | 74 | KEEP | The agent loop (AG-16) |
| `dsh-agent-tool-presentation` | `packages/core/agent-tool-presentation` | 54 | 3 | KEEP | Tool presentation metadata (AG-16) |
| `dsh-scope` | `packages/core/scope` | 486 | 47 | KEEP | Scope and lifecycle (AG-37) |
| `dsh-session` | `packages/core/session` | 3791 | 238 | KEEP | `ctx.sessions` and session events (AG-37) |
| `dsh-system-prompt` | `packages/core/system-prompt` | 1133 | 118 | KEEP | The `ctx.systemPrompt` service (AG-37) |
| `dsh-tool-registry-native` | `packages/core/tool-registry-native` | 20 | 73 | KEEP | Native `ctx.tools` registration (AG-37) |
| `dsh-tool-registry-ptc` | `packages/core/tool-registry-ptc` | 1745 | 31 | KEEP | Imported in source by 5 client packages and agent-tool-presentation (AG-16) |
| `dsh-tools` | `packages/core/tools` | 4468 | 109 | KEEP | Tool registration and execution (AG-37) |
| `dsh-session-log-export` | `packages/session-query/session-log-export` | 2022 | 5 | KEEP | Session export (AG-13) |
| `dsh-session-query` | `packages/session-query/session-query` | 2285 | 17 | KEEP | The `ctx.sessionQuery` service (AG-37) |
| `dsh-session-query-sqlite` | `packages/session-query/session-query-sqlite` | 1782 | 7 | KEEP | SQLite full-text search (AG-13) |
| `dsh-tool-session-list` | `packages/session-query/tool-session-list` | 223 | 1 | KEEP | Session list tool (AG-13) |
| `dsh-message-quotes` | `packages/session/message-quotes` | 227 | 4 | KEEP | Message quotes (AG-11) |
| `dsh-session-checkpoint-policy` | `packages/session/session-checkpoint-policy` | 83 | 13 | KEEP | Checkpoint policy (AG-13) |
| `dsh-session-format` | `packages/session/session-format` | 958 | 12 | KEEP | Session format and version (AG-13) |
| `dsh-session-format-catalog` | `packages/session/session-format-catalog` | 163 | 9 | KEEP | Format catalog (AG-13) |
| `dsh-session-format-v0-to-v1` | `packages/session/session-format-v0-to-v1` | 2892 | 5 | KEEP | Historical format migration (AG-13) |
| `dsh-session-format-v1-to-v2` | `packages/session/session-format-v1-to-v2` | 1269 | 4 | KEEP | Historical format migration (AG-13) |
| `dsh-session-format-v2-to-v3` | `packages/session/session-format-v2-to-v3` | 828 | 4 | KEEP | Historical format migration (AG-13) |
| `dsh-session-format-v3-to-v4` | `packages/session/session-format-v3-to-v4` | 1729 | 5 | KEEP | Historical format migration (AG-13) |
| `dsh-session-log-deepseek` | `packages/session/session-log-deepseek` | 417 | 6 | UNSURE | Uploads session logs to the official DeepSeek API (A12) |
| `dsh-session-persistence` | `packages/session/session-persistence` | 659 | 28 | KEEP | Persistence seam (AG-13) |
| `dsh-session-persistence-jsonl` | `packages/session/session-persistence-jsonl` | 5246 | 51 | KEEP | JSONL backend, the default (AG-13) |
| `dsh-session-persistence-sqlite` | `packages/session/session-persistence-sqlite` | 3814 | 5 | KEEP | SQLite backend that appendix B records as native (AG-13) |
| `dsh-session-projection` | `packages/session/session-projection` | 1031 | 154 | KEEP | Session projections (AG-13) |
| `dsh-session-projection-cache` | `packages/session/session-projection-cache` | 579 | 12 | KEEP | Projection cache (AG-13) |
| `dsh-session-stats` | `packages/session/session-stats` | 299 | 5 | KEEP | Session statistics (AG-25) |
| `dsh-session-telemetry` | `packages/session/session-telemetry` | 479 | 2 | UNSURE | Session telemetry (A12) |
| `dsh-session-telemetry-otel` | `packages/session/session-telemetry-otel` | 661 | 3 | UNSURE | OTel session telemetry (A12) |
| `dsh-session-title` | `packages/session/session-title` | 1025 | 19 | KEEP | Session titles (AG-13) |
| `dsh-session-title-first-prompt-llm` | `packages/session/session-title-first-prompt-llm` | 166 | 3 | KEEP | Title from the first prompt (AG-13) |
| `dsh-session-title-llm` | `packages/session/session-title-llm` | 291 | 4 | KEEP | Model-generated title (AG-13) |
| `dsh-session-turn-outline` | `packages/session/session-turn-outline` | 229 | 4 | KEEP | Turn outline (AG-11) |
| `dsh-tool-session-control` | `packages/session/tool-session-control` | 130 | 2 | KEEP | Session control tool (AG-14) |
| `dsh-working-directory` | `packages/session/working-directory` | 319 | 52 | KEEP | Session working directory (AG-11) |
| `dsh-shared-texture` | `packages/shared-texture/shared-texture` | 179 | 6 | KEEP | Host and client texture sharing (AG-21) |
| `dsh-storage` | `packages/storage/storage` | 364 | 20 | KEEP | Non-session storage seam (AG-13) |
| `dsh-storage-domain` | `packages/storage/storage-domain` | 910 | 18 | KEEP | Domain storage (AG-13) |
| `dsh-storage-json` | `packages/storage/storage-json` | 844 | 12 | KEEP | JSON storage backend (AG-13) |
| `dsh-storage-sqlite` | `packages/storage/storage-sqlite` | 516 | 1 | DISCARD | SQLite storage backend, not mounted (AG-13) |
| `dsh-agent-loop-testkit` | `packages/test-support/agent-loop-testkit` | 211 | 90 | KEEP | Test infrastructure (AG-16) |
| `dsh-client-test-runtime` | `packages/test-support/client-runtime` | 3309 | 86 | KEEP | Test infrastructure (AG-11) |
| `dsh-llm-mock-server` | `packages/test-support/llm-mock-server` | 1027 | 5 | KEEP | Test infrastructure (AG-04) |
| `dsh-llm-replay` | `packages/test-support/llm-replay` | 1212 | 6 | KEEP | Test infrastructure (AG-04) |
| `dsh-loader-smoke` | `packages/test-support/loader-smoke` | 375 | 21 | KEEP | Test infrastructure (AG-37) |
| `dsh-remote-mock` | `packages/test-support/remote-mock` | 935 | 17 | KEEP | Test infrastructure (AG-11) |
| `dsh-session-snapshot` | `packages/test-support/session-snapshot` | 4825 | 4 | KEEP | Test infrastructure (AG-13) |
| `dsh-tool-testkit` | `packages/test-support/tool-testkit` | 141 | 79 | KEEP | Test infrastructure (AG-16) |
| `dsh-typert-generator` | `packages/typert/generator` | 7602 | 1 | KEEP | RPC type-graph generator the build needs (AG-11) |
| `dsh-typert-loader` | `packages/typert/loader` | 507 | 2 | KEEP | Type-graph loading (AG-11) |
| `dsh-typert-protocol` | `packages/typert/protocol` | 1805 | 88 | KEEP | RPC protocol (AG-11) |
| `dsh-typert-registry` | `packages/typert/registry` | 980 | 26 | KEEP | RPC registry (AG-11) |
| `dsh-atomic-write` | `packages/util/atomic-write` | 293 | 14 | KEEP | Atomic writes (AG-13) |
| `dsh-brand` | `packages/util/brand` | 39 | 251 | KEEP | Branded types (AG-37) |
| `dsh-chunked-list` | `packages/util/chunked-list` | 58 | 2 | KEEP | Chunked list (AG-16) |
| `dsh-util-code-language` | `packages/util/code-language` | 233 | 3 | KEEP | Code language detection (AG-16) |
| `dsh-util-crypto` | `packages/util/crypto` | 41 | 19 | KEEP | Hashing helpers (AG-13) |
| `dsh-deque` | `packages/util/deque` | 131 | 9 | KEEP | Deque (AG-16) |
| `dsh-error` | `packages/util/error` | 22 | 44 | KEEP | Error types (AG-02) |
| `dsh-util-file-drag` | `packages/util/file-drag` | 76 | 6 | KEEP | Drag helpers (AG-22) |
| `dsh-home-paths` | `packages/util/home-paths` | 238 | 18 | KEEP | Home layout and `DSH_HOME` (AG-37(e)) |
| `dsh-http-proxy` | `packages/util/http-proxy` | 737 | 15 | KEEP | HTTP proxy (AG-04) |
| `dsh-launch-environment` | `packages/util/launch-environment` | 137 | 21 | KEEP | Launch environment (AG-01) |
| `dsh-lazy-require` | `packages/util/lazy-require` | 24 | 8 | KEEP | Lazy loading (AG-11) |
| `dsh-native-command` | `packages/util/native-command` | 1052 | 10 | KEEP | Native command invocation (AG-16) |
| `dsh-official-bundles` | `packages/util/official-bundles` | 308 | 11 | KEEP | Bundle names and template table (AG-37) |
| `dsh-output-retention` | `packages/util/output-retention` | 460 | 13 | KEEP | Output retention (AG-16) |
| `dsh-package-manifest` | `packages/util/package-manifest` | 185 | 27 | KEEP | Package manifest reading (AG-37) |
| `dsh-plugin-detail` | `packages/util/plugin-detail` | 485 | 4 | KEEP | Plugin detail normalization (AG-37) |
| `dsh-plugin-market-index` | `packages/util/plugin-market-index` | 535 | 4 | KEEP | Plugin index validation (AG-37) |
| `dsh-util-ripgrep` | `packages/util/ripgrep` | 109 | 3 | KEEP | ripgrep invocation (AG-16) |
| `dsh-util-text-search` | `packages/util/text-search` | 301 | 11 | KEEP | Text search (AG-13) |
| `dsh-util-time` | `packages/util/time` | 1708 | 8 | KEEP | Time and timing (AG-08) |
| `dsh-timeout` | `packages/util/timeout` | 212 | 48 | KEEP | Timeout helpers (AG-16) |
| `dsh-util-values` | `packages/util/values` | 975 | 114 | KEEP | Value helpers (AG-37) |
| `dsh-util-workspace-path` | `packages/util/workspace-path` | 232 | 20 | KEEP | Workspace paths (AG-11) |
| `cordis` | `vendor/cordis` | 2881 | 435 | KEEP | The plugin framework itself (AG-37) |
| `cosmokit` | `vendor/cosmokit` | 591 | 23 | KEEP | Utility library Cordis depends on (AG-37) |
| `cordis-element` | `vendor/element` | 434 | 2 | DISCARD | Used only by vendor/im (附录 B) |
| `cordis-fetch-file` | `vendor/fetch-file` | 105 | 2 | KEEP | File fetching used by the HTTP plugin (AG-16) |
| `cordis-plugin-group` | `vendor/group` | 3 | 6 | KEEP | The patch group row (AG-37) |
| `cordis-plugin-hmr` | `vendor/hmr` | 464 | 1 | DISCARD | Referenced by no kept package (AG-37) |
| `cordis-plugin-http` | `vendor/http` | 511 | 6 | KEEP | HTTP client plugin (AG-11) |
| `cordis-plugin-im-adapter-lark` | `vendor/im/adapter-lark` | 11149 | 2 | DISCARD | Lark adapter (附录 B) |
| `cordis-plugin-im-adapter-qq` | `vendor/im/adapter-qq` | 4531 | 2 | DISCARD | QQ adapter (附录 B) |
| `cordis-plugin-im-core` | `vendor/im/core` | 6774 | 7 | DISCARD | Rewritten Satori core (附录 B) |
| `satori-element` | `vendor/im/element` | 1279 | 5 | DISCARD | IM elements (附录 B) |
| `cordis-plugin-im-markdown` | `vendor/im/markdown` | 500 | 5 | DISCARD | IM Markdown (附录 B) |
| `cordis-plugin-include` | `vendor/include` | 1199 | 89 | KEEP | Config include (AG-37) |
| `cordis-plugin-loader` | `vendor/loader` | 1580 | 135 | KEEP | Plugin loader (AG-37) |
| `cordis-plugin-logger-console` | `vendor/logger-console` | 169 | 3 | KEEP | Console logging (AG-02) |
| `schemastery` | `vendor/schemastery` | 979 | 218 | KEEP | Config schemas (AG-37) |
| `cordis-plugin-timer` | `vendor/timer` | 153 | 18 | KEEP | Timer plugin (AG-08) |

### Models, credentials, settings (25 units: 24 KEEP, 1 DISCARD, 0 UNSURE)

| Unit | Directory | Prod LOC | Importers | Verdict | Basis |
|---|---|---|---|---|---|
| `dsh-deepseek-account` | `packages/account/deepseek-account` | 1575 | 17 | KEEP | DeepSeek sign-in as provider auth (AG-04) |
| `dsh-deepseek-auth` | `packages/account/deepseek-auth` | 372 | 24 | KEEP | Account token to request credentials (AG-04) |
| `dsh-authorization` | `packages/credentials/authorization` | 541 | 6 | KEEP | The `ctx.credentials` authorization flow (AG-37) |
| `dsh-credentials` | `packages/credentials/credentials` | 485 | 30 | KEEP | Credential references and records (AG-15) |
| `dsh-credentials-local` | `packages/credentials/credentials-local` | 930 | 15 | KEEP | env and `.env` provider (AG-15) |
| `dsh-anonymous-user-id` | `packages/identity/anonymous-user-id` | 100 | 5 | KEEP | Imported by llm-deepseek and subagent (AG-04) |
| `dsh-deepseek-llm-api-extensions` | `packages/llm/deepseek-llm-api-extensions` | 308 | 9 | KEEP | DeepSeek API extension fields (AG-04) |
| `dsh-llm` | `packages/llm/llm` | 4273 | 192 | KEEP | The `ctx.llm` service (AG-37) |
| `dsh-llm-deepseek` | `packages/llm/llm-deepseek` | 3861 | 23 | KEEP | The DeepSeek provider (AG-04) |
| `dsh-llm-deepseek-account` | `packages/llm/llm-deepseek-account` | 272 | 8 | KEEP | Account-authenticated DeepSeek provider (AG-04) |
| `dsh-llm-deepseek-api-key` | `packages/llm/llm-deepseek-api-key` | 198 | 20 | KEEP | API-key DeepSeek provider (AG-04) |
| `dsh-llm-pi-ai` | `packages/llm/llm-pi-ai` | 5230 | 8 | KEEP | pi-ai catalog and OpenAI-compatible endpoints (AG-04) |
| `dsh-llm-retry` | `packages/llm/llm-retry` | 334 | 11 | KEEP | Step-boundary retry (AG-04) |
| `dsh-plugin-package-inventory-deepseek` | `packages/llm/plugin-package-inventory-deepseek` | 233 | 6 | DISCARD | DeepSeek's own plugin catalog (AG-03) |
| `dsh-token-meter` | `packages/llm/token-meter` | 1627 | 20 | KEEP | Token and cost accounting (AG-25) |
| `dsh-mcp-account` | `packages/mcp/mcp-account` | 559 | 6 | KEEP | MCP account authorization (AG-20) |
| `dsh-mcp-client` | `packages/mcp/mcp-client` | 3630 | 12 | KEEP | MCP client, the only memory-route dependency (AG-19, AG-20) |
| `dsh-mcp-manager` | `packages/mcp/mcp-manager` | 872 | 12 | KEEP | MCP server management (AG-20) |
| `dsh-mcp-resources` | `packages/mcp/mcp-resources` | 224 | 10 | KEEP | MCP resources (AG-20) |
| `dsh-settings` | `packages/settings/settings` | 704 | 33 | KEEP | User settings seam (AG-04) |
| `dsh-tool-web` | `packages/web/tool-web` | 1139 | 7 | KEEP | Web tools (AG-16) |
| `dsh-web` | `packages/web/web` | 545 | 9 | KEEP | Web seam (AG-16) |
| `dsh-web-deepseek-api` | `packages/web/web-deepseek-api` | 943 | 3 | KEEP | DeepSeek search backend (AG-16) |
| `dsh-web-fetch-http` | `packages/web/web-fetch-http` | 601 | 3 | KEEP | HTTP fetch (AG-16) |
| `dsh-web-search-deepseek` | `packages/web/web-search-deepseek` | 740 | 2 | KEEP | Search implementation (AG-16) |

### Execution, sandbox, jobs (45 units: 28 KEEP, 17 DISCARD, 0 UNSURE)

| Unit | Directory | Prod LOC | Importers | Verdict | Basis |
|---|---|---|---|---|---|
| `dsh-fs` | `packages/fs/fs` | 685 | 40 | KEEP | Filesystem seam (AG-16) |
| `dsh-fs-local` | `packages/fs/fs-local` | 1424 | 50 | KEEP | Local implementation (AG-16) |
| `dsh-fs-observation-policy` | `packages/fs/fs-observation-policy` | 170 | 8 | KEEP | Read observation policy (AG-16) |
| `dsh-fs-patch` | `packages/fs/fs-patch` | 350 | 5 | KEEP | Patch-style writes (AG-16) |
| `dsh-fs-sandbox` | `packages/fs/fs-sandbox` | 278 | 15 | KEEP | Sandboxed file access (AG-15) |
| `dsh-tool-fs` | `packages/fs/tool-fs` | 2462 | 13 | KEEP | File tools (AG-16) |
| `dsh-tool-fs-search` | `packages/fs/tool-fs-search` | 1531 | 6 | KEEP | glob and grep (AG-16) |
| `dsh-tool-str-replace-editor` | `packages/fs/tool-str-replace-editor` | 537 | 4 | KEEP | Editor whose output the change record uses (AG-16) |
| `dsh-repeat-tool-reminder` | `packages/guard/repeat-tool-reminder` | 245 | 2 | KEEP | Repeat-call reminder (AG-16) |
| `dsh-tool-call-timeout-policy` | `packages/guard/timeout-policy` | 81 | 7 | KEEP | Tool timeout policy (AG-16) |
| `dsh-jobs` | `packages/jobs/jobs` | 722 | 14 | KEEP | Background job runtime that shell tools import (AG-16) |
| `dsh-jobs-local` | `packages/jobs/jobs-local` | 1055 | 12 | KEEP | Local job implementation (AG-16) |
| `dsh-tool-jobs` | `packages/jobs/tool-jobs` | 699 | 13 | KEEP | Job control tool (AG-16) |
| `dsh-lsp` | `packages/lsp/lsp` | 320 | 4 | DISCARD | LSP seam the product does not need (AG-16) |
| `dsh-lsp-stdio` | `packages/lsp/lsp-stdio` | 1757 | 3 | DISCARD | LSP stdio provider (AG-16) |
| `dsh-tool-lsp` | `packages/lsp/tool-lsp` | 439 | 1 | DISCARD | LSP tool (AG-16) |
| `dsh-ptc-runtime` | `packages/ptc-runtime/ptc-runtime` | 391 | 24 | KEEP | PTC service definition imported by 13 kept packages (AG-16) |
| `dsh-ptc-runtime-node` | `packages/ptc-runtime/ptc-runtime-node` | 4137 | 14 | KEEP | Provider paired with the PTC registry, kept together (AG-16) |
| `dsh-sandbox` | `packages/sandbox/sandbox` | 760 | 44 | KEEP | Sandbox service definition (AG-15) |
| `dsh-sandbox-local` | `packages/sandbox/sandbox-local` | 686 | 27 | KEEP | Local sandbox backend (AG-15) |
| `dsh-sandbox-policy` | `packages/sandbox/sandbox-policy` | 351 | 57 | KEEP | Permission preset policy (AG-15) |
| `dsh-sandbox-windows-acl` | `packages/sandbox/sandbox-windows-acl` | 2210 | 3 | DISCARD | Windows ACL backend while Windows is not a host (A2) |
| `dsh-bash-local` | `packages/shell/bash-local` | 404 | 11 | KEEP | Local bash (AG-16) |
| `dsh-bash-sandbox` | `packages/shell/bash-sandbox` | 206 | 7 | KEEP | Sandboxed bash (AG-15) |
| `dsh-pwsh-local` | `packages/shell/pwsh-local` | 528 | 8 | DISCARD | PowerShell while Windows is not a host (A2) |
| `dsh-pwsh-sandbox` | `packages/shell/pwsh-sandbox` | 320 | 5 | DISCARD | Sandboxed PowerShell (A2) |
| `dsh-shell` | `packages/shell/shell` | 377 | 18 | KEEP | Command execution seam (AG-16) |
| `dsh-shell-env` | `packages/shell/shell-env` | 255 | 9 | KEEP | Shell environment (AG-16) |
| `dsh-tool-bash` | `packages/shell/tool-bash` | 872 | 12 | KEEP | Bash tool (AG-16) |
| `dsh-tool-bash-persistent` | `packages/shell/tool-bash-persistent` | 488 | 4 | DISCARD | Persistent shell tool only in the minimal preset (AG-16) |
| `dsh-tool-pwsh` | `packages/shell/tool-pwsh` | 946 | 5 | DISCARD | PowerShell tool (A2) |
| `dsh-tool-pwsh-persistent` | `packages/shell/tool-pwsh-persistent` | 500 | 4 | DISCARD | Persistent PowerShell tool (A2) |
| `dsh-spill` | `packages/spill/spill` | 138 | 6 | KEEP | Spill storage seam (AG-16) |
| `dsh-spill-local` | `packages/spill/spill-local` | 727 | 6 | KEEP | Local spill implementation (AG-16) |
| `dsh-spill-policy` | `packages/spill/spill-policy` | 346 | 5 | KEEP | Tool-result spill policy (AG-16) |
| `dsh-fs-ssh` | `packages/ssh/fs-ssh` | 136 | 3 | DISCARD | SSH file access (A2) |
| `dsh-sandbox-ssh` | `packages/ssh/sandbox-ssh` | 33 | 3 | DISCARD | SSH sandbox (A2) |
| `dsh-ssh` | `packages/ssh/ssh` | 1533 | 5 | DISCARD | SSH connections the PRD does not need (A2) |
| `dsh-ssh-helper-runtime` | `packages/ssh/ssh-helper-runtime` | 39 | 1 | DISCARD | SSH helper runtime (A2) |
| `dsh-subprocess-ssh` | `packages/ssh/subprocess-ssh` | 345 | 3 | DISCARD | SSH subprocess (A2) |
| `dsh-subprocess` | `packages/subprocess/subprocess` | 591 | 57 | KEEP | Subprocess seam (AG-16) |
| `dsh-subprocess-local` | `packages/subprocess/subprocess-local` | 5171 | 58 | KEEP | Local subprocess (AG-16) |
| `dsh-win32-process` | `packages/subprocess/win32-process` | 1195 | 4 | DISCARD | Windows process tree while Windows is not a host (A2) |
| `dsh-terminal` | `packages/terminal/terminal` | 694 | 12 | DISCARD | PTY service serving only the minimal preset persistent shell (AG-16) |
| `dsh-terminal-bash` | `packages/terminal/terminal-bash` | 1369 | 7 | DISCARD | Bash backend for the PTY (AG-16) |

### Interaction and capabilities (57 units: 45 KEEP, 9 DISCARD, 3 UNSURE)

| Unit | Directory | Prod LOC | Importers | Verdict | Basis |
|---|---|---|---|---|---|
| `dsh-attachment` | `packages/attachment/attachment` | 717 | 41 | KEEP | Attachment identity and validation (AG-22) |
| `dsh-attachment-local` | `packages/attachment/attachment-local` | 1622 | 21 | KEEP | Content-addressed local storage (AG-22) |
| `dsh-browser-use` | `packages/browser-use/browser-use` | 65 | 5 | KEEP | Browser provider registration seam (AG-24) |
| `dsh-computer-use` | `packages/computer-use/computer-use` | 65 | 9 | DISCARD | Computer-use registration seam, Later (AG-30) |
| `dsh-deliverable-file-references` | `packages/deliverables/deliverable-file-references` | 31 | 3 | KEEP | Delivered file references (AG-22) |
| `dsh-tool-present` | `packages/deliverables/tool-present` | 127 | 8 | KEEP | File delivery tool (AG-22) |
| `dsh-workspace-changes` | `packages/deliverables/workspace-changes` | 1320 | 4 | KEEP | Recorded workspace changes (AG-22) |
| `dsh-office-kit` | `packages/document/office-kit` | 1922 | 8 | KEEP | Office rendering, conversion, recalculation (AG-21) |
| `dsh-tool-document` | `packages/document/tool-document` | 791 | 4 | KEEP | Document tools (AG-21) |
| `dsh-cordis-client-runner` | `packages/extensions/cordis-client-runner` | 11429 | 5 | KEEP | Client plugin runtime (AG-37) |
| `dsh-cordis-host-runner` | `packages/extensions/cordis-host-runner` | 16990 | 7 | KEEP | Host plugin runtime (AG-37) |
| `dsh-creation-recommendations` | `packages/extensions/creation-recommendations` | 558 | 4 | DISCARD | Creation recommendation service (AG-03) |
| `dsh-plugin-recommendations` | `packages/extensions/plugin-recommendations` | 468 | 5 | DISCARD | Plugin recommendation service (AG-03) |
| `dsh-tool-cordis` | `packages/extensions/tool-cordis` | 72 | 4 | DISCARD | Runtime introspection for plugin authors (AG-37) |
| `dsh-client-ui-cordis` | `packages/extensions/ui-cordis` | 2783 | 3 | DISCARD | Historical Cordis panels (AG-37) |
| `dsh-command-feedback` | `packages/feedback/command-feedback` | 197 | 11 | UNSURE | Command feedback uplink, follows the feedback decision (A12) |
| `dsh-message-feedback` | `packages/feedback/message-feedback` | 490 | 6 | UNSURE | Message feedback uplink, follows the feedback decision (A12) |
| `dsh-command-goal` | `packages/goal/command-goal` | 200 | 9 | KEEP | Goal command, Later yet already mounted (AG-27) |
| `dsh-goal` | `packages/goal/goal` | 1324 | 13 | KEEP | Goal state that schedule imports (AG-27) |
| `dsh-goal-round-driver` | `packages/goal/goal-round-driver` | 525 | 5 | KEEP | Goal round driver (AG-27) |
| `dsh-tool-goal` | `packages/goal/tool-goal` | 483 | 5 | KEEP | Goal tool (AG-27) |
| `dsh-action-cards` | `packages/interaction/action-cards` | 653 | 9 | KEEP | Action-card model for approvals and questions (AG-15) |
| `dsh-commands` | `packages/interaction/commands` | 734 | 28 | KEEP | Slash commands (AG-11) |
| `dsh-permission-presets` | `packages/interaction/permission-presets` | 641 | 15 | KEEP | Permission presets (AG-15, AG-37) |
| `dsh-tool-ask-user` | `packages/interaction/tool-ask-user` | 332 | 5 | KEEP | Ask-the-human tool (AG-15) |
| `dsh-user-approval` | `packages/interaction/user-approval` | 445 | 21 | KEEP | Approval request and answer (AG-15) |
| `dsh-user-questions` | `packages/interaction/user-questions` | 985 | 17 | KEEP | Question state (AG-15) |
| `dsh-plan-mode` | `packages/plan/plan-mode` | 617 | 11 | KEEP | Plan mode that commands import (AG-27) |
| `dsh-agent-preset` | `packages/preset/agent-preset` | 54 | 8 | KEEP | Preset mount row (AG-37) |
| `dsh-agent-preset-registry` | `packages/preset/agent-preset-registry` | 1096 | 27 | KEEP | The `ctx.agentPresets` service (AG-37) |
| `my-decoration` | `packages/preset/agent-preset/skills/dsh-doc/templates/decoration` | 24 | 0 | KEEP | Generic sample package template of a kept skill (AG-17); reclassified in M16 |
| `demo-mcp` | `packages/preset/agent-preset/skills/dsh-doc/templates/mcp` | 0 | 0 | KEEP | Generic sample package template of a kept skill (AG-17); reclassified in M16 |
| `dsh-persona` | `packages/preset/persona` | 67 | 5 | KEEP | Persona and tone injection (AG-03) |
| `dsh-schedule` | `packages/schedule/schedule` | 3806 | 13 | KEEP | Scheduling with seven timing kinds (AG-08) |
| `dsh-tool-schedule` | `packages/schedule/tool-schedule` | 492 | 6 | KEEP | Schedule tools (AG-08) |
| `dsh-skill` | `packages/skill/skill` | 902 | 23 | KEEP | Skill seam (AG-17) |
| `dsh-skill-filesystem` | `packages/skill/skill-filesystem` | 1064 | 10 | KEEP | SKILL.md loading and precedence (AG-17) |
| `dsh-skill-office` | `packages/skill/skill-office` | 139 | 4 | KEEP | Office skill package (AG-21) |
| `dsh-tool-skill` | `packages/skill/tool-skill` | 453 | 7 | KEEP | Skill tool (AG-17) |
| `dsh-tool-workspace-dependencies` | `packages/skill/tool-workspace-dependencies` | 388 | 5 | KEEP | Workspace dependency tool that skill-office imports (AG-21) |
| `dsh-subagent` | `packages/subagent/subagent` | 5539 | 42 | KEEP | Subagent seam (AG-14) |
| `dsh-subagent-acp` | `packages/subagent/subagent-acp` | 747 | 1 | DISCARD | ACP subagent (AG-34) |
| `dsh-subagent-claude-code` | `packages/subagent/subagent-claude-code` | 893 | 7 | DISCARD | Claude Code subagent, Later (AG-26) |
| `dsh-subagent-codex` | `packages/subagent/subagent-codex` | 1277 | 8 | DISCARD | Codex subagent, Later (AG-26) |
| `dsh-subagent-dsh-sdk` | `packages/subagent/subagent-dsh-sdk` | 561 | 1 | DISCARD | SDK subagent (AG-34) |
| `dsh-subagent-fork-in-process` | `packages/subagent/subagent-fork-in-process` | 83 | 7 | KEEP | In-process fork subagent, the default subagent provider (AG-14) |
| `dsh-subagent-spawn-in-process` | `packages/subagent/subagent-spawn-in-process` | 59 | 12 | KEEP | In-process spawn subagent (AG-14) |
| `dsh-tool-subagent` | `packages/subagent/tool-subagent` | 928 | 14 | KEEP | Subagent tool (AG-14) |
| `dsh-tool-subagent-control` | `packages/subagent/tool-subagent-control` | 388 | 7 | KEEP | Subagent control tool (AG-14) |
| `dsh-agent-team` | `packages/team/agent-team` | 1130 | 9 | KEEP | Team task board, Later yet already mounted (AG-26) |
| `dsh-tool-agent-team` | `packages/team/tool-agent-team` | 258 | 3 | KEEP | Team tool (AG-26) |
| `dsh-otel` | `packages/telemetry/otel` | 553 | 6 | UNSURE | OTel reporting channel, default-off but still a decision (A12) |
| `dsh-tool-todo` | `packages/todo/tool-todo` | 493 | 9 | KEEP | Todo tool that session-query and app-boot import (AG-27) |
| `dsh-tool-workflow` | `packages/workflow/tool-workflow` | 621 | 5 | KEEP | Workflow tool, Later yet already mounted (AG-26) |
| `dsh-workflow` | `packages/workflow/workflow` | 397 | 5 | KEEP | Workflow seam (AG-26) |
| `dsh-workflow-ptc` | `packages/workflow/workflow-ptc` | 1367 | 7 | KEEP | Workflow engine (AG-26) |
| `dsh-workspace` | `packages/workspace/workspace` | 1475 | 23 | KEEP | The `ctx.workspaceRegistry` service (AG-37) |

### Web console (100 units: 86 KEEP, 11 DISCARD, 3 UNSURE)

| Unit | Directory | Prod LOC | Importers | Verdict | Basis |
|---|---|---|---|---|---|
| `dsh-api-gateway` | `packages/api/gateway` | 5742 | 31 | KEEP | Client to Host RPC gateway (AG-11) |
| `dsh-api-job-controller` | `packages/api/job-controller` | 1004 | 4 | KEEP | Web API for background command jobs (AG-16) |
| `dsh-api-remote-access` | `packages/api/remote-access` | 1080 | 30 | KEEP | Remote access and owner token (AG-11) |
| `dsh-api-remotes` | `packages/api/remotes` | 486 | 63 | KEEP | Client remote-call table that plugin panels depend on (AG-11, AG-37) |
| `dsh-api-session-controller` | `packages/api/session-controller` | 9736 | 53 | KEEP | Session read/write and streaming API (AG-11, AG-13) |
| `dsh-api-settings-controller` | `packages/api/settings-controller` | 461 | 5 | KEEP | Settings write-back API (AG-04, AG-11) |
| `dsh-api-terminal-controller` | `packages/api/terminal-controller` | 2864 | 6 | DISCARD | Terminal panel API, while the panel is not kept (AG-16) |
| `dsh-api-workspace-controller` | `packages/api/workspace-controller` | 1970 | 19 | KEEP | Workspace and session-list API (AG-11, AG-13) |
| `dsh-api-workspace-files` | `packages/api/workspace-files` | 1721 | 13 | KEEP | Workspace file browsing and upload (AG-11, AG-22) |
| `dsh-client-config` | `packages/client/config` | 62 | 11 | KEEP | Client config table (AG-11) |
| `dsh-client-connection` | `packages/client/connection` | 2315 | 56 | KEEP | Host connection and reconnect (AG-11) |
| `dsh-client-file-upload` | `packages/client/file-upload` | 978 | 10 | KEEP | File upload (AG-22) |
| `dsh-client-hmr` | `packages/client/hmr` | 390 | 5 | KEEP | Client plugin hot-replace (AG-37) |
| `dsh-client-locale` | `packages/client/locale` | 1338 | 79 | KEEP | Copy dictionary and language switching (AG-03) |
| `dsh-client-modules` | `packages/client/modules` | 3892 | 17 | KEEP | Client plugin loader (AG-37) |
| `dsh-client-product-analytics` | `packages/client/product-analytics` | 498 | 15 | UNSURE | Product analytics uplink, default-off but still a decision (A12) |
| `dsh-client-remote-connection` | `packages/client/remote-connection` | 3735 | 3 | KEEP | Browser to Host remote connection (AG-11) |
| `dsh-client-resources` | `packages/client/resources` | 374 | 11 | KEEP | Static resources (AG-11) |
| `dsh-client-script-realm` | `packages/client/script-realm` | 146 | 4 | KEEP | Plugin script realm (AG-37) |
| `dsh-client-script-realm-iframe` | `packages/client/script-realm-iframe` | 192 | 3 | KEEP | Plugin script realm iframe (AG-37) |
| `dsh-client-shortcuts` | `packages/client/shortcuts` | 1262 | 20 | KEEP | Keyboard shortcuts (AG-11) |
| `dsh-client-store` | `packages/client/store` | 433 | 81 | KEEP | Client state store (AG-11) |
| `dsh-client-ui-account-notifications` | `packages/client/ui-account-notifications` | 596 | 2 | DISCARD | DeepSeek account notifications, no product feature (AG-04) |
| `dsh-client-ui-action-cards` | `packages/client/ui-action-cards` | 538 | 7 | KEEP | Approval and question cards (AG-15) |
| `dsh-client-ui-agent-preset` | `packages/client/ui-agent-preset` | 3271 | 4 | KEEP | Preset selector whose slot community plugins use (AG-37) |
| `dsh-client-ui-agent-team` | `packages/client/ui-agent-team` | 1204 | 3 | KEEP | Team panel, Later yet already mounted (AG-26) |
| `dsh-client-ui-approval` | `packages/client/ui-approval` | 851 | 5 | KEEP | Approval UI (AG-15) |
| `dsh-client-ui-attachment` | `packages/client/ui-attachment` | 1541 | 3 | KEEP | Attachment preview (AG-22) |
| `dsh-client-ui-brand-official` | `packages/client/ui-brand-official` | 481 | 4 | KEEP | Official brand surface and the redesign point (AG-03) |
| `dsh-client-ui-chat` | `packages/client/ui-chat` | 19635 | 28 | KEEP | Conversation input area (AG-11) |
| `dsh-client-ui-commands` | `packages/client/ui-commands` | 1995 | 10 | KEEP | Command palette (AG-11) |
| `dsh-client-ui-connector-account` | `packages/client/ui-connector-account` | 1020 | 13 | KEEP | MCP account authorization UI (AG-20) |
| `dsh-client-ui-context-menu` | `packages/client/ui-context-menu` | 864 | 20 | KEEP | Context menu (AG-11) |
| `dsh-client-ui-conversation` | `packages/client/ui-conversation` | 20806 | 52 | KEEP | Conversation body (AG-11, AG-13) |
| `dsh-client-ui-creation-recommendations` | `packages/client/ui-creation-recommendations` | 630 | 3 | DISCARD | DeepSeek creation recommendations (AG-03) |
| `dsh-client-ui-deliverables` | `packages/client/ui-deliverables` | 2796 | 6 | KEEP | Deliverable display (AG-22) |
| `dsh-client-ui-directory-picker-browse` | `packages/client/ui-directory-picker-browse` | 1752 | 5 | KEEP | Directory picker, browser implementation (AG-11) |
| `dsh-client-ui-directory-picker-native` | `packages/client/ui-directory-picker-native` | 124 | 3 | DISCARD | Native directory picker, desktop only (D6) |
| `dsh-client-ui-dockkit` | `packages/client/ui-dockkit` | 5467 | 12 | KEEP | Bottom-panel layout (AG-11) |
| `dsh-client-ui-entry-customization` | `packages/client/ui-entry-customization` | 261 | 2 | DISCARD | Plugin promotion entry, DeepSeek ecosystem content (AG-03) |
| `dsh-client-ui-file-actions` | `packages/client/ui-file-actions` | 427 | 4 | KEEP | File actions (AG-11) |
| `dsh-client-ui-file-drag` | `packages/client/ui-file-drag` | 277 | 6 | KEEP | Drag-and-drop upload (AG-22) |
| `dsh-client-ui-goal` | `packages/client/ui-goal` | 1036 | 2 | KEEP | Goal panel, Later yet already mounted (AG-27) |
| `dsh-client-ui-input-trigger` | `packages/client/ui-input-trigger` | 2135 | 12 | KEEP | Input triggers (AG-11) |
| `dsh-client-ui-jobs` | `packages/client/ui-jobs` | 1304 | 4 | KEEP | Job panel (AG-16) |
| `dsh-client-ui-layout` | `packages/client/ui-layout` | 1510 | 29 | KEEP | Overall layout (AG-11) |
| `dsh-client-ui-message-feedback` | `packages/client/ui-message-feedback` | 1335 | 3 | UNSURE | Message feedback entry, follows the feedback decision (A12) |
| `dsh-client-ui-model-selection` | `packages/client/ui-model-selection` | 2099 | 3 | KEEP | Model selector (AG-04) |
| `dsh-client-ui-open-in-app` | `packages/client/ui-open-in-app` | 1678 | 4 | DISCARD | Open in desktop app (D6) |
| `dsh-client-ui-permission-presets` | `packages/client/ui-permission-presets` | 1445 | 2 | KEEP | Permission preset UI (AG-15) |
| `dsh-client-ui-plan` | `packages/client/ui-plan` | 907 | 3 | KEEP | Plan-mode UI, Later yet already mounted (AG-27) |
| `dsh-client-ui-plugin-manager` | `packages/client/ui-plugin-manager` | 10566 | 20 | KEEP | Plugin manager page (AG-37) |
| `dsh-client-ui-plugin-market` | `packages/client/ui-plugin-market` | 2672 | 2 | KEEP | Discover index page (AG-37) |
| `dsh-client-ui-plugin-recommendations` | `packages/client/ui-plugin-recommendations` | 549 | 3 | DISCARD | Plugin recommendations, DeepSeek ecosystem content (AG-03) |
| `dsh-client-ui-primitives` | `packages/client/ui-primitives` | 19231 | 84 | KEEP | Primitive component library (AG-11) |
| `dsh-client-ui-reference` | `packages/client/ui-reference` | 874 | 3 | KEEP | Reference display (AG-11) |
| `dsh-client-ui-renderer` | `packages/client/ui-renderer` | 3285 | 88 | KEEP | Message renderer (AG-11) |
| `dsh-client-ui-responsive` | `packages/client/ui-responsive` | 80 | 12 | KEEP | Narrow-screen adaptation (AG-11) |
| `dsh-client-ui-schedule` | `packages/client/ui-schedule` | 10972 | 5 | KEEP | Schedule UI (AG-08) |
| `dsh-client-ui-secret-mask` | `packages/client/ui-secret-mask` | 975 | 2 | KEEP | Credential masking (AG-15) |
| `dsh-client-ui-session` | `packages/client/ui-session` | 677 | 45 | KEEP | Session list (AG-13) |
| `dsh-client-ui-session-panel` | `packages/client/ui-session-panel` | 2023 | 7 | KEEP | Session side panel (AG-11) |
| `dsh-client-ui-session-status` | `packages/client/ui-session-status` | 742 | 12 | KEEP | Session status bar (AG-11) |
| `dsh-client-ui-settings` | `packages/client/ui-settings` | 1119 | 27 | KEEP | Settings page and plugin config slot (AG-11, AG-37) |
| `dsh-client-ui-settings-account` | `packages/client/ui-settings-account` | 3856 | 5 | KEEP | Account settings (AG-04) |
| `dsh-client-ui-settings-agent-loop` | `packages/client/ui-settings-agent-loop` | 313 | 2 | KEEP | Agent loop settings (AG-11) |
| `dsh-client-ui-settings-general` | `packages/client/ui-settings-general` | 2990 | 5 | KEEP | General settings (AG-11) |
| `dsh-client-ui-settings-models` | `packages/client/ui-settings-models` | 8187 | 5 | KEEP | Model and provider settings (AG-04) |
| `dsh-client-ui-settings-session-log` | `packages/client/ui-settings-session-log` | 231 | 2 | KEEP | Session log settings (AG-02) |
| `dsh-client-ui-settings-shell` | `packages/client/ui-settings-shell` | 351 | 2 | KEEP | Shell settings (AG-16) |
| `dsh-client-ui-settings-subagent` | `packages/client/ui-settings-subagent` | 1596 | 2 | KEEP | Subagent settings (AG-14) |
| `dsh-client-ui-settings-web-search` | `packages/client/ui-settings-web-search` | 1615 | 2 | KEEP | Web search settings (AG-16) |
| `dsh-client-ui-shortcuts` | `packages/client/ui-shortcuts` | 1121 | 2 | KEEP | Shortcut reference (AG-11) |
| `dsh-client-ui-sidebar` | `packages/client/ui-sidebar` | 2235 | 15 | KEEP | Sidebar (AG-11, AG-13) |
| `dsh-client-ui-sidebar-browser` | `packages/client/ui-sidebar-browser` | 2062 | 7 | KEEP | Sidebar browser (AG-24) |
| `dsh-client-ui-sidebar-documentpreview` | `packages/client/ui-sidebar-documentpreview` | 7620 | 6 | KEEP | Document preview sidebar (AG-21) |
| `dsh-client-ui-sidebar-files` | `packages/client/ui-sidebar-files` | 4722 | 4 | KEEP | Files sidebar (AG-11) |
| `dsh-client-ui-sidebar-right` | `packages/client/ui-sidebar-right` | 5224 | 21 | KEEP | Right sidebar (AG-11) |
| `dsh-client-ui-sidebar-terminal` | `packages/client/ui-sidebar-terminal` | 1040 | 3 | DISCARD | Terminal sidebar, terminal is not in the PRD (AG-16) |
| `dsh-client-ui-skill` | `packages/client/ui-skill` | 789 | 2 | KEEP | Skill UI (AG-17) |
| `dsh-client-ui-slots` | `packages/client/ui-slots` | 2076 | 91 | KEEP | Client slot registration (AG-37) |
| `dsh-client-ui-subagent` | `packages/client/ui-subagent` | 2710 | 4 | KEEP | Subagent UI (AG-14) |
| `dsh-client-ui-theme` | `packages/client/ui-theme` | 3009 | 12 | KEEP | Theme (AG-03) |
| `dsh-client-ui-tool` | `packages/client/ui-tool` | 6512 | 12 | KEEP | Tool call cards (AG-16) |
| `dsh-client-ui-trajectory` | `packages/client/ui-trajectory` | 14270 | 6 | KEEP | Execution trajectory (AG-11) |
| `dsh-client-ui-user-questions` | `packages/client/ui-user-questions` | 3343 | 5 | KEEP | Question UI (AG-15) |
| `dsh-client-ui-workflow-run` | `packages/client/ui-workflow-run` | 1193 | 3 | KEEP | Workflow run UI, Later yet already mounted (AG-26) |
| `dsh-client-ui-workspace` | `packages/client/ui-workspace` | 8416 | 19 | KEEP | Workspace UI (AG-11) |
| `dsh-client-web` | `packages/client/web` | 1152 | 5 | KEEP | Client bootstrap (AG-11) |
| `dsh-host-authentication-desktop` | `packages/host/authentication-desktop` | 42 | 3 | DISCARD | Desktop authentication (D6) |
| `dsh-host-authentication-token` | `packages/host/authentication-token` | 629 | 6 | KEEP | Owner token authentication (AG-11) |
| `dsh-host-directory-picker` | `packages/host/directory-picker` | 154 | 6 | KEEP | Directory picker seam (AG-11) |
| `dsh-host-directory-picker-auto` | `packages/host/directory-picker-auto` | 217 | 2 | KEEP | Directory picker assembly (AG-11) |
| `dsh-host-directory-picker-browse` | `packages/host/directory-picker-browse` | 339 | 6 | KEEP | Server-side directory browsing (AG-11) |
| `dsh-host-directory-picker-native` | `packages/host/directory-picker-native` | 812 | 4 | DISCARD | Native directory picker (D6) |
| `dsh-host-frontend-static` | `packages/host/frontend-static` | 153 | 7 | KEEP | Frontend static file serving (AG-11) |
| `dsh-host-open-in-app` | `packages/host/open-in-app` | 1682 | 3 | DISCARD | Open in desktop app (D6) |
| `dsh-host-plugin-inventory` | `packages/host/plugin-inventory` | 198 | 5 | KEEP | Plugin inventory state (AG-37) |
| `dsh-host-product-telemetry-otel` | `packages/host/product-telemetry-otel` | 121 | 3 | UNSURE | Product telemetry export, default-off but still a decision (A12) |
| `dsh-host-webserver` | `packages/host/webserver` | 991 | 30 | KEEP | HTTP and WS server where health endpoints will live (AG-11, AG-02) |

### Experimental capabilities and connectors (88 units: 7 KEEP, 81 DISCARD, 0 UNSURE)

| Unit | Directory | Prod LOC | Importers | Verdict | Basis |
|---|---|---|---|---|---|
| `dsh-cli-account` | `packages/connector/cli-account` | 886 | 6 | DISCARD | Vendor CLI account, connector-only (附录 B) |
| `dsh-dingtalk` | `packages/connector/dingtalk` | 1006 | 5 | DISCARD | Official dws CLI tool, not a channel (附录 B, D2) |
| `dsh-feishu` | `packages/connector/feishu` | 981 | 5 | DISCARD | lark-cli tool, not a channel (附录 B, D3) |
| `dsh-linear` | `packages/connector/linear` | 234 | 4 | DISCARD | Linear connector (附录 B) |
| `dsh-notion` | `packages/connector/notion` | 232 | 4 | DISCARD | Notion connector (附录 B) |
| `dsh-tencent-docs` | `packages/connector/tencent-docs` | 235 | 4 | DISCARD | Tencent Docs connector (附录 B) |
| `dsh-tencent-meeting` | `packages/connector/tencent-meeting` | 663 | 5 | DISCARD | Tencent Meeting connector (附录 B) |
| `dsh-upstream-skills` | `packages/connector/upstream-skills` | 514 | 4 | DISCARD | Upstream skills shipped with connectors (附录 B) |
| `dsh-wecom` | `packages/connector/wecom` | 609 | 5 | DISCARD | WeCom connector (附录 B) |
| `dsh-experimental-api-speech-to-text` | `packages/experimental/api-speech-to-text` | 140 | 4 | DISCARD | Speech-to-text API, Later (AG-28) |
| `dsh-experimental-auto-review` | `packages/experimental/auto-review` | 876 | 5 | DISCARD | Auto-review bundle, no PRD feature (AG-16) |
| `dsh-experimental-badge-skill-bundle` | `packages/experimental/badge-skill-bundle` | 2 | 5 | DISCARD | Skill badge bundle (AG-17) |
| `dsh-experimental-browser-use-chrome-devtools-mcp` | `packages/experimental/browser-use-chrome-devtools-mcp` | 43 | 1 | DISCARD | A browser provider outside the chosen one (AG-24) |
| `dsh-experimental-browser-use-playwright-mcp` | `packages/experimental/browser-use-playwright-mcp` | 51 | 1 | KEEP | The PRD asks for one of three, and this is Playwright (AG-24) |
| `dsh-experimental-browser-use-runtime` | `packages/experimental/browser-use-runtime` | 502 | 4 | KEEP | Browser provider host (AG-24) |
| `dsh-experimental-browser-use-stagehand-native` | `packages/experimental/browser-use-stagehand-native` | 752 | 1 | DISCARD | A browser provider outside the chosen one (AG-24) |
| `dsh-experimental-claude-code-mods` | `packages/experimental/claude-code-mods` | 4209 | 3 | DISCARD | Claude Code compatibility work, Later (AG-26) |
| `dsh-experimental-client-ui-claude-code-mods` | `packages/experimental/client-ui-claude-code-mods` | 468 | 1 | DISCARD | Claude Code modification UI (AG-26) |
| `dsh-client-ui-connectors` | `packages/experimental/client-ui-connectors` | 3045 | 6 | DISCARD | Connector UI (附录 B) |
| `dsh-experimental-client-ui-cot-translation` | `packages/experimental/client-ui-cot-translation` | 783 | 3 | DISCARD | Chain-of-thought translation UI (AG-03) |
| `dsh-experimental-client-ui-forge` | `packages/experimental/client-ui-forge` | 34310 | 4 | DISCARD | Forge UI, no PRD feature (AG-16) |
| `dsh-client-ui-office-frame-forwarding` | `packages/experimental/client-ui-office-frame-forwarding` | 5245 | 2 | DISCARD | An alternative Office preview path (AG-21) |
| `dsh-client-ui-read-aloud` | `packages/experimental/client-ui-read-aloud` | 1230 | 2 | DISCARD | Read-aloud UI, Later (AG-28) |
| `dsh-client-ui-sidechat` | `packages/experimental/client-ui-sidechat` | 421 | 1 | KEEP | Side-conversation UI, MVP-9 (AG-14) |
| `dsh-experimental-client-ui-stats` | `packages/experimental/client-ui-stats` | 7522 | 3 | DISCARD | Inspector stats UI (AG-16) |
| `dsh-experimental-client-ui-voice-input` | `packages/experimental/client-ui-voice-input` | 2236 | 4 | DISCARD | Voice input UI, Later (AG-28) |
| `dsh-experimental-computer-use-cua-driver-mcp` | `packages/experimental/computer-use-cua-driver-mcp` | 72 | 1 | DISCARD | CUA driver, Later (AG-30) |
| `dsh-experimental-computer-use-cua-driver-native` | `packages/experimental/computer-use-cua-driver-native` | 183 | 1 | DISCARD | CUA native driver, Later (AG-30) |
| `dsh-experimental-cot-translation-bundle` | `packages/experimental/cot-translation-bundle` | 5 | 7 | DISCARD | Chain-of-thought translation bundle (AG-03) |
| `dsh-cua` | `packages/experimental/cua` | 4636 | 7 | DISCARD | Computer-use core, Later (AG-30) |
| `dsh-cua-bundle` | `packages/experimental/cua-bundle` | 2 | 8 | DISCARD | Computer-use bundle (AG-30) |
| `dsh-cua-macos` | `packages/experimental/cua-macos` | 857 | 4 | DISCARD | macOS computer use (AG-30) |
| `dsh-cua-mcp` | `packages/experimental/cua-mcp` | 586 | 4 | DISCARD | Computer-use MCP (AG-30) |
| `dsh-cua-windows` | `packages/experimental/cua-windows` | 783 | 5 | DISCARD | Windows computer use (AG-30) |
| `dsh-deepseek-chat-import` | `packages/experimental/deepseek-chat-import` | 3091 | 4 | DISCARD | Imports DeepSeek chat history (AG-03) |
| `dsh-environment` | `packages/experimental/environment` | 2160 | 4 | DISCARD | Environment service, no PRD feature (AG-07) |
| `dsh-environment-local` | `packages/experimental/environment-local` | 91 | 1 | DISCARD | Local environment implementation (AG-07) |
| `dsh-environment-ssh` | `packages/experimental/environment-ssh` | 670 | 2 | DISCARD | SSH environment implementation (AG-07) |
| `dsh-environment-ssh-config` | `packages/experimental/environment-ssh-config` | 379 | 1 | DISCARD | SSH environment configuration (AG-07) |
| `dsh-experimental-forge` | `packages/experimental/forge` | 2160 | 6 | DISCARD | Forge automation, no PRD feature (AG-16) |
| `dsh-experimental-forge-bundle` | `packages/experimental/forge-bundle` | 5 | 6 | DISCARD | Forge bundle (AG-16) |
| `dsh-experimental-forge-github` | `packages/experimental/forge-github` | 3574 | 4 | DISCARD | GitHub Forge implementation (AG-16) |
| `dsh-forge-gitlab` | `packages/experimental/forge-gitlab` | 3853 | 3 | DISCARD | GitLab Forge implementation (AG-16) |
| `dsh-experimental-forge-session` | `packages/experimental/forge-session` | 1354 | 6 | DISCARD | Forge session (AG-16) |
| `dsh-frame-forwarding` | `packages/experimental/frame-forwarding` | 2471 | 3 | DISCARD | Cross-process frame forwarding (AG-21) |
| `dsh-hook-protocol` | `packages/experimental/hook-protocol` | 759 | 3 | DISCARD | External hook protocol (AG-16) |
| `dsh-hooks-claude-code` | `packages/experimental/hooks-claude-code` | 492 | 2 | DISCARD | Claude Code hook compatibility (AG-16) |
| `dsh-hooks-codex` | `packages/experimental/hooks-codex` | 418 | 2 | DISCARD | Codex hook compatibility (AG-16) |
| `dsh-im` | `packages/experimental/im` | 6876 | 3 | DISCARD | Experimental IM channel that community plugins skip (附录 B) |
| `dsh-im-bundle` | `packages/experimental/im-bundle` | 2 | 1 | DISCARD | IM bundle (附录 B) |
| `dsh-im-session-commands` | `packages/experimental/im-session-commands` | 600 | 2 | DISCARD | IM session commands (附录 B) |
| `dsh-experimental-inspector` | `packages/experimental/inspector` | 16733 | 4 | DISCARD | Plugin inspector (AG-16) |
| `dsh-experimental-inspector-profile` | `packages/experimental/inspector-profile` | 3 | 5 | DISCARD | Inspector profile (AG-16) |
| `dsh-experimental-liveshare` | `packages/experimental/liveshare` | 21601 | 5 | DISCARD | Session sharing, Later (AG-29) |
| `dsh-experimental-liveshare-protocol` | `packages/experimental/liveshare-protocol` | 1197 | 2 | DISCARD | Sharing protocol (AG-29) |
| `dsh-llm-mock` | `packages/experimental/llm-mock` | 56 | 2 | DISCARD | Fake model for previews (AG-11) |
| `dsh-office-frame-forwarding-bundle` | `packages/experimental/office-frame-forwarding-bundle` | 2 | 5 | DISCARD | Frame forwarding bundle (AG-21) |
| `dsh-experimental-plugin-market-bundle` | `packages/experimental/plugin-market-bundle` | 5 | 4 | KEEP | Discover index bundle (AG-37) |
| `dsh-experimental-ralph-bundle` | `packages/experimental/ralph-bundle` | 2 | 5 | DISCARD | Ralph loop bundle (AG-16) |
| `dsh-read-aloud` | `packages/experimental/read-aloud` | 636 | 4 | DISCARD | Read aloud, Later (AG-28) |
| `dsh-read-aloud-bundle` | `packages/experimental/read-aloud-bundle` | 5 | 5 | DISCARD | Read-aloud bundle (AG-28) |
| `dsh-sandbox-policy-git` | `packages/experimental/sandbox-policy-git` | 221 | 2 | DISCARD | git sandbox policy for worktrees (AG-15) |
| `dsh-experimental-session-inspector` | `packages/experimental/session-inspector` | 3397 | 3 | DISCARD | Session inspector (AG-16) |
| `dsh-experimental-session-search` | `packages/experimental/session-search` | 2 | 6 | KEEP | Session search bundle (AG-13) |
| `dsh-session-title-all-prompts-llm` | `packages/experimental/session-title-all-prompts-llm` | 175 | 4 | DISCARD | An alternative title strategy (AG-13) |
| `dsh-experimental-session-titles-bundle` | `packages/experimental/session-titles-bundle` | 2 | 5 | DISCARD | Session titles bundle (AG-13) |
| `dsh-skill-badge` | `packages/experimental/skill-badge` | 60 | 3 | DISCARD | Skill badge (AG-17) |
| `dsh-experimental-speech-to-text` | `packages/experimental/speech-to-text` | 471 | 7 | DISCARD | Speech to text, Later (AG-28) |
| `dsh-speech-to-text-deepseek` | `packages/experimental/speech-to-text-deepseek` | 375 | 2 | DISCARD | DeepSeek speech to text (AG-28) |
| `dsh-experimental-speech-to-text-sensevoice` | `packages/experimental/speech-to-text-sensevoice` | 925 | 2 | DISCARD | SenseVoice transcription (AG-28) |
| `dsh-experimental-subagent-oar` | `packages/experimental/subagent-oar` | 471 | 1 | DISCARD | OAR subagent, Later (AG-26) |
| `dsh-experimental-terminal-bundle` | `packages/experimental/terminal-bundle` | 2 | 5 | DISCARD | Terminal bundle (AG-16) |
| `dsh-terminal-panel` | `packages/experimental/terminal-panel` | 755 | 2 | DISCARD | Terminal panel (AG-16) |
| `dsh-text-to-speech` | `packages/experimental/text-to-speech` | 340 | 5 | DISCARD | Text to speech, Later (AG-28) |
| `dsh-text-to-speech-deepseek` | `packages/experimental/text-to-speech-deepseek` | 340 | 2 | DISCARD | DeepSeek text to speech (AG-28) |
| `dsh-timeline` | `packages/experimental/timeline` | 10927 | 5 | DISCARD | Timeline view, no PRD feature (AG-11) |
| `dsh-tool-ralph` | `packages/experimental/tool-ralph` | 525 | 3 | DISCARD | Ralph tool (AG-16) |
| `dsh-tool-session-query` | `packages/experimental/tool-session-query` | 1414 | 4 | KEEP | Model-side session search tool (AG-13) |
| `dsh-experimental-tool-subagent-oar` | `packages/experimental/tool-subagent-oar` | 103 | 2 | DISCARD | OAR subagent tool (AG-26) |
| `dsh-tool-terminal` | `packages/experimental/tool-terminal` | 623 | 3 | DISCARD | Terminal tool (AG-16) |
| `dsh-experimental-tool-worktree` | `packages/experimental/tool-worktree` | 86 | 7 | DISCARD | Worktree tool (AG-16) |
| `dsh-experimental-translator` | `packages/experimental/translator` | 825 | 5 | DISCARD | Translation service (AG-03) |
| `dsh-experimental-voice-input-bundle` | `packages/experimental/voice-input-bundle` | 5 | 7 | DISCARD | Voice input bundle (AG-28) |
| `dsh-webhook` | `packages/experimental/webhook` | 457 | 4 | KEEP | External event entry (AG-09) |
| `dsh-webhook-github` | `packages/experimental/webhook-github` | 353 | 2 | DISCARD | A sample provider; AG-09 needs one source (AG-09) |
| `dsh-experimental-webworker-packer` | `packages/experimental/webworker-packer` | 1490 | 2 | DISCARD | Preview image packer (AG-11) |
| `dsh-experimental-webworker-runtime` | `packages/experimental/webworker-runtime` | 14905 | 3 | DISCARD | Preview runtime serving PR previews only (AG-11) |
| `dsh-experimental-worktree` | `packages/experimental/worktree` | 1445 | 5 | DISCARD | Parallel worktrees, no PRD feature (AG-16) |

### Automation interfaces (4 units: 0 KEEP, 1 DISCARD, 3 UNSURE)

| Unit | Directory | Prod LOC | Importers | Verdict | Basis |
|---|---|---|---|---|---|
| `dsh-acp` | `packages/acp/acp` | 1786 | 3 | DISCARD | ACP explicitly out of scope (AG-34) |
| `dsh-sdk-client` | `packages/sdk/client` | 1438 | 4 | UNSURE | JSON-RPC client (AG-34) |
| `dsh-sdk-protocol` | `packages/sdk/protocol` | 577 | 5 | UNSURE | SDK protocol (AG-34) |
| `dsh-sdk-jsonrpc-server` | `packages/sdk/server` | 1299 | 5 | UNSURE | JSON-RPC server (AG-34) |

## The UNSURE list

The 15 undecided units form three groups, each with one recommended default. Two non-package decisions share the same nature.

| Unit | Directory | What needs deciding | Recommended default |
|---|---|---|---|
| `dsh-plugin-market-generator` | `apps/plugin-market-generator` | Whether to keep a generator for our own plugin index; the PRD reuses plugin distribution but never says we publish an index | Discard. Restore it from git history when an index is wanted; 1,453 lines of standalone Node that never enters the runtime |
| `dsh-sdk-app` | `packages/bundle/sdk-app` | Whether the JSON-RPC SDK is a product capability; the PRD never lists the SDK, and AG-34 names only ACP | Discard. The headless profile already covers scripted runs, and MVP-0 accepts on it |
| `dsh-sdk-minimal` | `packages/bundle/sdk-minimal` | The same question for the base-free SDK composition | Discard, same reasoning |
| `dsh-sdk-client` | `packages/sdk/client` | SDK client | Discard, following the SDK decision |
| `dsh-sdk-protocol` | `packages/sdk/protocol` | SDK protocol definitions | Discard, following the SDK decision |
| `dsh-sdk-server` | `packages/sdk/server` | SDK server | Discard, following the SDK decision |
| `dsh-client-product-analytics` | `packages/client/product-analytics` | Whether product analytics dies with the code; A12 only requires it off | Keep the code, ship it off. Deleting it edits call sites in 13 client packages, which costs more than it saves |
| `dsh-product-telemetry-otel` | `packages/host/product-telemetry-otel` | The product telemetry export | Same: keep it, ship it off, cut the endpoint during branding |
| `dsh-otel` | `packages/telemetry/otel` | The OTel reporting channel | Same |
| `dsh-session-telemetry` | `packages/session/session-telemetry` | Session telemetry | Same |
| `dsh-session-telemetry-otel` | `packages/session/session-telemetry-otel` | The OTel implementation of session telemetry | Same |
| `dsh-session-log-deepseek` | `packages/session/session-log-deepseek` | Uploading session logs to the official DeepSeek API | Same, but branding must disable it rather than leave it off by accident |
| `dsh-message-feedback` | `packages/feedback/message-feedback` | Message feedback upload | Same: keep it, ship it off |
| `dsh-command-feedback` | `packages/feedback/command-feedback` | Command feedback upload | Same |
| `dsh-client-ui-message-feedback` | `packages/client/ui-message-feedback` | The feedback entry in the UI | Same |

| Non-package surface | Path | What needs deciding | Recommended default |
|---|---|---|---|
| Documentation site | `website/` (37 files) | Whether to keep projecting `docs/` through VitePress | Discard. Markdown in the repository is enough; restore the site from git history when wanted |
| Python SDK | `python/sdk`, `python/sdk-runtime` (70 files) | Whether it goes with the SDK | Discard, following the SDK decision |

## Dependency closure and deletion order

Of the 136 discarded units, 76 are referenced by name from at least one kept unit. Splitting those references by kind shows that almost all of them are registry edits rather than source edits:

| Reference kind | Discarded units involved | Handling | Representative location |
|---|---|---|---|
| Patch and registry rows | about 60 | Delete the row or entry | `packages/bundle/base/cordis.patch.yml` (101 rows), `web-app/cordis.patch.yml` (115 rows) and its 4 presets, `packages/util/official-bundles/src/bundles.ts` |
| Generated catalogs | about 20 | Regenerate | `packages/util/official-bundles/src/catalog.generated.ts`, `src/plugin-manager.ts` |
| End-to-end tests | about 40 | Delete with the package under test | `apps/web/tests/*.e2e.ts`, `apps/cli/tests/profiles/**` |
| Production source | 4 | Edit the code | `packages/api/remotes/src/client/index.ts` (the terminal panel and plugin recommendation entries), `apps/web/src/preview.ts` (the preview runtime) |
| Package manifests and unit tests | 6 | Drop the dependency and the cases | `sandbox-local` with `sandbox-windows-acl`, `subprocess-local` with `win32-process`, `llm-deepseek` with the official plugin catalog |

The order below is the deletion order. Each step is its own commit, and the repository must build after every one of them.

| Step | Units removed | Non-package edits in the same step | Gates |
|---|---|---|---|
| 1 Desktop shell | `apps/desktop`, `apps/desktop-host`, `apps/desktop-publisher`, `host/authentication-desktop`, `host/directory-picker-native`, `host/open-in-app`, `client/ui-directory-picker-native`, `client/ui-open-in-app` (8) | The 24 desktop scripts in `package.json`, the desktop workflows under `.github`, `apps/desktop/packaging`, website navigation, the desktop pages under `docs/user/guide` | `gen-tsconfig-paths` and `verify-tsconfig-paths`, `build`, `hygiene`, `doc-sync` |
| 2 Automation interfaces | `acp/acp`, `bundle/acp-app`, `subagent/subagent-acp`, `subagent/subagent-dsh-sdk`, the three SDK packages and both SDK bundles (4, plus the 5 UNSURE units and both Python packages) | The `acp`, `sdk`, and `sdk-minimal` templates in `official-bundles`; the profile name table in `apps/cli`; `snapshots/acp` and `snapshots/sdk`; `scripts/build-exe-for-python-sdk*`; the `python/` packaging and `pytest.ini` | As step 1, plus `test:snapshot` |
| 3 Connectors and IM | All 9 under `connector/*`, `experimental/im`, `im-bundle`, `im-session-commands`, `client-ui-connectors`, all 5 under `vendor/im/*`, `vendor/element` (19) | The `cli-account` and `upstream-skills` rows in the `base` patch; `CONNECTOR_BUNDLES` and the generated catalogs; `apps/web/tests/*-connection.e2e.ts` | As step 1 |
| 4 Experimental capabilities | `cua*`, `computer-use`, speech and read-aloud, `liveshare`, `forge*`, `inspector*`, `timeline`, `ralph`, `worktree`, `hooks-*`, `environment*`, `translator`, `read-aloud*`, `deepseek-chat-import`, `auto-review`, `badge-skill*`, `cot-translation*`, `client-ui-stats`, `frame-forwarding*`, `session-titles*`, `llm-mock`, `webworker-*` (71) | `OPTIONAL_BUNDLES`, `ON_DEMAND_BUNDLES`, and the generated catalogs; `apps/web/src/preview.ts` and `build:preview`; the slot catalog in `cordis-client-runner`; about 25 Web end-to-end files | As step 1 |
| 5 Platform side branches | All 5 under `ssh/*`, `subprocess/win32-process`, `sandbox/sandbox-windows-acl`, `shell/pwsh*` with `tool-pwsh*`, `terminal/*` with the terminal UI, `tool-bash-persistent`, `lsp/*`, `storage-sqlite`, `tmux-context`, `harness-dev-context` (25) | The pwsh, terminal, and persistent-shell rows in `base` and the presets; `scripts/build-exe-for-ssh-helper`, `check:windows-wine`, and the Windows workflows; the conditional branches in `subprocess-local` and `sandbox-local` | As step 1, plus `verify-no-bare-dispatcher` |
| 6 Recommendations and introspection | `creation-recommendations`, `plugin-recommendations`, `client/ui-creation-recommendations`, `client/ui-plugin-recommendations`, `client/ui-entry-customization`, `client/ui-account-notifications`, `tool-cordis`, `ui-cordis`, `plugin-package-inventory-deepseek` (9) | Two exports in `api/remotes`; `web-app` patch rows and generated catalogs; `base` registry rows | As step 1 |
| 7 Telemetry and feedback (optional) | The nine units of the third UNSURE group | Call sites in 13 client packages, the `base` and `web-app` rows, `api-remotes` | As step 1 |
| 8 Branding | No unit is deleted; the kept surface changes | See the branding inventory below | `doc-sync`, `test:docs`, `build`, `test:snapshot` |

After step 5, `dsh` no longer supports Windows or SSH execution, which matches PRD assumption A2. The cost is that those paths can only come back from git history, and because this project never syncs upstream, history is the only source (PRD 6.1).

## Non-package surfaces

Any group of units drags the places below with it. They are not packages, but missing one turns `build` or `hygiene` red.

| Location | Content | Handling |
|---|---|---|
| `pnpm-workspace.yaml` | Directory globs (`packages/*/*`, `apps/*`, `vendor/*`, and the rest) | Glob deletions take effect automatically; drop `minimumReleaseAgeExclude` entries whose only consumer was deleted. Step 4 dropped the seven `@trycua/cua-driver*@0.28.0` pins and `@browserbasehq/stagehand@4.4.0` |
| `pnpm-lock.yaml` | The dependency closure | Regenerate with `pnpm install` after each step |
| `tsconfig.base.json` | About 500 generated package aliases | Regenerate with `gen-tsconfig-paths`; `verify-tsconfig-paths` guards it |
| `packages/bundle/*` and presets | 101 rows in `base`, 115 in `web-app`, 4 presets | Delete the affected rows |
| `packages/util/official-bundles` | 5 templates, 4 bundle tables, 2 generated catalogs | Delete entries and regenerate |
| `apps/cli` | Profile name table, command table, `bin` | Delete entries |
| `.github/workflows` | 36 workflows, including Windows, desktop, Python SDK, and release | Delete the workflows and their matrix entries |
| `scripts/` | 513 files: build, release, guards, generators | Delete the generators and guards with their units; `release/families.ts` shrinks through its directory globs |
| `lefthook.yml`, `Makefile` | Local hooks and common commands | Delete entries that point at removed targets |
| `snapshots/` | 1,472 files under `session`, 447 under `web`, 325 under `sdk`, 66 under `acp` | Keep `session` and `web`; `acp` and `sdk` go with step 2 |
| `benchmarks/` | 10 performance suites, 53 files | Keep; they cover kept packages |
| `native/` | The `system` native addon, 79 files | Keep; the sandbox and the SQLite backend depend on it |
| `docs/` and `.agents/notes/` | 1,485 and 4,384 files | Prune with each step; a deleted package takes its README and subsystem page with it, and `doc-sync` names what is stale |

## Branding inventory

The branding work on the kept surface, for the next step to size: the count covers non-test source and manifests inside kept units.

| Category | Count | Representative location | AG-37 requirement |
|---|---|---|---|
| `@deepseek-ai/*` scope references | 2,563 files, 7,112 occurrences | Imports and manifests across every kept package | (f) keep `@deepseek-ai/dsh-*` and `@deepseek-ai/cordis` alias entries in runtime resolution |
| Package names | All 293 kept packages are `@deepseek-ai/dsh-*`; 8 carry `deepseek` in the short name | `packages/account/deepseek-*`, `packages/llm/*deepseek*`, `packages/web/*deepseek*` | Names may change; the alias entries keep the old ones resolvable |
| `dsh.*` manifest keys | 110 `package.json` files | Bundle and plugin manifests | (b) read both `dsh.*` and `agileclaw.*` |
| `DSH_HOME` | 67 occurrences in kept source; 505 files and 1,303 occurrences repository-wide | `packages/util/home-paths` | (e) keep `DSH_HOME` as an alias of the new home variable |
| `engines.dsh` | No manifest in the repository declares it; 86 files carry 219 documentation examples | `docs/user/develop/basic/publish.md` | (c) read both `engines.dsh` and `engines.agileclaw` |
| The `agc` command | `bin.agc` in `apps/cli`, with `bin.dsh` as its alias | `apps/cli/package.json` | (d) primary `agc`; keep `dsh` as an alias |
| Product copy | 146 occurrences of `DeepSeek Harness` in kept source; 86 locale files with 142 occurrences of `DeepSeek` | `packages/client/ui-brand-official`, every package's `locale/*.json` | No requirement; all of it changes |
| Home directory and install location | The default directory is `.dsh` | `packages/util/home-paths` | (e) the new directory is `~/.agileclaw` with the old name kept as an alias |
| Icons and visual assets | `client/ui-brand-official` (481 lines) and `apps/web/public` | Console brand surfaces | No requirement; all of it changes |

## Top risks

1. Compatibility part (f) is unverified: whether the module resolution aliases or the pnpm overrides hold on a real machine only shows up when a community plugin is installed (section 4 of the PRD records this, with a one-line patch as the fallback).
2. Keeping the Later capability groups (appendix A) works against the smallest possible backbone: removing them wholesale edits six kept packages and belongs to a second phase.
3. Step 5 gives up Windows and SSH execution permanently; this project never syncs upstream, so git history is the only way back.
4. Skipping a step desynchronizes generators and registries (`tsconfig` aliases, bundle catalogs, the CLI tables) and turns `build:check` red; run the full gate set at every step.
5. Keeping the telemetry and feedback code leaves DeepSeek endpoint strings in place; branding has to verify each one and ship it off (A12).
6. The importer column is an upper bound that means "this package name appears in the unit", not "this unit depends on it at runtime"; use it to order the reading, and trust `pnpm run verify-package-dependencies` and the build before acting.

## Appendix A: Later capabilities that stay

The five groups below are Later in the PRD, but they are mounted in the default web profile and imported by kept package source, so removing them means editing code rather than deleting rows. This document keeps them and defers any wholesale removal to a second phase:

| Capability group | Units | Imported by | What wholesale removal would touch |
|---|---|---|---|
| Goals (AG-27) | 4 | `schedule`, `client-ui-conversation`, `api-remotes`, `web-frontend` | 5 source files and rows in `base` and the presets |
| Plan mode (AG-27) | 1 | `commands`, `client-ui-commands`, `client-ui-conversation`, `web-app` | 4 source files |
| Todos (AG-27) | 1 | `session-query`, `app-boot`, `api-session-controller`, `client-ui-conversation` | 4 source files |
| Teams (AG-26) | 2 | `tool-subagent-control`, `api-remotes`, `web-frontend` | 3 source files |
| Workflow and PTC (AG-26) | 5 | `tool-workflow`, `client-ui-workflow-run`, `agent-tool-presentation`, 5 client packages | 7 source files |

## Note on method

- Units: `git ls-files` enumerated `packages/*/*/package.json`, `vendor/**`, and `apps/*/package.json`, excluding test fixtures.
- Production lines: lines of `.ts/.tsx/.js/.mjs/.css` under each unit, excluding `tests/`, `fixtures/`, `*.spec.*`, `*.d.ts`, `lib/`, and `dist/`.
- Importers: the units, other than the package itself, whose `.ts/.tsx/.js/.json/.yml` files contain the package name.
- Bundle membership: package names registered in `packages/bundle/*/cordis.patch.yml`, `web-app/presets/*.patch.yml`, and `official-bundles/src/bundles.ts`.
- Read-only round: nothing was deleted, and `git status --porcelain` was empty.
## Execution status (M14)

Steps ①②③ of Deletion order and closure ran on 2026-11-30 on branch `feat/trim-a-remove-desktop-shell-automation-i`, one commit per step. Every step ended with `pnpm install`, `build:artifacts`, `build:check`, `lint`, `hygiene`, and `doc-sync` run; the repository built at every commit.

| Step | Commit | Units | Production lines | Gates |
|---|---|---|---|---|
| ① Desktop shell | `chore(trim): remove desktop shell` | 8 | 32,050 | all passed except the pre-existing vendor-rescope residue below |
| ② Automation interfaces | `chore(trim): remove automation interfaces` | 9 package/app units, plus `python/` and `website/` | 7,403 package lines; both trees deleted whole | all passed; `test:snapshot` passed except the sandboxed PTC replays below |
| ③ Connectors and IM | `chore(trim): remove connectors and IM stack` | 19 | 40,550 | all passed except the same pre-existing vendor-rescope residue |

### Step ①: desktop shell (`chore(trim): remove desktop shell`)

| Unit | Directory | Production lines |
|---|---|---|
| `dsh-desktop` | `apps/desktop` | 24,475 |
| `dsh-desktop-host` | `apps/desktop-host` | 959 |
| `dsh-desktop-publisher` | `apps/desktop-publisher` | 2,278 |
| `dsh-host-authentication-desktop` | `packages/host/authentication-desktop` | 42 |
| `dsh-host-directory-picker-native` | `packages/host/directory-picker-native` | 812 |
| `dsh-host-open-in-app` | `packages/host/open-in-app` | 1,682 |
| `dsh-client-ui-directory-picker-native` | `packages/client/ui-directory-picker-native` | 124 |
| `dsh-client-ui-open-in-app` | `packages/client/ui-open-in-app` | 1,678 |

### Step ②: automation interfaces (`chore(trim): remove automation interfaces`)

| Unit | Directory | Production lines |
|---|---|---|
| `dsh-acp` | `packages/acp/acp` | 1,786 |
| `dsh-acp-app` | `packages/bundle/acp-app` | 48 |
| `dsh-subagent-acp` | `packages/subagent/subagent-acp` | 747 |
| `dsh-subagent-dsh-sdk` | `packages/subagent/subagent-dsh-sdk` | 561 |
| `dsh-sdk-client` | `packages/sdk/client` | 1,438 |
| `dsh-sdk-jsonrpc-server` | `packages/sdk/server` | 1,299 |
| `dsh-sdk-app` | `packages/bundle/sdk-app` | 62 |
| `dsh-sdk-minimal` | `packages/bundle/sdk-minimal` | 9 |
| `dsh-plugin-market-generator` | `apps/plugin-market-generator` | 1,453 |
| Python SDK | `python/` | deleted whole (70 files) |
| Documentation website | `website/` | deleted whole (37 files) |

### Step ③: connectors and IM (`chore(trim): remove connectors and IM stack`)

| Unit | Directory | Production lines |
|---|---|---|
| `dsh-cli-account` | `packages/connector/cli-account` | 886 |
| `dsh-dingtalk` | `packages/connector/dingtalk` | 1,006 |
| `dsh-feishu` | `packages/connector/feishu` | 981 |
| `dsh-linear` | `packages/connector/linear` | 234 |
| `dsh-notion` | `packages/connector/notion` | 232 |
| `dsh-tencent-docs` | `packages/connector/tencent-docs` | 235 |
| `dsh-tencent-meeting` | `packages/connector/tencent-meeting` | 663 |
| `dsh-upstream-skills` | `packages/connector/upstream-skills` | 514 |
| `dsh-wecom` | `packages/connector/wecom` | 609 |
| `dsh-im` | `packages/experimental/im` | 6,876 |
| `dsh-im-bundle` | `packages/experimental/im-bundle` | 2 |
| `dsh-im-session-commands` | `packages/experimental/im-session-commands` | 600 |
| `dsh-client-ui-connectors` | `packages/experimental/client-ui-connectors` | 3,045 |
| `cordis-plugin-im-core` | `vendor/im/core` | 6,774 |
| `cordis-plugin-im-adapter-lark` | `vendor/im/adapter-lark` | 11,149 |
| `cordis-plugin-im-adapter-qq` | `vendor/im/adapter-qq` | 4,531 |
| `satori-element` | `vendor/im/element` | 1,279 |
| `cordis-plugin-im-markdown` | `vendor/im/markdown` | 500 |
| `cordis-element` | `vendor/element` | 434 |

### Deviations from the plan

- **`packages/sdk/protocol` stays for this step.** `packages/subagent/subagent-codex` (a discard unit this mission does not remove) imports its line transport, so deleting the protocol package would break a package that still ships. The package remains a workspace member and is no longer published as part of any SDK application; step ⑥ removes it together with that consumer.
- **`scripts/build-exe-for-python-sdk-staging.ts` and `scripts/verify-runtime-closure.ts` stay.** Step ② lists `scripts/build-exe-for-python-sdk*` for deletion, but `build-exe-for-ssh-helper.ts` imports the staging helpers from the first (`materializeStagedLinks`, `deduplicateStagedWorkspacePackages`) and the closure checker from the second, so both go with the step-⑤ SSH-helper build instead.
- **The review-ownership Python tests moved to their own pull-request workflow.** `ci-python.yml` was the only job that ran `.github/review-ownership`'s `unittest` suite on every pull request, so step ② left the kept approval and blame-scoring tests unrun. `.github/workflows/review-ownership.yml` restores that step on `pull_request`; `weighted-approval.yml` cannot host it because it runs on `pull_request_target` and checks out the default branch by design.
- **`host/directory-picker-auto` mounts only the browse pair.** Its native backend is gone, so the chooser's resolution, probe, and their tests were removed with it.
- **`scripts/cua-helper` and its two workflows are gone.** They imported the deleted desktop packaging toolkit. Their removal leaves `packages/experimental/cua-macos` without its packaged helper until step ④ removes that package: the staging script no longer copies the signed helper into the package, `release:publish` no longer verifies the helper inside the `dsh-cua-macos` tarball, and the still-shipped package's `src/native-build.ts` throws when no helper is present.
- **Tests and fixtures of deleted behavior went with their subjects:** the desktop bridge e2e files of `frame-forwarding`, the desktop and connector web e2e tests, the ACP and SDK snapshot adapters, the seven connector session scenarios, and the SDK/ACP/Python specs that asserted the deleted workflows and packages.
- **Two persistence-change records were added:** `2026-11-30-sdk-source-removal` and `2026-11-30-im-source-removal`, both `same-version`, because the deleted packages contributed message-source variants to `MessageSourceMap`.
- **Twenty-six Agent Notes were archived, not deleted.** Seven in this rework — the electron desktop packaging decision that step ① had deleted outright, plus the SDK runtime distribution, ACP automation-only protocol, installed-wheel CI, Windows Python runtime CI, locked Python runtime deploy, and SDK native user-questions notes, which still described deleted surfaces as current — join the nine desktop-shell and ten IM/connector notes archived by the three steps. Inbound links were retargeted to the archived paths.
- **`packages/extensions/plugin-recommendations` still names deleted connector bundles.** A step-⑥ discard unit, it is compile-clean but its connector catalog is now empty; its connector-specific tests were removed and its remaining catalog snapshots updated in this rework.
- **The vendor-rescope gate is red on master as well.** `rescope-vendor:check` reports five residue files (`keep-discard.md`, its Chinese pair, one upgrade guide and an apps/web test); the same check fails with the M14 working tree stashed, so this mission neither caused nor fixed it.
- **Fifteen `test:snapshot` replays cannot run in this container.** They request `workspace-write`, and bubblewrap cannot create a user namespace here; every other replay passes.

### New totals

| Count | Before | After |
|---|---|---|
| `packages/*/*` packages | 419 | 393 |
| `vendor/*` packages | 17 | 11 |
| `apps/*` applications | 6 | 2 |

## Execution status (M15, step ④)

Step ④, experimental capabilities, ran on 2026-12-01 on branch `feat/trim-b-remove-experimental-packages-per`, one commit. The four `packages/experimental` units step ③ removed (`im`, `im-bundle`, `im-session-commands`, `client-ui-connectors`) are not counted again: of the 79 units there, step ③ removed 4, this step removes 68, and 7 remain (`browser-use-playwright-mcp`, `browser-use-runtime`, `client-ui-sidechat`, `plugin-market-bundle`, `session-search`, `tool-session-query`, `webhook`).

| Step | Commit | Units | Production lines | Gates |
|---|---|---|---|---|
| ④ Experimental capabilities | `chore(trim): remove experimental packages (step 4)` | 68 experimental packages plus `packages/computer-use/computer-use` | 165,538 | gate record below |

### Step ④: experimental capabilities

| Unit | Directory | Production lines |
|---|---|---|
| `dsh-experimental-api-speech-to-text` | `packages/experimental/api-speech-to-text` | 140 |
| `dsh-experimental-auto-review` | `packages/experimental/auto-review` | 876 |
| `dsh-experimental-badge-skill-bundle` | `packages/experimental/badge-skill-bundle` | 2 |
| `dsh-experimental-browser-use-chrome-devtools-mcp` | `packages/experimental/browser-use-chrome-devtools-mcp` | 43 |
| `dsh-experimental-browser-use-stagehand-native` | `packages/experimental/browser-use-stagehand-native` | 752 |
| `dsh-experimental-claude-code-mods` | `packages/experimental/claude-code-mods` | 4209 |
| `dsh-experimental-client-ui-claude-code-mods` | `packages/experimental/client-ui-claude-code-mods` | 468 |
| `dsh-experimental-client-ui-cot-translation` | `packages/experimental/client-ui-cot-translation` | 783 |
| `dsh-experimental-client-ui-forge` | `packages/experimental/client-ui-forge` | 34310 |
| `dsh-client-ui-office-frame-forwarding` | `packages/experimental/client-ui-office-frame-forwarding` | 5245 |
| `dsh-client-ui-read-aloud` | `packages/experimental/client-ui-read-aloud` | 1230 |
| `dsh-experimental-client-ui-stats` | `packages/experimental/client-ui-stats` | 7522 |
| `dsh-experimental-client-ui-voice-input` | `packages/experimental/client-ui-voice-input` | 2236 |
| `dsh-experimental-computer-use-cua-driver-mcp` | `packages/experimental/computer-use-cua-driver-mcp` | 72 |
| `dsh-experimental-computer-use-cua-driver-native` | `packages/experimental/computer-use-cua-driver-native` | 183 |
| `dsh-experimental-cot-translation-bundle` | `packages/experimental/cot-translation-bundle` | 5 |
| `dsh-cua` | `packages/experimental/cua` | 4636 |
| `dsh-cua-bundle` | `packages/experimental/cua-bundle` | 2 |
| `dsh-cua-macos` | `packages/experimental/cua-macos` | 857 |
| `dsh-cua-mcp` | `packages/experimental/cua-mcp` | 586 |
| `dsh-cua-windows` | `packages/experimental/cua-windows` | 783 |
| `dsh-deepseek-chat-import` | `packages/experimental/deepseek-chat-import` | 3091 |
| `dsh-environment` | `packages/experimental/environment` | 2160 |
| `dsh-environment-local` | `packages/experimental/environment-local` | 91 |
| `dsh-environment-ssh` | `packages/experimental/environment-ssh` | 670 |
| `dsh-environment-ssh-config` | `packages/experimental/environment-ssh-config` | 379 |
| `dsh-experimental-forge` | `packages/experimental/forge` | 2160 |
| `dsh-experimental-forge-bundle` | `packages/experimental/forge-bundle` | 5 |
| `dsh-experimental-forge-github` | `packages/experimental/forge-github` | 3574 |
| `dsh-forge-gitlab` | `packages/experimental/forge-gitlab` | 3853 |
| `dsh-experimental-forge-session` | `packages/experimental/forge-session` | 1354 |
| `dsh-frame-forwarding` | `packages/experimental/frame-forwarding` | 2471 |
| `dsh-hook-protocol` | `packages/experimental/hook-protocol` | 759 |
| `dsh-hooks-claude-code` | `packages/experimental/hooks-claude-code` | 492 |
| `dsh-hooks-codex` | `packages/experimental/hooks-codex` | 418 |
| `dsh-experimental-inspector` | `packages/experimental/inspector` | 16733 |
| `dsh-experimental-inspector-profile` | `packages/experimental/inspector-profile` | 3 |
| `dsh-experimental-liveshare` | `packages/experimental/liveshare` | 21601 |
| `dsh-experimental-liveshare-protocol` | `packages/experimental/liveshare-protocol` | 1197 |
| `dsh-llm-mock` | `packages/experimental/llm-mock` | 56 |
| `dsh-office-frame-forwarding-bundle` | `packages/experimental/office-frame-forwarding-bundle` | 2 |
| `dsh-experimental-ralph-bundle` | `packages/experimental/ralph-bundle` | 2 |
| `dsh-read-aloud` | `packages/experimental/read-aloud` | 636 |
| `dsh-read-aloud-bundle` | `packages/experimental/read-aloud-bundle` | 5 |
| `dsh-sandbox-policy-git` | `packages/experimental/sandbox-policy-git` | 221 |
| `dsh-experimental-session-inspector` | `packages/experimental/session-inspector` | 3397 |
| `dsh-session-title-all-prompts-llm` | `packages/experimental/session-title-all-prompts-llm` | 175 |
| `dsh-experimental-session-titles-bundle` | `packages/experimental/session-titles-bundle` | 2 |
| `dsh-skill-badge` | `packages/experimental/skill-badge` | 60 |
| `dsh-experimental-speech-to-text` | `packages/experimental/speech-to-text` | 471 |
| `dsh-speech-to-text-deepseek` | `packages/experimental/speech-to-text-deepseek` | 375 |
| `dsh-experimental-speech-to-text-sensevoice` | `packages/experimental/speech-to-text-sensevoice` | 925 |
| `dsh-experimental-subagent-oar` | `packages/experimental/subagent-oar` | 471 |
| `dsh-experimental-terminal-bundle` | `packages/experimental/terminal-bundle` | 2 |
| `dsh-terminal-panel` | `packages/experimental/terminal-panel` | 755 |
| `dsh-text-to-speech` | `packages/experimental/text-to-speech` | 340 |
| `dsh-text-to-speech-deepseek` | `packages/experimental/text-to-speech-deepseek` | 340 |
| `dsh-timeline` | `packages/experimental/timeline` | 10927 |
| `dsh-tool-ralph` | `packages/experimental/tool-ralph` | 525 |
| `dsh-experimental-tool-subagent-oar` | `packages/experimental/tool-subagent-oar` | 103 |
| `dsh-tool-terminal` | `packages/experimental/tool-terminal` | 623 |
| `dsh-experimental-tool-worktree` | `packages/experimental/tool-worktree` | 86 |
| `dsh-experimental-translator` | `packages/experimental/translator` | 825 |
| `dsh-experimental-voice-input-bundle` | `packages/experimental/voice-input-bundle` | 5 |
| `dsh-webhook-github` | `packages/experimental/webhook-github` | 353 |
| `dsh-experimental-webworker-packer` | `packages/experimental/webworker-packer` | 1490 |
| `dsh-experimental-webworker-runtime` | `packages/experimental/webworker-runtime` | 14905 |
| `dsh-experimental-worktree` | `packages/experimental/worktree` | 1445 |

`packages/computer-use/computer-use` (65 lines) went with this step: the list assigns it here, no retained unit referenced it once the CUA packages were gone, so the whole `packages/computer-use` group directory left.

### Step ④ non-package changes

- `packages/util/official-bundles`: `OPTIONAL_BUNDLES` keeps only `session-search` and `plugin-market-bundle`; `EXTENSION_BUNDLES`, `MORE_BUNDLES`, `EXPERIMENTAL_BUNDLES`, and `HIDDEN_BUNDLES` drop the removed units, and `DESKTOP_ONLY_BUNDLES` goes with its only member, `office-frame-forwarding-bundle`, together with the Client page's Desktop test.
- `tsconfig.host.json`, `tsconfig.client.json`, `apps/web/tsconfig.json`, and `tsconfig.base.json`: project references regenerated by `gen-tsconfig-paths` or edited by hand.
- `apps/web`: `src/preview.ts`, the `build:preview` script, and Vite's preview page and bootstrap input are gone, and `.github/workflows/build-preview-cloudflare.yml` and `scripts/snapshot-diff-page.ts` with its test are deleted.
- Generators: `gen-tool-catalog`, `gen-doc-graphs`, `gen-cordis-catalog`, `gen-third-party-notices`, `gen-official-bundle-catalog`, `gen-config-catalog`, `gen-persistence-catalog`, `gen-module-graph`, `gen-client-catalog`, and `gen-tsconfig-paths` dropped their entries and were rerun; `docs/config-catalog`, `tool-catalog`, `capability-seams`, `persistence-catalog`, `module-graph`, `experimental-persistence-catalog`, and `THIRD_PARTY_NOTICES.md` follow from those runs or were edited by hand. `gen-dependency-catalog` also ran, but that catalog records the published npm resolution, which removing workspace packages does not change, so `docs/dependency-catalog.json` has no diff.
- Tests and fixtures: about 40 Web end-to-end cases with their fixtures are deleted (CUA, Forge, Timeline, Inspector, voice, read-aloud, auto-review, worktree, chat-import, badge), and the surviving cases name retained units instead (`client-isolation` uses `ui-goal`, `plugin-config` uses `plugin-market-bundle`, `optional-bundle-transitions` keeps `session-search`). The two CLI owner-local expectation specs are handled separately: `apps/cli/tests/dsh-badge.expected.e2e.ts` is deleted with the badge fixtures, and `apps/cli/tests/profiles/headless/tests/headless.expected.e2e.ts` loses its six Auto cases plus the `auto-review`/`auto-shutdown` fixtures (an unknown `auto` preset is still rejected by a surviving case), so `pnpm run test:expected` no longer runs deleted-surface tests.
- Snapshots: 42 `snapshots/session/*` directories whose subject was a removed unit (the unit scenarios, the 15 hook scenarios, `packed-chunks`, and `ptc-script-retained`) and 7 `snapshots/web/*` directories (including `plugin-recommendations`) are deleted; `text-turn` loses only its two hook rows. The v0 packed-row coverage moves to the real recorded `subagent-multi` fixture, whose `packed-row` declaration and harness case now name that scenario.
- Documentation: the 9 subsystem pages that described only removed units are deleted (`claude-code-mods`, `computer-use`, `environment`, `forge`, `liveshare`, `read-aloud`, `translation`, `voice-input`, `worktrees`); upgrade guides stay as history with dangling links repaired.
- Agent Notes: 35 triplets are archived (CUA, Forge, environments, auto-review, worktree, Inspector, terminal panel, LiveShare, chat-import, webworker, the signing identity, and the rest) and one proposal owned entirely by a removed capability is deleted; the whole `dsh-cua-macos-signing` skill directory (its Python scripts and `scripts/cua-macos-signing.spec.ts`) goes with its subject.

### Step ④ deviations and residue

- **The real path of plugin recommendations.** The map's step ④ list writes plugin recommendations under packages/experimental; the package is `packages/extensions/plugin-recommendations` (Client half `packages/client/ui-plugin-recommendations`). Both remain for step ⑥.
- **The PR preview workflow left whole.** `build-preview-cloudflare.yml` existed to publish the webworker preview image, which went with `webworker-*`; the aggregate `pnpm run build` it repeated is still run by `ci.yml`'s `check:ci:build`.
- **`HOST_BUNDLED_DEPENDENCIES` is now empty.** Its last entry belonged to `subagent-oar`; the mechanism stays for the next package that embeds a dependency.
- **The browser lane's goldens now describe the surviving bundles.** `additional-locales` (5), `japanese-plugin-metadata` (1), `plugin-config` (1) and `plugin-manager` (4: `manager`, `refresh`, `icons`, `live-enabled`) refreshed their committed goldens after round 1 re-pointed them at `plugin-market-bundle`/`session-search`: every diff is the substitution of the deleted card text or the removal of the deleted cards (`cards: 13` → `8`), and the inline More-list expectation now lists `plugin-market-bundle`. Replay of the four files passes 38/38; the other seven modified Web specs replay with only the container's three environmental failures (two WebKit cases and one sandbox-backend case). A sweep of the golden tree finds no deleted package name or directory left.
- **The expected-output lane is green apart from the container.** `pnpm run test:expected` runs 21 files / 134 tests: 131 pass, and the 3 remaining failures are environmental (two headless sandbox-backend cases and the keyless Agent Team workflow), not deleted-surface tests. The eight `web-failure-matrix` timeouts found on the reviewed tip were M14 fallout — `app-boot` no longer lists `acp` as a required startup entry — and are fixed by targeting the required `headless-runner` entry instead.
- **`access-confirmation` loses its aria goldens and kept-surface assertions.** Removing the Auto describe in `apps/web/tests/access-confirmation.e2e.ts` also removed `expected/access-confirmation/` — the menu-width, trigger-relative-position, and slash-picker-width assertions for the standard access-mode picker. The surviving test checks only the three labels, so that layout coverage is a recorded gap, not a deleted unit's test.
- **The Auto shutdown/resume coverage is gone.** Deleting the six Auto cases in `headless.expected.e2e.ts` removed the only tests that persisted the `auto` permission preset across a shutdown, refused restoration without the integration, and resumed a denied Auto call with caller attribution; the preset itself no longer exists, so the behaviour went with the package.
- **The `plugin-recommendations` Web e2e loses its coverage early.** `apps/web/tests/plugin-recommendations.e2e.ts` and `snapshots/web/plugin-recommendations` are deleted with this step: the test exercised the retained action-card UI, but its recorded model output named the removed voice-input bundle and re-recording needs a key. The unit itself is a step ⑥ discard.
- **One `comparesLog` scenario is gone.** The only `comparesLog: true` scenario in `packages/test-support/session-snapshot/tests/suite.spec.ts` was `blocked-log`, which depended on `hook/result` and left with the hook package; no surviving scenario covers that refresh path, recorded here as a coverage gap.
- **`snapshots/web/creation-recommendations` still names removed packages in its recorded session.** That fixture belongs to step ⑥ and re-recording needs a key; READMEs and generated catalogs carry no reference.
- **Historical `docs/upgrade-guide/**` prose stays.** Links into removed packages became plain text; the guides themselves remain as release history.

### Totals after step ④

| Count | Before | After |
|---|---|---|
| `packages/*/*` packages | 393 | 324 |
| `vendor/*` packages | 11 | 11 |
| `apps/*` applications | 2 | 2 |

## Execution status (M16, steps ⑤ and ⑥)

Steps ⑤ "Platform side branches" and ⑥ "Recommendations and introspection" ran on 2026-12-01 on branch `feat/trim-c-remove-platform-side-branches-rec`, one commit per step. Each step closed with `pnpm install` (non-frozen, then re-proved with `--frozen-lockfile`), `build:artifacts`, `build:check`, `typecheck`, `lint`, `hygiene`, and `doc-sync`; `hygiene` leaves only the vendor-rescope residue that already fails on master (`apps/web/tests/input-plugin-extensions.e2e.ts`, this map and its Chinese counterpart, and `docs/upgrade-guide/v0.2.3-alpha.2/apply-patch-default-on/guide.{md,zh.md}`), which this task neither caused nor fixed.

| Step | Commit | Units | Production lines | Gates |
|---|---|---|---|---|
| ⑤ Platform side branches | `chore(trim): remove platform side branches (step 5)` | 25 packages (plus `vendor/hmr`) | 23,098 | Everything except the existing vendor-rescope residue passed |
| ⑥ Recommendations and introspection | `chore(trim): remove recommendation and introspection (step 6)` | 9 | 6,150 | Same as step ⑤ |

### Step ⑤: platform side branches

| Unit | Directory | Production lines |
|---|---|---|
| `dsh-ssh` | `packages/ssh/ssh` | 1,533 |
| `dsh-fs-ssh` | `packages/ssh/fs-ssh` | 136 |
| `dsh-subprocess-ssh` | `packages/ssh/subprocess-ssh` | 345 |
| `dsh-sandbox-ssh` | `packages/ssh/sandbox-ssh` | 33 |
| `dsh-ssh-helper-runtime` | `packages/ssh/ssh-helper-runtime` | 39 |
| `dsh-win32-process` | `packages/subprocess/win32-process` | 1,195 |
| `dsh-sandbox-windows-acl` | `packages/sandbox/sandbox-windows-acl` | 2,210 |
| `dsh-pwsh-local` | `packages/shell/pwsh-local` | 528 |
| `dsh-pwsh-sandbox` | `packages/shell/pwsh-sandbox` | 320 |
| `dsh-tool-pwsh` | `packages/shell/tool-pwsh` | 946 |
| `dsh-tool-pwsh-persistent` | `packages/shell/tool-pwsh-persistent` | 500 |
| `dsh-tool-bash-persistent` | `packages/shell/tool-bash-persistent` | 488 |
| `dsh-terminal` | `packages/terminal/terminal` | 694 |
| `dsh-terminal-bash` | `packages/terminal/terminal-bash` | 1,369 |
| `dsh-lsp` | `packages/lsp/lsp` | 320 |
| `dsh-lsp-stdio` | `packages/lsp/lsp-stdio` | 1,757 |
| `dsh-tool-lsp` | `packages/lsp/tool-lsp` | 439 |
| `dsh-api-terminal-controller` | `packages/api/terminal-controller` | 2,864 |
| `dsh-client-ui-sidebar-terminal` | `packages/client/ui-sidebar-terminal` | 1,040 |
| `dsh-storage-sqlite` | `packages/storage/storage-sqlite` | 516 |
| `dsh-tmux-context` | `packages/context/tmux-context` | 272 |
| `dsh-harness-dev-context` | `packages/context/harness-dev-context` | 173 |
| `dsh-subagent-codex` | `packages/subagent/subagent-codex` | 1,277 |
| `dsh-subagent-claude-code` | `packages/subagent/subagent-claude-code` | 893 |
| `dsh-sdk-protocol` | `packages/sdk/protocol` | 577 |
| `cordis-plugin-hmr` | `vendor/hmr` | 464 |

Non-package changes in step ⑤:

- Composition and manifests: `base` drops the two PowerShell rows and their dependencies; `web-app` drops the terminal controller and sidebar UI, the `harness-dev-context` row and its dependencies; `presets/minimal` replaces its persistent-shell group with the sandboxed `tool-bash`, and the other presets drop `tool-pwsh` and its platform gates; `official-bundles` empties `ON_DEMAND_BUNDLES` and its generated catalog (the mechanism stays) and removes the two subagent entries from `MORE_BUNDLES`.
- CI and scripts: delete `ci-windows.yml`, `build-exe-for-ssh-helper.yml`, `publish-ssh-helper.yml`, `wine-windows-gates.sh`, `scripts/ssh-helper/`, `build-exe-for-ssh-helper.ts`, and the two `verify-ssh-helper-*` scripts; `ci-master.yml` drops the wine, ssh-helper, and serial-windows jobs, the two suite options, and the Windows benchmark rows; the root `package.json` drops `check:windows-wine` and the three `check:ci:windows-*` scripts; `run-gates` and `.github/AGENTS.md` shrink with them; the `scripts/` inventories, product classification, entry exports, tool catalog, doc graph, Cordis catalog, and unknown-cast baseline lose their entries.
- Subsystem source: `subprocess-local` removes the Windows Job runner (`windows-job.ts` and its protocol, launch, and tests) and `runnerStdio` returns to its single POSIX form; `sandbox-local` removes the Windows ACL rung, write grants, probe, and config hooks; `api/remotes` drops the terminal Remote; `official-bundles`, `plugin-manager`, and the affected unit tests use a synthetic official catalog entry.
- Tests and snapshots: delete the terminal, pwsh, open-in-app-ssh, official-subagent-install, and Windows-shell Web suites with their fixtures and goldens; `permission-policy-context` loses its user-terminal coverage, `shortcuts-panels` opens Browser as the third page, and `seeded-history`, `details-session-lifecycle`, and `sidebar-right` lose their terminal steps; delete five session snapshots and three web snapshots; three further step-⑤ session snapshots (`windows-acl-skill`, `product-subagent-both`, `headless-credentials`) leave in the step-⑥ commit, so the step-⑤ commit alone is not snapshot-clean; `headless.snapshot.ts` loses its pwsh platform probe; delete `benchmarks/terminal-io`.
- Web goldens after `harness-dev-context`: that package supplied the `harness:source` and `app:web-surface` prompt sections, so every web scenario that replays its recorded Session needed a refresh. Refreshed and replayed green: `creator-persona`, `plan-review`, `question-composer`, `question-composer-recommended`, `mention-path-presence`, `present-svg`, `standard-dsh-doc`, `deepseek-messages-chat`, `feedback-command`, `steering`, `file-upload-round`, `web-search-round`, `code-language`, and `session-send-message`. `apps/web/tests/{standard-dsh-doc,agent-preset-selection,shipped-composition}.e2e.ts` also drop their `cordis_inspect` assertions.
- Documentation: delete the `docs/subsystems/{lsp,ssh,terminal}` page pairs; rewrite `shell`, `storage`, `sandbox`, `skills`, `context`, `api`, `client`, `subagent`, `subprocess`, `base`, `web-app`, the CLI reference, and `docs/testing`; regenerate the generated catalogs (tool, config, Cordis, module graph, persistence, third-party notices, dependency); turn upgrade-guide links to deleted packages into plain text; add the same-version persistence record `2026-12-01-platform-side-branch-source-removal`; archive seven Agent Note triplets.
- Deviations: per the tower's decision, the step also deletes three discard units that no step assigned — `dsh-subagent-codex`, `dsh-subagent-claude-code`, and `packages/sdk/protocol` — plus `vendor/hmr`, which no composition mounts. The two `dsh-doc` skill sample templates are not standalone units; they stay as generic samples of a kept skill and their two map rows flip to KEEP.

### Step ⑥: recommendations and introspection

| Unit | Directory | Production lines |
|---|---|---|
| `dsh-creation-recommendations` | `packages/extensions/creation-recommendations` | 558 |
| `dsh-plugin-recommendations` | `packages/extensions/plugin-recommendations` | 468 |
| `dsh-client-ui-creation-recommendations` | `packages/client/ui-creation-recommendations` | 630 |
| `dsh-client-ui-plugin-recommendations` | `packages/client/ui-plugin-recommendations` | 549 |
| `dsh-client-ui-entry-customization` | `packages/client/ui-entry-customization` | 261 |
| `dsh-client-ui-account-notifications` | `packages/client/ui-account-notifications` | 596 |
| `dsh-tool-cordis` | `packages/extensions/tool-cordis` | 72 |
| `dsh-client-ui-cordis` | `packages/extensions/ui-cordis` | 2,783 |
| `dsh-plugin-package-inventory-deepseek` | `packages/llm/plugin-package-inventory-deepseek` | 233 |

Non-package changes in step ⑥:

- Composition and manifests: `web-app` drops account notifications, the Cordis panel, the four recommendation rows, the entry-customization row, and their dependencies; `base` drops the plugin-package inventory row; `presets/standard` and `presets/cordis` drop the `tool-cordis` rows; `api/remotes` drops the plugin-recommendation Remote; `apps/web` drops the affected suites from its scaffold and tsconfig.
- Tests and snapshots: delete the `creation-recommendations`, `entry-customization`, `bonus-notice`, `cordis-inspect-subagent`, and `cordis-tool-round` Web suites with their fixtures and goldens, plus the matching web snapshots; delete the three `cordis-inspect-*` session snapshots, the three `advanced-toolchain*` snapshots that call `cordis_inspect`, and the three step-⑤ session snapshots that this commit also takes (`windows-acl-skill`, `product-subagent-both`, `headless-credentials`; re-recording needs a key, recorded as a coverage gap); the three `agent-instructions-budget*` scenarios keep their own prompt sidecar. `apps/cli/tests/web-agent-presets.e2e.ts` loses the recommendation-skills `it.each` (its two skills came from `creation-recommendations`), drops `cordis_inspect` from the exact `standard` catalog and the `cordis` toolset, narrows the global catalog to `['office']`, and the `cordis` preset's `tool-skill` row drops its now-empty `excludedSkills` config; the file also pins the minimal preset's sandboxed `bash` description instead of the departed persistent shell. That e2e lane runs only with a model key, which is why no keyless gate saw it.
- Generators and documentation: regenerate the tool catalog, doc graph, Cordis catalog, client catalog, plugin-package reference, config catalog, and dependency catalog; rewrite the `extensions`, `client`, `llm`, and `web-app` group pages and `deepseek-llm-api-wire-extensions`; the `llm-deepseek` request-field tests and the plugin manager's official-catalog unit tests use synthetic fixtures.
- Agent Notes: archive the `plugin-entry-customization` and `connector-recommendations` triplets; update the host-plane, when-access, client-config-sync, and DeepSeek request-extension records.
- Sidebar default page: the terminal page was the second guide entry; with it gone the files page was the only entry, and `defaultSeed`'s "open a sole entry directly" rule made every Session auto-open workspace files. Step ⑥ closes that shortcut: the default page is always the guide (Start), synced through the `ui-sidebar-right` unit test and README.
- Account notice row: `ui-account-notifications` was the only contributor to the `settings.launcher.notifications` child that `ui-settings-account` declares, so the row above the account launcher now renders empty; the package README records the gap, and the four `ui-settings-account` composition tests that observed notification polling now observe the profile and wallet reads. The Host `account/getNotifications` Remote stays published with no client consumer left in the tree.
- Web acceptance: the `sidebar-right`, `seeded-history`, `details-session-lifecycle`, `shortcuts-panels`, and `permission-policy-context` goldens were refreshed and replayed successfully; `seeded-history` now loads the history behind the compact summary before inspecting cold-log tool rows and drops the open-in-app "Show file location" assertions that left with step ①.

### Residue after steps ⑤ and ⑥
- **Web scenarios that need a sandboxed host to re-record.** `approval-composer`, `turn-tail-actions`, `goal-multi-turn-actions`, `changed-files-turn`, `background-job-list`, `standalone-string-editor`, `shipped-composition`, `ptc-round`, `ptc-round-scoped`, `ptc-escalation`, and `skill-tool-row` still record pre-deletion Sessions (the removed runtime-context sections) and execute commands, so refreshing them here would record the absent bubblewrap instead; `subagent-fork-schedule.snapshot.ts` additionally needs the Playwright WebKit browser. One `DSH_SNAPSHOT=refresh pnpm run test:web:built` on a keyed host with a sandbox backend closes them.

- **Introspection plumbing cleanup after step ⑥.** The `cordis_inspect` tool went with `tool-cordis`, but the pieces that served it stay in the tree with no model-facing consumer: `packages/extensions/cordis-host-runner/src/inspect-providers.ts`, `packages/extensions/cordis-client-runner/src/client/providers.ts`, the generated `slot-catalog.ts` and `api-catalog.ts` headers that still say `cordis_inspect what:"client"` serves them, `packages/api/remotes/src/remote-events.ts`'s `cordis/inspect-query*` subscriptions, the `gen-client-catalog` and `gen-cordis-inspect-catalog` generators with their `doc-sync` gates, and the prose in `scripts/gen-plugin-packages.ts`, `scripts/verify-package-readme-model-experience.ts`, and `scripts/gen-client-catalog.ts`. Removing it is a separate change because the client renderer still presents recorded `cordis_inspect` calls from existing Sessions.
- **Client rendering of recorded removed-tool calls stays.** `ui-tool` keeps the `pwsh` variant, its title key, the `cordis_inspect*` rows and keyed `tool.call.toolview` registrations, and the `terminal_*`/`lsp` registrations and title keys; `ui-conversation` keeps the eight `tool.title.pwsh` entries those rows resolve. Committed Session logs recorded those calls, and the package suites pin that history rendering, so removing them is a separate change.

### Totals after steps ⑤ and ⑥

| Count | Before | After |
|---|---|---|
| `packages/*/*` packages | 324 | 290 |
| `vendor/*` packages | 11 | 10 |
| `apps/*` applications | 2 | 2 |
| Units | 337 | 302 |

### Closing the DISCARD list

After steps ⑤ and ⑥ every one of the 136 DISCARD units in section 5 is executed: 134 deleted and the two `dsh-doc` skill sample templates kept. The UNSURE row `sdk/protocol` went with its only consumer, `subagent-codex`; the remaining UNSURE items were deleted by earlier steps or kept shipped off (the telemetry group). The tree now holds 302 units and 493,835 production lines (762,193 minus 267,781 lines of DISCARD units and 577 lines of `sdk/protocol`). Step ⑤ permanently gives up Windows and SSH execution; git history is the only way to recover them.
