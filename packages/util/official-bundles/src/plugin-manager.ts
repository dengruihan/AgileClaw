/** The package names the plugin manager protects, hides, orders, or marks experimental. */

/**
 * Plugin packages the plugin manager refuses to disable or remove, because management itself needs them; a bundle that
 * contains one is read-only as well. Removing a name drops only this `management-required` refusal; the manager's own
 * entry, installation-carried bundles, and unaddressable rows stay protected by their own rules.
 */
export const PROTECTED_PLUGINS: ReadonlySet<string> = new Set([
  '@agileclaw/dsh-plugin-manager', '@agileclaw/cordis-plugin-loader',
  '@agileclaw/cordis-plugin-include', '@agileclaw/dsh-api-gateway',
  '@agileclaw/dsh-host-webserver', '@agileclaw/dsh-client-modules',
  '@agileclaw/dsh-client-ui-plugin-manager',
  '@agileclaw/dsh-host-plugin-inventory', '@agileclaw/dsh-typert-registry',
  '@agileclaw/dsh-api-remotes', '@agileclaw/dsh-api-remote-access',
  '@agileclaw/cordis-plugin-timer', '@agileclaw/dsh-client-connection',
  '@agileclaw/dsh-host-frontend-static', '@agileclaw/dsh-tools',
  '@agileclaw/dsh-hmr',
])

/**
 * Built-in profile bundles, which have no plugin manager page.
 * Their Host availability and activation stay intact.
 */
export const HIDDEN_BUNDLES: ReadonlySet<string> = new Set([
  '@agileclaw/dsh-base',
  '@agileclaw/dsh-web-app',
  '@agileclaw/dsh-headless',
])

/**
 * The optional bundles the plugin manager's main and More lists rank first, in this order. {@link MORE_BUNDLES}, not
 * this list, decides whether a bundle appears on the main list.
 */
export const EXTENSION_BUNDLES: readonly string[] = [
  '@agileclaw/dsh-experimental-plugin-market-bundle',
]

/**
 * The optional bundles the plugin manager's main list leaves out until the profile enables them; its More list,
 * which includes every eligible bundle, ranks them last in this order.
 */
export const MORE_BUNDLES: readonly string[] = [
  '@agileclaw/dsh-experimental-session-search',
]

/** Official bundles the plugin manager marks with the Experimental badge. */
export const EXPERIMENTAL_BUNDLES: ReadonlySet<string> = new Set([
  '@agileclaw/dsh-experimental-session-search',
  '@agileclaw/dsh-experimental-plugin-market-bundle',
])
