/**
 * Chooser of the directory-picker seam: mounts the browse interaction — the
 * Host backend serving the seam capability and the client surface occupying
 * ui-workspace's directory-flow holes — as real Loader entries in the in-memory
 * root tree. Both arrive as ordinary entries, so the surface is discovered
 * exactly as a config-row's would be and one choice still swaps both faces;
 * pinning an interaction remains composing that pair directly instead of this
 * row.
 * @module @deepseek-ai/dsh-host-directory-picker-auto
 */

import type { Context } from '@deepseek-ai/cordis'
// Empty type import carries the `loader` Context merge for the reads below.
import type {} from '@deepseek-ai/cordis-plugin-loader'

/** Cordis plugin name. */
export const name = 'directory-picker-auto'
/** Required service: the entry tree the interaction mounts into. */
export const inject = ['loader']

/**
 * Host backend package serving the browse interaction — fixed composition
 * vocabulary, not a tunable. Every app composing this chooser declares it as a
 * dependency: `verify-cordis-config` and `verify-product-use` require the
 * packages an app reaches through this row.
 */
export const BACKEND_PACKAGES = {
  browse: '@deepseek-ai/dsh-host-directory-picker-browse',
} as const

/**
 * Client surface package mounted with its backend so the interaction still
 * composes both faces. Only the specifier is referenced here because the
 * package belongs to the Client program, so no import of it exists on this
 * side.
 */
export const SURFACE_PACKAGES = {
  browse: '@deepseek-ai/dsh-client-ui-directory-picker-browse',
} as const

/**
 * Mount the browse backend and surface as Loader entries; the effect's disposer
 * removes both entries and joins their fibers' teardown, so unloading this
 * plugin returns only after both faces of the interaction (and their
 * dependents) quiesced.
 * @param ctx - cordis context carrying the injected service.
 */
export async function apply(ctx: Context): Promise<void> {
  await ctx.effect(async () => {
    // Root-tree create: the Loader root is in-memory (commit() is a no-op), so
    // the mounted rows can never be persisted back into a config file. The
    // backend lands first: the surface's browser half drives the capability
    // the backend registers.
    const ids: string[] = []
    const unmount = async () => {
      for (const id of [...ids].reverse()) {
        // Tree teardown (group.stop) can have removed the entry already;
        // nothing is left to unmount or await then.
        const entry = ctx.loader.store[id]
        if (entry === undefined) continue
        const disposal = entry.fiber?.dispose()
        ctx.loader.remove(id)
        await disposal
      }
    }
    try {
      for (const name of [BACKEND_PACKAGES.browse, SURFACE_PACKAGES.browse]) {
        const id = await ctx.loader.create({ name })
        ids.push(id)
        const entry = ctx.loader.resolve(id)
        if (entry.fiber === undefined) throw new Error(`directory-picker-auto: failed to load ${name}`)
        await entry.fiber.await()
      }
    } catch (cause) {
      // Setup owns the entries it created until it returns the disposer: leaving
      // the backend mounted would make a retry collide with its own
      // directoryPicker registration.
      await unmount()
      throw cause
    }
    return unmount
  }, 'directory-picker-auto: interaction entries')
}
