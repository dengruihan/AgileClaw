// Narrow network/runtime facade re-exported for memory remote HTTP helpers.
import type { createProviderHttpError as CreateProviderHttpError } from "../../../../src/agents/provider-http-errors.js";

export { fetchProviderEndpoint } from "../../../../src/infra/net/fetch-guard.js";

export const createProviderHttpError: typeof CreateProviderHttpError = async (...args) => {
  const http = await import("../../../../src/agents/provider-http-errors.js");
  return http.createProviderHttpError(...args);
};
