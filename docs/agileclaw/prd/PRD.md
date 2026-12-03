# AgileClaw Product Requirements

English | [中文](PRD.zh.md)

Status: draft v0.1 (2026-11-30). Until the product owner signs off, this document is decision material, not an implementation contract.

Readers: the product owner; the implementation missions that will follow each MVP.

Basis: the three survey reports under `docs/agileclaw/survey/`, plus dsh's own documentation in this repository (`docs/architecture.md`, `docs/subsystems/`, `docs/tool-catalog.md`). Evidence markers are defined at the start of section 4.

Reference point: this repository is currently a copy of deepseek-harness at tag `dsh-v0.2.3-alpha.3` and serves as the source of the backbone. Once extracted, that code belongs to AgileClaw and is maintained independently here; it no longer follows upstream (settled, see 8.1).

## 1 Positioning and target user

### 1.1 One-sentence positioning

AgileClaw (Chinese name 玲珑, "Linglong") is an always-on AI assistant for a single owner: it lives in DingTalk, has a web console, works proactively on a schedule, extends itself through skills, remembers you, and can sign in to websites on your behalf.

### 1.2 Target user

- Exactly one owner: the product owner. Self-hosted, long-running, data on the owner's own machine ([assumption A1]).
- Daily attention lives in DingTalk: asking questions, sending files, receiving reminders.
- Long tasks, history, configuration, and approvals happen in the console (the web console, installable as a PWA into its own window; no separate desktop build).
- Three things matter: visible spending, visible failures, and dangerous actions that are actually blocked.

### 1.3 How it differs from a chat box

| Dimension | Ordinary chat product | AgileClaw |
|---|---|---|
| Trigger | You ask, it answers | Runs proactively on a schedule: collection, reminders, inspection |
| Home | Exists only in a browser tab | Always reachable in DingTalk, console for long work |
| Capability | Fixed at release | Skills the owner accumulates, reviewed, promoted, retired |
| Memory | Within one conversation | Remembers people, objects, and conclusions across sessions |
| Execution | Talks only | Has tools, a sandbox, and approvals: edits files, runs commands, fills forms |

### 1.4 Product boundary

| In scope | Out of scope |
|---|---|
| Single owner, self-hosted, always on | Multi-tenant SaaS, account system, billing (AG-36) |
| DingTalk as the first-class channel | Breadth across 27 IM channels (AG-07) |
| Use the extracted dsh backbone as the base, build only the product shell and differentiators | Rewrite the agent loop, session storage, and plugin framework from scratch |
| Chinese-first interface and copy | Full multi-language alignment |
| A proactive assistant: scheduled tasks plus notifications | Voice calls, media generation, canvas and boards (AG-31 to AG-33) |

## 2 Background and motivation

### 2.1 What V2 looks like today

V2 is a single repository of 4.3M lines in which the core and the product are fused. The distribution below is production lines, measured by the survey reports.

| Layer | Size | Notes |
|---|---|---|
| `src/` | 2.42M lines | agent runtime 482k, gateway 480k, infra 217k, config 157k |
| `extensions/` | 1.05M lines, 165 plugins | 27 channels 405k, 62 model providers 223k |
| `ui/src/` | 491k lines | chat page 124k, skin and styles 64k |
| `apps/` | 418k lines | Android 121k, macOS 103k, iOS 62k, Linux 45k |
| `packages/` | 116k lines | gateway protocol 26k, model SDK 34.7k |

More importantly, the real product is not entirely in the repository.

| Location | Content | Size |
|---|---|---|
| `~/.openclaw/extensions/dingtalk-connector` | The owner's daily channel, absent from the repository | 20.6k lines |
| Rest of `~/.openclaw/extensions/` | active-memory, agenda, phone-notifications | 11.3k lines combined |
| `~/.openclaw/workspace` | Real skills, notification scripts, persona files | Deployed by the ops packages |
| Live cron | One collector automation every 10 minutes | The product's real loop |

Three conclusions follow: half the product sits outside the repository and is the easiest thing to delete by accident; the core and the product have no boundary, so every change touches 2.4M lines; and the history of 283 missions shows that roughly six tenths of the code was never used.

### 2.2 Why reopen the project on the dsh backbone

dsh already ships the core: 425 packages, MIT license, one version line, covering everything from sessions and tools to approval and the web console. For us it is the source of the backbone, not a runtime dependency.

| Dimension | V2 | dsh v0.2.3-alpha.3 | What it means for the new product |
|---|---|---|---|
| Core | 2.42M self-written lines | Sessions, agent loop, tools, approval, sandbox are separate packages | Adopt as the backbone and maintain it here |
| Plugin model | 653-file SDK, 300+ subpaths | Cordis effects plus bundle and patch layers | Organize the product shell as bundles with clear boundaries |
| Console | 491k self-written UI lines | Complete web application including Chinese locales | Adopt as the backbone, change only the brand |
| Channels | 27 channels | Experimental IM (Feishu/Lark, QQ); DingTalk only as a CLI connector | Channels come from community plugins: the first DingTalk candidate is found, risks in section 4 |
| Memory | Self-written plus external plugin | None | Gap; not built for now, waiting for a community plugin |
| Office documents | Gotenberg sidecar | office-kit (LibreOffice Kit plus Poppler) and a preview sidebar | Adopt as the backbone, one container less |
| Password vault | 8.6k self-written lines | None | Gap, migrate from V2 |
| Release cadence | Own releases | 40 tags in 90 days, 231 upgrade guides across 19 releases | After extraction there is no upstream cadence, and no upstream fixes either (see 6.1) |

The adoption approach follows the owner's decision this round rather than the survey's estimate: extract the dsh backbone — Cordis, boot, sessions, agent, tools, models, skills, schedule, and the web console — into the new repository as AgileClaw's own code baseline, then maintain it independently, without depending on published dsh packages and without syncing upstream. Section 6.1 states the cost: upstream fixes no longer arrive on their own.

### 2.3 Constraints on this rebuild

