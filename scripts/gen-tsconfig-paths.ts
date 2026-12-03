/**
 * Expand the workspace path aliases that a wildcard would otherwise resolve by
 * probing every package group in turn.
 *
 * `tsconfig.base.json` is the resolution facade for the whole repository. A
 * `@agileclaw/dsh-*` wildcard would list one candidate glob per package
 * group. TypeScript and tsx try those candidates in order, so a specifier
 * whose package sits late in the list pays for every earlier miss. Under tsx's
 * ESM hook each miss is an `ERR_MODULE_NOT_FOUND` that Node decorates with a
 * full CommonJS resolution walk, which dominated source-launch boot.
 *
 * This generator writes one explicit entry per package into a marked region of
 * `tsconfig.base.json`, leaving every hand-written alias and comment outside
 * that region untouched. `--check` reports drift instead of writing, so a new
 * package that needs an alias fails a gate rather than silently resolving
 * through a fallback that no longer exists. It also reports a hand-written
 * alias whose target no longer exists, which a removed package leaves behind.
 *
 * @module scripts/gen-tsconfig-paths
 */

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CONFIG = join(ROOT, 'tsconfig.base.json')
const BEGIN = '      // BEGIN generated package aliases — pnpm run gen-tsconfig-paths'
const END = '      // END generated package aliases'

/** Package-name prefix the expanded aliases cover. */
const PREFIX = '@agileclaw/dsh-'

/** One workspace package the generated region maps. */
interface PackageAlias {
  /** Bare specifier, e.g. `@agileclaw/dsh-session`. */
  readonly specifier: string
  /** Repository-relative source directory, e.g. `./packages/session/session/src`. */
  readonly source: string
}

/**
 * Read a workspace manifest's declared name.
 * @param manifest - absolute path to a `package.json`.
 * @returns The declared name, or undefined when the file is absent or nameless.
 */
function packageName(manifest: string): string | undefined {
  let parsed: unknown
  try {
    parsed = JSON.parse(readFileSync(manifest, 'utf8'))
  } catch (_absentOrUnreadableManifest) {
    return undefined
  }
  if (typeof parsed !== 'object' || parsed === null) return undefined
  const name: unknown = (parsed as { name?: unknown }).name
  return typeof name === 'string' ? name : undefined
}

/** One workspace package directory and the name its manifest declares. */
interface WorkspacePackage {
  readonly group: string
  readonly directory: string
  readonly name: string
}

/**
 * Walk `packages/<group>/<directory>` once, in a stable order.
 * @returns Every directory whose manifest names a `@agileclaw/dsh-` package and that carries `src`.
 */
function workspacePackages(): WorkspacePackage[] {
  const packages = join(ROOT, 'packages')
  const found: WorkspacePackage[] = []
  for (const group of readdirSync(packages).sort()) {
    const groupDir = join(packages, group)
    if (!statSync(groupDir).isDirectory()) continue
    for (const directory of readdirSync(groupDir).sort()) {
      const packageDir = join(groupDir, directory)
      const name = packageName(join(packageDir, 'package.json'))
      if (name === undefined || !name.startsWith(PREFIX)) continue
      if (existsSync(join(packageDir, 'src'))) found.push({ group, directory, name })
    }
  }
  return found
}

/**
 * Collect every package the removed wildcards could resolve.
 *
 * A wildcard substituted the specifier's suffix into `packages/<group>/<suffix>/src`,
 * so it only ever resolved a package whose declared name is exactly
 * `@agileclaw/dsh-<directory>`. Packages named after something other than
 * their directory already carry a hand-written alias and are skipped here.
 *
 * @returns Aliases sorted by specifier.
 * @throws When two package directories claim one specifier, which the removed
 * wildcards resolved by group order and an explicit map cannot express.
 */
export function collectPackageAliases(): PackageAlias[] {
  const bySpecifier = new Map<string, PackageAlias & { directory: string }>()
  for (const { group, directory, name } of workspacePackages()) {
    if (name !== `${PREFIX}${directory}`) continue
    const previous = bySpecifier.get(name)
    if (previous !== undefined) {
      throw new Error(
        `gen-tsconfig-paths: ${name} is claimed by packages/${previous.directory} and packages/${group}/${directory}; `
        + 'an explicit alias cannot express the group-order tiebreak the wildcard used.',
      )
    }
    bySpecifier.set(name, {
      specifier: name,
      source: `./packages/${group}/${directory}/src`,
      directory: `${group}/${directory}`,
    })
  }
  return [...bySpecifier.values()]
    .map(({ specifier, source }) => ({ specifier, source }))
    .sort((left, right) => left.specifier.localeCompare(right.specifier))
}

