import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const defsDir = path.join(root, "lib", "tools", "definitions");
const files = fs
  .readdirSync(defsDir)
  .filter((f) => f.endsWith(".ts"))
  .sort();

const tools = [];
for (const file of files) {
  const src = fs.readFileSync(path.join(defsDir, file), "utf8");
  const blocks = src.split(/\n  \{\n/).slice(1);
  for (const block of blocks) {
    const slug = /slug:\s*"([^"]+)"/.exec(block)?.[1];
    const name = /name:\s*"([^"]+)"/.exec(block)?.[1];
    const category = /category:\s*"([^"]+)"/.exec(block)?.[1];
    const componentKey = /componentKey:\s*"([^"]+)"/.exec(block)?.[1];
    if (slug && name && category && componentKey) {
      tools.push({ slug, name, category, componentKey, source: file });
    }
  }
}

const unitEngineByCategory = {
  everyday: "`tests/unit/everyday.test.ts`",
  productivity: "`tests/unit/productivity.test.ts`",
  developer: "`tests/unit/developer.test.ts`",
  education: "`tests/unit/education.test.ts`",
  finance: "`tests/unit/finance.test.ts`",
  documents: "`tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts`",
  writing: "`tests/unit/text-lifestyle.test.ts`",
  lifestyle: "`tests/unit/text-lifestyle.test.ts`",
  business: "`tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx`",
};

const componentCov = new Set([
  "age-calculator",
  "percentage-calculator",
  "json-formatter",
  "pdf-merge",
  "word-counter",
  "working-days-calculator",
]);

const e2eCov = new Set([
  "age-calculator",
  "compound-interest-calculator",
  "json-formatter",
  "pdf-merge",
  "pdf-page-extractor",
  "working-days-calculator",
  "salary-increment-calculator",
  "pdf-to-image",
  "word-counter",
  "monthly-budget-planner",
]);

const a11yCov = new Set([
  "age-calculator",
  "percentage-calculator",
  "working-days-calculator",
  "json-formatter",
  "pdf-merge",
  "monthly-budget-planner",
  "word-counter",
  "qr-code-generator",
]);

const secCov = new Set([
  "json-formatter",
  "xml-formatter",
  "yaml-formatter",
  "html-formatter",
  "markdown-editor",
  "base64-encoder-decoder",
  "url-encoder-decoder",
  "uuid-generator",
  "hash-generator",
  "regex-tester",
  "csv-to-json-converter",
  "json-to-csv-converter",
  "pdf-merge",
  "pdf-split",
  "pdf-compressor",
  "pdf-page-extractor",
  "pdf-rotator",
  "image-to-pdf",
  "pdf-to-image",
  "image-compressor",
  "image-resizer",
  "image-cropper",
  "image-format-converter",
  "scientific-calculator",
  "text-diff-tool",
]);

const lines = [
  "# Free Utility Tools — Test Coverage Matrix",
  "",
  `Generated automatically from \`lib/tools/definitions/*.ts\` via \`npm run test:matrix\`.`,
  "",
  `**Total registered tools:** ${tools.length}`,
  "",
  "- **Integration coverage:** Every registered tool is validated by `tests/integration/registry-search.test.ts` (unique slug, valid category, existing related slugs, valid `componentKey` in `ToolRenderer.tsx`, SEO route generation).",
  "- **Unit coverage:** Mapped to pure calculation/engine tests or interactive UI state tests.",
  "- **Component / E2E / A11y / Security:** Marked `Covered` when directly exercised in dedicated suites, `Shared Shell` when covered via shared `ToolShell` / `ToolRenderer` / responsive layout tests.",
  "",
  "| # | Tool ID (slug) | Feature Name | Category | Component Key | Unit Test | Component Test | Integration | E2E | A11y | Security | Status |",
  "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
];

tools.forEach((t, i) => {
  const unit = unitEngineByCategory[t.category] ?? "`tests/unit/engines.test.ts`";
  const comp = componentCov.has(t.slug) ? "Direct" : "Shared Shell";
  const e2e = e2eCov.has(t.slug) ? "Direct" : "Route/Shell";
  const a11y = a11yCov.has(t.slug) ? "axe-core" : "Shared Shell";
  const sec = secCov.has(t.slug) ? "Direct" : "CSP/Headers";
  lines.push(
    `| ${i + 1} | \`${t.slug}\` | ${t.name} | \`${t.category}\` | \`${t.componentKey}\` | ${unit} | ${comp} | Covered | ${e2e} | ${a11y} | ${sec} | Active |`
  );
});

const outPath = path.join(root, "docs", "TEST_COVERAGE_MATRIX.md");
fs.writeFileSync(outPath, lines.join("\n") + "\n", "utf8");
console.log(`Wrote ${tools.length} rows to docs/TEST_COVERAGE_MATRIX.md`);
