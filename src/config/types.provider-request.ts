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
 * `allowPrivateNetwork` left the config schema when provider endpoints stopped being resolved-IP
 * gated. The readable field stays on this public type so bundled and published readers keep
 * compiling; the config validator rejects the key itself.
 */
export type ConfiguredModelProviderRequest = ConfiguredProviderRequest & {
  /** @deprecated Removed from config; provider endpoints are not resolved-IP gated. */
  allowPrivateNetwork?: boolean;
};
