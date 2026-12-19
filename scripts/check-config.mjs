#!/usr/bin/env node
/**
 * Automated Configuration & Dependency Compatibility Validator
 *
 * Catches configuration drift, deprecated/removed Vite/Vitest options,
 * mismatched companion package versions, lockfile drift, and type-check
 * bypasses before code is pushed to GitHub.
 */

import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

const argVitest = process.argv.find((a) => a.startsWith("--vitest-config="));
const vitestConfigPath = argVitest
  ? path.resolve(root, argVitest.slice("--vitest-config=".length))
  : path.join(root, "vitest.config.ts");

function fail(msg) {
  errors.push(msg);
}

function readJson(relOrAbs) {
  const full = path.isAbsolute(relOrAbs) ? relOrAbs : path.join(root, relOrAbs);
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function majorOf(versionRange) {
  const m = String(versionRange || "").match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

function installedVersion(pkgName) {
  const pkgPath = path.join(root, "node_modules", pkgName, "package.json");
  if (!fs.existsSync(pkgPath)) return null;
  return readJson(pkgPath).version;
}

// 1. Validate Vitest & Vite config compatibility against installed versions
const vitestVer = installedVersion("vitest");
const viteVer = installedVersion("vite");
if (!vitestVer) {
  fail("Missing installed dependency: vitest");
} else if (fs.existsSync(vitestConfigPath)) {
  const vc = fs.readFileSync(vitestConfigPath, "utf8");
  const vitestMajor = majorOf(vitestVer);
  const viteMajor = majorOf(viteVer);

  if (vitestMajor !== null && vitestMajor >= 4 && /\benvironmentMatchGlobs\b/.test(vc)) {
    fail(
      `${path.basename(vitestConfigPath)}: "environmentMatchGlobs" is removed in Vitest ${vitestVer}. Use "test.projects" instead.`
    );
  }
  if (viteMajor !== null && viteMajor >= 8 && /\besbuild\s*:\s*\{[^}]*\bjsx\s*:/.test(vc)) {
    fail(
      `${path.basename(vitestConfigPath)}: "esbuild.jsx" is unsupported in Vite ${viteVer}. Use "oxc: { jsx: { runtime: 'automatic' } }" instead.`
    );
  }
  if (vitestMajor !== null && vitestMajor >= 4 && !/\bprojects\s*:/.test(vc)) {
    fail(
      `${path.basename(vitestConfigPath)}: expected "test.projects" configuration for unit/integration/component environments.`
    );
  }
  if (!/\bthresholds\s*:/.test(vc)) {
    fail(`${path.basename(vitestConfigPath)}: missing coverage "thresholds" enforcement.`);
  }
} else {
  fail(`Missing Vitest config file: ${vitestConfigPath}`);
}

// 2. Validate companion package version parity in package.json & installed node_modules
const pkg = readJson("package.json");
const allDeclared = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };

const parityChecks = [
  ["next", "eslint-config-next", "major"],
  ["vitest", "@vitest/coverage-v8", "exact"],
  ["react", "react-dom", "exact"],
];

for (const [a, b, mode] of parityChecks) {
  const va = installedVersion(a);
  const vb = installedVersion(b);
  if (!va || !vb) {
    fail(`Missing installed package for parity check: ${a} (${va}) vs ${b} (${vb})`);
    continue;
  }
  if (mode === "major" && majorOf(va) !== majorOf(vb)) {
    fail(`Major version mismatch: ${a}@${va} vs ${b}@${vb}. Keep companion packages aligned.`);
  }
  if (mode === "exact" && va !== vb) {
    fail(`Version mismatch: ${a}@${va} vs ${b}@${vb}. Exact version match required.`);
  }
  if (mode === "minor" && (majorOf(va) !== majorOf(vb) || minorOf(va) !== minorOf(vb))) {
    fail(`Minor version mismatch: ${a}@${va} vs ${b}@${vb}.`);
  }
}

// 3. Validate package-lock.json matches installed key packages (prevents stale local node_modules)
if (fs.existsSync(path.join(root, "package-lock.json"))) {
  const lock = readJson("package-lock.json");
  const rootLockDeps = {
    ...(lock.packages?.[""]?.dependencies || {}),
    ...(lock.packages?.[""]?.devDependencies || {}),
  };
  for (const [dep, declaredRange] of Object.entries(allDeclared)) {
    if (rootLockDeps[dep] !== declaredRange) {
      fail(
        `package-lock.json out of sync with package.json for "${dep}": package.json="${declaredRange}" lock="${rootLockDeps[dep]}". Run npm install.`
      );
    }
    const inst = installedVersion(dep);
    const locked = lock.packages?.[`node_modules/${dep}`]?.version;
    if (inst && locked && inst !== locked) {
      fail(
        `Local node_modules out of sync with package-lock.json for "${dep}": installed=${inst} locked=${locked}. Run npm ci.`
      );
    }
  }
} else {
  fail("Missing package-lock.json — deterministic npm ci installs require a lockfile.");
}

// 4. Validate tsconfig.json strictness and config-file inclusion
const tsconfig = readJson("tsconfig.json");
if (!tsconfig.compilerOptions?.strict) {
  fail('tsconfig.json: "compilerOptions.strict" must be true.');
}
if (!tsconfig.compilerOptions?.noUncheckedIndexedAccess) {
  fail('tsconfig.json: "compilerOptions.noUncheckedIndexedAccess" must be true.');
}
const includes = tsconfig.include || [];
if (!includes.includes("**/*.ts") || !includes.includes("**/*.tsx")) {
  fail(
    'tsconfig.json: "include" must cover "**/*.ts" and "**/*.tsx" so config files are type-checked.'
  );
}

// 5. Verify no forbidden TS/ESLint suppression bypasses
const forbiddenPatterns = [
  { re: /@ts-ignore\b/, label: "@ts-ignore" },
  { re: /@ts-nocheck\b/, label: "@ts-nocheck" },
  {
    re: /eslint-disable(?!-next-line\s+@next\/next\/no-img-element\b)\b/,
    label:
      "eslint-disable (only @next/next/no-img-element for local blob/data previews is permitted)",
  },
];
const scanRoots = ["app", "components", "features", "lib", "tests"];
const scanFiles = [
  "next.config.ts",
  "vitest.config.ts",
  "playwright.config.ts",
  "eslint.config.mjs",
];

function walkCode(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkCode(full);
    } else if (/\.(ts|tsx|mjs)$/.test(ent.name)) {
      scanFiles.push(path.relative(root, full));
    }
  }
}
for (const r of scanRoots) walkCode(path.join(root, r));

