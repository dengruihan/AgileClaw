/**
 * Config types for provider HTTP transport overrides.
 * Values that can carry credentials use SecretInput so redaction and secret refs stay consistent.
 */
import type { z } from "zod";
import type { ModelsConfigSchema } from "./zod-schema.core.js";

type ModelProvidersInput = NonNullable<
  NonNullable<z.input<typeof ModelsConfigSchema>>["providers"]
>;

/** Configured request overrides shared by model, media, and tool providers. */
export type ConfiguredProviderRequest = NonNullable<ModelProvidersInput[string]["request"]>;

/**
 * Model-scoped request overrides.
 *
 * `allowPrivateNetwork` is retired: provider endpoints are operator-configured and no longer
 * resolved-IP gated. The schema still accepts it so pre-cutover configs keep booting, the
 * runtime config drops it, and Doctor strips it from the authored file.
 */
export type ConfiguredModelProviderRequest = NonNullable<ModelProvidersInput[string]["request"]>;
