import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const A11Y_ROUTES = [
  "/",
  "/tools",
  "/categories/finance",
  "/tools/age-calculator",
  "/tools/percentage-calculator",
  "/tools/working-days-calculator",
  "/tools/json-formatter",
  "/tools/pdf-merge",
  "/tools/monthly-budget-planner",
  "/tools/word-counter",
  "/tools/qr-code-generator",
  "/privacy",
  "/licenses",
  "/login",
  "/register",
  "/forgot-password",
  "/account",
];

test.describe("WCAG 2.2 AA Accessibility (axe-core + keyboard navigation)", () => {
  for (const route of A11Y_ROUTES) {
    test(`axe-core reports no critical/serious violations on ${route}`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      const blocking = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );
      expect(
        blocking.map(
          (v) =>
            `${v.id} (${v.impact}): ${v.help} -> ${v.nodes
              .map((n) => n.target.join(" "))
              .slice(0, 2)
              .join(", ")}`
        ),
        `Accessibility issues on ${route}`
      ).toEqual([]);
    });
  }

  test("Journey 6: keyboard-only skip link and Tab navigation work visibly", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: /Skip to main content/i });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");

    // Continue tabbing into interactive elements
    await page.keyboard.press("Tab");
    const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? "");
    expect(["A", "BUTTON", "INPUT"]).toContain(activeTag);
  });
});
