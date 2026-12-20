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
  "/tools/age-calculator",
  "/tools/time-duration-calculator",
  "/tools/timezone-converter",
  "/tools/working-days-calculator",
  "/tools/unix-timestamp-converter",
  "/tools/monthly-budget-planner",
  "/tools/electricity-bill-estimator",
  "/tools/writing-templates",
  "/tools/pdf-merge",
];

test.describe("Responsive layout checks (zero horizontal overflow)", () => {
  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const path of PAGES) {
        await page.goto(path);
        const result = await page.evaluate(() => {
          const docOverflow =
            document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
          const clippedFields: string[] = [];
          for (const card of document.querySelectorAll(".gk-card")) {
            const cardRect = card.getBoundingClientRect();
            for (const el of card.querySelectorAll("input, select, textarea")) {
              const style = window.getComputedStyle(el);
              if (style.display === "none" || style.visibility === "hidden") continue;
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) continue;
              if (rect.right > cardRect.right + 1.5 || rect.left < cardRect.left - 1.5) {
                clippedFields.push(
                  `${el.tagName}[type=${el.getAttribute("type") || ""}]#${el.id} (${rect.left.toFixed(1)}..${rect.right.toFixed(1)} vs card ${cardRect.left.toFixed(1)}..${cardRect.right.toFixed(1)})`
                );
              }
            }
          }
          return { docOverflow, clippedFields };
        });
        expect(result.docOverflow, `Horizontal overflow on ${path} at ${vp.width}px`).toBe(false);
        expect(
          result.clippedFields,
          `Fields overflow card box on ${path} at ${vp.width}px: ${result.clippedFields.join("; ")}`
        ).toEqual([]);
      }
    });
  }
});
