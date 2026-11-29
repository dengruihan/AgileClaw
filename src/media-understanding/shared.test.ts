// Shared provider helper tests cover deadlines, provider transport policy, HTTP
// config, and multipart transcription.
import {
  MAX_DATE_TIMESTAMP_MS,
  MAX_TIMER_TIMEOUT_MS,
} from "@openclaw/normalization-core/number-coercion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VERSION } from "../version.js";

const { fetchProviderEndpointMock, fetchWithSsrFGuardMock, shouldUseEnvHttpProxyForUrlMock } =
  vi.hoisted(() => ({
    fetchProviderEndpointMock: vi.fn(),
    fetchWithSsrFGuardMock: vi.fn(),
    shouldUseEnvHttpProxyForUrlMock: vi.fn(() => false),
  }));

vi.mock("../infra/net/fetch-guard.js", async () => {
  const actual = await vi.importActual<typeof import("../infra/net/fetch-guard.js")>(
    "../infra/net/fetch-guard.js",
  );
  return {
    ...actual,
    fetchProviderEndpoint: fetchProviderEndpointMock,
    fetchWithSsrFGuard: fetchWithSsrFGuardMock,
  };
});

vi.mock("../infra/net/proxy-env.js", async () => {
  const actual = await vi.importActual<typeof import("../infra/net/proxy-env.js")>(
    "../infra/net/proxy-env.js",
  );
  return {
    ...actual,
    shouldUseEnvHttpProxyForUrl: shouldUseEnvHttpProxyForUrlMock,
  };
});

import {
  createProviderOperationDeadline,
  fetchProviderDownloadResponse,
  fetchWithTimeoutGuarded,
  pollProviderOperationJson,
  postJsonRequest,
  resolveProviderHttpRequestConfig,
  resolveProviderHttpRequestConfigWithOriginTrust,
  resolveProviderOperationTimeoutMs,
  waitProviderOperationPollInterval,
} from "./shared.js";

beforeEach(() => {
  shouldUseEnvHttpProxyForUrlMock.mockReturnValue(false);
  // Default transport behavior: run the caller's fetch through the selected seam.
  const runThroughFetch = async (opts: {
    url: string;
    init?: RequestInit;
    fetchImpl: typeof fetch;
  }) => ({
    response: await opts.fetchImpl(opts.url, opts.init),
    finalUrl: opts.url,
    release: async () => {},
  });
  fetchProviderEndpointMock.mockImplementation(runThroughFetch);
  fetchWithSsrFGuardMock.mockImplementation(runThroughFetch);
});

afterEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
});

function getFirstProviderEndpointFetchCall() {
  // Assertions inspect the structured request passed to the provider endpoint transport.
  const [mockCall] = fetchProviderEndpointMock.mock.calls;
  if (!mockCall) {
    throw new Error("Expected fetchProviderEndpoint to be called");
  }
  const [request] = mockCall;
  if (!request || typeof request !== "object" || Array.isArray(request)) {
    throw new Error("Expected fetchProviderEndpoint request");
  }
  return request as Record<string, unknown>;
}

function getFirstGuardedFetchCall() {
  const [mockCall] = fetchWithSsrFGuardMock.mock.calls;
  if (!mockCall) {
    throw new Error("Expected fetchWithSsrFGuard to be called");
  }
  const [request] = mockCall;
  if (!request || typeof request !== "object" || Array.isArray(request)) {
    throw new Error("Expected fetchWithSsrFGuard request");
  }
  return request as Record<string, unknown>;
}

function createTricklingResponse(status = 200): Response {
  const chunk = new TextEncoder().encode("{");
  return new Response(
    new ReadableStream<Uint8Array>({
      async pull(controller) {
        controller.enqueue(chunk);
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 20);
        });
      },
    }),
    { status, headers: { "content-type": "application/json" } },
  );
}

