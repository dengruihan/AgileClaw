# Loadable Harness plugin packages

This file is GENERATED from workspace manifests (`scripts/gen-plugin-packages.ts`) and verified fresh by `pnpm run verify-plugin-packages` (part of `doc-sync`); do not edit it by hand.

Every package below exports a Cordis plugin that a bundle patch can name in a Loader row. `Config` marks packages whose row accepts a `config` mapping; read the mounted schema from `Config.listConfigs` through `cordis_inspect` (filter by `name`, then query the `entry` id) when available, otherwise from the package README. Packages under `experimental` are pre-stable.

## account

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-deepseek-account` | yes | Sign in to DeepSeek and manage account credentials and notifications |
| `@agileclaw/dsh-deepseek-auth` | no | DeepSeek request authentication (ctx.deepseekAuth): choose between the API key and the account sign-in for one DeepSeek API request and release its headers |

## api

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-api-gateway` | yes | Typert Remote Host dispatcher and Client API endpoint |
| `@agileclaw/dsh-api-job-controller` | yes | Job Remote observation stream and the reference-counted client job-output service |
| `@agileclaw/dsh-api-remote-access` | no | Method-level Remote access control for non-owner Peers and the per-Peer access snapshot |
| `@agileclaw/dsh-api-remotes` | no | Remote BFF assembly for application-selected Host capabilities |
| `@agileclaw/dsh-api-session-controller` | yes | Session Remote commands, cold reads, and live control transport |
| `@agileclaw/dsh-api-settings-controller` | yes | Remote owner for the configuration surfaces over the settings-domain seams |
| `@agileclaw/dsh-api-workspace-controller` | yes | Workspace Remote commands and reconnect-safe state transport |
| `@agileclaw/dsh-api-workspace-files` | yes | Workspace file service and Client resource provider: bounded reads, directory listing, and live metadata over the workspaceFiles Remote namespace |

## attachment

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-attachment-local` | yes | Private content-addressed DSH_HOME attachment storage |

## boot

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-config-editor` | no | Persist plugin configuration through profile patches and Loader reconciliation |
| `@agileclaw/dsh-hmr` | yes | Coordinated module and profile configuration hot reload |
| `@agileclaw/dsh-plugin-manager` | yes | Current-profile plugin and bundle management shared by the agc CLI, Web, and agent tools |
| `@agileclaw/dsh-plugin-market` | yes | Configured plugin market indexes for the Web Discover page and the plugin_market agent tool |

## browser-use

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-browser-use` | no | Exclusive named browser-use provider registration |

## bundle

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-headless` | yes | The AgileClaw one-shot bundle: a direct core Agent/Session runner over dsh-base with no Host, HTTP, or browser layer |
| `@agileclaw/dsh-web-app` | yes | The AgileClaw browser-surface bundle: the web patch layer over dsh-base plus the runtime glue plugin (frontend dist serving, bash runtime variables, URL line) |

