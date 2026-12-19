import { expect, test } from "@playwright/test";
import { PDFDocument } from "pdf-lib";

test.describe("Journey 4: Local File Processing & Security Checks", () => {
  test("merges two real PDFs locally, verifies downloaded PDF page count, and rejects invalid file", async ({
    page,
  }) => {
    const docA = await PDFDocument.create();
    docA.addPage([200, 200]);
    const bufA = Buffer.from(await docA.save());

    const docB = await PDFDocument.create();
    docB.addPage([200, 200]);
    docB.addPage([200, 200]);
    const bufB = Buffer.from(await docB.save());

    await page.goto("/tools/pdf-merge");
    await page.waitForLoadState("networkidle");
    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeVisible();

    // First test invalid file content (even disguised with .pdf extension)
    await fileInput.setInputFiles([
      {
        name: "fake.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("not a real pdf header"),
      },
    ]);
    await expect(page.getByText(/missing PDF header|not appear to be a valid PDF/i)).toBeVisible();

    // Test empty 0-byte file error
    await fileInput.setInputFiles([
      { name: "empty.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(0) },
    ]);
    await expect(page.getByText(/empty \(0 bytes\)/i)).toBeVisible();

    // Now upload two real PDFs and merge
    await fileInput.setInputFiles([
      { name: "first.pdf", mimeType: "application/pdf", buffer: bufA },
      { name: "second.pdf", mimeType: "application/pdf", buffer: bufB },
    ]);

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Process & Download/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("merged.pdf");

    const dlPath = await download.path();
    expect(dlPath).toBeTruthy();
    const fs = await import("node:fs");
    const mergedBytes = fs.readFileSync(dlPath!);
    const mergedDoc = await PDFDocument.load(mergedBytes);
    expect(mergedDoc.getPageCount()).toBe(3);

    await expect(page.getByText(/Merged 2 files/i)).toBeVisible();
  });

  test("sanitizes XSS payloads in Markdown preview and confirms excluded routes return 404", async ({
    page,
  }) => {
    await page.goto("/tools/markdown-editor");
    const input = page.getByLabel("Markdown Source");
    await input.fill(
      "# Safe Title\n\n<script>window.__xss=1</script><img src=x onerror=window.__xss=2>"
    );
    await expect(page.getByRole("heading", { name: "Safe Title" })).toBeVisible();
    const xssFlag = await page.evaluate(() => (window as unknown as { __xss?: number }).__xss);
    expect(xssFlag).toBeUndefined();

    // Verify high-risk regulated tools are excluded (return 404)
    for (const removed of [
      "/tools/jwt-decoder",
      "/tools/tax-estimator",
      "/tools/invoice-generator",
      "/tools/bmi-calculator",
      "/tools/sip-calculator",
    ]) {
      const resp = await page.goto(removed);
      expect(resp?.status(), `${removed} should be excluded`).toBe(404);
    }
  });

  test("verifies security headers on HTTP responses", async ({ request }) => {
    const res = await request.get("/");
    expect(res.status()).toBe(200);
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("object-src 'none'");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["strict-transport-security"]).toContain("max-age=");
  });
});