function providerPollOptions(fetchFn: typeof fetch) {
  return {
    url: "https://api.example.com/v1/videos/task-1",
    headers: new Headers(),
    deadline: createProviderOperationDeadline({ label: "video generation task task-1" }),
    defaultTimeoutMs: 5_000,
    fetchFn,
    maxAttempts: 3,
    pollIntervalMs: 1_000,
    requestFailedMessage: "status failed",
    timeoutMessage: "task timed out",
    isComplete: (payload: { status?: string }) => payload.status === "completed",
  };
}

function mockProviderEndpointFetch(finalUrl = "https://example.com") {
  fetchProviderEndpointMock.mockResolvedValue({
    response: new Response(null, { status: 200 }),
    finalUrl,
    release: async () => {},
  });
}

function mockGuardedFetch(finalUrl = "https://cdn.example/video.mp4") {
  fetchWithSsrFGuardMock.mockResolvedValue({
    response: new Response(null, { status: 200 }),
    finalUrl,
    release: async () => {},
  });
}

describe("provider operation deadlines", () => {
  it("keeps default per-call timeouts when no operation timeout is configured", () => {
    const deadline = createProviderOperationDeadline({
      label: "video generation",
    });

    expect(resolveProviderOperationTimeoutMs({ deadline, defaultTimeoutMs: 60_000 })).toBe(60_000);
  });

  it("caps oversized operation and per-call timeouts to timer-safe values", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);

    const deadline = createProviderOperationDeadline({
      label: "video generation",
      timeoutMs: MAX_TIMER_TIMEOUT_MS + 1_000_000,
    });

    expect(deadline.timeoutMs).toBe(MAX_TIMER_TIMEOUT_MS);
    expect(deadline.deadlineAtMs).toBe(1_000 + MAX_TIMER_TIMEOUT_MS);
    expect(
      resolveProviderOperationTimeoutMs({
        deadline: createProviderOperationDeadline({ label: "no deadline" }),
        defaultTimeoutMs: MAX_TIMER_TIMEOUT_MS + 1_000_000,
      }),
    ).toBe(MAX_TIMER_TIMEOUT_MS);
  });

  it("keeps operation deadlines inside the Date timestamp range", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(MAX_DATE_TIMESTAMP_MS));

    const deadline = createProviderOperationDeadline({
      label: "video generation",
      timeoutMs: 1,
    });

    expect(deadline.deadlineAtMs).toBe(MAX_DATE_TIMESTAMP_MS);
    expect(() => resolveProviderOperationTimeoutMs({ deadline, defaultTimeoutMs: 60_000 })).toThrow(
      "video generation timed out after 1ms",
    );
  });

  it("clamps per-call timeouts to the remaining operation deadline", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);

    const deadline = createProviderOperationDeadline({
      label: "video generation",
      timeoutMs: 5_000,
    });

    vi.setSystemTime(4_250);

    expect(resolveProviderOperationTimeoutMs({ deadline, defaultTimeoutMs: 60_000 })).toBe(1_750);
  });

  it("resolves a lazy total timeout once when the deadline starts", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    const resolveTimeoutMs = vi.fn(() => 5_000);

    const deadline = createProviderOperationDeadline({
      label: "generated media download",
      timeoutMs: resolveTimeoutMs,
    });
    vi.setSystemTime(4_250);

    expect(resolveTimeoutMs).toHaveBeenCalledTimes(1);
    expect(resolveProviderOperationTimeoutMs({ deadline, defaultTimeoutMs: 60_000 })).toBe(1_750);
    expect(resolveTimeoutMs).toHaveBeenCalledTimes(1);
  });

  it("throws once the operation deadline has expired", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);

    const deadline = createProviderOperationDeadline({
      label: "video generation",
      timeoutMs: 2_000,
    });

    vi.setSystemTime(3_001);

    expect(() => resolveProviderOperationTimeoutMs({ deadline, defaultTimeoutMs: 60_000 })).toThrow(
      "video generation timed out after 2000ms",
    );
  });

  it("clamps poll waits to the remaining operation deadline", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);

    const deadline = createProviderOperationDeadline({
      label: "video generation",
      timeoutMs: 1_000,
    });
    const wait = waitProviderOperationPollInterval({
      deadline,
      pollIntervalMs: 10_000,
    });

    await vi.advanceTimersByTimeAsync(999);
    let settled = false;
    void wait.then(() => {
      settled = true;
    });
    await Promise.resolve();
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    await expect(wait).resolves.toBeUndefined();
  });

  it("caps oversized provider poll waits without an operation deadline", async () => {
    vi.useFakeTimers();
    const timeoutSpy = vi.spyOn(globalThis, "setTimeout");

    const wait = waitProviderOperationPollInterval({
      deadline: createProviderOperationDeadline({ label: "video generation" }),
      pollIntervalMs: MAX_TIMER_TIMEOUT_MS + 1_000_000,
    });

    expect(timeoutSpy).toHaveBeenCalledWith(expect.any(Function), MAX_TIMER_TIMEOUT_MS);
    await vi.advanceTimersByTimeAsync(MAX_TIMER_TIMEOUT_MS);
    await expect(wait).resolves.toBeUndefined();
  });

  it("polls provider status JSON until a payload is complete", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: "in_progress" })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: "completed" })));

    const result = pollProviderOperationJson<{ status?: string }>({
      ...providerPollOptions(fetchFn),
      headers: new Headers({ authorization: "Bearer test" }),
      deadline: createProviderOperationDeadline({
        label: "video generation task task-1",
        timeoutMs: 10_000,
      }),
    });

    await vi.advanceTimersByTimeAsync(1_000);

    await expect(result).resolves.toEqual({ status: "completed" });
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it("bounds a trickling poll response body with the operation deadline", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(createTricklingResponse());
    const result = pollProviderOperationJson<{ status?: string }>({
      ...providerPollOptions(fetchFn),
      deadline: createProviderOperationDeadline({
        label: "video generation task task-1",
        timeoutMs: 100,
      }),
    });
    const assertion = expect(result).rejects.toThrow(
      "video generation task task-1 timed out after 100ms",
    );

    await vi.advanceTimersByTimeAsync(110);
    await assertion;
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it("passes the dispatcher policy through provider status polling", async () => {
    const release = vi.fn(async () => {});
    fetchProviderEndpointMock.mockResolvedValueOnce({
      response: new Response(JSON.stringify({ status: "completed" })),
      finalUrl: "https://api.example.com/v1/videos/task-1",
      release,
    });

    const result = await pollProviderOperationJson<{ status?: string }>({
      ...providerPollOptions(fetch),
      headers: new Headers({ authorization: "Bearer test" }),
      dispatcherPolicy: { mode: "direct" },
    });

    expect(result).toEqual({ status: "completed" });
    expect(getFirstProviderEndpointFetchCall().dispatcherPolicy).toEqual({ mode: "direct" });
    expect(getFirstProviderEndpointFetchCall()).not.toHaveProperty("policy");
    expect(release).toHaveBeenCalledTimes(1);
  });

  it("retries guarded transient provider status failures while polling", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    const firstRelease = vi.fn(async () => {});
    const secondRelease = vi.fn(async () => {});
    fetchProviderEndpointMock
      .mockResolvedValueOnce({
        response: new Response("busy", { status: 503, statusText: "Service Unavailable" }),
        finalUrl: "https://api.example.com/v1/videos/task-1",
        release: firstRelease,
      })
      .mockResolvedValueOnce({
        response: new Response(JSON.stringify({ status: "completed" })),
        finalUrl: "https://api.example.com/v1/videos/task-1",
        release: secondRelease,
      });

    const result = pollProviderOperationJson<{ status?: string }>({
      ...providerPollOptions(fetch),
      headers: new Headers({ authorization: "Bearer test" }),
      deadline: createProviderOperationDeadline({
        label: "video generation task task-1",
        timeoutMs: 10_000,
      }),
    });

    await vi.advanceTimersByTimeAsync(250);

    await expect(result).resolves.toEqual({ status: "completed" });
    expect(fetchProviderEndpointMock).toHaveBeenCalledTimes(2);
    expect(firstRelease).toHaveBeenCalledTimes(1);
    expect(secondRelease).toHaveBeenCalledTimes(1);
  });

  it("throws provider failure messages while polling status JSON", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: "failed", error: { message: "model rejected" } })),
      );

    await expect(
      pollProviderOperationJson<{ status?: string; error?: { message?: string } }>({
        ...providerPollOptions(fetchFn),
        getFailureMessage: (payload) =>
          payload.status === "failed" ? payload.error?.message : undefined,
      }),
    ).rejects.toThrow("model rejected");
  });

  it("wraps malformed provider status JSON while polling", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response("{ nope"));

    await expect(
      pollProviderOperationJson<{ status?: string }>({
        ...providerPollOptions(fetchFn),
      }),
    ).rejects.toThrow("status failed: malformed JSON response");
  });

  it("wraps wrong-shaped provider status JSON roots while polling", async () => {
    for (const payload of ["[]", '"completed"', "null"]) {
      const fetchFn = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(payload));

      await expect(
        pollProviderOperationJson<{ status?: string }>({
          ...providerPollOptions(fetchFn),
        }),
      ).rejects.toThrow("status failed: malformed JSON response");
    }
  });

  it("retries transient provider status failures while polling", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response("busy", { status: 503, statusText: "Service Unavailable" }),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: "completed" })));

    const result = pollProviderOperationJson<{ status?: string }>({
      ...providerPollOptions(fetchFn),
      headers: new Headers({ authorization: "Bearer test" }),
      deadline: createProviderOperationDeadline({
        label: "video generation task task-1",
        timeoutMs: 10_000,
      }),
    });

    await vi.advanceTimersByTimeAsync(250);

    await expect(result).resolves.toEqual({ status: "completed" });
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it("recomputes remaining poll timeout before retry attempts", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    const fetchFn = vi.fn<typeof fetch>(async () => {
      vi.setSystemTime(2_001);
      return new Response("busy", { status: 503, statusText: "Service Unavailable" });
    });

    const result = pollProviderOperationJson<{ status?: string }>({
      ...providerPollOptions(fetchFn),
      headers: new Headers({ authorization: "Bearer test" }),
      deadline: createProviderOperationDeadline({
        label: "video generation task task-1",
        timeoutMs: 1_000,
      }),
    });
    const assertion = expect(result).rejects.toThrow(
      "video generation task task-1 timed out after 1000ms",
    );

    await vi.advanceTimersByTimeAsync(250);

    await assertion;
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it("retries transient generated asset downloads", async () => {
    const sleep = vi.fn(async () => undefined);
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(Object.assign(new Error("socket hang up"), { code: "ECONNRESET" }))
      .mockResolvedValueOnce(new Response("video-bytes", { status: 200 }));

    const response = await fetchProviderDownloadResponse({
      url: "https://cdn.example.com/video.mp4",
      init: { method: "GET" },
      // Keep the shipped timeoutMs call shape working for external plugins.
      timeoutMs: 5_000,
      fetchFn,
      provider: "test-video",
      requestFailedMessage: "download failed",
      retry: { attempts: 2, baseDelayMs: 0, maxDelayMs: 0, sleep },
    });

    expect(await response.text()).toBe("video-bytes");
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(0, undefined);
  });

  it("bounds a trickling generated-asset error body", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(createTricklingResponse(503));
    const result = fetchProviderDownloadResponse({
      url: "https://cdn.example.com/video.mp4",
      init: { method: "GET" },
      deadline: createProviderOperationDeadline({ label: "download failed", timeoutMs: 100 }),
      fetchFn,
      provider: "test-video",
      requestFailedMessage: "download failed",
      retry: { attempts: 1 },
    });
    const assertion = expect(result).rejects.toThrow("download failed timed out after 100ms");

    await vi.advanceTimersByTimeAsync(110);
    await assertion;
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it("recomputes remaining download timeout before retry attempts", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    const sleep = vi.fn(async () => undefined);
    const fetchFn = vi.fn<typeof fetch>(async () => {
      vi.setSystemTime(2_001);
      throw Object.assign(new Error("socket hang up"), { code: "ECONNRESET" });
    });
    const deadline = createProviderOperationDeadline({
      label: "video download",
      timeoutMs: 1_000,
    });

    await expect(
      fetchProviderDownloadResponse({
        url: "https://cdn.example.com/video.mp4",
        init: { method: "GET" },
        deadline,
        fetchFn,
        provider: "test-video",
        requestFailedMessage: "download failed",
        retry: { attempts: 2, baseDelayMs: 0, maxDelayMs: 0, sleep },
      }),
    ).rejects.toThrow("video download timed out after 1000ms");

    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(sleep).toHaveBeenCalledWith(0, undefined);
  });
});

