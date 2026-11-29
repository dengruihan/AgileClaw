// Proves the Gateway boot-time config read keeps loading configs authored before the
// provider endpoint cutover, which still carry the retired private-network opt-in.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useAutoCleanupTempDirTracker } from "../../test/helpers/temp-dir.js";
import { loadGatewayStartupConfigSnapshot } from "../gateway/server-startup-config-helpers.js";
import { createConfigIO } from "./io.js";

const tempDirs = useAutoCleanupTempDirTracker(afterEach);

afterEach(() => {
  vi.unstubAllEnvs();
});

function writeConfigWithRetiredKey(home: string): string {
  const configPath = path.join(home, "openclaw.json");
  fs.writeFileSync(
    configPath,
    JSON.stringify({
      models: {
        providers: {
          ollama: {
            baseUrl: "http://127.0.0.1:11434",
            request: { allowPrivateNetwork: true },
            models: [{ id: "llama3.2", name: "Llama 3.2" }],
          },
        },
      },
      agents: { defaults: { model: { primary: "ollama/llama3.2" } } },
    }),
  );
  return configPath;
}

describe("gateway startup with the retired provider request opt-in", () => {
  it("loads an existing local-model config and drops the key from runtime config", async () => {
    const home = tempDirs.make("openclaw-retired-provider-key-");
    const configPath = writeConfigWithRetiredKey(home);
    const io = createConfigIO({
      configPath,
      env: { ...process.env, OPENCLAW_STATE_DIR: home },
      homedir: () => home,
      observe: false,
    });

    const snapshot = await io.readConfigFileSnapshot();

    expect(snapshot.valid).toBe(true);
    // Authored values stay readable so Doctor can report and strip them.
    expect(snapshot.sourceConfig.models?.providers?.ollama?.request).toMatchObject({
      allowPrivateNetwork: true,
    });
    // Runtime config never carries the retired key.
    expect(snapshot.config.models?.providers?.ollama?.request).not.toHaveProperty(
      "allowPrivateNetwork",
    );
    expect(snapshot.runtimeConfig.models?.providers?.ollama?.request).not.toHaveProperty(
      "allowPrivateNetwork",
    );
  });

  it("passes the Gateway startup config gate with the key still authored", async () => {
    const home = tempDirs.make("openclaw-retired-provider-key-startup-");
    const configPath = writeConfigWithRetiredKey(home);
    const io = createConfigIO({
      configPath,
      env: { ...process.env, OPENCLAW_STATE_DIR: home },
      homedir: () => home,
      observe: false,
    });

    const startup = await loadGatewayStartupConfigSnapshot({
      initialSnapshotRead: await io.readConfigFileSnapshotWithPluginMetadata(),
      minimalTestGateway: true,
      ambientEnvTriggers: "suppress",
      log: { info: () => {}, warn: () => {} },
    });

    expect(startup.snapshot.valid).toBe(true);
    expect(startup.snapshot.config.models?.providers?.ollama).toMatchObject({
      baseUrl: "http://127.0.0.1:11434",
    });
    expect(startup.snapshot.config.models?.providers?.ollama?.request).not.toHaveProperty(
      "allowPrivateNetwork",
    );
  });
});
