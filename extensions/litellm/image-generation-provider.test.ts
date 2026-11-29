import type { ImageGenerationRequest } from "openclaw/plugin-sdk/image-generation";
import {
  getProviderHttpMocks,
  installProviderHttpMockCleanup,
} from "openclaw/plugin-sdk/provider-http-test-mocks";
import { afterEach, assert, beforeEach, describe, expect, it, vi } from "vitest";
import { buildLitellmImageGenerationProvider } from "./image-generation-provider.js";

const { resolveApiKeyForProviderMock, postJsonRequestMock, postMultipartRequestMock } =
  getProviderHttpMocks();

installProviderHttpMockCleanup();

function pngResponse() {
  return {
    response: Response.json({
      data: [{ b64_json: Buffer.from("png-bytes").toString("base64") }],
    }),
    release: vi.fn(async () => {}),
  };
}

function generate(overrides: Partial<ImageGenerationRequest> = {}) {
  return buildLitellmImageGenerationProvider().generateImage({
    provider: "litellm",
    model: "gpt-image-2",
    prompt: "Draw a QA lighthouse",
    cfg: {},
    ...overrides,
  });
}

function mockObjectArg(mock: unknown, index = -1): Record<string, unknown> {
  const calls = (mock as { mock?: { calls?: Array<Array<unknown>> } }).mock?.calls ?? [];
  const call = index < 0 ? calls.at(index) : calls[index];
  const [arg] = call ?? [];
  if (!arg || typeof arg !== "object") {
    throw new Error(`expected mock object argument ${index}`);
  }
  return arg as Record<string, unknown>;
}

describe("litellm image generation provider", () => {
  beforeEach(() => {
    resolveApiKeyForProviderMock.mockResolvedValue({ apiKey: "litellm-key" });
  });

  afterEach(() => {
    postMultipartRequestMock.mockReset();
  });

  it("defaults to the loopback proxy", async () => {
    postJsonRequestMock.mockImplementation(pngResponse);

    await generate();

    expect(mockObjectArg(postJsonRequestMock)).toMatchObject({
      url: "http://localhost:4000/images/generations",
    });
  });

  it("forwards count and size overrides on generation requests", async () => {
    postJsonRequestMock.mockImplementation(pngResponse);

    await generate({
      model: "dall-e-3",
      prompt: "two landscape variants",
      count: 2,
      size: "3840x2160",
    });

    expect(mockObjectArg(postJsonRequestMock).url).toBe("http://localhost:4000/images/generations");
    expect(mockObjectArg(postJsonRequestMock).body).toEqual({
      model: "dall-e-3",
      prompt: "two landscape variants",
      n: 2,
      size: "3840x2160",
    });
  });

  it("routes to the edit endpoint as multipart when input images are provided", async () => {
    postMultipartRequestMock.mockImplementation(pngResponse);

    await generate({
      prompt: "refine the hero",
      inputImages: [
        {
          buffer: Buffer.from("fake-input"),
          mimeType: "image/png",
        },
      ],
    });

    // LiteLLM rejects JSON edits before they reach the upstream provider.
    expect(postJsonRequestMock).not.toHaveBeenCalled();
    expect(mockObjectArg(postMultipartRequestMock).url).toBe("http://localhost:4000/images/edits");

    const form = mockObjectArg(postMultipartRequestMock).body as FormData;
    expect(form.get("model")).toBe("gpt-image-2");
    expect(form.get("prompt")).toBe("refine the hero");
    expect(form.getAll("image")).toHaveLength(1);
    expect(form.getAll("image[]")).toHaveLength(0);
    expect(form.get("image")).toBeInstanceOf(Blob);
  });

  it("sends multiple reference images as repeated image[] parts", async () => {
    postMultipartRequestMock.mockImplementation(pngResponse);

    await generate({
      prompt: "merge these",
      inputImages: [
        { buffer: Buffer.from("first"), mimeType: "image/png" },
        { buffer: Buffer.from("second"), mimeType: "image/jpeg" },
      ],
    });

    const form = mockObjectArg(postMultipartRequestMock).body as FormData;
    // Sending both part names is an error.
    expect(form.getAll("image")).toHaveLength(0);
    const images = form.getAll("image[]");
    expect(
      await Promise.all(
        images.map(async (image) => {
          assert(image instanceof Blob);
          return { bytes: Buffer.from(await image.arrayBuffer()), mimeType: image.type };
        }),
      ),
    ).toEqual([
      { bytes: Buffer.from("first"), mimeType: "image/png" },
      { bytes: Buffer.from("second"), mimeType: "image/jpeg" },
    ]);
  });

  it("throws a clear error when the API key is missing", async () => {
    resolveApiKeyForProviderMock.mockResolvedValueOnce({ apiKey: "" });

    await expect(generate()).rejects.toThrow("LiteLLM API key missing");
  });
});