describe("resolveProviderHttpRequestConfig", () => {
  it("preserves explicit caller headers but protects attribution headers", () => {
    const resolved = resolveProviderHttpRequestConfig({
      baseUrl: "https://api.openai.com/v1/",
      defaultBaseUrl: "https://api.openai.com/v1",
      headers: {
        authorization: "Bearer override",
        "User-Agent": "custom-agent/1.0",
        originator: "spoofed",
      },
      defaultHeaders: {
        authorization: "Bearer default-token",
        "X-Default": "1",
      },
      provider: "openai",
      api: "openai-audio-transcriptions",
      capability: "audio",
      transport: "media-understanding",
    });

    expect(resolved.baseUrl).toBe("https://api.openai.com/v1");
    expect(resolved.headers.get("authorization")).toBe("Bearer override");
    expect(resolved.headers.get("x-default")).toBe("1");
    expect(resolved.headers.get("user-agent")).toBe(`openclaw/${VERSION}`);
    expect(resolved.headers.get("originator")).toBe("openclaw");
    expect(resolved.headers.get("version")).toBe(VERSION);
  });

  it("uses the fallback base URL for an undeclared provider base URL", () => {
    const resolved = resolveProviderHttpRequestConfig({
      defaultBaseUrl: "https://api.deepgram.com/v1/",
      defaultHeaders: {
        authorization: "Token test-key",
      },
      provider: "deepgram",
      capability: "audio",
      transport: "media-understanding",
    });

    expect(resolved.baseUrl).toBe("https://api.deepgram.com/v1");
    expect(resolved.headers.get("authorization")).toBe("Token test-key");
  });

  it("allows callers to preserve custom-base detection before URL normalization", () => {
    const resolved = resolveProviderHttpRequestConfig({
      baseUrl: "https://generativelanguage.googleapis.com/v1beta",
      defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta",
      defaultHeaders: {
        "x-goog-api-key": "test-key",
      },
      provider: "google",
      api: "google-generative-ai",
      capability: "image",
      transport: "http",
    });

    expect(resolved.baseUrl).toBe("https://generativelanguage.googleapis.com/v1beta");
    expect(resolved.headers.get("x-goog-api-key")).toBe("test-key");
  });

  it("exposes only transport facts for the resolved provider request", () => {
    const custom = resolveProviderHttpRequestConfigWithOriginTrust({
      baseUrl: "https://models.internal/v1",
      defaultBaseUrl: "https://api.example.com/v1",
      provider: "example",
    });

    expect(custom.baseUrl).toBe("https://models.internal/v1");
    expect(custom).not.toHaveProperty("allowPrivateNetwork");
    expect(custom).not.toHaveProperty("trustConfiguredBaseUrlOrigin");
  });

  it("surfaces dispatcher policy for explicit proxy and mTLS transport overrides", () => {
    const resolved = resolveProviderHttpRequestConfig({
      baseUrl: "https://api.deepgram.com/v1",
      defaultBaseUrl: "https://api.deepgram.com/v1",
      defaultHeaders: {
        authorization: "Token test-key",
      },
      request: {
        proxy: {
          mode: "explicit-proxy",
          url: "http://proxy.internal:8443",
          tls: {
            ca: "proxy-ca",
          },
        },
        tls: {
          cert: "client-cert",
          key: "client-key",
        },
      },
      provider: "deepgram",
      capability: "audio",
      transport: "media-understanding",
    });

    expect(resolved.dispatcherPolicy).toEqual({
      mode: "explicit-proxy",
      proxyUrl: "http://proxy.internal:8443",
      proxyTls: {
        ca: "proxy-ca",
      },
    });
  });

  it("fails fast when no base URL can be resolved", () => {
    expect(() =>
      resolveProviderHttpRequestConfig({
        baseUrl: "   ",
        defaultBaseUrl: "   ",
      }),
    ).toThrow("Missing baseUrl");
  });
});

