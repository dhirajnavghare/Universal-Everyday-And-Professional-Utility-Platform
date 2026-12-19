import path from "node:path";
import { defineConfig } from "vitest/config";

const sharedResolve = {
  alias: {
    "@": path.resolve(__dirname, "."),
  },
};

const sharedOxc = {
  jsx: {
    runtime: "automatic" as const,
  },
};

export default defineConfig({
  oxc: sharedOxc,
  resolve: sharedResolve,
  test: {
    globals: true,
    reporters: process.env.CI ? ["default", "junit"] : ["default"],
    outputFile: process.env.CI ? { junit: "test-reports/vitest-junit.xml" } : undefined,
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      reportsDirectory: "coverage",
      include: ["lib/**/*.ts"],
      exclude: ["lib/tools/definitions/**", "lib/tools/types.ts", "**/*.d.ts"],
      thresholds: {
        statements: 90,
        functions: 90,
        lines: 90,
        branches: 85,
      },
    },
    projects: [
      {
        oxc: sharedOxc,
        resolve: sharedResolve,
        test: {
          name: "unit-integration",
          environment: "node",
          setupFiles: ["./tests/setup.ts"],
          include: ["tests/unit/**/*.test.ts", "tests/integration/**/*.test.ts"],
        },
      },
      {
        oxc: sharedOxc,
        resolve: sharedResolve,
        test: {
          name: "components",
          environment: "jsdom",
          setupFiles: ["./tests/setup.ts"],
          include: ["tests/components/**/*.test.tsx"],
        },
      },
    ],
  },
});
