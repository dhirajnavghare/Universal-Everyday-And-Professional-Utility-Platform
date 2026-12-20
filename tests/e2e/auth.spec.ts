import { expect, test } from "@playwright/test";

test.describe("Optional Accounts, Guest Local Storage & Security", () => {
  test("guest saves favourite locally, registers, imports to account, signs out/in, and deletes account", async ({
    page,
    request,
  }) => {
    const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;
    const password = "TestPassword!2026";

    // 1. Guest saves a favourite without logging in
    await page.goto("/tools/age-calculator");
    await page.getByRole("button", { name: /Save favourite/i }).click();
    await expect(page.getByRole("button", { name: /Saved to favourites/i })).toBeVisible();

    // 2. Register optional account (no email verification required)
    await page.goto("/register");
    await page.getByLabel("Display name (optional)").fill("Test Visitor");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password (min 8 characters)").fill(password);
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByText(email)).toBeVisible();

    // 3. Import local browser data into account
    await page.getByRole("button", { name: /Import local browser data/i }).click();
    await expect(page.getByText(/Imported \d+ browser item/i)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Age & Birthday Calculator" }).first()
    ).toBeVisible();

    // 4. Sign out
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);

    // 5. Sign back in (clear localStorage first to prove favourite came from server account!)
    await page.evaluate(() => window.localStorage.clear());
    await page.goto("/login");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/account$/);
    await expect(
      page.getByRole("link", { name: "Age & Birthday Calculator" }).first()
    ).toBeVisible();

    // 6. Delete account permanently with password confirmation
    await page.getByRole("button", { name: /Delete my account/i }).click();
    await page.getByLabel("Confirm current password").fill(password);
    await page.getByRole("button", { name: /Confirm permanent deletion/i }).click();
    await expect(page).toHaveURL(/\/$/);

    // 7. Confirm account is gone (login fails with 401)
    const loginAfter = await request.post("/api/auth/login", {
      data: { email, password },
    });
    expect(loginAfter.status()).toBe(401);
  });

  test("rejects unauthenticated user data access, cross-origin CSRF, and unconfigured SMTP reset honestly", async ({
    request,
  }) => {
    const unauth = await request.get("/api/user/data");
    expect(unauth.status()).toBe(401);

    const csrf = await request.post("/api/auth/login", {
      headers: { Origin: "https://evil.example" },
      data: { email: "a@example.com", password: "password123" },
    });
    expect(csrf.status()).toBe(403);

    const badReset = await request.post("/api/auth/reset-password", {
      data: { token: "a".repeat(40), password: "NewPassword!1" },
    });
    expect(badReset.status()).toBe(400);

    // In local dev/CI without SMTP_* configured, forgot-password returns honest 503
    const forgot = await request.post("/api/auth/forgot-password", {
      data: { email: "nobody@example.com" },
    });
    expect(forgot.status()).toBe(503);
  });
});
