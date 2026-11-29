// Regression coverage for operator-configured provider endpoints: a base URL that a
// fake-IP proxy resolves to 198.18.0.31 / 2001:2::1f, or that is a literal loopback/LAN
// address (Ollama, LM Studio, vLLM), must reach the transport instead of being rejected by
// resolved-IP policy, while model-chosen URLs keep that gate.
import type { LookupAddress } from "node:dns";
import { describe, expect, it } from "vitest";
import { fetchProviderEndpoint, fetchWithSsrFGuard } from "./fetch-guard.js";
import { SsrFBlockedError } from "./ssrf.js";

const PROVIDER_URL =
  "https://token-plan.cn-beijing.maas.aliyuncs.com/compatible-mode/v1/chat/completions";

// Clash/sing-box fake-ip answers for the provider host: A 198.18.0.31 (RFC 2544
// benchmarking range) plus AAAA 2001:2::1f (RFC 5180 benchmarking range).
const FAKE_IP_ANSWERS = [
  { address: "198.18.0.31", family: 4 },
  { address: "2001:2::1f", family: 6 },
] satisfies LookupAddress[];

// Local-model and LAN endpoints an operator authored in models.providers.*.baseUrl.
const LITERAL_PROVIDER_URLS = [
  "http://127.0.0.1:11434/v1/models",
  "http://192.168.1.10:8080/v1/models",
] as const;

function recordingFetch(calls: string[]): typeof fetch {
  return async (input) => {
    calls.push(String(input));
    return new Response("{}", { status: 200 });
  };
}

describe("fetchProviderEndpoint", () => {
  it("reaches an operator provider whose DNS answers are fake-IP addresses", async () => {
    const calls: Array<{ url: string; method: string | undefined }> = [];
    const fetchImpl: typeof fetch = async (input, init) => {
      calls.push({ url: String(input), method: init?.method });
      return new Response("ok", { status: 200 });
    };

    const result = await fetchProviderEndpoint({
      url: PROVIDER_URL,
      init: { method: "POST", body: "{}" },
      fetchImpl,
      dispatcherPolicy: { mode: "direct" },
    });
    await expect(result.response.text()).resolves.toBe("ok");
    await result.release();

    expect(calls).toEqual([{ url: PROVIDER_URL, method: "POST" }]);
  });

  it.each(LITERAL_PROVIDER_URLS)(
    "reaches a literal loopback/LAN provider endpoint: %s",
    async (url) => {
      const calls: string[] = [];

      const result = await fetchProviderEndpoint({
        url,
        fetchImpl: recordingFetch(calls),
        timeoutMs: 50,
      });
      await result.release();

      expect(calls).toEqual([url]);
    },
  );

  it("keeps the requireHttps scheme assertion", async () => {
    const calls: string[] = [];

    await expect(
      fetchProviderEndpoint({
        url: LITERAL_PROVIDER_URLS[0],
        fetchImpl: recordingFetch(calls),
        requireHttps: true,
      }),
    ).rejects.toThrow("URL must use https");
    expect(calls).toEqual([]);
  });

  it("keeps the resolved-IP gate for model-chosen URLs", async () => {
    const fetchImpl: typeof fetch = async () => new Response("ok");

    await expect(
      fetchWithSsrFGuard({
        url: PROVIDER_URL,
        fetchImpl,
        lookupFn: async () => [...FAKE_IP_ANSWERS],
      }),
    ).rejects.toBeInstanceOf(SsrFBlockedError);
  });

  it.each(LITERAL_PROVIDER_URLS)(
    "keeps the resolved-IP gate for model-chosen literal addresses: %s",
    async (url) => {
      const fetchImpl: typeof fetch = async () => new Response("ok");

      await expect(fetchWithSsrFGuard({ url, fetchImpl })).rejects.toBeInstanceOf(SsrFBlockedError);
    },
  );
});
