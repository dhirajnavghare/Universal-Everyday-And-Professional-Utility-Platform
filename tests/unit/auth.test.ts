import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { generateOpaqueToken, hashPassword, sha256Hex, verifyPassword } from "@/lib/auth/crypto";
import { getSmtpConfig, isSmtpConfigured } from "@/lib/auth/mailer";
import { checkRateLimit, resetRateLimiterForTests } from "@/lib/auth/rate-limit";
import { verifySameOrigin } from "@/lib/auth/session";
import { getAuthStore, resetAuthStoreForTests } from "@/lib/auth/store";
import { isAllowedSyncKey, MAX_SYNC_VALUE_BYTES } from "@/lib/auth/types";
import { registerSchema, resetPasswordSchema, syncDataPutSchema } from "@/lib/auth/validation";

const tempDirs: string[] = [];

afterEach(async () => {
  resetAuthStoreForTests();
  resetRateLimiterForTests();
  delete process.env.AUTH_DATA_DIR;
  delete process.env.AUTH_STORE_MODE;
  delete process.env.SMTP_HOST;
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;
  delete process.env.SMTP_PORT;
  delete process.env.SMTP_SECURE;
  while (tempDirs.length > 0) {
    const d = tempDirs.pop();
    if (d) await fs.rm(d, { recursive: true, force: true });
  }
});

describe("auth crypto & validation", () => {
  it("hashes and verifies passwords using salted scrypt", async () => {
    const h1 = await hashPassword("Str0ng!Password");
    const h2 = await hashPassword("Str0ng!Password");
    expect(h1).not.toBe(h2);
    expect(h1.startsWith("scrypt:")).toBe(true);
    expect(await verifyPassword("Str0ng!Password", h1)).toBe(true);
    expect(await verifyPassword("Wrong!Password", h1)).toBe(false);
    expect(await verifyPassword("Str0ng!Password", "invalid-format")).toBe(false);
    expect(await verifyPassword("Str0ng!Password", "scrypt:aa:bb")).toBe(false);
    expect(await verifyPassword("Str0ng!Password", "scrypt::")).toBe(false);
  });

  it("generates unique opaque tokens and deterministic sha256 hashes", () => {
    const t1 = generateOpaqueToken();
    const t2 = generateOpaqueToken();
    expect(t1).not.toBe(t2);
    expect(t1.length).toBeGreaterThanOrEqual(40);
    expect(sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
  });

  it("allowlists only expected sync keys", () => {
    expect(isAllowedSyncKey("gk_favorites_v1")).toBe(true);
    expect(isAllowedSyncKey("gk_planner_daily_v1")).toBe(true);
    expect(isAllowedSyncKey("gk_checklist_packing_v1")).toBe(true);
    expect(isAllowedSyncKey("gk_timetable_study_v1")).toBe(true);
    expect(isAllowedSyncKey("../etc/passwd")).toBe(false);
    expect(isAllowedSyncKey("arbitrary_key")).toBe(false);
    expect(isAllowedSyncKey("gk_planner_BAD!_v1")).toBe(false);
  });

  it("validates register, reset password, and sync value size limits", () => {
    expect(
      registerSchema.safeParse({ email: "USER@Example.com", password: "password123" }).success
    ).toBe(true);
    expect(registerSchema.safeParse({ email: "bad", password: "password123" }).success).toBe(false);
    expect(registerSchema.safeParse({ email: "a@b.co", password: "short" }).success).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ token: "x".repeat(10), password: "password123" }).success
    ).toBe(false);
    expect(
      syncDataPutSchema.safeParse({
        key: "gk_favorites_v1",
        value: ["age-calculator"],
      }).success
    ).toBe(true);
    expect(
      syncDataPutSchema.safeParse({
        key: "gk_favorites_v1",
        value: "a".repeat(MAX_SYNC_VALUE_BYTES + 10),
      }).success
    ).toBe(false);
  });
});