## client

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-client-config` | no | Types of browser-synced plugin configuration |
| `@agileclaw/dsh-client-connection` | yes | Authenticated RPC transport and generation lifecycle |
| `@agileclaw/dsh-client-file-upload` | no | Agent-scoped browser file upload, streaming intake, and staged receipt service |
| `@agileclaw/dsh-client-hmr` | yes | Web client graph and rebuilt-bundle delivery over an authenticated Remote stream |
| `@agileclaw/dsh-client-locale` | no | Locale plugin: Host-backed preference, extensible language catalog, browser fallback, and typed built-in dictionaries |
| `@agileclaw/dsh-client-modules` | no | Client module system, dual-face: node half composes the __DSH_BOOT__ entry graph (incremental dsh.client scan, bundle route, index tap, webPlugins service); browser half is the lazy-CJS module table the vendored cordis Loader consumes as its internal seam |
| `@agileclaw/dsh-client-product-analytics` | yes | Product event collection and authenticated Host reporting |
| `@agileclaw/dsh-client-remote-connection` | yes | QR login, private login links, and owner-approved browser pairing |
| `@agileclaw/dsh-client-resources` | no | Unified client resource model: protocol-registered providers turn URL addresses into live values, consumed through the useResource global standard hook |
| `@agileclaw/dsh-client-script-realm` | no | Direct-reference script environments and Cordis-owned provider registration |
| `@agileclaw/dsh-client-script-realm-iframe` | no | Optional iframe ScriptRealm provider |
| `@agileclaw/dsh-client-shortcuts` | yes | Application keyboard command registry and physical-key routing |
| `@agileclaw/dsh-client-ui-action-cards` | no | Action cards below completed answers: the shared card frame, kind bodies and the layer that hides the answer blocks offering them |
| `@agileclaw/dsh-client-ui-agent-preset` | no | Agent-preset surfaces: the default for later sessions, this session's seat, and the composition editor |
| `@agileclaw/dsh-client-ui-agent-team` | no | Web shared task board for a subagent tree |
| `@agileclaw/dsh-client-ui-approval` | no | Approval composer takeover over the scoped Remote Event waterfall |
| `@agileclaw/dsh-client-ui-attachment` | no | Dynamic attachment presentation plugin for conversation input, message-image, and trajectory image slots |
| `@agileclaw/dsh-client-ui-brand-official` | no | Official AgileClaw brand artwork and click-triggered home background |
| `@agileclaw/dsh-client-ui-chat` | no | Chat Conversation target, node definitions, renderers, and details surface |
| `@agileclaw/dsh-client-ui-commands` | no | Client command surface: global directory cache, '/' source, three command UI kinds, popupSelect registry |
| `@agileclaw/dsh-client-ui-connector-account` | no | Connector account surfaces: the Host registry CLI app plugins and MCP connectors register their accounts with, and the Plugins page section, title tag, activation prompt, and notices it serves over one Remote |
| `@agileclaw/dsh-client-ui-context-menu` | yes | Typed, plugin-extensible context menus with captured targets and shared Web presentation |
| `@agileclaw/dsh-client-ui-conversation` | no | Target-neutral Conversation assembly, shell, composer, queue, and view navigation |
| `@agileclaw/dsh-client-ui-deliverables` | no | Changed-files card with per-file comparison tabs, delivery cards, and clickable final-response file references for Web |
| `@agileclaw/dsh-client-ui-directory-picker-browse` | no | In-app directory browsing surface: the workspace directory-flow owner rendering the host's listing and creation primitives |
| `@agileclaw/dsh-client-ui-dockkit` | no | Docking layout kit: split-tree engine with invertible operations, and the React components that render and drive it (zero cordis) |
| `@agileclaw/dsh-client-ui-file-actions` | no | Original-file saving and image clipboard actions for Web and Desktop |
| `@agileclaw/dsh-client-ui-file-drag` | no | Application-owned file drag transfers and localized failure feedback |
| `@agileclaw/dsh-client-ui-goal` | no | Session goal surface: GoalBar docked above the composer, read from the goal session projection |
| `@agileclaw/dsh-client-ui-input-trigger` | no | Input trigger pipeline: '/' and '@' detection, candidate menu, pick routing to registered sources |
| `@agileclaw/dsh-client-ui-jobs` | no | Session panel background-job list with on-demand streaming record panels |
| `@agileclaw/dsh-client-ui-layout` | no | Shell plugin: three-column AppFrame with drag handles, ctx.layout viewing-state service (navigation + panels) |
| `@agileclaw/dsh-client-ui-message-feedback` | no | The Web feedback surface: per-message Like/Dislike in the assistant-message action strip and the feedback dialog behind both ratings and /feedback, backed by the messageFeedback and sessionFeedback Host Remotes |
| `@agileclaw/dsh-client-ui-model-selection` | no | Model selection over the shared model catalog, Session projection, and session.selectModel |
| `@agileclaw/dsh-client-ui-permission-presets` | no | Permission surfaces: a new-session default in General settings and a current-session /permission popup over the permissions projection |
| `@agileclaw/dsh-client-ui-plan` | no | Plan mode controls, persistent transcript plan cards, and sidebar Markdown previews |
| `@agileclaw/dsh-client-ui-plugin-manager` | yes | Plugin management for the AgileClaw Web client: the sidebar Plugins panel installs, enables, disables, retries, and composes installed plugin packages |
| `@agileclaw/dsh-client-ui-plugin-market` | no | Discover tab of the AgileClaw Web Plugins page: browse configured plugin market indexes and install their bundles |
| `@agileclaw/dsh-client-ui-primitives` | no | Pure React atoms for the AgileClaw Web UI: controls, icons, markdown, and JSON inspectors (zero cordis) |
| `@agileclaw/dsh-client-ui-reference` | no | Unified Web @file and @session reference source |
| `@agileclaw/dsh-client-ui-renderer` | no | Browser UI renderer: React slot bindings, ctx.uiRenderer, and the assembled application root |
| `@agileclaw/dsh-client-ui-responsive` | no | Window media-query answers and mobile-device detection for every Web Client Slot component |
| `@agileclaw/dsh-client-ui-schedule` | no | Host task management page and Session reminder catalog |
| `@agileclaw/dsh-client-ui-secret-mask` | no | Web display masking for recognized credentials in sent user text |
| `@agileclaw/dsh-client-ui-session` | no | Session Controller adapter for React and session-scoped slots |
| `@agileclaw/dsh-client-ui-session-panel` | no | Floating Session panel opened from the Session header, composed of sections that plugins register |
| `@agileclaw/dsh-client-ui-session-status` | no | Client Session status table over Host reading records: running state, the effective pending interaction, and read or unread reminders shared by clients of one Host |
| `@agileclaw/dsh-client-ui-settings` | no | Settings domain base plugin: shared configuration forms and the canonical settings slot-type contract |
| `@agileclaw/dsh-client-ui-settings-account` | yes | Manage DeepSeek login and open Platform billing pages |
| `@agileclaw/dsh-client-ui-settings-agent-loop` | no | Settings page of the agent loop on the AgileClaw Web client's Plugins page: the parallel tool-call cap of the agent-loop namespace |
| `@agileclaw/dsh-client-ui-settings-general` | no | Settings ownerless-copy and product onboarding plugin: the General section, shell trigger/header chrome content, settings dictionaries, and the versioned welcome notice |
| `@agileclaw/dsh-client-ui-settings-models` | yes | Models settings and shared product-onboarding dialogs over existing settings and credential joins |
| `@agileclaw/dsh-client-ui-settings-session-log` | no | General settings control for Session-log upload with DeepSeek API requests |
| `@agileclaw/dsh-client-ui-settings-shell` | no | Settings page of the shell executor on the AgileClaw Web client's Plugins page: the command timeout and the per-stream output cap of the shell namespace |
| `@agileclaw/dsh-client-ui-settings-subagent` | no | Settings page of Subagent delegation on the AgileClaw Web client's Plugins page: recursion depth, parallel capacity, the default Subagent model, and the models agents may choose for subagents |
| `@agileclaw/dsh-client-ui-settings-web-search` | no | Settings page for web search and fetch on the AgileClaw Web client's Plugins page: the Search and Fetch provider menus, the DeepSeek Search API result count, DeepSeek Search and Fetch API billing, and legacy Messages search settings |
| `@agileclaw/dsh-client-ui-shortcuts` | no | Keyboard shortcut reference, recording, and local preference editing |
| `@agileclaw/dsh-client-ui-sidebar` | no | Sidebar plugin: session multi-level tree, search, grouping, state dots |
| `@agileclaw/dsh-client-ui-sidebar-browser` | no | Sandboxed Web browser tabs for the right Sidebar |
| `@agileclaw/dsh-client-ui-sidebar-documentpreview` | yes | Extensible Sidebar previews for Office documents, spreadsheets, Markdown, code, images, PDF, HTML, and plain text |
| `@agileclaw/dsh-client-ui-sidebar-files` | no | The workspace files page and one workspace directory tree per pane beside docked and floating file previews, listed lazily over the workspaceFiles Remote namespace |
| `@agileclaw/dsh-client-ui-sidebar-right` | no | Right Sidebar: the docking surface's session-bound state, its panel and header expand control, and the navigation service over it |
| `@agileclaw/dsh-client-ui-skill` | no | Web skill references and the dedicated skill tool row |
| `@agileclaw/dsh-client-ui-slots` | no | Slot registry pure core: typed ordinary Slots and reusable Component Factories, derived props, Store seats, and renderer installation |
| `@agileclaw/dsh-client-ui-subagent` | no | Subagent conversation catalog, continuation routing UI, and '@' reference source |
| `@agileclaw/dsh-client-ui-theme` | yes | Theme plugin: Host bootstrap for the pre-plugin palette; ThemeRuntime for light/dark/system state and icon replacements; --dsw-* token styles and Appearance settings row |
| `@agileclaw/dsh-client-ui-tool` | no | Client Tool call-tree renderer and keyed per-tool presentation slot |
| `@agileclaw/dsh-client-ui-trajectory` | yes | Trajectory event ledger and timing overview with live tool-result inspection |
| `@agileclaw/dsh-client-ui-user-questions` | no | Web ask_user_question composer takeover and plan-review presentation UI |
| `@agileclaw/dsh-client-ui-workflow-run` | no | Durable workflow-run Conversation Node and nested member disclosure for the AgileClaw Web client |
| `@agileclaw/dsh-client-ui-workspace` | no | Workspace picker plugin: one WorkspacePicker registered into the sidebar and empty-state workspace slots |

## compaction

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-command-compact` | no | Human-facing slash command for explicit session compaction |
| `@agileclaw/dsh-compaction-basic` | yes | Token-meter-driven compaction policy and LLM summarization backend for AgileClaw |
| `@agileclaw/dsh-compaction-image-offload` | no | Durable image offload for image-capable routes: replace over-budget request images with placeholders and retry |
| `@agileclaw/dsh-compaction-tool-result-pruner` | yes | Replay-safe model-free head/middle/tail pruning for tool-result surface nodes |

