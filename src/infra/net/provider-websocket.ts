// Provider WebSocket connector applies the same auth, proxy, and TLS policy as provider HTTP.
// Provider endpoints are operator-configured, so no resolved-IP policy is applied.
import http from "node:http";
import type { Agent as HttpAgent } from "node:http";
import https from "node:https";
import { WebSocket } from "../../../packages/gateway-client/src/websocket.js";
import { buildTimeoutAbortSignal } from "../../utils/fetch-timeout.js";
import { racePromiseWithAbortSignal } from "../abort-signal.js";
import { isManagedProxyActive } from "./fetch-guard.js";
import { createNodeProxyAgent, resolveEnvNodeProxyUrlForTarget } from "./node-proxy-agent.js";
import { shouldUseEnvHttpProxyForUrl } from "./proxy-env.js";
import { resolveActiveManagedProxyTlsOptions } from "./proxy/active-managed-proxy-tls.js";
import type { PinnedDispatcherPolicy } from "./ssrf.js";

const DEFAULT_PROVIDER_WEBSOCKET_MAX_PAYLOAD_BYTES = 16 * 1024 * 1024;

type OpenProviderWebSocketParams = {
  /** @deprecated Provider endpoints are not resolved-IP gated; the value is ignored. */
  allowPrivateNetwork?: boolean;
  baseUrl: string;
  dispatcherPolicy?: PinnedDispatcherPolicy;
  headers?: HeadersInit;
  maxPayloadBytes?: number;
  signal?: AbortSignal;
  timeoutMs: number;
  /** @deprecated Provider endpoints are not resolved-IP gated; the value is ignored. */
  trustConfiguredBaseUrlOrigin?: boolean;
  url: string;
};

function toHttpUrl(value: string): string {
  const url = new URL(value);
  if (url.protocol === "ws:") {
    url.protocol = "http:";
  } else if (url.protocol === "wss:") {
    url.protocol = "https:";
  }
  return url.toString();
}

function targetTlsOptions(policy: PinnedDispatcherPolicy | undefined): Record<string, unknown> {
  return policy?.mode === "direct" || policy?.mode === "env-proxy" ? { ...policy.connect } : {};
}

function createProviderWebSocketAgent(params: {
  dispatcherPolicy?: PinnedDispatcherPolicy;
  url: URL;
}): HttpAgent {
  const { dispatcherPolicy, url } = params;
  const canDelegateEnvDns = shouldUseEnvHttpProxyForUrl(toHttpUrl(url.href));
  const useManagedProxy = isManagedProxyActive() && canDelegateEnvDns;
  const envProxyUrl =
    useManagedProxy || dispatcherPolicy?.mode !== "direct"
      ? resolveEnvNodeProxyUrlForTarget(url)
      : undefined;
  let proxyUrl: URL | undefined;
  if (dispatcherPolicy?.mode === "explicit-proxy") {
    try {
      proxyUrl = new URL(dispatcherPolicy.proxyUrl);
    } catch {
      throw new Error("Invalid explicit proxy URL");
    }
    if (proxyUrl.protocol !== "http:" && proxyUrl.protocol !== "https:") {
      throw new Error("Explicit proxy URL must use http or https");
    }
  } else if (dispatcherPolicy?.mode !== "direct") {
    proxyUrl = envProxyUrl;
  }
  if (useManagedProxy) {
    proxyUrl = envProxyUrl;
  }

  if (!proxyUrl) {
    const options = {
      keepAlive: false,
      ...targetTlsOptions(dispatcherPolicy),
    };
    return url.protocol === "wss:" ? new https.Agent(options) : new http.Agent(options);
  }

  // Configured proxies stay strict about their own URL shape, while applicable
  // managed/ambient HTTP proxy routes own target DNS.
  const proxyTls =
    !useManagedProxy &&
    (dispatcherPolicy?.mode === "explicit-proxy" || dispatcherPolicy?.mode === "env-proxy")
      ? dispatcherPolicy.proxyTls
      : resolveActiveManagedProxyTlsOptions({ proxyUrl: proxyUrl.href });
  return createNodeProxyAgent({
    mode: "explicit",
    proxyUrl,
    proxyConnect: { ...proxyTls },
  });
}

/** Opens a provider WebSocket through the resolved request transport policy. */
export async function openProviderWebSocket(
  params: OpenProviderWebSocketParams,
): Promise<WebSocket> {
  let url: URL;
  try {
    url = new URL(params.url);
  } catch {
    throw new Error("Invalid provider WebSocket URL");
  }
  if (url.protocol !== "ws:" && url.protocol !== "wss:") {
    throw new Error("Provider WebSocket URL must use ws or wss");
  }
  // The opening handshake owns one deadline. Proxyline owns pending proxy
  // sockets and closes them when the request or agent ends.
  const { signal, cleanup } = buildTimeoutAbortSignal({
    signal: params.signal,
    timeoutMs: Math.max(1, params.timeoutMs),
    operation: "Provider WebSocket connection",
  });
  let agent: HttpAgent;
  try {
    signal?.throwIfAborted();
    const pending = Promise.resolve(
      createProviderWebSocketAgent({
        dispatcherPolicy: params.dispatcherPolicy,
        url,
      }),
    );
    void pending.then(
      (resolved) => signal?.aborted && resolved.destroy(),
      () => undefined,
    );
    agent = await racePromiseWithAbortSignal(pending, signal);
  } catch (error) {
    cleanup();
    throw error;
  }
  let socket: WebSocket;
  try {
    signal?.throwIfAborted();
    socket = new WebSocket(url, {
      agent,
      headers: Object.fromEntries(new Headers(params.headers).entries()),
      maxPayload: params.maxPayloadBytes ?? DEFAULT_PROVIDER_WEBSOCKET_MAX_PAYLOAD_BYTES,
      perMessageDeflate: false,
      ...targetTlsOptions(params.dispatcherPolicy),
    });
  } catch (error) {
    cleanup();
    agent.destroy();
    throw error;
  }
  const onAbort = () => socket.terminate();
  signal?.addEventListener("abort", onAbort, { once: true });
  socket.once("open", cleanup);
  socket.once("close", () => {
    signal?.removeEventListener("abort", onAbort);
    cleanup();
    agent.destroy();
  });
  return socket;
}
