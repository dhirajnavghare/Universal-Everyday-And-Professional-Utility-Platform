import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "small-mobile-320", width: 320, height: 568 },
  { name: "mobile-375", width: 375, height: 667 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "large-mobile-430", width: 430, height: 932 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1024", width: 1024, height: 768 },
  { name: "desktop-1366", width: 1366, height: 768 },
  { name: "wide-1920", width: 1920, height: 1080 },
];

const PAGES = [
  "/",
  "/categories/finance",
  "/tools/working-days-calculator",
  "/tools/monthly-budget-planner",
  "/tools/pdf-merge",
];

test.describe("Responsive layout checks (zero horizontal overflow)", () => {
  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const path of PAGES) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
        );
        expect(overflow, `Horizontal overflow on ${path} at ${vp.width}px`).toBe(false);
      }
    });
  }
});