## context

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-agent-instructions` | yes | Workspace context loader for AGENTS.md/CLAUDE.md instruction files |
| `@agileclaw/dsh-file-reference-local` | yes | Local-filesystem ctx.fileReferences provider with bounded fuzzy indexes |
| `@agileclaw/dsh-session-reference` | yes | Cross-session snapshot references and durable untrusted model context (ctx.sessionReferenceResolver) |
| `@agileclaw/dsh-time-context` | yes | Durable per-step context with the current time and elapsed time |

## core

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-agent` | no | Agent interface, registry, initiator scope, and event vocabulary for AgileClaw |
| `@agileclaw/dsh-agent-default-model` | yes | Default model selection shared by Agent entry points |
| `@agileclaw/dsh-agent-loop` | yes | The concrete agent loop plugin for AgileClaw |
| `@agileclaw/dsh-agent-tool-presentation` | yes | Deprecated tool presentation selector; use dsh-tool-registry-native or dsh-tool-registry-ptc directly |
| `@agileclaw/dsh-session` | no | Event-sourced session store for AgileClaw |
| `@agileclaw/dsh-system-prompt` | yes | System prompt assembly registry for AgileClaw |
| `@agileclaw/dsh-tool-registry-native` | no | Native tool registry plugin |
| `@agileclaw/dsh-tool-registry-ptc` | yes | PTC program execution, tool bindings, and generated SDK prompts |
| `@agileclaw/dsh-tools` | no | Tool registry and execution pipeline for AgileClaw |

