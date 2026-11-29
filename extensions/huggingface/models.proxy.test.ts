// Hugging Face proxy tests cover the live model discovery transport policy.
import { afterEach, describe, expect, it, vi } from "vitest";

const fetchProviderEndpointMock = vi.hoisted(() => vi.fn());

vi.mock("openclaw/plugin-sdk/ssrf-runtime", async (importOriginal) => ({
  ...(await importOriginal<typeof import("openclaw/plugin-sdk/ssrf-runtime")>()),
  fetchProviderEndpoint: fetchProviderEndpointMock,
}));

import { discoverHuggingfaceModels } from "./models.js";

afterEach(() => {
  fetchProviderEndpointMock.mockReset();
  vi.restoreAllMocks();
});

describe("Hugging Face model discovery proxy policy", () => {
  it("routes the official catalog request through the provider endpoint transport", async () => {
    const response = new Response("unavailable", { status: 503 });
    const release = vi.fn(async () => undefined);
    fetchProviderEndpointMock.mockResolvedValue({ response, release });

    await discoverHuggingfaceModels("hf_test_token");

    expect(fetchProviderEndpointMock).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "https://router.huggingface.co/v1/models",
      }),
    );
    expect(release).toHaveBeenCalledTimes(1);
  });
});
