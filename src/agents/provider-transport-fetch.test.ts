import { MAX_TIMER_TIMEOUT_MS } from "@openclaw/normalization-core/number-coercion";
import { Stream } from "openai/streaming";
import type { Model } from "openclaw/plugin-sdk/llm";
import { describe, expect, it, vi } from "vitest";
import { createDeferredCore } from "../shared/deferred.js";
import {
  buildModelFetch,
  ensureModelProviderLocalServiceMock,
  fetchProviderEndpointMock,
  installProviderTransportFetchTestHooks,
  latestProviderEndpointFetchParams,
  managedStreamCleanupRegistrations,
  resolveProviderRequestPolicyConfigMock,
} from "./provider-transport-fetch.test-harness.js";
import { makeProviderModelFixture } from "./test-helpers/provider-model-fixture.js";

const model = makeProviderModelFixture<"openai-responses">({
  id: "fixture-model",
  provider: "openrouter",
  api: "openai-responses",
  baseUrl: "https://openrouter.ai/api/v1",
});
const streaming: RequestInit = {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: '{"stream":true}',
};
const localModel = { ...model, provider: "local", baseUrl: "http://127.0.0.1:18000/v1" };

function mockResponse(response: Response, release = vi.fn(async () => {})) {
  fetchProviderEndpointMock.mockResolvedValue({
    response,
    finalUrl: `${model.baseUrl}/responses`,
    release,
  });
  return release;
}

function responseStream(
  chunks: string[],
  options: { open?: boolean; cancel?: (reason: unknown) => Promise<void> } = {},
) {
  let close!: () => void;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      close = () => controller.close();
      for (const chunk of chunks) {
        controller.enqueue(new TextEncoder().encode(chunk));
      }
      if (!options.open) {
        controller.close();
      }
    },
    cancel: options.cancel,
  });
  return { stream, close };
}

function request(init: RequestInit = { method: "POST" }, target: Model = model) {
  return buildModelFetch(target)(`${target.baseUrl}/responses`, init);
}

async function parseSse(response: Response) {
  const items: unknown[] = [];
  for await (const item of Stream.fromSSEResponse(response, new AbortController())) {
    items.push(item);
  }
  return items;
}