## credentials

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-authorization` | no | Authorization seam (ctx.authorization): plugin-owned flows that obtain a credential through a conversation with the human |
| `@agileclaw/dsh-credentials-local` | yes | File-backed credentials provider ($DSH_HOME/.env under the live process environment) for AgileClaw |

## deliverables

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-deliverable-file-references` | no | Shared model guidance for file links and deliverables across AgileClaw hosts |
| `@agileclaw/dsh-tool-present` | yes | Explicit workspace file delivery declarations for AgileClaw |
| `@agileclaw/dsh-workspace-changes` | yes | Per-turn workspace file changes recorded from git working-tree snapshots and whole-file captures, with per-file comparisons, for AgileClaw |

## document

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-office-kit` | yes | Shared Office rendering, conversion, and recalculation with bounded queues and caching |
| `@agileclaw/dsh-tool-document` | yes | Model-facing Office tools for rendering, converting, and recalculating documents |

## experimental

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-client-ui-sidechat` | no | Branch the conversation at its current point into a side conversation that opens in the right Sidebar |
| `@agileclaw/dsh-experimental-browser-use-playwright-mcp` | yes | Experimental per-Session Chromium browser tools through @playwright/mcp |
| `@agileclaw/dsh-tool-session-query` | yes | Workspace-authorized model-facing session history search, trace, and event read tools |
| `@agileclaw/dsh-webhook` | no | Fire-and-forget webhook rule runtime that creates Workspace-backed AgileClaw Sessions |

