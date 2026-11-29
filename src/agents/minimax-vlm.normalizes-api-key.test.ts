// Covers MiniMax VLM auth/header normalization and provider-specific routing.
import { MAX_TIMER_TIMEOUT_MS } from "@openclaw/normalization-core/number-coercion";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isMinimaxVlmModel, minimaxUnderstandImage } from "./minimax-vlm.js";

const fetchProviderEndpointMock = vi.hoisted(() => vi.fn());

vi.mock("../infra/net/fetch-guard.js", async () => {
  const mod = await vi.importActual<typeof import("../infra/net/fetch-guard.js")>(
    "../infra/net/fetch-guard.js",
  );
  return {
    ...mod,
    fetchProviderEndpoint: fetchProviderEndpointMock,
  };
});

describe("minimaxUnderstandImage apiKey normalization", () => {
  const priorMinimaxApiHost = process.env.MINIMAX_API_HOST;
  const okJson = JSON.stringify({
    base_resp: { status_code: 0, status_msg: "ok" },
    content: "ok",
  });

  function guardedOk(headers?: Record<string, string>) {
    return {
      response: new Response(okJson, {
        status: 200,
        headers: { "Content-Type": "application/json", ...headers },
      }),
      release: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
      finalUrl: "https://api.minimax.io/v1/coding_plan/vlm",
    };
  }

  afterEach(() => {
    if (priorMinimaxApiHost === undefined) {
      delete process.env.MINIMAX_API_HOST;
    } else {
      process.env.MINIMAX_API_HOST = priorMinimaxApiHost;
    }
    fetchProviderEndpointMock.mockReset();
    vi.restoreAllMocks();
  });

  function understandImage(overrides: Partial<Parameters<typeof minimaxUnderstandImage>[0]>) {
    return minimaxUnderstandImage({
      apiKey: "minimax-test-key",
      prompt: "hi",
      imageDataUrl: "data:image/png;base64,AAAA",
      ...overrides,
    });
  }

  async function runNormalizationCase(apiKey: string) {
    // Headers must be Latin-1 and line-break free; normalize user/API-key
    // input before constructing the Authorization header.
    fetchProviderEndpointMock.mockResolvedValueOnce(guardedOk());

    const text = await understandImage({
      apiKey,
      apiHost: "https://api.minimax.io",
    });

    expect(text).toBe("ok");
    expect(fetchProviderEndpointMock).toHaveBeenCalledOnce();
    const opts = fetchProviderEndpointMock.mock.calls[0]?.[0];
    const auth = new Headers(opts?.init?.headers).get("Authorization");
    expect(auth).toBe("Bearer minimax-test-key");
  }

  it("strips embedded CR/LF before sending Authorization header", async () => {
    await runNormalizationCase("minimax-test-\r\nkey");
  });

  it("drops non-Latin1 characters from apiKey before sending Authorization header", async () => {
    await runNormalizationCase("minimax-З│test-key");
  });

  it("keeps trusted MINIMAX_API_HOST env fallback for VLM routing", async () => {
    process.env.MINIMAX_API_HOST = "https://api.minimaxi.com";
    fetchProviderEndpointMock.mockResolvedValueOnce(guardedOk());

    await expect(understandImage({})).resolves.toBe("ok");

    expect(fetchProviderEndpointMock).toHaveBeenCalledOnce();
    const opts = fetchProviderEndpointMock.mock.calls[0]?.[0];
    expect(opts?.url).toBe("https://api.minimaxi.com/v1/coding_plan/vlm");
  });

  it.each(["minimax-cn", "minimax-portal-cn"])(
    "routes %s to the CN VLM host by default",
    async (provider) => {
      fetchProviderEndpointMock.mockResolvedValueOnce(guardedOk());

      await expect(
        understandImage({
          provider,
        }),
      ).resolves.toBe("ok");

      expect(fetchProviderEndpointMock).toHaveBeenCalledOnce();
      const opts = fetchProviderEndpointMock.mock.calls[0]?.[0];
      expect(opts?.url).toBe("https://api.minimaxi.com/v1/coding_plan/vlm");
    },
  );

  it.each(["minimax-cn", "minimax-portal-cn"])(
    "keeps %s on the CN VLM host when the configured host is malformed",
    async (provider) => {
      fetchProviderEndpointMock.mockResolvedValueOnce(guardedOk());

      await expect(
        understandImage({
          provider,
          apiHost: "https://[",
        }),
      ).resolves.toBe("ok");

      expect(fetchProviderEndpointMock).toHaveBeenCalledOnce();
      const opts = fetchProviderEndpointMock.mock.calls[0]?.[0];
      expect(opts?.url).toBe("https://api.minimaxi.com/v1/coding_plan/vlm");
    },
  );

  it("uses the caller-provided request timeout", async () => {
    fetchProviderEndpointMock.mockResolvedValueOnce(guardedOk());

    await expect(
      understandImage({
        apiHost: "https://api.minimax.io",
        timeoutMs: 180_000,
      }),
    ).resolves.toBe("ok");

    expect(fetchProviderEndpointMock).toHaveBeenCalledOnce();
    const opts = fetchProviderEndpointMock.mock.calls[0]?.[0];
    expect(opts?.timeoutMs).toBe(180_000);
  });

  it("uses the default request timeout for non-positive caller timeouts", async () => {
    fetchProviderEndpointMock.mockResolvedValueOnce(guardedOk());

    await expect(
      understandImage({
        apiHost: "https://api.minimax.io",
        timeoutMs: 0,
      }),
    ).resolves.toBe("ok");

    expect(fetchProviderEndpointMock).toHaveBeenCalledOnce();
    const opts = fetchProviderEndpointMock.mock.calls[0]?.[0];
    expect(opts?.timeoutMs).toBe(60_000);
  });

  it("clamps oversized caller request timeouts before creating the abort signal", async () => {
    fetchProviderEndpointMock.mockResolvedValueOnce(guardedOk());

    await expect(
      understandImage({
        apiHost: "https://api.minimax.io",
        timeoutMs: Number.MAX_SAFE_INTEGER,
      }),
    ).resolves.toBe("ok");

    expect(fetchProviderEndpointMock).toHaveBeenCalledOnce();
    const opts = fetchProviderEndpointMock.mock.calls[0]?.[0];
    expect(opts?.timeoutMs).toBe(MAX_TIMER_TIMEOUT_MS);
  });

  describe("provider endpoint transport", () => {
    it.each([
      { name: "the default host", input: { apiHost: "https://api.minimax.io" } },
      { name: "a custom public origin", input: { apiHost: "https://custom-minimax.example.com" } },
      { name: "a loopback origin", input: { apiHost: "https://localhost:8080" } },
      { name: "a metadata-like origin", input: { apiHost: "https://metadata.minimax.local" } },
      { name: "a link-local origin", input: { apiHost: "https://169.254.1.1" } },
    ])("reaches $name without an IP policy", async ({ input }) => {
      fetchProviderEndpointMock.mockResolvedValueOnce(guardedOk());
      await expect(understandImage(input)).resolves.toBe("ok");
      const opts = fetchProviderEndpointMock.mock.calls.at(-1)?.[0];
      expect(opts).not.toHaveProperty("policy");
      expect(String(opts?.url)).toMatch(/\/v1\/coding_plan\/vlm$/);
    });

    it("carries model request proxy policy into the provider endpoint fetch", async () => {
      fetchProviderEndpointMock.mockResolvedValueOnce(guardedOk());

      await expect(
        understandImage({
          apiHost: "https://custom-minimax.example.com",
          request: {
            proxy: { mode: "explicit-proxy", url: "https://proxy.example.com" },
          },
        }),
      ).resolves.toBe("ok");

      const opts = fetchProviderEndpointMock.mock.calls.at(-1)?.[0];
      expect(opts?.dispatcherPolicy).toEqual({
        mode: "explicit-proxy",
        proxyUrl: "https://proxy.example.com",
      });
    });
  });

  it("bounds large provider error response bodies", async () => {
    // Provider error bodies can be large. Read enough for diagnostics, then
    // cancel the stream so failures stay bounded.
    let canceled = false;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(`${"x".repeat(9_000)}tail-marker`));
      },
      cancel() {
        canceled = true;
      },
    });
    fetchProviderEndpointMock.mockResolvedValueOnce({
      response: new Response(body, {
        status: 500,
        statusText: "Internal Server Error",
        headers: { "Trace-Id": "trace-123" },
      }),
      release: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
      finalUrl: "https://api.minimax.io/v1/coding_plan/vlm",
    });

    const error = await understandImage({
      apiHost: "https://api.minimax.io",
    }).catch((caught: unknown) => caught);

    if (!(error instanceof Error)) {
      throw new Error("expected MiniMax VLM request to throw an Error");
    }
    expect(error.message).toContain("MiniMax VLM request failed");
    expect(error.message).toContain("Trace-Id: trace-123");
    expect(error.message).not.toContain("tail-marker");
    expect(error.message.length).toBeLessThan(520);
    expect(canceled).toBe(true);
  });

  it("bounds large successful response bodies before parsing JSON", async () => {
    let canceled = false;
    let pullCount = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pullCount += 1;
        controller.enqueue(new Uint8Array(1024 * 1024));
      },
      cancel() {
        canceled = true;
      },
    });
    fetchProviderEndpointMock.mockResolvedValueOnce({
      response: new Response(body, {
        status: 200,
        headers: { "Content-Type": "application/json", "Trace-Id": "trace-success" },
      }),
      release: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
      finalUrl: "https://api.minimax.io/v1/coding_plan/vlm",
    });

    const error = await understandImage({
      apiHost: "https://api.minimax.io",
    }).catch((caught: unknown) => caught);

    if (!(error instanceof Error)) {
      throw new Error("expected MiniMax VLM request to reject oversized successful JSON");
    }
    expect(error.message).toBe(
      "MiniMax VLM response [Trace-Id=trace-success]: JSON response exceeds 16777216 bytes",
    );
    // WHATWG streams may pre-pull one chunk beyond the bytes consumed by the reader.
    expect(pullCount).toBeGreaterThanOrEqual(17);
    expect(pullCount).toBeLessThanOrEqual(18);
    expect(canceled).toBe(true);
  });

  it.each([
    {
      channel: "error body",
      response: (authorization: string) =>
        new Response(`echoed ${authorization}`, { status: 401, statusText: "Unauthorized" }),
    },
    {
      channel: "reason phrase",
      response: (authorization: string) =>
        new Response("", { status: 401, statusText: `echoed ${authorization}` }),
    },
    {
      channel: "Trace-Id",
      response: (authorization: string) =>
        new Response("bad", {
          status: 401,
          statusText: "Unauthorized",
          headers: { "Trace-Id": `echoed ${authorization}` },
        }),
    },
    {
      channel: "application status message",
      response: (authorization: string) =>
        new Response(
          JSON.stringify({
            base_resp: { status_code: 1001, status_msg: `echoed ${authorization}` },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    },
  ])("redacts the sent credential when reflected through $channel", async ({ response }) => {
    const needle = "mm-short-7";
    fetchProviderEndpointMock.mockImplementationOnce(
      async (request: { init?: { headers?: HeadersInit } }) => {
        const authorization = new Headers(request.init?.headers).get("Authorization");
        expect(authorization).toBe(`Bearer ${needle}`);
        return {
          response: response(authorization ?? ""),
          release: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
          finalUrl: "https://api.minimax.io/v1/coding_plan/vlm",
        };
      },
    );

    const error = await understandImage({
      apiKey: needle,
      apiHost: "https://api.minimax.io",
    }).catch((caught: unknown) => caught);

    if (!(error instanceof Error)) {
      throw new Error("expected MiniMax VLM request to throw an Error");
    }
    expect(error.message).not.toContain(needle);
    expect(error.message).toContain("***");
  });
});

describe("isMinimaxVlmModel", () => {
  it("only matches the canonical MiniMax VLM model id", () => {
    expect(isMinimaxVlmModel("minimax", "MiniMax-VL-01")).toBe(true);
    expect(isMinimaxVlmModel("minimax-cn", "MiniMax-VL-01")).toBe(true);
    expect(isMinimaxVlmModel("minimax-portal", "MiniMax-VL-01")).toBe(true);
    expect(isMinimaxVlmModel("minimax-portal-cn", "MiniMax-VL-01")).toBe(true);
    expect(isMinimaxVlmModel("minimax-portal", "custom-vision")).toBe(false);
    expect(isMinimaxVlmModel("openai", "MiniMax-VL-01")).toBe(false);
  });
});
