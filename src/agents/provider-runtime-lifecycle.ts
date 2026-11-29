// Retain owner cleanup when resources start so teardown needs no runtime import
// after an in-place update replaces the loaded build's chunks.
let managedProviderLocalServicesStop: (() => Promise<void>) | undefined;

export function setManagedProviderLocalServicesStop(stop: (() => Promise<void>) | undefined): void {
  managedProviderLocalServicesStop = stop;
}

export function hasManagedProviderLocalServices(): boolean {
  return managedProviderLocalServicesStop !== undefined;
}

export async function stopActiveManagedProviderLocalServices(): Promise<void> {
  await managedProviderLocalServicesStop?.();
}

// Shipped releases 2026.9.1-2026.9.8 import this from their first-hop chunk;
// runtime-postbuild bridges it from scripts/lib/update-compat-inventory.json.
// The dispatcher pool is gone, so "no pool active" is the honest answer. Drop
// this export once no inventory release references it.
export function hasProviderTransportDispatcherPool(): boolean {
  return false;
}

// Keeps the no-op close in the bundle so runtime-postbuild can bridge the
// shipped first-hop chunk that still imports it from its original module.
export { closeProviderTransportDispatcherPool } from "./provider-transport-dispatcher-pool.js";