## extensions

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-cordis-client-runner` | no | Browser half of dynamic dual-half plugin packages: event subscription, closure evaluation, guard facade, and loader entries |
| `@agileclaw/dsh-cordis-host-runner` | yes | Dynamic package definition registry, host-half sandbox lifecycle, and invoke handler table for model-mounted dual-half packages |

## feedback

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-command-feedback` | no | Log-only session feedback: the record event, the sessionFeedback Host Remote, and the human-facing slash command |
| `@agileclaw/dsh-message-feedback` | yes | Canonical Session-log ratings and notes for finalized assistant messages |

## fs

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-fs-local` | yes | Local-filesystem implementation of AgileClaw filesystem seam (ctx.fs) |
| `@agileclaw/dsh-fs-observation-policy` | no | File-context policy plugin for AgileClaw — observed-state, read-before-edit, and version-guarded write/edit added over the ctx.fs provider seam through the fs/* event gate (no service API) |
| `@agileclaw/dsh-fs-sandbox` | yes | Sandbox-enforcing implementation of AgileClaw filesystem seam: fences write/edit by the per-call sandbox mode (read-only denies mutation, workspace-write contains it to the workspace + temp roots) while reads pass through |
| `@agileclaw/dsh-tool-fs` | yes | Model-facing filesystem tools (read, write, edit) over AgileClaw filesystem seam (ctx.fs) |
| `@agileclaw/dsh-tool-fs-search` | yes | Model-facing filesystem discovery tools (glob, grep) backed by the packaged ripgrep binary (@vscode/ripgrep) |
| `@agileclaw/dsh-tool-str-replace-editor` | yes | Model-facing view, create, literal replace, and line insert tool over the Harness filesystem service |

## goal

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-command-goal` | no | Human-facing slash command for persisted same-session goals |
| `@agileclaw/dsh-goal` | yes | Event-sourced same-session goal state and lifecycle service for AgileClaw |
| `@agileclaw/dsh-goal-round-driver` | no | Race-fenced same-session goal-round driver |
| `@agileclaw/dsh-tool-goal` | yes | Model-facing same-session goal tools with execution-time authority checks |