describe("fetchWithTimeoutGuarded", () => {
  it("applies a default timeout when callers omit one", async () => {
    mockProviderEndpointFetch();

    await fetchWithTimeoutGuarded("https://example.com", {}, undefined, fetch);

    const call = getFirstProviderEndpointFetchCall();
    expect(call.url).toBe("https://example.com");
    expect(call.timeoutMs).toBe(60_000);
  });

  it("passes configured explicit proxy policy through the provider endpoint transport", async () => {
    mockProviderEndpointFetch();

    await postJsonRequest({
      url: "https://api.deepgram.com/v1/listen",
      headers: new Headers({ authorization: "Token test-key" }),
      body: { hello: "world" },
      fetchFn: fetch,
      dispatcherPolicy: {
        mode: "explicit-proxy",
        proxyUrl: "http://169.254.169.254:8080",
      },
    });

    expect(getFirstProviderEndpointFetchCall().dispatcherPolicy).toEqual({
      mode: "explicit-proxy",
      proxyUrl: "http://169.254.169.254:8080",
    });
  });

  it("auto-selects trusted env proxy mode for result URL downloads", async () => {
    // Proxy-only networks cannot resolve targets locally (#64974).
    shouldUseEnvHttpProxyForUrlMock.mockReturnValue(true);
    mockGuardedFetch();

    const download = await fetchWithTimeoutGuarded(
      "https://cdn.example/video.mp4",
      {},
      5_000,
      fetch,
      { resultUrl: true },
    );
    await download.release();

    expect(fetchProviderEndpointMock).not.toHaveBeenCalled();
    expect(getFirstGuardedFetchCall()).toMatchObject({
      url: "https://cdn.example/video.mp4",
      mode: "trusted_env_proxy",
      timeoutMs: 5_000,
    });
  });

  it("keeps the strict mode for result URL downloads without proxy env", async () => {
    mockGuardedFetch();

    const download = await fetchWithTimeoutGuarded(
      "https://cdn.example/video.mp4",
      {},
      undefined,
      fetch,
      { resultUrl: true },
    );
    await download.release();

    expect(getFirstGuardedFetchCall()).not.toHaveProperty("mode");
  });

  it("forwards an explicit mode override for result URL downloads", async () => {
    shouldUseEnvHttpProxyForUrlMock.mockReturnValue(true);
    mockGuardedFetch();

    const download = await fetchWithTimeoutGuarded(
      "https://cdn.example/video.mp4",
      {},
      undefined,
      fetch,
      { resultUrl: true, mode: "strict" },
    );
    await download.release();

    expect(getFirstGuardedFetchCall().mode).toBe("strict");
  });

  it("does not auto-select trusted env proxy for a dispatcher-policy result download", async () => {
    shouldUseEnvHttpProxyForUrlMock.mockReturnValue(true);
    mockGuardedFetch();

    const dispatcherPolicy = {
      mode: "explicit-proxy" as const,
      proxyUrl: "http://proxy.example:1",
    };
    const download = await fetchWithTimeoutGuarded(
      "https://cdn.example/video.mp4",
      {},
      undefined,
      fetch,
      { resultUrl: true, dispatcherPolicy },
    );
    await download.release();

    expect(getFirstGuardedFetchCall().dispatcherPolicy).toEqual(dispatcherPolicy);
    expect(getFirstGuardedFetchCall()).not.toHaveProperty("mode");
  });
});
