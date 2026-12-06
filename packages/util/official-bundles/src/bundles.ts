/** The bundle package names the AgileClaw installation selects, offers, installs on demand, or retires. */

/** Installation-owned defaults used when a shipped profile is first opened. */
export interface ProfileTemplate {
  /** Ordered bundle layer list. */
  bundles: readonly string[]
}

/** The shipped profile templates auto-initialized on first use, by name. */
export const PROFILE_TEMPLATES: Record<string, ProfileTemplate> = {
  web: {
    bundles: ['@agileclaw/dsh-base', '@agileclaw/dsh-web-app'],
  },
  headless: {
    bundles: ['@agileclaw/dsh-base', '@agileclaw/dsh-headless'],
  },
}

/**
 * Installation-owned bundle tuples that an earlier release wrote into a shipped profile; app-boot replaces an exact
 * match with the {@link PROFILE_TEMPLATES} entry of the same name and leaves every other list untouched.
 */
export const INSTALLATION_OWNED_PROFILE_TUPLES: Readonly<Record<string, readonly string[]>> = {
  headless: ['@agileclaw/dsh-base', '@agileclaw/dsh-web-app', '@agileclaw/dsh-headless'],
}

/**
 * Bundles an earlier release made available and the installation no longer provides; app-boot removes them from profiles.
 * A retired name is absent from every current template and bundle list, and its source comment links the upgrade guide.
 */
export const RETIRED_BUNDLES: ReadonlySet<string> = new Set([
  // The Web composition mounts Schedule itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.0-rc.2/schedule-bundle-retired/guide.md)).
  '@agileclaw/dsh-experimental-schedule-bundle',
  '@agileclaw/dsh-experimental-agent-team-profile',
  // The Web composition mounts personalized recommendations itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.2-rc.5/personalized-recommendations-bundle-retired/guide.md)).
  '@agileclaw/dsh-personalized-recommendations',
  // These bundles are no longer published or shipped; loading a profile drops them
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.3-alpha.3/removed-bundles-retired/guide.md)).
  // The ACP and SDK profile templates are gone.
  '@agileclaw/dsh-acp-app',
  '@agileclaw/dsh-sdk-app',
  '@agileclaw/dsh-sdk-minimal',
  // The optional bundles the installation shipped with the Experimental badge, and the separately installed IM bundle.
  '@agileclaw/dsh-cua-bundle',
  '@agileclaw/dsh-cua-mcp',
  '@agileclaw/dsh-timeline',
  '@agileclaw/dsh-office-frame-forwarding-bundle',
  '@agileclaw/dsh-experimental-ralph-bundle',
  '@agileclaw/dsh-experimental-terminal-bundle',
  '@agileclaw/dsh-experimental-badge-skill-bundle',
  '@agileclaw/dsh-experimental-session-titles-bundle',
  '@agileclaw/dsh-experimental-voice-input-bundle',
  '@agileclaw/dsh-read-aloud-bundle',
  '@agileclaw/dsh-experimental-cot-translation-bundle',
  '@agileclaw/dsh-experimental-auto-review',
  '@agileclaw/dsh-experimental-inspector-profile',
  '@agileclaw/dsh-experimental-liveshare',
  '@agileclaw/dsh-experimental-tool-worktree',
  '@agileclaw/dsh-experimental-forge-bundle',
  '@agileclaw/dsh-deepseek-chat-import',
  '@agileclaw/dsh-client-ui-connectors',
  '@agileclaw/dsh-im-bundle',
  // The official connector bundles that installed separately.
  '@agileclaw/dsh-feishu',
  '@agileclaw/dsh-wecom',
  '@agileclaw/dsh-dingtalk',
  '@agileclaw/dsh-tencent-meeting',
  '@agileclaw/dsh-notion',
  '@agileclaw/dsh-tencent-docs',
  '@agileclaw/dsh-linear',
  // The on-demand and More-list subagent bundles.
  '@agileclaw/dsh-subagent-claude-code',
  '@agileclaw/dsh-subagent-codex',
])

/** The bundle list an `agc plugin` init uses for a name with no shipped template. */
export const DEFAULT_PROFILE_BUNDLES: readonly string[] = ['@agileclaw/dsh-base']

/**
 * The bundles the AgileClaw installation ships for a person to switch on: each a
 * runtime dependency of the installation that declares `dsh.bundle.patch`,
 * an `icon`, and `./locale/*.json` display metadata, selected by no shipped
 * template, and offered switched off by the plugin manager when listed
 * ([rationale](../../../../.agents/notes/implemented/process/2026-09-15-shipped-optional-bundles.md),
 * [admission](../../../../.agents/notes/implemented/architecture/2026-09-21-experimental-capabilities-as-optional-bundles.md)).
 */
export const OPTIONAL_BUNDLES: readonly string[] = [
  '@agileclaw/dsh-experimental-session-search',
  '@agileclaw/dsh-experimental-plugin-market-bundle',
]

/**
 * Public AgileClaw release members available through the ordinary on-demand bundle
 * installer. The mechanism stays; no shipped release member uses it now.
 */
export const ON_DEMAND_BUNDLES: readonly string[] = []

/**
 * The official connector bundles: public AgileClaw release members published at the AgileClaw version and installed separately.
 * The installation does not ship them, and the plugin manager does not list one until a profile installs it.
 * `OFFICIAL_CONNECTOR_CATALOG` embeds their metadata in this order.
 */
export const CONNECTOR_BUNDLES: readonly string[] = []