## guard

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-repeat-tool-reminder` | yes | Repeat-tool-call guard plugin: advisory reminders when an agent loops on identical tool calls |
| `@agileclaw/dsh-tool-call-timeout-policy` | no | Tool-call timeout policy: a tools/execute wrapper that arms a per-tool deadline on exec.signal and returns TOOL_TIMEOUT when it wins |

## host

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-host-authentication-token` | yes | Default token authentication provider and HTTP cookie exchange |
| `@agileclaw/dsh-host-directory-picker-auto` | no | Chooser of the directory-picker seam: mounts the browse backend and its client surface for AgileClaw web GUI host |
| `@agileclaw/dsh-host-directory-picker-browse` | yes | In-app browsing backend of the directory-picker seam (listing/creation primitives over the host filesystem) |
| `@agileclaw/dsh-host-frontend-static` | yes | SPA dist server for the Web shell: owns the webserver fallback seat, serving explicit index entries and static assets with traversal rejection and 404 misses |
| `@agileclaw/dsh-host-plugin-inventory` | no | Read-only Remote projection of current Cordis Loader plugin state |
| `@agileclaw/dsh-host-product-telemetry-otel` | yes | Explicit product usage events exported through OpenTelemetry HTTP logs |
| `@agileclaw/dsh-host-webserver` | yes | Web route-registration plugin: HTTP and upgrade routes, per-Peer index transform taps, and static dist fallback |

## interaction

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-action-cards` | yes | Optional action cards below answers: card state, user actions and status notices |
| `@agileclaw/dsh-commands` | no | Plugin-owned human command registry for AgileClaw UIs |
| `@agileclaw/dsh-permission-presets` | yes | User-facing permission presets (ctx.permissionPresets) for AgileClaw: one product-level Permissions select bundling the sandbox-mode and approval-policy knobs, written through to their own session events |
| `@agileclaw/dsh-tool-ask-user` | yes | Model-facing ask_user_question tool over the ctx.userQuestions seam |
| `@agileclaw/dsh-user-approval` | yes | User-approval seam (ctx.approval) for AgileClaw: one-shot permission decisions dispatched to composed answerers over the approval/request waterfall, fail-closed by default |
| `@agileclaw/dsh-user-questions` | no | Abstract user-questions seam (ctx.userQuestions) for asking the human during agent runs |

## jobs

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-jobs-local` | yes | Process-local implementation of AgileClaw background job registry seam |
| `@agileclaw/dsh-tool-jobs` | yes | Model-facing background job control tools (job_output, job_list, job_kill) over the ctx.jobs registry |

## llm

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-deepseek-llm-api-extensions` | no | Additive request-field registry for the official DeepSeek LLM API adapter |
| `@agileclaw/dsh-llm` | no | Provider-neutral LLM service interface for AgileClaw |
| `@agileclaw/dsh-llm-deepseek-account` | yes | DeepSeek account provider authentication and discovery |
| `@agileclaw/dsh-llm-deepseek-api-key` | yes | DeepSeek api-key provider authentication and discovery |
| `@agileclaw/dsh-llm-pi-ai` | yes | pi-ai-backed DeepSeek adapter for AgileClaw LLM seam (design-verification twin of dsh-llm-deepseek) |
| `@agileclaw/dsh-llm-retry` | yes | Provider-routed LLM request retry policy for AgileClaw |
| `@agileclaw/dsh-token-meter` | yes | Replay-aware token measurement service (ctx.tokenMeter) for AgileClaw |

## mcp

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-mcp-account` | no | MCP connector accounts on the Plugins page: each connector's OAuth server in the connector account registry, authorized through the MCP manager |
| `@agileclaw/dsh-mcp-client` | yes | MCP client bridge: connects to MCP servers and registers their tools on ctx.tools |
| `@agileclaw/dsh-mcp-manager` | yes | MCP server manager: a settings-driven fleet of mcp-client instances with runtime status, restart, and probe |
| `@agileclaw/dsh-mcp-resources` | no | Scoped MCP resource discovery and reading through shared model tools |

## plan

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-plan-mode` | yes | Logged per-agent plan mode with deployment guidance, a direct slash command, and a user-reviewed exit |

## preset

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-agent-preset` | yes | Declare an Agent capability composition in Cordis YAML |
| `@agileclaw/dsh-agent-preset-registry` | yes | Declarative Agent preset registry and profile-backed editing |
| `@agileclaw/dsh-persona` | yes | Composition-authored deployment persona section for AgileClaw |