/**
 * Collect every workspace package the aliases must cover.
 *
 * Unlike {@link collectPackageAliases} this keeps packages whose name does not
 * match their directory. The generator cannot map those — only a hand-written
 * alias can — but they still have to be mapped by something, because deleting
 * the group wildcards removed the fallback that used to catch them.
 *
 * @returns Declared names of every `@agileclaw/dsh-` package carrying a `src` directory.
 */
export function collectPackageNames(): string[] {
  return workspacePackages()
    .map(({ name }) => name)
    .sort((left, right) => left.localeCompare(right))
}

/**
 * Read the bare package specifiers a config maps, generated region included.
 * @param text - `tsconfig.base.json` contents.
 * @returns Specifiers mapped without a subpath.
 */
export function mappedSpecifiers(text: string): Set<string> {
  const keys = new Set<string>()
  for (const match of text.matchAll(/^\s*"(@agileclaw\/dsh-[^"/]+)":/gm)) {
    const key = match[1]
    if (key !== undefined) keys.add(key)
  }
  return keys
}

/**
 * Report packages that no alias maps.
 *
 * A package missing from `paths` still resolves — through the workspace symlink
 * and the package's own `exports` — but to built `lib/` output rather than to
 * source, which is the artifact-plane leak the explicit aliases exist to avoid.
 * Naming it here turns that into a gate failure instead of a silent difference.
 *
 * @param packages - every workspace package that needs an alias.
 * @param mapped - bare specifiers the config maps.
 * @returns Unmapped package names, in the order given.
 */
export function uncoveredPackages(
  packages: readonly string[],
  mapped: ReadonlySet<string>,
): string[] {
  return packages.filter(name => !mapped.has(name))
}

/**
 * Render the generated region's alias lines.
 * @param aliases - packages to map, in emission order.
 * @param handWritten - specifiers already mapped outside the region; a duplicate key would shadow one silently.
 * @returns The region body, one JSON member per line.
 */
export function renderAliases(aliases: readonly PackageAlias[], handWritten: ReadonlySet<string>): string {
  const lines: string[] = []
  for (const alias of aliases) {
    if (!handWritten.has(alias.specifier)) {
      lines.push(`      ${JSON.stringify(alias.specifier)}: [${JSON.stringify(alias.source)}]`)
    }
  }
  // The region closes `paths`, so the last member carries no trailing comma.
  return lines.join(',\n')
}

/**
 * Replace the generated region of a config's text.
 * @param text - current `tsconfig.base.json` contents.
 * @param body - rendered alias lines.
 * @returns The updated contents.
 * @throws When the markers are missing or out of order.
 */
export function writeRegion(text: string, body: string): string {
  const begin = text.indexOf(BEGIN)
  const end = text.indexOf(END)
  if (begin < 0 || end < begin) {
    throw new Error(`gen-tsconfig-paths: ${CONFIG} is missing the generated-region markers.`)
  }
  return `${text.slice(0, begin)}${BEGIN}\n${body}\n${END}${text.slice(end + END.length)}`
}

/** One hand-written `paths` alias and the target paths the config lists for it. */
export interface HandWrittenAlias {
  /** Alias key as written in the config, subpaths included. */
  readonly specifier: string
  /** Target paths, as written and relative to the config's directory. */
  readonly targets: readonly string[]
}

/** One hand-written alias target that resolves to nothing on disk. */
export interface MissingAliasTarget {
  /** Alias key whose target is missing. */
  readonly specifier: string
  /** The missing target path, as written in the config. */
  readonly target: string
}

/**
 * Parse a config's `paths` map.
 * @param text - TypeScript config contents.
 * @returns Target lists by alias key, in declaration order.
 * @throws When the text has a JSON or compiler-option error, or a `paths` value is not an array of strings.
 */
