import { createProviderHttpError, fetchProviderEndpoint } from "./openclaw-runtime-network.js";

// Remote memory provider HTTP wrapper. Memory embedding and batch providers are
// operator-configured endpoints, so requests use the provider endpoint transport: configured
// proxy/TLS routing and release handling, without resolved-IP policy.

/** Execute a remote provider HTTP request and always release the response handle. */
export async function withRemoteHttpResponse<T>(params: {
  url: string;
  init?: RequestInit;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
  fetchProviderEndpointImpl?: typeof fetchProviderEndpoint;
  onResponse: (response: Response) => Promise<T>;
}): Promise<T> {
  const fetchEndpoint = params.fetchProviderEndpointImpl ?? fetchProviderEndpoint;
  const { response, release } = await fetchEndpoint({
    url: params.url,
    fetchImpl: params.fetchImpl,
    init: params.init,
    signal: params.signal,
  });
  try {
    return await params.onResponse(response);
  } finally {
    await release();
  }
}

export { createProviderHttpError };