for (const rel of scanFiles) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) continue;
  const content = fs.readFileSync(full, "utf8");
  for (const { re, label } of forbiddenPatterns) {
    if (re.test(content)) {
      fail(
        `Forbidden suppression directive "${label}" found in ${rel}. Fix the underlying issue instead.`
      );
    }
  }
}

// 6. Verify self-hosted pdfjs worker exists and matches installed pdfjs-dist
const workerSrc = path.join(root, "node_modules/pdfjs-dist/build/pdf.worker.min.mjs");
const workerPub = path.join(root, "public/pdf.worker.min.mjs");
if (!fs.existsSync(workerPub)) {
  fail("Missing public/pdf.worker.min.mjs — PDF-to-Image requires the self-hosted worker.");
} else if (fs.existsSync(workerSrc)) {
  const sStat = fs.statSync(workerSrc).size;
  const pStat = fs.statSync(workerPub).size;
  if (sStat !== pStat) {
    fail(
      `public/pdf.worker.min.mjs (${pStat} bytes) differs from node_modules/pdfjs-dist (${sStat} bytes). Copy the matching worker.`
    );
  }
}

// 7. Verify CI workflow stays aligned with package.json scripts
const ciPath = path.join(root, ".github/workflows/ci.yml");
if (fs.existsSync(ciPath)) {
  const ci = fs.readFileSync(ciPath, "utf8");
  for (const requiredScript of [
    "check:config",
    "typecheck",
    "lint",
    "format:check",
    "test:coverage",
    "build",
    "check:budget",
    "test:e2e",
    "test:a11y",
  ]) {
    if (!ci.includes(`npm run ${requiredScript}`)) {
      fail(`.github/workflows/ci.yml is missing mandatory command: npm run ${requiredScript}`);
    }
  }
}

if (errors.length > 0) {
  console.error("\nConfiguration & Compatibility Check FAILED:\n");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  console.error("");
  process.exit(1);
}

console.log(
  `Configuration & compatibility checks passed (next@${installedVersion("next")}, eslint-config-next@${installedVersion("eslint-config-next")}, vitest@${vitestVer}, vite@${viteVer}).`
);