- Small steps: one MVP at a time, each independently verifiable and revertible (the owner's own words).
- Keep only what was used: the V2 mission history is the usage evidence; anything without evidence goes to Later or Won't.
- Documents before code: only after this document is approved do M12 (the backbone's per-package keep or drop) and implementation start.
- Independent maintenance: once the backbone is extracted it is our code, upstream changes no longer arrive automatically, and security fixes and dependency upgrades are ours.
- The brand changes too: from DeepSeek to Linglong and AgileClaw, with DeepSeek surviving only as a model provider name.

## 3 User scenarios

Each scenario states when it happens, how V2 does it today, and what the new product must achieve.

### S1 All-day collection and a morning brief

- Trigger: an isolated session every 10 minutes, plus one summary in the early morning.
- Today: the collector cron reads mail, unread DingTalk messages, courses, and to-dos, and escalates only on real change; the deployment spec lives in `ops/collector-*`.
- Target: the same loop runs on the extracted backbone's scheduler, results are reviewable in the console, and failures are visible.

### S2 Talking directly in DingTalk

- Trigger: the owner starts a conversation at any time, in a direct chat or by mentioning the bot in a group.
- Today: the DingTalk connector receives messages, creates a session, and replies, including files and images.
- Target: the channel arrives through a community plugin; each DingTalk chat maps to its own session; multi-turn context is continuous; sent files can be read and returned.

### S3 Proactive reminders

- Trigger: the collector decides a reminder is warranted, or a scheduled task fires.
- Today: `phone-notifications` and direct DingTalk messages, with a jump link.
- Target: a reminder carries a title, a summary, and a jump link; the same reminder is not repeated within 24 hours; failures are visible.

### S4 Long tasks in the console

- Trigger: writing a report, processing a spreadsheet, browsing history, changing configuration, approving a dangerous action.
- Today: the Control UI chat page and its sidebars.
- Target: keep the dsh web console with the new brand; a refresh loses no session; mobile browsers can read and use it.

### S5 Letting it sign in and act on a website

- Trigger: an action behind a login, such as checking grades, filling a form, or downloading a bill.
- Today: the vault stores site logins, autofill runs through CDP, and a human takes over the browser when needed.
- Target: the model never sees plaintext; human takeover hands control back and continues; every read is audited.

### S6 Skill accumulation

- Trigger: a process repeated for the third time.
- Today: a skill directory, experience documents, and a workshop review.
- Target: skills remain the extension unit; experience documents can be promoted into the skill body, retired, and restored.

### S7 Memory

- Trigger: every new session start, or the owner saying "remember this".
- Today: external active-memory with bounded recall before the reply.
- Target: across sessions it remembers tone and address, frequent objects, last conclusions, and to-dos; injected content is viewable and deletable; it currently waits for a community memory plugin.

### S8 Unattended operation

- Trigger: at night, while travelling, or after a machine restart.
- Today: a daemon plus health checks and failure notifications, still self-built operations.
- Target: the service recovers itself, a health page shows state, dangerous actions are blocked, and an unanswered approval counts as denied.

## 4 Feature scope

Tier meanings: Must is required for the product to exist at all; Should is needed for the product to stand but can arrive later; Later is explicitly retained without a schedule; Won't is not built, with the reason stated. The tier states necessity, not delivery order; section 7 owns the order.

Evidence markers: inventory #n is row n of the V2 capability inventory; secret sauce #n is rank n of that ranking; F# is a fork-only feature number; dsh: points at a repository document; scenario refers to a number in section 3.

| ID | Feature | Tier | One-line rationale | Evidence |
|---|---|---|---|---|
| AG-01 | Always-on service with boot autostart | Must | Without a resident process there is no proactivity; dsh ships no service install | Scenario S1 S8; survey records no daemon; inventory #26 |
| AG-02 | Self-check, health check, and run logs | Must | Unattended means one glance must tell alive from stuck | Scenario S8; dsh has no health endpoint |
| AG-03 | Brand and Chinese interface (Linglong, AgileClaw) | Must | The brand change is already decided, and earlier is cheaper | F8; dsh ships a Chinese locale |
| AG-04 | Model access (DeepSeek and OpenAI-compatible) | Must | Both the default model and a fallback must be configurable | Inventory #27 #28; secret sauce #10 |
| AG-05 | DingTalk two-way channel | Must | The owner's daily life is in DingTalk; losing it loses the product | Inventory #2; secret sauce #2; route: `@dingtalk-real-ai/dsh-dingtalk` (risks in this section) |
| AG-06 | Outbound notifications (DingTalk and desktop) | Must | Proactivity ultimately lands as one push | Inventory #3; F6 |
| AG-07 | Other IM channels (Feishu, WeCom, Telegram) | Later | Breadth is not the current bottleneck | Inventory #14; route: `dsh-connect`, needs a real test |
| AG-08 | Scheduled tasks and the collector loop | Must | The product's heartbeat, the only part that creates unprompted value | Inventory #1; secret sauce #1; dsh: `docs/subsystems/schedule.md` |
| AG-09 | External event triggers (mail, calendar, webhook) | Should | Event-driven beats polling on cost and latency | F10; dsh: `docs/subsystems/webhook.md` |
| AG-10 | Heartbeat and idle inspection | Later | dsh has no such semantics; scheduled tasks approximate it | dsh gap |
| AG-11 | Web console | Must | Long tasks, history, configuration, and approvals live here | Inventory #4 #5; secret sauce #3; dsh: `docs/subsystems/client-modules.md` |
| AG-12 | Desktop shell (macOS and Windows) | Later | The owner decided against a desktop build; installing the console as a PWA replaces it | Inventory #36; dsh: `apps/desktop/README.md` (removed during extraction) |
| AG-13 | Session history, search, and export | Must | History is an asset; unfindable means absent | Inventory #6; dsh: `docs/subsystems/session-query.md` |
| AG-14 | Session branches, side conversations, subagents | Should | Parallel exploration and "a second table" are existing habits | Inventory #7; secret sauce #8; dsh fork and experimental sidechat |
| AG-15 | Approval, sandbox, and permission presets | Must | If it can run commands, it must be blockable | Inventory #24; dsh: `docs/subsystems/approval.md` |
| AG-16 | Tool set (files, commands, web, documents) | Must | The assistant's floor is set by its tools | Inventory #9; dsh: `docs/tool-catalog.md` |
| AG-17 | Skills (SKILL.md and migration) | Must | Skills are the product's extension unit | Inventory #15; secret sauce #4; dsh: `docs/subsystems/skills.md` |
| AG-18 | Skill experience and workshop | Should | Lets a skill be reviewed, promoted, and retired | Inventory #16 #17; F4; dsh gap |
| AG-19 | Memory | Later | Without memory it stays a stranger forever; not built for now | Inventory #18 #19; secret sauce #5; route: the in-tree MCP memory path |
| AG-20 | MCP external tools | Should | The standard entry for third-party capability | dsh: `docs/subsystems/mcp.md` |
| AG-21 | Office documents (preview, convert, recalculate) | Must | Homework and reports live in Office files | Inventory #22; secret sauce #7; dsh: `docs/subsystems/office-kit.md` |
| AG-22 | Attachments and file delivery | Must | Sending and receiving files is a daily action | Inventory #23; dsh: `docs/subsystems/attachment.md` |
| AG-23 | Password vault, autofill, and human takeover | Should | A trust capability no chat product has, but a large build | Inventory #20 #21; secret sauce #6; F1 F11; dsh gap |
| AG-24 | Browser automation | Should | Autofill and page reading both depend on it | Inventory #21; dsh: `docs/subsystems/browser-use.md` |
| AG-25 | Usage and cost visibility | Should | Models change often; the bill must be visible | Secret sauce #10; dsh token meter and session stats |
| AG-26 | Subagents, teams, and workflows | Later | Native in dsh, switch on when needed, unscheduled today | Inventory #8; dsh: `docs/subsystems/subagent.md` |
| AG-27 | Plan mode, goals, and todos | Later | Native features, not in acceptance for now | dsh: `docs/subsystems/plan.md`, `docs/subsystems/goal.md` |
| AG-28 | Voice input and read-aloud | Later | Unused in V2; the dsh experimental bundles can be opened anytime | F12; dsh experimental voice packages |
| AG-29 | Session sharing | Later | A single-owner product does not need it yet | dsh experimental liveshare |
| AG-30 | Devices and computer use (CUA) | Later | Keep the capability seam, do not invest in breadth | Inventory #30 #31; secret sauce #9 |
| AG-31 | Voice calls and meeting bots | Won't | Never used in V2, and dsh has no counterpart | Inventory #32 |
| AG-32 | Media generation (image, video, music) | Won't | Never used in V2, and dsh has no counterpart | Inventory #33 |
| AG-33 | Canvas, boards, and dashboards | Won't | Never used in V2 | Inventory #34 |
| AG-34 | TUI, ACP, claws, fleet, cloud workers | Won't | Side interaction and operations forms the product does not use | Inventory #35 |
| AG-35 | iOS and Android clients | Won't | Unused in V2; dsh has no mobile client | Inventory #36 |
| AG-36 | Multi-user, accounts, and quotas | Won't | A single-owner product does not introduce identity yet | Inventory #8; dsh has no account system |
| AG-37 | dsh plugin compatibility layer (`dsh-compat`) | Must | Every community-plugin route depends on it: plugins integrate without code changes | Owner direction 2026-11-30; scan §5 keep list; composition in this section |
| AG-38 | UI multi-palette (Linglong green, Codex monochrome) | Later | Keep the shipped DeepSeek style; the other two palettes are not worth adopting yet, and frontend rework is expensive, so it waits until everything else runs | Owner direction 2026-12-02; research: `docs/agileclaw/design/themes.md` |

Tier counts: 15 Must, 7 Should, 10 Later, 6 Won't (38 in total).

There are only three routes: reuse the extracted backbone code, integrate a community plugin made for dsh, or build it ourselves. Channels and memory always take a community plugin or an existing in-repo path; we do not build them.

Term check: 桌面壳 (desktop shell) means the Electron desktop application that ships with dsh — it puts the console into a native window with a tray icon, system notifications, and an installer; without it you open the console in a browser. The owner has decided against it, so AG-12 drops to Later: extraction removes `apps/desktop`, `apps/desktop-host`, and `apps/desktop-publisher`, which can be recovered from git history if ever needed. The zero-cost alternative is that the Web console installs as a PWA — `apps/web/public/manifest.webmanifest` already ships icon-192, icon-512, and a maskable icon — and the installed window looks close to a desktop app.

UI palettes: AG-38 keeps the two alternative looks, Linglong green and Codex monochrome, with the research and six mockups in [design/themes.md](../design/themes.md) and [design/mockups/](../design/mockups/). The owner decided on 2026-12-02 to keep the shipped DeepSeek style exactly as dsh has it: the other two palettes are not good enough to adopt, and reworking the frontend is expensive, so the theme work restarts only after everything else runs.

The DingTalk candidate and its risks: `@dingtalk-real-ai/dsh-dingtalk` 0.10.2 (MIT, bidirectional Stream channel, officially supported on Linux, judged ok by the compatibility radar, 31 stars) with the smallest injection surface (four core services). Three risks must be stated plainly: it declares no `engines.dsh`, so dsh's compatibility gate does not verify it; its last release on 2026-10-14 predates dsh 0.2.3-alpha.3 in November; and the publishing organization `DingTalk-Real-AI` is not GitHub-verified, so "official" means a DingTalk-side team, not DeepSeek. The DingTalk phase (MVP-3) therefore passes only on a real-device connectivity test, which needs the owner's DingTalk enterprise application credentials.

The Feishu candidate: `dsh-connect` (radar ok, but the author reports end-to-end verification only on Windows against dsh 0.2.0-rc.2), usable with work; the fuller-featured `dsh-plugin-feishu` and `@aiwayds/dsh-feishu` are judged incompatible by the compatibility radar and are not recommended.

Memory route: use the documented in-repo MCP memory path (`docs/user/guide/mcp-memory.md`, three pinned servers), which depends only on `packages/mcp/mcp-client` and has zero coupling to dsh internal APIs; DSH-native memory plugins (more than fifty) are the alternative. Still not built now, chosen when memory is actually wanted.

### Compatibility layer (AG-37, `dsh-compat`)

The layer is not adapter code; it makes community plugins written for dsh work under their original names inside AgileClaw. It decomposes into six small pieces: five already have a mechanism, the sixth still needs a real-machine check.

| Piece | Mechanism |
|---|---|
| (a) Cordis service names | Identical to dsh: `agents`, `sessions`, `agentDefaultModel`, `agentPresets`, `credentials`, `workspaceRegistry`, `sessionQuery`, `llm`, `tools`, `systemPrompt`. These are generic concepts, not brand, so keeping them is the compatibility |
| (b) Manifest keys | Boot and plugin management read `dsh.*` alongside `agileclaw.*`, with the former as a compatibility alias |
| (c) Compatibility gate | The version check reads `engines.dsh` alongside `engines.agileclaw` |
| (d) Command | The primary command is `agc`; `dsh` stays as an alias and behaves identically |
| (e) Home directory | `DSH_HOME` stays as an alias of the new home environment variable |
| (f) Runtime module resolution | The installation keeps resolution entries for `@deepseek-ai/dsh-*` and `@deepseek-ai/cordis` pointing at the renamed packages; the profile template also carries pnpm overrides as the fallback for plugins that declare a hard dependency |

Only (f) is unverified: whether the alias entries or the pnpm overrides work for a given plugin is known only by installing it; if neither works, the fallback is a one-line patch on the adopted plugin. The top candidates do not import dsh packages at runtime, so the blast radius is bounded. The other five pieces only change which names are read, never semantics; AG-37 owns the verification.

## 5 Acceptance criteria

Every criterion is written as an executable check: given something, do something, observe something.

### AG-01 Always-on service with boot autostart

- After one install command on a clean machine, the service is registered with systemd or launchd; after a host reboot the console opens with no manual step, and the session count matches the pre-reboot count.
- A force-killed process is restarted by the service manager within 60 seconds; logs are split by day and kept for 7 days.
- The service listens on one concrete address (127.0.0.1:3080) by default, never a wildcard, and is not exposed publicly by default.

### AG-02 Self-check, health check, and run logs

- One self-check command reports version, profile and bundle rows, model connectivity, DingTalk credentials, data-directory writability, and free disk space; any failure exits non-zero with a next step.
- The console has a health page showing the latest scheduled-task result, its duration, and the failure reason.
- Error logs carry a searchable request identifier and are downloadable from the console.

### AG-03 Brand and Chinese interface

- Interfaces, CLI banner, installers, notifications, and document titles all show 玲珑 in Chinese and AgileClaw in English; the product name no longer appears as DeepSeek Harness.
- Chinese is the default language; switching to English leaves no untranslated key.
- DingTalk replies are signed 玲珑 by default and the signature is configurable.

### AG-04 Model access

- Configuration accepts DeepSeek and any OpenAI-compatible endpoint (base URL and key); a new session can use it immediately after saving.
- The settings page lists each provider's models and prices, and sets the default model and the approval model.
- An unavailable model produces a clear error and a one-click switch; it never silently falls back to another model.

### AG-05 DingTalk two-way channel

- A direct-chat message receives a reply within 10 seconds, and multi-turn context stays continuous in that chat.
- In a group only a mention triggers the assistant; other messages cause no model call.
- After sending a Word, Excel, PDF, or image file, the assistant reads the content and cites it in the reply; the assistant can send files back.
- Each DingTalk chat maps to its own session record that survives a service restart.

### AG-06 Outbound notifications

- When a scheduled task decides a reminder is due, one message reaches the configured DingTalk direct chat with a title, a summary, and a console link.
- The same reminder is not delivered twice within 24 hours, except for an explicit retry.
- A failed delivery records its reason and stays visible in the console; nothing is dropped silently.

### AG-08 Scheduled tasks and the collector loop

- A 10-minute collection task can be created from the console or a conversation, runs in an isolated session, and times out at 600 seconds.
- Over 24 continuous hours no occurrence is lost (a missed one is coalesced), and each run shows its duration and result summary in the console.
- A stuck task is terminated by its timeout and the next occurrence runs normally.

### AG-09 External event triggers

- After subscribing to one external event source (mail or calendar), a new event starts a collection run within 30 seconds.
- A repeated delivery of the same event causes no duplicate run (idempotent by event identity).
- An unavailable event source is recorded and the product degrades to polling.

### AG-11 Web console

- The console creates sessions, selects a workspace, switches models, sends messages, shows tool calls and results, and approves dangerous actions.
- Sidebars show session history, workspace files, attachment previews (PDF, Office, images), and the scheduled-task list.
- A page refresh loses no in-flight session; a reconnect restores the remaining streamed output.
- A mobile browser can read and use it without installing an app.

### AG-13 Session history, search, and export

- A keyword search covers all sessions and jumps to the matching message; at ten thousand events it returns within 2 seconds.
- A single session exports to Markdown with the same content the model saw.
- Deleting a session requires a second confirmation, and the search index is cleaned in the same operation.

### AG-14 Session branches, side conversations, subagents

- "Branch from here" on any message creates a new session that keeps the parent prefix and shows an inherited-history divider.
- A side conversation runs in parallel with the main one, and its result can be merged or abandoned.
- Delegating to a subagent returns an entry point to the child session, and the parent can interrupt it.

### AG-15 Approval, sandbox, and permission presets

- The default permission preset is workspace-write; an out-of-scope write or execution is refused with an explanation.
- An action that needs approval raises a request in the console; 30 minutes without an answer counts as denied (fail closed).
- The audit trail shows the time, action, and outcome of every approval.
- A dangerous action triggered from DingTalk is approved in the console, while DingTalk shows "waiting for console confirmation".

### AG-16 Tool set

- The default tool set includes file read, write, and edit; glob and grep; bash; web search and fetch; document conversion; attachment reading; and scheduled-task management.
- The console shows each call's arguments and a result summary; long output is spilled to disk and can be read back.
- A failing tool returns a structured error code the model can act on.

### AG-17 Skills

- After the real V2 skills are placed in the skill directory, the model loads them automatically in matching situations and follows their steps.
- The skill directory supports project-level and user-level priority, and a duplicate name resolves by priority.
- A missing skill produces an explicit message and is never skipped silently.

### AG-18 Skill experience and workshop

- Each skill can carry experience documents recording applicable situations, steps, and evidence (session links).
- An experience can be promoted into the skill body, retired, and restored.
- Every promotion leaves a review record: who, when, and from which session.

### AG-20 MCP external tools

- Adding an MCP server (stdio or HTTP) in settings makes its tools available to sessions.
- One failing MCP server leaves other tools working, and the error is visible in the console.

### AG-21 Office documents

- DOCX, XLSX, PPTX, and PDF files opened or received in a session preview directly with page count and layout preserved.
- The assistant can return a recalculated workbook as a new file; a failed conversion states the reason (missing font or unsupported format).
- Inputs above 8 MiB produce an explicit limit message instead of a silent truncation.

### AG-22 Attachments and file delivery

- Dragging a file of up to 1 GiB into the console uploads it, and it is still downloadable after a refresh.
- A file received in DingTalk enters attachment storage and the model reads it by reference.
- A session export lists its attachments without their binary content.

### AG-23 Password vault, autofill, and human takeover

- After saving a website login, the assistant fills and submits it without ever seeing plaintext.
- When human takeover is needed, the browser window passes to the user, then returns and the flow continues.
- Five wrong master-passphrase attempts lock the vault; every read action enters the audit log.

### AG-24 Browser automation

- The assistant opens a given URL, reads its text, clicks, and fills forms, returning screenshots or text.
- One browser session timing out or crashing does not affect the main process, and its resources can be reclaimed in one action.

### AG-25 Usage and cost visibility

- Each session shows tokens and cost, aggregated by day.
- A monthly budget threshold can be set and raises one alert when crossed.

### AG-37 dsh plugin compatibility layer

- A fresh profile installs `@dingtalk-real-ai/dsh-dingtalk` through our CLI with the plugin files unmodified; it loads and every injected service resolves.
- One DingTalk message completes a round trip: received, turned into a session, answered.
- A plugin that declares no dsh version is still admitted, and the log records "version not declared".
- Starting the same profile through the `dsh` command alias and the `DSH_HOME` alias gives the same result as the primary `agc` command and the new `AGILECLAW_HOME` variable.

## 6 Non-functional requirements

| Dimension | Requirement | Verification |
|---|---|---|
| Always on | 24/7 operation; single process; self-recovery after restart; steady-state memory under 1 GB | Seven-day run with no restart, no leak, and zero missed scheduled occurrences |
| Single user | One deployment, one owner; no accounts, tenants, or billing | No user table in configuration or data; the console is reachable only from the host or a private network |
| Security and approval | Workspace-write by default; out-of-scope actions fail closed; plaintext credentials never reach logs or model context | One case each for out-of-scope write, dangerous command, and vault read |
| Brand | 玲珑 in Chinese, AgileClaw in English; no DeepSeek product name | Walkthrough of interfaces, CLI, installers, and notification copy |
| Language | Chinese first, English kept in step; all interface copy from dictionaries, none hardcoded | Missing-key scan plus a switch walkthrough |
| Maintenance model | Self-maintained after extraction: no upstream sync; security fixes and dependency upgrades are ours | Independent-maintenance rehearsal: upgrade one dependency and release inside this repository without touching upstream |
| Plugin-contract compatibility | Community dsh plugins integrate without code changes: Cordis service names, `dsh.*` manifest keys, and `engines.dsh` stay unchanged (settled, see 8.1 D7 and AG-37) | Install one DingTalk plugin into a profile and make it work with no code change |
| Privacy | Telemetry off by default; outbound requests limited to configured providers and channels | Packet inspection plus configuration review |
| Data and backup | Data lives under `~/.agileclaw`; sessions, attachments, memory, and the vault in separate directories; backup is one directory | Backup and restore rehearsal: history and memory usable on another machine |

### 6.1 Consequences of independent maintenance

Once the backbone is extracted, upstream fixes and improvements no longer arrive: security patches, dependency upgrades, and alignment with new dsh features are ours, which is the cost the owner explicitly accepted. Three countermeasures apply: record project changes in the repository's own change and security notes; upgrade dependency versions inside this repository only; and state in each module which backbone layer it depends on, so failures can be located quickly.

## 7 MVP roadmap

Each MVP is a small delivery that can be verified and reverted on its own; the order is the dependency order. The next phase starts only after the previous one passes acceptance.

| Phase | Goal | Features | Depends on | Done when |
|---|---|---|---|---|
| MVP-0 skeleton | Rebrand, and prove the trimmed backbone still runs | AG-03 | None | The backbone in the new repository starts; the console shows 玲珑; headless completes one real model call |
| MVP-1 compatibility layer | Community plugins install without code changes | AG-37 | MVP-0 | A fresh profile installs `@dingtalk-real-ai/dsh-dingtalk` with no plugin code change, and one message round trip succeeds |
| MVP-2 resident and usable | The console is usable every day | AG-01 AG-02 AG-04 AG-11 AG-13 AG-15 AG-16 AG-25 | MVP-1 | The service installs and self-recovers; one multi-turn session with tools completes; one dangerous command is blocked; cost is visible |
| MVP-3 DingTalk two-way (community plugin) | The owner's daily use happens there | AG-05 AG-06 | MVP-2 | A real-device connectivity test passes (needs the owner's DingTalk enterprise application credentials); direct-chat to reply closes the loop; files go both ways; a direct-chat notification arrives |
| MVP-4 proactive loop | It starts working unprompted | AG-08 | MVP-3 | A 10-minute task runs 24 hours with zero missed occurrences and pushes only on real change |
| MVP-5 skills and extension | The owner can teach it | AG-17 AG-18 AG-20 | MVP-2 | Three real skills migrate and run; experience documents reviewable; one MCP server connected |
| MVP-6 office work | Homework and reports complete inside it | AG-21 AG-22 | MVP-2 | Office and PDF previews keep layout; a recalculated workbook returns; attachments round-trip |
| MVP-7 vault and autofill | It can sign in and act for you | AG-23 AG-24 | MVP-2 | Autofill succeeds after saving a login; human takeover returns; the audit is complete |
| MVP-8 event triggers | Collection moves from polling to events | AG-09 | MVP-4 | A mail or calendar event triggers within 30 seconds; repeated delivery does not rerun |
| MVP-9 branches and side conversations | Parallel exploration without derailing the main line | AG-14 | MVP-2 | A branch keeps the parent prefix; a side conversation can be merged or abandoned |

Why this order: first bring the backbone into the new repository and make it run, then build the compatibility layer right away — it is the precondition of every community-plugin route and is itself one small verifiable delivery; after that make the console and the resident service solid because they are used every day, and then attach DingTalk. The proactive loop needs DingTalk to deliver value to the owner, so it follows the channel directly. Skills, documents, and the vault are independent and ordered by use frequency. Branches are experience work that can be pulled earlier; the desktop shell is not built and a PWA install replaces it; memory is not on the current route.

Boundaries for each MVP (what it does, and what it deliberately does not):

- MVP-0: rebrand and make the backbone run only; no channels, no skill migration.
- MVP-1: the compatibility layer's six pieces and one real-machine round trip only; no channel features, no plugin store.
- MVP-2: single-host resident service and console only; no DingTalk, no notifications.
- MVP-3: receiving and replying only, and only through the community plugin; we build no adapter, no interactive cards, no group administration.
- MVP-4: one collection task only; no event triggers, no multi-task orchestration.
- MVP-5: skill loading and experience records only; no automatic skill generation.
- MVP-6: preview, conversion, and recalculation only; no online collaborative editing.
- MVP-7: website login autofill and takeover only; no password-generation marketplace.
- MVP-8: one event source only; no generic event bus.
- MVP-9: branches and side conversations only; no cross-session merge conflict resolution.

## 8 Settled decisions, assumptions, and open questions

### 8.1 Settled decisions (owner, 2026-11-30)

- D1 Independent project: AgileClaw is a new project whose backbone is extracted from dsh (Cordis, boot, sessions, agent, tools, models, skills, schedule, and the web console) and then maintained here; it does not depend on published dsh packages and does not sync upstream (the former assumption A5 is void).
- D2 DingTalk: we neither build it ourselves nor move V2's 20.6k-line connector; we integrate the community plugin `@dingtalk-real-ai/dsh-dingtalk` (no `engines.dsh` declaration, released before the current dsh, unverified organization; risks and the pass condition are in section 4 and MVP-2).
- D3 Feishu: the same route as DingTalk, a community plugin; first choice `dsh-connect`, usable but needing a real Linux test.
- D4 Memory: not built for now; when it is wanted, use the documented in-repo MCP memory path (which needs only `packages/mcp/mcp-client`), with DSH-native memory plugins as the alternative (the former assumption A12 is void).
- D5 Community-plugin scan: a read-only scan is running in parallel and its report is authoritative; this document predicts neither whether such plugins exist nor their names.
- D6 Desktop shell: no desktop build (AG-12 drops to Later); extraction removes `apps/desktop`, `apps/desktop-host`, and `apps/desktop-publisher`, recoverable from git history if needed; installing the Web console as a PWA replaces it.
- D7 Compatibility layer: add AG-37, the dsh plugin compatibility layer, as a component this project owns (working name `dsh-compat`), with the six pieces in section 4. It cannot be a single Cordis plugin: manifest keys, the command, the home environment variable, and module resolution all live outside the plugin runtime, so it spans boot, plugin management, the CLI, and the profile template. The cost is stated honestly: an incomplete rebrand (the plugin ecosystem still shows `dsh`) in exchange for community plugins that need no code changes; piece (f), runtime module resolution, is the only unverified one, with a one-line patch on the adopted plugin as the fallback.

One consequence in a sentence: D1 means upstream fixes and improvements no longer arrive, so patches, security fixes, and dependency upgrades are ours (see 6.1). D2 to D4 mean the schedule for channels and memory depends on the community, not on our own plan.

### 8.2 Assumptions

Each assumption states its basis; when the evidence contradicts it, overturn it rather than work around it.

- [Assumption A1] Single owner, self-hosted, always on. Basis: V2's real form is one `~/.openclaw` on one machine.
- [Assumption A2] The host is a Linux server or a personal Mac; Windows is not a service host. Basis: the dsh sandbox backends are bwrap, Landlock, and Seatbelt, and no desktop client is in this product's scope (AG-12 is Later).
- [Assumption A3] DingTalk is the only first-class channel; other channels go to Later. Basis: inventory #2 and secret sauce #2; the 283 missions show no other channel in use.
- [Assumption A4] Chinese interface first, English kept in step. Basis: the i18n completeness of F8 and the Chinese locale shipped with dsh.
- [Assumption A5] DeepSeek is the default model provider but not the brand. Basis: the owner asked only to change the brand name; the model is an integration.
- [Assumption A6] Data directory `~/.agileclaw`; `~/.openclaw` stays read-only during migration. Basis: dsh home-layout conventions and migration safety.
- [Assumption A7] The DingTalk capability baseline is the current V2 connector: direct chat, group mentions, files, cards, and direct-chat notifications. This is the acceptance baseline, not code to move.
- [Assumption A8] The default permission preset is workspace-write and dangerous actions ask. Basis: dsh permission presets and fail-closed approval.
- [Assumption A9] Migrate only the skills actually in use (the collector family and workspace skills); the repository's 49 bundled skills arrive on demand.
- [Assumption A10] The vault and autofill take V2's F1 as the specification baseline; the security model is not redesigned.
- [Assumption A11] No multi-user, accounts, or quotas.
- [Assumption A12] Telemetry is off by default.
- [Assumption A13] The console initially keeps dsh Web's visuals and information architecture with only the brand changed; V2's skeuomorphic skin is not migrated. Basis: F7's 64k styles do not fit the new interface structure.

### 8.3 Open questions (each with a recommended default)

- Q1 Host and deployment form: Linux server first or personal Mac first? Recommended default: Linux first with equal Mac support, both install scripts in the same phase.
- Q2 Vault priority: move it from MVP-7 to MVP-5? Recommended default: keep MVP-7, because it depends on mature browser automation.
- Q3 Old data migration scope: migrate session history? Recommended default: migrate skills and the vault only; if memory takes the MCP route, assess its import format with the chosen MCP server; session history stays behind as read-only reference.
- Q4 Public exposure: should the console be reachable from the internet? Recommended default: no; use a tunnel plus a token when needed.
- Q5 How does a profile resolve our runtime packages after the scope rename? Today: before mounting any plugin row, the launcher computes one immutable runtime resolution from the running installation and the bundle dependency graphs and installs it into Node's ESM and CommonJS resolvers (`createRuntimeResolution` in `packages/boot/app-boot`); installation entries come from the installation's own dependency scope, profile entries come from packages pnpm installed into `$DSH_HOME/profiles/<name>/node_modules` (`nodeLinker: hoisted`, `autoInstallPeers: false`), and bundle rows bind through the bundle's own dependencies. Names are the keys of that table, so a scope rename is more than copy. Two routes: keep alias entries for the old names in the runtime resolution (or publish thin same-name alias packages), or put pnpm overrides in the profile template mapping old names to the new packages. Recommended default: the first route — keep today's installation-supplies-the-entry mechanism, swap the keys to `@agileclaw/*`, and retain alias entries for `@deepseek-ai/dsh-*` and `@deepseek-ai/cordis`, so compatibility is a property of the installation and users never edit a profile.

## Appendix A: V2 capability inventory (38 items) to product ownership

Ownership has five values: reuse the backbone (extract the dsh module into the new project and maintain it here), integrate a community plugin, build, migrate from V2, drop. The feature column points at IDs from section 4.

| # | V2 capability | Ownership | Feature | Notes |
|---|---|---|---|---|
| 1 | Cron automation | Reuse the backbone | AG-08 | dsh scheduled tasks offer seven timing kinds and deliver to sessions |
| 2 | DingTalk channel | Integrate a community plugin | AG-05 | `@dingtalk-real-ai/dsh-dingtalk`; the behavior baseline comes from V2, but no V2 code moves |
| 3 | Outbound notifications | Build | AG-06 | IM send is available; desktop notifications must be added |
| 4 | Console chat surface | Reuse the backbone | AG-11 | Use the web application and change only the brand |
| 5 | Console skin and design system | Drop | AG-03 | 64k styles do not fit the new interface structure |
| 6 | Session list, branches, fork, rewind, groups, children | Reuse the backbone | AG-13 AG-14 | Branches and side conversations land in MVP-9 |
| 7 | Side conversations | Migrate from V2 | AG-14 | dsh has an experimental sidechat; behavior follows V2 |
| 8 | Agent runtime | Reuse the backbone | Core | The agent loop is not modified |
| 9 | Tool catalog of about 80 tools | Reuse the backbone | AG-16 | Trim to the used set; quantity is not a goal |
| 10 | Receive-to-reply pipeline | Integrate a community plugin | AG-05 | The pipeline arrives with the community plugin, which does not use `ctx.im` and injects core services directly |
| 11 | Gateway RPC with 519 methods | Drop | Core | dsh uses Typert RPC and direct connections |
| 12 | Gateway protocol package | Drop | Core | The interface contract ships with dsh |
| 13 | Plugin SDK and loader | Reuse the backbone | AG-37 | Keep the dsh bundle and loader, and let the compatibility layer make community plugins integrate without code changes |
| 14 | Channel contract and 27 channels | Drop the breadth | AG-05 AG-07 | Keep DingTalk; Feishu prefers `dsh-connect`, pending a real test |
| 15 | Skill discovery and loading | Reuse the backbone | AG-17 | SKILL.md is compatible; allowed-tools and deeper scanning are absent |
| 16 | Skill workshop and curation | Build | AG-18 | Thin implementation, review flow retained |
| 17 | Skill experience documents | Migrate from V2 | AG-18 | Promote, retire, and restore behavior carries over |
| 18 | Memory host and plugins | Integrate a community plugin | AG-19 | Use the in-tree MCP memory path; DSH-native memory plugins are the alternative |
| 19 | active-memory plugin | Drop | AG-19 | A behavior reference only; no code moves; MCP is the preferred memory route |
| 20 | Password vault | Migrate from V2 | AG-23 | 8.6k lines; the security model carries over |
| 21 | Browser automation, autofill, takeover | Build | AG-24 AG-23 | Use the experimental browser providers in the backbone; migrate autofill and takeover from V2 |
| 22 | Office PDF preview (Gotenberg) | Reuse the backbone | AG-21 | office-kit replaces the sidecar container |
| 23 | File and attachment pipeline | Reuse the backbone | AG-22 | Content-addressed storage and uploads are ready |
| 24 | State store, migrations, audit | Reuse the backbone | Core | SQLite sessions and audit live in dsh |
| 25 | Configuration and doctor commands | Reuse the backbone | AG-02 | A thin wrapper over the dsh self-check |
| 26 | Command line | Reuse the backbone | AG-01 | A thin own launcher |
| 27 | 82 model providers | Drop the breadth | AG-04 | Keep at most six plus OpenAI-compatible endpoints |
| 28 | Model catalog and pricing | Reuse the backbone | AG-04 AG-25 | Price data and statistics are ready |
| 29 | Provider templates and model picker | Reuse the backbone | AG-04 | Already in the settings page |
| 30 | Device fleet and executor | Later | AG-30 | Keep the capability seam, do not invest in breadth |
| 31 | Computer use | Later | AG-30 | dsh has an experimental implementation |
| 32 | Voice calls, meeting bots, read-aloud | Drop | AG-31 AG-28 | Calls and meetings are out; read-aloud goes to Later |
| 33 | Media generation and understanding | Drop | AG-32 | No usage evidence |
| 34 | Canvas, boards, dashboards | Drop | AG-33 | No usage evidence |
| 35 | TUI, wizard, ACP, claws, fleet, cloud workers | Drop | AG-34 | Side forms |
| 36 | Native applications | Drop | AG-12 AG-35 | No desktop shell — extraction removes it; no mobile |
| 37 | Brand and Chinese copy | Migrate from V2 | AG-03 | Copy, terminology, and persona carry over |
| 38 | Collector, agenda, and DingTalk operations packages | Migrate from V2 | AG-08 AG-09 | Used as specification and deployment configuration |

## Appendix B: dsh capability coverage

Three categories: native (product support), experimental (can be enabled, not committed), and gap (needs our own implementation or a community plugin). The table describes dsh's current implementation; those modules are extracted into the new project and maintained here, so dsh is the source of the backbone, not a runtime dependency. This table stops at the area level; the per-package keep or drop decision belongs to M12.

| Area | dsh today | Category | Product decision |
|---|---|---|---|
| Sessions and persistence | Append-only event log, JSONL and SQLite backends, adjacent migration chain | Native | Use directly (AG-13) |
| Agent loop | Separate agent and agent-loop packages with four interception points | Native | Use directly, never modify the loop |
| Tool registration and execution | Scoped tool registry and a guarded execution pipeline | Native | Use directly (AG-16) |
| Scheduled tasks | Seven timing kinds delivering to existing or new sessions | Native | Use directly (AG-08) |
| Heartbeat and idle inspection | Absent | Gap | Approximate with scheduled tasks and an idempotent guard (AG-10) |
| Approval | Request and answer separated, fail closed; console, SDK, and ACP answerers | Native | Add the DingTalk-side answerer (AG-15) |
| Sandbox and permission presets | bwrap, Landlock, and Seatbelt backends with three presets | Native | Use directly (AG-15) |
| Skills | SKILL.md loading with layered priority; no allowed-tools, single directory level | Native | Use directly and rewrite skills during migration (AG-17) |
| Skill experience and workshop | Absent | Gap | Build (AG-18) |
| Memory | No native implementation; `docs/user/guide/mcp-memory.md` documents three pinned MCP memory servers | Gap | Use the in-tree MCP route, needing only `packages/mcp/mcp-client`; not built for now (AG-19) |
| IM channels | Experimental: Feishu/Lark and QQ adapters; every chat shares one session by default; no automatic replies, no approval answerer | Experimental | Discardable: community channel plugins use neither `ctx.im` nor `vendor/im` (AG-05) |
| DingTalk | CLI connector only: official dws plus skills, which is a model tool rather than a message channel; dws supports macOS and Windows x64 only | Native (tool side) | Integrate the community plugin `@dingtalk-real-ai/dsh-dingtalk` (AG-05) |
| Connectors (vendor CLIs) | `packages/connector/*`: hands a vendor CLI to the model, not a message channel | Native (tool side) | Discardable, unless a document or spreadsheet capability is needed |
| Office documents | office-kit renders, converts, and recalculates, with a preview sidebar | Native | Use directly (AG-21) |
| Attachments | Content-addressed storage, upload, drag-and-drop, image injection | Native | Use directly (AG-22) |
| Browser automation | Experimental: Playwright, Chrome DevTools, and Stagehand MCP providers | Experimental | Choose one (AG-24) |
| Computer use | Experimental: native macOS and Windows implementations | Experimental | Do not invest yet (AG-30) |
| Web search and fetch | web_search and web_fetch with DeepSeek and anonymous HTTP backends | Native | Use directly (AG-16) |
| MCP | Client, manager, resources, and account registration | Native | Use directly (AG-20) |
| Web console | Full conversation interface, sidebars, plugins page, settings, approval, timing and cost stats | Native | Use directly (AG-11) |
| Desktop | Electron for macOS and Windows with an update channel | Native | Removed during extraction; recoverable from git history (AG-12) |
| Service management | No service install, no health endpoint, no CLI self-update | Gap | Build (AG-01 AG-02) |
| Model providers | DeepSeek natively, the pi-ai catalog for major vendors, any OpenAI-compatible endpoint | Native | Use (AG-04) |
| Plugin distribution | Bundle manifests, install command, plugin market index | Native | Reuse, with AG-37 carrying plugins written against the old scope |
| Credentials and settings | Credential references and records, settings write-back, accounts | Native | Use |
| Password vault | Absent; only API-key credentials | Gap | Migrate from V2 (AG-23) |
| Multi-user and accounts | No account system; a single owner token | Gap | Do not build (AG-36) |
| Mobile | Absent | Gap | Do not build (AG-35) |
| Telemetry | OpenTelemetry and product analytics | Native | Off by default (A12) |
| Session sharing | Experimental LiveShare | Experimental | Later (AG-29) |
### Backbone keep and discard (scan §5 recommendation)

Reading the candidates' actual `inject` and `ctx.get` calls, the service names below must stay unchanged for community plugins to integrate without code changes; this is the list AG-37 must preserve (8.1 D7) and the keep baseline for backbone trimming.

- `packages/core/agent` (`ctx.agents`)
- `packages/core/session` (`ctx.sessions`)
- `packages/core/agent-default-model` (`ctx.agentDefaultModel`)
- `packages/core/tools` plus `tool-registry-native` (`ctx.tools`)
- `packages/core/system-prompt` (`ctx.systemPrompt`)
- `packages/preset/agent-preset-registry` (`ctx.agentPresets`) plus the permission presets
- `packages/credentials/authorization` (`ctx.credentials`)
- `packages/workspace/workspace` (`ctx.workspaceRegistry`)
- `packages/session-query` (`ctx.sessionQuery`)
- `packages/llm` (`ctx.llm`)
- `packages/schedule` (timing and heartbeat)
- `packages/mcp/mcp-client` (the only requirement for the MCP memory route)
- Web side: `client-runtime`, `client-ui-slots`, `client-ui-settings`, `client-locale`, `client-connection`, `api-remotes`, `api-session-controller`

The following can be discarded because no community plugin depends on them:

- `packages/experimental/im`, `packages/experimental/im-bundle`, and `vendor/im/*`
- `packages/connector/*` (vendor CLI wrappers; revisit if a document or spreadsheet capability is needed later)
