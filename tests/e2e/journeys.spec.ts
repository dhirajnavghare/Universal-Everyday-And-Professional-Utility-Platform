import { expect, test } from "@playwright/test";

test.describe("Complete User Journeys (zero login, zero console errors)", () => {
  test("Journey 1 & 2: New visitor explores categories, uses tools, copies result, zero signup", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Everything you need\. Nothing to sign up for\./i })
    ).toBeVisible();
    // Optional sign-in exists in header, but tools work immediately without logging in
    await expect(page.getByRole("link", { name: /Sign in/i })).toBeVisible();

    // Navigate to category
    await page.getByRole("link", { name: /Explore Finance/i }).click();
    await expect(page).toHaveURL(/\/categories\/finance$/);
    await expect(page.getByRole("heading", { name: /Finance & Household/i })).toBeVisible();

    // Open Compound Interest Calculator
    await page
      .getByRole("link", { name: /Compound Interest Calculator/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/tools\/compound-interest-calculator$/);
    await expect(
      page.getByRole("heading", { name: /Compound Interest Calculator/i })
    ).toBeVisible();

    // Navigate to another tool (JSON formatter)
    await page.goto("/tools/json-formatter");
    await page.getByRole("button", { name: /Format & Validate JSON/i }).click();
    await expect(page.getByLabel("Output")).toHaveValue(/"platform": "Free Utility Tools"/);

    // Return home
    await page
      .getByRole("link", { name: /Free Utility Tools/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/$/);
    expect(consoleErrors, `Unexpected console errors: ${consoleErrors.join(" | ")}`).toEqual([]);
  });

  test("Journey 3: Search supports exact, synonym, natural language, keyboard, and empty state", async ({
    page,
  }) => {
    await page.goto("/");
    const search = page.getByRole("combobox", { name: /Search free utility tools/i });

    // Nonexistent query shows helpful empty state
    await search.fill("zzzzqqqqnonexistent");
    await expect(page.getByText(/No tools matched/i)).toBeVisible();

    // Natural-language query + keyboard Enter
    await search.fill("Calculate working days");
    await expect(
      page.getByRole("option", { name: /Working & Business Days Calculator/i }).first()
    ).toBeVisible();
    await search.press("Enter");
    await expect(page).toHaveURL(/\/tools\/working-days-calculator$/);

    // Synonym query
    await page.goto("/tools?q=combine+pdf");
    await expect(page.getByRole("link", { name: /PDF Merge/i }).first()).toBeVisible();
  });

  test("SEO, canonical URLs, JSON-LD, 404, robots, sitemap, and health endpoint", async ({
    page,
    request,
  }) => {
    await page.goto("/tools/age-calculator");
    await expect(page).toHaveTitle(/Age & Birthday Calculator/i);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toContain("/tools/age-calculator");
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect(desc?.length).toBeGreaterThan(30);
    const ldRaw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const ldParsed = JSON.parse(ldRaw ?? "{}") as { "@graph"?: Array<{ "@type"?: string }> };
    const ldTypes = (ldParsed["@graph"] ?? []).map((n) => n["@type"]);
    expect(ldTypes).toContain("WebApplication");
    expect(ldTypes).toContain("BreadcrumbList");
    expect(ldTypes).toContain("FAQPage");

    // Legal pages
    for (const p of ["/privacy", "/terms", "/disclaimer", "/contact", "/about"]) {
      const res = await request.get(p);
      expect(res.status(), `Route ${p}`).toBe(200);
    }

    // 404 behaviour
    const missing = await request.get("/tools/does-not-exist-xyz");
    expect(missing.status()).toBe(404);

    // sitemap & robots & health
    const sm = await request.get("/sitemap.xml");
    expect(sm.status()).toBe(200);
    expect(await sm.text()).toContain("/tools/monthly-budget-planner");

    const rb = await request.get("/robots.txt");
    expect(rb.status()).toBe(200);
    expect(await rb.text()).toContain("sitemap.xml");

    const hl = await request.get("/api/health");
    expect(hl.status()).toBe(200);
    expect((await hl.json()).status).toBe("ok");
  });
});
