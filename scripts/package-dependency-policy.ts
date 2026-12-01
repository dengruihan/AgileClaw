/** Explicit exceptions and Host packages for the published dependency policy. */

/** Packages treated as Client/Host packages without declaring `dsh.client`. */
const CLIENT_FACE_INCLUDE: readonly string[] = []

/** Packages exempted from automatic Client/Host treatment despite declaring `dsh.client`. */
const CLIENT_FACE_EXCLUDE: readonly string[] = [
  '@agileclaw/dsh-api-session-controller',
  '@agileclaw/dsh-api-workspace-controller',
]

/** Host-only packages whose peer relays are deliberately flattened. */
const HOST_DEPENDENCY_PACKAGES: readonly string[] = [
  '@agileclaw/dsh-llm',
  '@agileclaw/dsh-session',
]

/** Required Cordis services whose Host imports are type-only. */
const REQUIRED_SERVICE_PEERS = {
} as const satisfies Readonly<Record<string, readonly string[]>>

/** Development-only package relationships not represented by source imports. */
const CONFIGURATION_ONLY_DEV_DEPENDENCIES = {
  '@agileclaw/dsh-client-locale': ['@agileclaw/dsh-api-remotes'],
  '@agileclaw/dsh-client-ui-conversation': [
    '@agileclaw/dsh-api-remotes',
    '@agileclaw/dsh-client-ui-workspace',
  ],
  '@agileclaw/dsh-client-ui-model-selection': ['@agileclaw/dsh-client-ui-input-trigger'],
  '@agileclaw/dsh-client-ui-sidebar': ['@agileclaw/dsh-client-ui-workspace'],
  '@agileclaw/dsh-client-ui-subagent': ['@agileclaw/dsh-client-ui-input-trigger'],
  '@agileclaw/dsh-client-ui-theme': ['@agileclaw/dsh-api-remotes'],
  '@agileclaw/dsh-client-ui-tool': ['@agileclaw/dsh-api-remotes'],
} as const satisfies Readonly<Record<string, readonly string[]>>

/** Workspace packages whose complete runtime surface is safe across duplicate installations. */
const DUPLICATE_SAFE_PACKAGES: readonly string[] = [
  '@agileclaw/dsh-brand',
  '@agileclaw/dsh-lazy-require',
  '@agileclaw/dsh-typert-protocol',
  '@agileclaw/dsh-util-code-language',
  '@agileclaw/dsh-util-crypto',
  '@agileclaw/dsh-util-text-search',
  '@agileclaw/dsh-util-values',
]

/**
 * Runtime exports whose values remain valid when npm installs another package copy.
 * New entries are forbidden by default. Automated agents must not add an
 * exception; every addition requires explicit human review and a dedicated,
 * prominent heading in the pull request description.
 */
const SAFE_HOST_DEPENDENCY_EXPORTS = {
  '@agileclaw/dsh-deque': ['Deque'],
  // Builds a dispatcher from the resolved proxy policy; the caller owns and closes it.
  // The shipped profile templates are plain data; a consumer reads their bundle names only.
  // Messages and assembled blocks are plain data. Each caller owns its assembler.
  '@agileclaw/dsh-llm': ['callConfigEquals'],
  '@agileclaw/dsh-session-format': ['sessionFormatLogFilename'],
  '@agileclaw/dsh-timeout': ['MAX_TIMER_DELAY_MS'],
  // Both operate only on the caller's subprocess service and handle; the module memoizes only the binary path.
  '@agileclaw/dsh-util-ripgrep': ['readRipgrepLines', 'spawnRipgrep'],
  '@agileclaw/schemastery': ['default'],
} as const satisfies HostDependencyExports

/** Runtime exports that require every consumer to resolve the provider's shared peer instance. */
const PEER_REQUIRED_HOST_EXPORTS = {
  // Agent notifications must use the installed Agent and scope dispatch implementation.
  // Profile settings must match the installed Node provider's configuration schema.
  // PTC mounts the installed Node provider and shares registry error classes with it.
  // Tool consumers check UserQuestionError and preserve AttachmentError from image admission; longEdgeDimensions is
  // pure arithmetic that rides the same peer.
  // The tool registry and every subclass rely on `instanceof` against one HarnessError class.
  '@agileclaw/dsh-error': ['HarnessError'],
  // The Remote plugin uses the injected credential service; its key helper follows that peer.
  '@agileclaw/dsh-credentials': ['credentialKey'],
  // Stateless; the injected WebServer remains a peer.
  '@agileclaw/dsh-host-webserver': ['normalizeBindAddress'],
  // Consumers match ctx.fs failures with `instanceof FsError`.
  '@agileclaw/dsh-scope': ['carrierKeyOf', 'createScope', 'scopeOf', 'scopeTarget'],
  // appendPluginRecord writes through the Session class's private log; pluginRecordOf is stateless.
  '@agileclaw/dsh-session': ['SESSION_FORMAT_VERSION'],
  '@agileclaw/dsh-session-persistence': ['SessionPersistenceNotFoundError'],
  // Imported titles follow the installed title service's normalization.
  // Error classes have instance identity; consumers throw the registry's own copy so `instanceof` against it matches.
  // Readers recognize a deadline's TimeoutReason only by `instanceof` against their own copy.
  // Imported web tool results must render exactly like the installed web tools' results and cards.
} as const satisfies HostDependencyExports

/** Exact import specifier to reviewed runtime exports. */
type HostDependencyExports = Readonly<Record<string, readonly string[]>>

/** Complete configurable input to package dependency classification. */
export interface PackageDependencyPolicy {
  readonly clientFaceInclude: readonly string[]
  readonly clientFaceExclude: readonly string[]
  readonly hostPackages: readonly string[]
  readonly requiredServicePeers?: Readonly<Record<string, readonly string[]>>
  readonly configurationOnlyDevDependencies: Readonly<Record<string, readonly string[]>>
  readonly duplicateSafePackages?: readonly string[]
  readonly safeHostDependencyExports: HostDependencyExports
  readonly peerRequiredHostExports: HostDependencyExports
}

/** Repository dependency policy consumed by verification and benchmarking. */
export const PACKAGE_DEPENDENCY_POLICY: PackageDependencyPolicy = {
  clientFaceInclude: CLIENT_FACE_INCLUDE,
  clientFaceExclude: CLIENT_FACE_EXCLUDE,
  hostPackages: HOST_DEPENDENCY_PACKAGES,
  requiredServicePeers: REQUIRED_SERVICE_PEERS,
  configurationOnlyDevDependencies: CONFIGURATION_ONLY_DEV_DEPENDENCIES,
  duplicateSafePackages: DUPLICATE_SAFE_PACKAGES,
  safeHostDependencyExports: SAFE_HOST_DEPENDENCY_EXPORTS,
  peerRequiredHostExports: PEER_REQUIRED_HOST_EXPORTS,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Whether a package manifest declares a dynamically loaded Client entry. */
export function hasClientDeclaration(dshField: unknown): boolean {
  return isRecord(dshField) && Object.hasOwn(dshField, 'client')
}
