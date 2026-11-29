// The dispatcher pool is gone, but shipped releases 2026.9.1-2026.9.8 still
// import closeProviderTransportDispatcherPool from their first-hop chunk;
// runtime-postbuild bridges it from scripts/lib/update-compat-inventory.json.
// With no pool to drain, closing is a no-op. Drop this module once no inventory
// release references it.
export async function closeProviderTransportDispatcherPool(): Promise<void> {}
