// Regression coverage for operator-configured provider endpoints: a base URL that a
// fake-IP proxy resolves to 198.18.0.31 / 2001:2::1f must reach the transport instead of
// being rejected by resolved-IP policy, while model-chosen URLs keep that gate.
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
});