describe("buildModelFetch", () => {
  installProviderTransportFetchTestHooks();

  it("waits for local reconciliation and releases its lease after consuming the body", async () => {
    const entered = createDeferredCore();
    const lease = createDeferredCore<{ release: () => void }>();
    const release = vi.fn();
    ensureModelProviderLocalServiceMock.mockImplementation(() => {
      entered.resolve();
      return lease.promise;
    });
    const pending = request({ method: "POST" }, localModel);
    await entered.promise;
    expect(fetchProviderEndpointMock).not.toHaveBeenCalled();
    lease.resolve({ release });
    const response = await pending;
    await expect(response.text()).resolves.toBe("ok");
    expect(fetchProviderEndpointMock).toHaveBeenCalledOnce();
    expect(release).toHaveBeenCalledOnce();
  });

  it("releases the local lease when the provider endpoint fetch fails", async () => {
    const release = vi.fn();
    const error = new Error("network down");
    ensureModelProviderLocalServiceMock.mockResolvedValue({ release });
    fetchProviderEndpointMock.mockRejectedValue(error);
    await expect(request({}, localModel)).rejects.toBe(error);
    expect(release).toHaveBeenCalledOnce();
  });

  it.each([
    {
      name: "caps model metadata",
      timeout: undefined,
      caller: false,
      expected: MAX_TIMER_TIMEOUT_MS,
    },
    {
      name: "combines an explicit timeout with caller abort",
      timeout: 750,
      caller: true,
      expected: 750,
    },
  ])(
    "$name for local startup and the provider endpoint fetch",
    async ({ timeout, caller, expected }) => {
      const target = { ...localModel, requestTimeoutMs: Number.MAX_SAFE_INTEGER };
      const timeoutController = new AbortController();
      const callerController = new AbortController();
      const combinedController = new AbortController();
      const timeoutSpy = vi.spyOn(AbortSignal, "timeout").mockReturnValue(timeoutController.signal);
      const anySpy = vi.spyOn(AbortSignal, "any").mockReturnValue(combinedController.signal);
      const signal = caller ? callerController.signal : undefined;
      try {
        const response = await buildModelFetch(target, timeout)(`${target.baseUrl}/responses`, {
          method: "POST",
          signal,
        });
        await response.text();
        expect(timeoutSpy).toHaveBeenCalledExactlyOnceWith(expected);
        expect(ensureModelProviderLocalServiceMock).toHaveBeenCalledWith(
          target,
          undefined,
          caller ? combinedController.signal : timeoutController.signal,
        );
        expect(latestProviderEndpointFetchParams().timeoutMs).toBe(expected);
        expect(latestProviderEndpointFetchParams().signal).toBe(signal);
        if (caller) {
          expect(anySpy).toHaveBeenCalledExactlyOnceWith([signal, timeoutController.signal]);
        } else {
          expect(anySpy).not.toHaveBeenCalled();
        }
      } finally {
        timeoutSpy.mockRestore();
        anySpy.mockRestore();
      }
    },
  );

  it("does not force the debug proxy onto plain HTTP local transports", async () => {
    vi.stubEnv("OPENCLAW_DEBUG_PROXY_ENABLED", "1");
    vi.stubEnv("OPENCLAW_DEBUG_PROXY_URL", "http://127.0.0.1:7799");
    try {
      await (await request({}, localModel)).text();
      expect(resolveProviderRequestPolicyConfigMock).toHaveBeenCalledWith(
        expect.objectContaining({ request: { proxy: undefined } }),
      );
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("releases transport slots when an unsanitized stream is abandoned", async () => {
    const source = responseStream(["chunk-1", "chunk-2"], { open: true });
    const release = mockResponse(new Response(source.stream));
    const response = await buildModelFetch(model, undefined, { sanitizeSse: false })(
      `${model.baseUrl}/responses`,
      streaming,
    );
    const reader = response.body!.getReader();
    expect((await reader.read()).done).toBe(false);
    const registration = managedStreamCleanupRegistrations.at(-1);
    expect(registration).toBeDefined();
    await registration!.held.finalize();
    expect(release).toHaveBeenCalledOnce();
    expect(managedStreamCleanupRegistrations).toHaveLength(0);
  });

  it("synthesizes split JSON without a content type into SDK-readable SSE", async () => {
    mockResponse(new Response(responseStream(['{"ok"', ": true}"]).stream));
    const response = await request(streaming);
    expect(response.headers.get("content-type")).toContain("text/event-stream");
    await expect(parseSse(response)).resolves.toEqual([{ ok: true }]);
  });

  it.each([undefined, "application/json; charset=utf-8"])(
    "recognizes split SSE before EOF with content-type %s",
    async (contentType) => {
      const source = responseStream(["d", "ata", ': {"ok": true}\n\n'], { open: true });
      mockResponse(
        new Response(source.stream, {
          headers: contentType ? { "content-type": contentType } : undefined,
        }),
      );
      let response: Response;
      try {
        // Returning before close proves sniffing does not wait for the open stream's EOF.
        response = await request(streaming);
        expect(response.headers.get("content-type")).toContain("text/event-stream");
      } finally {
        source.close();
      }
      await expect(parseSse(response)).resolves.toEqual([{ ok: true }]);
    },
  );

  it("preserves non-retryable SSE error bodies for provider HTTP error parsing", async () => {
    mockResponse(
      new Response('{"error":{"message":"API key expired"}}', {
        status: 400,
        headers: { "content-type": "text/event-stream", "retry-after": "239" },
      }),
    );
    const response = await request();
    expect(response.status).toBe(400);
    expect(response.headers.get("x-should-retry")).toBeNull();
    await expect(response.json()).resolves.toEqual({ error: { message: "API key expired" } });
  });

  it("accepts a large batch of small SSE events followed by a large split event", async () => {
    const count = 5_000;
    const refreshTimeout = vi.fn();
    const payload = { text: "x".repeat(70 * 1024) };
    fetchProviderEndpointMock.mockResolvedValue({
      response: new Response(
        responseStream([
          'data: {"ok":true}\n\n'.repeat(count),
          `data: ${JSON.stringify(payload)}`,
          "\n\n",
        ]).stream,
        { headers: { "content-type": "text/event-stream" } },
      ),
      finalUrl: `${model.baseUrl}/responses`,
      release: vi.fn(async () => {}),
      refreshTimeout,
    });
    const items = await parseSse(await request());
    expect(items).toHaveLength(count + 1);
    expect(items.slice(0, count)).toEqual(Array.from({ length: count }, () => ({ ok: true })));
    expect(items.at(-1)).toEqual(payload);
    expect(refreshTimeout).toHaveBeenCalledTimes(3);
  });

  it.each([
    { contentType: "text/event-stream", error: /exceeded max buffer size/i },
    { contentType: "application/json", error: /exceeded.*bytes while synthesizing SSE/i },
  ])(
    "bounds oversized $contentType bodies without content-length",
    async ({ contentType, error }) => {
      mockResponse(
        new Response(new Uint8Array(17 * 1024 * 1024), {
          headers: { "content-type": contentType },
        }),
      );
      await expect((await request(streaming)).text()).rejects.toThrow(error);
    },
  );

  it("returns the capped error body before transport cleanup finishes", async () => {
    const pendingRelease = createDeferredCore();
    const release = mockResponse(
      new Response(new Uint8Array(100 * 1024), { status: 429 }),
      vi.fn(() => pendingRelease.promise),
    );
    try {
      const response = await request();
      expect(response.status).toBe(429);
      expect(response.headers.get("x-should-retry")).toBe("false");
      // Resolving cleanup only afterward detects a response-body/cleanup deadlock.
      expect((await response.text()).length).toBe(64 * 1024);
      expect(release).toHaveBeenCalledOnce();
    } finally {
      pendingRelease.resolve();
    }
  });

  it("lets the SDK cancel a retryable error before consuming its whole body", async () => {
    let bytesPulled = 0;
    const total = 80 * 1024;
    mockResponse(
      new Response(
        new ReadableStream<Uint8Array>({
          pull(controller) {
            if (bytesPulled < total) {
              const chunk = new Uint8Array(8 * 1024);
              bytesPulled += chunk.byteLength;
              controller.enqueue(chunk);
            } else {
              controller.close();
            }
          },
        }),
        { status: 503 },
      ),
    );
    const response = await request();
    expect(response.status).toBe(503);
    expect(response.headers.get("x-should-retry")).toBeNull();
    await response.body!.cancel();
    expect(bytesPulled).toBeLessThan(total);
  });

  it.each([
    { contentType: "application/json", body: '{"ok":true}' },
    { contentType: "text/event-stream", body: 'data: {"ok":true}\n\n' },
  ])(
    "preserves consumer cancellation through $contentType cleanup failure",
    async ({ contentType, body }) => {
      const cancel = vi.fn(async () => {
        throw new Error("upstream cancellation failed");
      });
      const source = responseStream([body], { open: true, cancel });
      const release = mockResponse(
        new Response(source.stream, {
          headers: { "content-type": contentType },
        }),
      );
      const response = await request(streaming);
      await expect(response.body!.cancel("consumer stopped")).resolves.toBeUndefined();
      expect(cancel).toHaveBeenCalledOnce();
      expect(release).toHaveBeenCalledOnce();
    },
  );

  it.each([
    { cap: "10", status: 429, retryAfter: "30", expected: "false" },
    { cap: "10s", status: 429, retryAfter: "30", expected: null },
    { cap: "0", status: 429, retryAfter: "239", expected: null },
  ])(
    "applies SDK retry cap $cap to $status/$retryAfter",
    async ({ cap, status, retryAfter, expected }) => {
      process.env.OPENCLAW_SDK_RETRY_MAX_WAIT_SECONDS = cap;
      mockResponse(new Response(null, { status, headers: { "retry-after": retryAfter } }));
      const response = await request();
      expect(response.status).toBe(status);
      expect(response.headers.get("retry-after")).toBe(retryAfter);
      expect(response.headers.get("x-should-retry")).toBe(expected);
    },
  );
});