describe("CSRF, rate limiting, and SMTP config", () => {
  it("checks same-origin strictly when Origin header is present", () => {
    const same = new Request("https://example.com/api/auth/login", {
      method: "POST",
      headers: { host: "example.com", origin: "https://example.com" },
    });
    const cross = new Request("https://example.com/api/auth/login", {
      method: "POST",
      headers: { host: "example.com", origin: "https://evil.example" },
    });
    const absent = new Request("https://example.com/api/auth/login", {
      method: "POST",
      headers: { host: "example.com" },
    });
    expect(verifySameOrigin(same)).toBe(true);
    expect(verifySameOrigin(cross)).toBe(false);
    expect(verifySameOrigin(absent)).toBe(true);
  });

  it("enforces bounded rate limiting windows", () => {
    expect(checkRateLimit("k1", 2, 60_000).ok).toBe(true);
    expect(checkRateLimit("k1", 2, 60_000).ok).toBe(true);
    const blocked = checkRateLimit("k1", 2, 60_000);
    expect(blocked.ok).toBe(false);
  });

  it("detects Hostinger SMTP configuration correctly", () => {
    delete process.env.SMTP_HOST;
    expect(isSmtpConfigured()).toBe(false);
    process.env.SMTP_HOST = "smtp.hostinger.com";
    process.env.SMTP_USER = "noreply@example.com";
    process.env.SMTP_PASS = "secret";
    process.env.SMTP_PORT = "465";
    const cfg = getSmtpConfig();
    expect(cfg).not.toBeNull();
    expect(cfg?.secure).toBe(true);
    expect(cfg?.port).toBe(465);
  });
});

describe("FileAuthStore lifecycle", () => {
  it("supports register, duplicate rejection, session, reset token single-use, data merge, and delete cascade", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "fut-auth-test-"));
    tempDirs.push(dir);
    process.env.AUTH_DATA_DIR = dir;
    process.env.AUTH_STORE_MODE = "file";
    resetAuthStoreForTests();

    const store = getAuthStore();
    expect(store.mode).toBe("file");

    const hash = await hashPassword("Passw0rd!");
    const user = await store.createUser({
      id: "u1",
      email: "alice@example.com",
      name: "Alice",
      passwordHash: hash,
    });
    expect(user.email).toBe("alice@example.com");

    await expect(
      store.createUser({ id: "u2", email: "alice@example.com", name: "Dup", passwordHash: hash })
    ).rejects.toThrow("EMAIL_EXISTS");

    const sessionHash = sha256Hex("sess-token-1");
    await store.createSession({
      tokenHash: sessionHash,
      userId: "u1",
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    expect((await store.findValidSessionUser(sessionHash, new Date().toISOString()))?.id).toBe(
      "u1"
    );
    expect(
      await store.findValidSessionUser(sessionHash, new Date(Date.now() + 120_000).toISOString())
    ).toBeNull();

    // Reset tokens are single-use
    const resetHash = sha256Hex("reset-token-1");
    await store.createResetToken({
      tokenHash: resetHash,
      userId: "u1",
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    const consumed = await store.consumeResetToken(resetHash, new Date().toISOString());
    expect(consumed?.userId).toBe("u1");
    expect(await store.consumeResetToken(resetHash, new Date().toISOString())).toBeNull();

    // Sync data merge deduplicates favorites/recents & preserves existing planner
    await store.setUserData("u1", "gk_favorites_v1", ["age-calculator"]);
    await store.setUserData("u1", "gk_recents_v1", ["word-counter"]);
    await store.setUserData("u1", "gk_planner_daily_v1", { Notes: "Server note" });
    const merged = await store.mergeUserData("u1", {
      gk_favorites_v1: ["age-calculator", "json-formatter"],
      gk_recents_v1: ["word-counter", "pdf-merge"],
      gk_planner_daily_v1: { Notes: "Local note" },
      gk_checklist_shopping_v1: [{ id: 1, text: "Milk", done: false }],
      bad_key: "ignored",
    });
    expect(merged.gk_favorites_v1).toEqual(["age-calculator", "json-formatter"]);
    expect(merged.gk_recents_v1).toEqual(["word-counter", "pdf-merge"]);
    expect(merged.gk_planner_daily_v1).toEqual({ Notes: "Server note" });
    expect(merged.gk_checklist_shopping_v1).toEqual([{ id: 1, text: "Milk", done: false }]);
    expect("bad_key" in merged).toBe(false);

    // Update password, invalidate tokens, and delete sessions explicitly
    const newHash = await hashPassword("NewPass!2026");
    await store.updateUserPassword("u1", newHash);
    expect(
      await verifyPassword("NewPass!2026", (await store.findUserById("u1"))!.passwordHash)
    ).toBe(true);

    const rh2 = sha256Hex("reset-token-2");
    await store.createResetToken({
      tokenHash: rh2,
      userId: "u1",
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    await store.invalidateUserResetTokens("u1", new Date().toISOString());
    expect(await store.consumeResetToken(rh2, new Date().toISOString())).toBeNull();

    await store.deleteSession(sessionHash);
    await store.deleteAllUserSessions("u1");

    // Delete cascades sessions, tokens, and data
    await store.deleteUser("u1");
    expect(await store.findUserById("u1")).toBeNull();
    expect(await store.findValidSessionUser(sessionHash, new Date().toISOString())).toBeNull();
    expect(await store.getUserData("u1")).toEqual({});
  });
});