function configPaths(text: string): Record<string, string[]> {
  const parsed = ts.parseConfigFileTextToJson(CONFIG, text)
  if (parsed.error !== undefined) {
    throw new Error(
      `gen-tsconfig-paths: ${CONFIG} does not parse: ${ts.flattenDiagnosticMessageText(parsed.error.messageText, '\n')}`,
    )
  }
  const compilerOptions = (parsed.config as { compilerOptions?: unknown }).compilerOptions
  const converted = ts.convertCompilerOptionsFromJson(compilerOptions, ROOT)
  if (converted.errors.length > 0) {
    throw new Error(
      'gen-tsconfig-paths: invalid compiler options: '
      + converted.errors.map(error => ts.flattenDiagnosticMessageText(error.messageText, '\n')).join('; '),
    )
  }
  const paths = converted.options.paths
  if (paths === undefined) return {}
  const validated: Record<string, string[]> = {}
  for (const [specifier, targets] of Object.entries(paths as Record<string, unknown>)) {
    if (!Array.isArray(targets) || !targets.every((target): target is string => typeof target === 'string')) {
      throw new Error(
        `gen-tsconfig-paths: ${CONFIG} maps ${specifier} to a value that is not an array of target paths.`,
      )
    }
    validated[specifier] = targets
  }
  return validated
}

/**
 * Read every path alias a config declares outside the generated region.
 *
 * The region is removed before parsing, so a key declared both outside and
 * inside it stays hand-written. That declaration shadows the generated entry:
 * the generator yields to it on the next write, which the stale check reports,
 * and its target is checked like any other hand-written target.
 *
 * @param text - `tsconfig.base.json` contents.
 * @returns Hand-written aliases in declaration order.
 * @throws When the remaining text has a JSON or compiler-option error, or a `paths` value is not an array of strings.
 */
export function handWrittenAliases(text: string): HandWrittenAlias[] {
  const begin = text.indexOf(BEGIN)
  const end = text.indexOf(END)
  const outside = begin < 0 || end < begin ? text : `${text.slice(0, begin)}${text.slice(end)}`
  return Object.entries(configPaths(outside)).map(([specifier, targets]) => ({ specifier, targets }))
}

/**
 * Keep the directory portion of the target text before its first wildcard.
 * @param prefix - target text before the first `*`.
 * @returns The directory ending at the last slash, or an empty string when the wildcard starts in the first segment.
 */
function directoryPrefix(prefix: string): string {
  if (prefix.endsWith('/')) return prefix
  return prefix.slice(0, prefix.lastIndexOf('/') + 1)
}

/**
 * Report hand-written alias targets that resolve to nothing on disk.
 *
 * A concrete target must exist as a file or directory. A target containing
 * `*` expands its wildcard per importing specifier, so only the directory
 * before the first `*` is required to exist.
 *
 * @param aliases - hand-written aliases to inspect.
 * @param root - directory the target paths are relative to.
 * @returns Every missing target or wildcard directory prefix, in alias declaration order.
 */
export function missingAliasTargets(
  aliases: readonly HandWrittenAlias[],
  root: string,
): MissingAliasTarget[] {
  const missing: MissingAliasTarget[] = []
  for (const { specifier, targets } of aliases) {
    for (const target of targets) {
      const star = target.indexOf('*')
      const path = star < 0 ? target : directoryPrefix(target.slice(0, star))
      if (path !== '' && !existsSync(join(root, path))) missing.push({ specifier, target })
    }
  }
  return missing
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const check = process.argv.includes('--check')
  const current = readFileSync(CONFIG, 'utf8')
  const handWritten = handWrittenAliases(current)
  const next = writeRegion(current, renderAliases(collectPackageAliases(), new Set(handWritten.map(alias => alias.specifier))))
  const uncovered = uncoveredPackages(collectPackageNames(), mappedSpecifiers(next))
  const failures: string[] = []
  if (check) {
    failures.push(...missingAliasTargets(handWritten, ROOT).map(({ specifier, target }) =>
      `hand-written alias ${specifier} maps ${target}, which does not exist; `
      + 'remove the alias or point it at an existing file or directory.'))
  }
  if (uncovered.length > 0) {
    failures.push(
      'no alias maps '
      + `${uncovered.join(', ')}; add a hand-written entry, because a package named after `
      + 'something other than its directory cannot be generated.',
    )
  }
  if (check && current !== next) {
    failures.push('tsconfig.base.json is stale; run `pnpm run gen-tsconfig-paths`.')
  }
  if (failures.length > 0) {
    for (const failure of failures) console.error(`gen-tsconfig-paths: ${failure}`)
    process.exitCode = 1
  } else if (current === next) {
    console.log('gen-tsconfig-paths: tsconfig.base.json package aliases are current.')
  } else {
    writeFileSync(CONFIG, next)
    console.log('gen-tsconfig-paths: rewrote tsconfig.base.json package aliases.')
  }
}