## ptc-runtime

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-ptc-runtime-node` | yes | Node PTC execution with async function, REPL, scoped REPL and VM Script evaluators and optional retained state |

## sandbox

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-sandbox-local` | yes | Local process-sandbox backends for AgileClaw sandbox seam: bwrap, the npm-distributed landlock-run launcher, macOS Seatbelt, or the Windows ACL restricted-token runner — functionally probed, fail-closed |
| `@agileclaw/dsh-sandbox-policy` | yes | Per-call sandbox policy resolver and current model context: deployment fallbacks plus each session's mode and workspace root, shared by every enforcing capability family |

## schedule

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-schedule` | yes | Host-wide durable reminders with shared management and delivery to existing or new Sessions |
| `@agileclaw/dsh-tool-schedule` | no | Model-facing scheduled task tools (schedule_create, schedule_list, schedule_view, schedule_edit) over the Host ctx.schedule service |

## session

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-message-quotes` | no | Selected-text quotation and Markdown blockquote presentation |
| `@agileclaw/dsh-session-checkpoint-policy` | no | Semantic session durability checkpoints before model requests and tool side effects |
| `@agileclaw/dsh-session-log-deepseek` | yes | Incremental lossless session-log request extension for the official DeepSeek LLM API |
| `@agileclaw/dsh-session-persistence-jsonl` | yes | JSONL durable session persistence backend for AgileClaw |
| `@agileclaw/dsh-session-persistence-sqlite` | yes | SQLite Session event storage backend for AgileClaw |
| `@agileclaw/dsh-session-projection` | no | Session-projection seam: the merge-extensible projection type table, the provider contract, and the ctx.sessionProjections registry serving whole current values of log-derived per-session state |
| `@agileclaw/dsh-session-projection-cache` | yes | Persisted projection cache (ctx.sessionProjectionCache): durable per-session checkpoint records on the session_projcache storage domain (per-record layout), throttled write-behind, and the cached listing read |
| `@agileclaw/dsh-session-stats` | no | Whole-log conversation counts and wall times projection (sessionStats) for AgileClaw |
| `@agileclaw/dsh-session-telemetry-otel` | yes | Feedback-authorized Session logs over byte-bounded OpenTelemetry HTTP requests |
| `@agileclaw/dsh-session-title` | yes | Log-backed session title service and provider registry for AgileClaw |
| `@agileclaw/dsh-session-title-first-prompt-llm` | yes | First-message LLM provider plugin for AgileClaw session titles |
| `@agileclaw/dsh-session-turn-outline` | no | Whole-log turn outline projection (turnOutline) for AgileClaw |
| `@agileclaw/dsh-tool-session-control` | no | Send model-authored messages to ordinary Web Sessions with acceptance receipts |
| `@agileclaw/dsh-working-directory` | yes | Session working directories with durable changes and model context |

## session-query

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-session-log-export` | yes | Web Session-log ZIP export and Session Markdown copy |
| `@agileclaw/dsh-session-query-sqlite` | yes | Concrete ctx.sessionQuery backend with SQLite FTS5 search |
| `@agileclaw/dsh-tool-session-list` | no | Read-only paginated Workspace and Session metadata tools |

## settings

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-settings` | no | Abstract user-settings seam (ctx.settings) for AgileClaw |

## shared-texture

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-shared-texture` | no | Host and Client shared-texture Cordis services (ctx.sharedTexture) and renderer bridge types |

## shell

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-bash-local` | yes | Local-subprocess implementation of AgileClaw bash executor seam |
| `@agileclaw/dsh-bash-sandbox` | yes | Sandbox-consuming implementation of AgileClaw bash executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@agileclaw/dsh-shell-env` | yes | Tool-independent managed DSH_* shell environment registry |
| `@agileclaw/dsh-tool-bash` | yes | Model-facing bash tool with optional generic background-job and sandbox-escalation support |

## skill

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-skill` | yes | Agent skill provider registry for AgileClaw |
| `@agileclaw/dsh-skill-filesystem` | yes | Local filesystem skill provider for AgileClaw |
| `@agileclaw/dsh-skill-office` | yes | Bundled Word, PowerPoint, and Excel workflows and Office operation guidance |
| `@agileclaw/dsh-tool-skill` | yes | Model-facing skill loading tool for AgileClaw |
| `@agileclaw/dsh-tool-workspace-dependencies` | yes | The load_workspace_dependencies tool: absolute paths into a bundled Python, Node.js, and pnpm payload |

