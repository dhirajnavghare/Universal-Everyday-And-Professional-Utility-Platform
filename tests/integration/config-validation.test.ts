import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("configuration compatibility validator regression tests", () => {
  it("passes on the real repository vitest.config.ts", () => {
    const out = execFileSync(process.execPath, ["scripts/check-config.mjs"], {
      encoding: "utf8",
    });
    expect(out).toContain("Configuration & compatibility checks passed");
  });

  it("rejects removed Vitest 5 environmentMatchGlobs and Vite 8 esbuild.jsx options", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "fut-cfg-bad-"));
    const badCfg = path.join(tmpDir, "vitest.bad.config.ts");
    try {
      await fs.writeFile(
        badCfg,
        `import { defineConfig } from "vitest/config";
export default defineConfig({
  esbuild: { jsx: "automatic" },
  test: {
    environmentMatchGlobs: [["tests/components/**", "jsdom"]],
  },
});`,
        "utf8"
      );

      let stderr = "";
      let exitCode = 0;
      try {
        execFileSync(process.execPath, ["scripts/check-config.mjs", `--vitest-config=${badCfg}`], {
          encoding: "utf8",
          stdio: "pipe",
        });
      } catch (err: unknown) {
        if (err && typeof err === "object" && "status" in err && "stderr" in err) {
          exitCode = Number(err.status);
          stderr = String(err.stderr);
        }
      }

      expect(exitCode).toBe(1);
      expect(stderr).toContain("environmentMatchGlobs");
      expect(stderr).toContain("esbuild.jsx");
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
