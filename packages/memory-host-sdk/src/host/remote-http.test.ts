// Memory Host SDK tests cover remote http behavior.
import { describe, expect, it } from "vitest";
import { withRemoteHttpResponse } from "./remote-http.js";

describe("package withRemoteHttpResponse", () => {
  function makeFetchDeps() {
    const calls: unknown[] = [];
    const released = { count: 0 };
    return {
      calls,
      released,
      fetchProviderEndpointImpl: async (params: unknown) => {
        calls.push(params);
        return {
          response: new Response("ok", { status: 200 }),
          finalUrl: "https://memory.example/v1",
          release: async () => {
            released.count += 1;
          },
        };
      },
    };
  }

  it("routes remote provider calls through the provider endpoint transport", async () => {
    const deps = makeFetchDeps();

    await withRemoteHttpResponse({
      url: "https://memory.example/v1/embeddings",
      init: { method: "POST" },
      onResponse: async () => undefined,
      ...deps,
    });

    expect(deps.calls[0]).toEqual({
      url: "https://memory.example/v1/embeddings",
      fetchImpl: undefined,
      init: { method: "POST" },
      signal: undefined,
    });
    expect(deps.released.count).toBe(1);
  });

  it("passes abort signals to the provider endpoint fetch", async () => {
    const deps = makeFetchDeps();
    const controller = new AbortController();

    await withRemoteHttpResponse({
      url: "https://memory.example/v1/embeddings",
      signal: controller.signal,
      onResponse: async () => undefined,
      ...deps,
    });

    expect(deps.calls[0]).toHaveProperty("signal", controller.signal);
  });

  it("releases the transport even when the response handler throws", async () => {
    const deps = makeFetchDeps();

    await expect(
      withRemoteHttpResponse({
        url: "https://memory.example/v1/embeddings",
        onResponse: async () => {
          throw new Error("handler failed");
        },
        ...deps,
      }),
    ).rejects.toThrow("handler failed");

    expect(deps.released.count).toBe(1);
  });
});
