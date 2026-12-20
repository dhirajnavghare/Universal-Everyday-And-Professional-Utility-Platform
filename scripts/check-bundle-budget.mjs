#!/usr/bin/env node
/**
 * Bundle & Performance Budget Gate
 *
 * Inspects compiled Next.js client chunks in .next/static/chunks/ and fails
 * if any single JS chunk or total client bundle exceeds configured budgets.
 */

import fs from "node:fs";
import path from "node:path";

const chunksDir = path.join(process.cwd(), ".next/static/chunks");
if (!fs.existsSync(chunksDir)) {
  console.error("Missing .next/static/chunks. Run npm run build first.");
  process.exit(1);
}

// Realistic budgets for an 85-tool app with lazy-loaded PDF/image/formatter libs
const MAX_SINGLE_CHUNK_KB = 750; // largest lazy chunk (e.g., pdfjs/pdf-lib)
const MAX_TOTAL_JS_KB = 3800; // sum of all code-split client chunks combined

let totalBytes = 0;
let largest = { name: "", bytes: 0 };
let fileCount = 0;

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walk(full);
    } else if (ent.name.endsWith(".js")) {
      const size = fs.statSync(full).size;
      totalBytes += size;
      fileCount += 1;
      if (size > largest.bytes) {
        largest = { name: path.relative(chunksDir, full), bytes: size };
      }
    }
  }
}

walk(chunksDir);

const totalKb = totalBytes / 1024;
const largestKb = largest.bytes / 1024;

console.log(
  `Bundle check: ${fileCount} JS chunks | total=${totalKb.toFixed(1)} kB (budget ${MAX_TOTAL_JS_KB} kB) | largest=${largest.name} ${largestKb.toFixed(1)} kB (budget ${MAX_SINGLE_CHUNK_KB} kB)`
);

const errors = [];
if (largestKb > MAX_SINGLE_CHUNK_KB) {
  errors.push(
    `Largest chunk ${largest.name} (${largestKb.toFixed(1)} kB) exceeds budget (${MAX_SINGLE_CHUNK_KB} kB).`
  );
}
if (totalKb > MAX_TOTAL_JS_KB) {
  errors.push(`Total client JS (${totalKb.toFixed(1)} kB) exceeds budget (${MAX_TOTAL_JS_KB} kB).`);
}

if (errors.length > 0) {
  console.error("\nBundle budget check FAILED:\n");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log("Bundle budget check passed.");