## spill

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-spill-local` | yes | Local-filesystem implementation of AgileClaw spill storage seam (private session-scoped files) |
| `@agileclaw/dsh-spill-policy` | yes | Token-budgeted tool-result retention with recoverable text and image paths |

## storage

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-storage` | no | Storage hub (ctx.storage): named backend registry plus mounted data-form facilities for AgileClaw |
| `@agileclaw/dsh-storage-domain` | yes | Domain data form (ctx.storage.domain): schema-validated, event-emitting KV domains over storage backends for AgileClaw |
| `@agileclaw/dsh-storage-json` | yes | JSON file KV storage backend for AgileClaw storage hub |

## subagent

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-subagent` | yes | Abstract subagent seam (ctx.subagents): named-provider registry for delegating to child agents |
| `@agileclaw/dsh-subagent-fork-in-process` | yes | In-process fork subagent backend: runs a child agent seeded with a prefix of the parent's log |
| `@agileclaw/dsh-subagent-spawn-in-process` | yes | In-process spawn subagent backend: runs a fresh child agent on ctx.agents |
| `@agileclaw/dsh-tool-subagent` | yes | Model-facing subagent delegation tool over the ctx.subagents seam |
| `@agileclaw/dsh-tool-subagent-control` | yes | Shared messaging, interruption, and child discovery tools for subagents |

## subprocess

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-subprocess-local` | no | Local-subprocess implementation of AgileClaw subprocess seam |

## team

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-agent-team` | yes | Shared task DAG and change waits for subagent trees |
| `@agileclaw/dsh-tool-agent-team` | yes | Scoped model-facing Agent Teams tools over ctx.agentTeams |

## telemetry

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-otel` | no | Cordis service for independent ordinary-event and byte-bounded Session-log OTLP channels |

## test-support

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-llm-replay` | yes | Replay LLM plugin: short-circuits llm/stream with model chunks reconstructed from a recorded session JSONL (keyless snapshot tests) |

## todo

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-tool-todo` | yes | Model-facing todo_write tool over AgileClaw event-sourced session log |

## typert

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-typert-loader` | yes | Loader integration for generated Typert package contributions |

## web

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-tool-web` | yes | Model-facing web tools (web_search, web_fetch) over AgileClaw web capability seam (ctx.web) |
| `@agileclaw/dsh-web` | yes | Abstract web access capability seam (ctx.web) for AgileClaw — search/fetch provider registry, registration-order-independent selection, request/result vocabulary, and the WebError taxonomy |
| `@agileclaw/dsh-web-deepseek-api` | yes | DeepSeek Search and Fetch API providers for the AgileClaw web capability seam (ctx.web) |
| `@agileclaw/dsh-web-fetch-http` | yes | Anonymous HTTP(S) fetch provider for AgileClaw web capability seam (ctx.web) |
| `@agileclaw/dsh-web-search-deepseek` | yes | DeepSeek-backed search provider (native web_search via the Anthropic-compatible API) for the AgileClaw web capability seam (ctx.web) |

## workflow

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-tool-workflow` | yes | Model-facing workflow tool: run a JavaScript orchestration script over ctx.workflowEngine |
| `@agileclaw/dsh-workflow-ptc` | yes | Workflow orchestration in the shared sandboxed Node PTC runtime |

## workspace

| Package | Config | Description |
|---|---|---|
| `@agileclaw/dsh-workspace` | no | Workspace entity registry (ctx.workspaceRegistry): durable workspace records with validated session attachment over the domain data form for AgileClaw |
