import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextResponse } from "next/server";

const { sendMailMock, createTransportMock, cookieGetMock, connMock, poolExecuteMock, poolMock } =
  vi.hoisted(() => {
    const sendMailMock = vi.fn().mockResolvedValue({ messageId: "msg-1" });
    const createTransportMock = vi.fn(() => ({ sendMail: sendMailMock }));
    const cookieGetMock = vi.fn();
    const connMock = {
      beginTransaction: vi.fn().mockResolvedValue(undefined),
      commit: vi.fn().mockResolvedValue(undefined),
      rollback: vi.fn().mockResolvedValue(undefined),
      release: vi.fn(),
      execute: vi.fn(),
    };
    const poolExecuteMock = vi.fn();
    const poolMock = {
      execute: poolExecuteMock,
      getConnection: vi.fn(async () => connMock),
    };
    return {
      sendMailMock,
      createTransportMock,
      cookieGetMock,
      connMock,
      poolExecuteMock,
      poolMock,
    };
  });

vi.mock("nodemailer", () => ({
  default: { createTransport: createTransportMock },
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGetMock })),
}));

vi.mock("mysql2/promise", () => ({
  default: { createPool: vi.fn(() => poolMock) },
}));

import { sendPasswordResetEmail } from "@/lib/auth/mailer";
import { checkRateLimit, getClientIp, resetRateLimiterForTests } from "@/lib/auth/rate-limit";
import {
  attachSessionCookie,
  clearSessionCookie,
  createUserSession,
  getCurrentUser,
  getPublicAppOrigin,
  getSessionToken,
  isSecureRequest,
  jsonNoStore,
  safeErrorMeta,
} from "@/lib/auth/session";
import { getAuthStore, resetAuthStoreForTests } from "@/lib/auth/store";
import { MAX_SYNC_KEYS, MAX_SYNC_VALUE_BYTES } from "@/lib/auth/types";
import { deleteAccountSchema, syncDataPutSchema, syncImportSchema } from "@/lib/auth/validation";

afterEach(() => {
  vi.clearAllMocks();
  resetAuthStoreForTests();
  resetRateLimiterForTests();
  for (const k of [
    "SMTP_HOST",
    "SMTP_USER",
    "SMTP_PASS",
    "SMTP_PORT",
    "SMTP_SECURE",
    "SMTP_FROM",
    "MYSQL_HOST",
    "MYSQL_DATABASE",
    "MYSQL_USER",
    "MYSQL_PASSWORD",
    "MYSQL_PORT",
    "MYSQL_SSL",
    "NEXT_PUBLIC_SITE_URL",
    "AUTH_STORE_MODE",
  ]) {
    delete process.env[k];
  }
});

describe("mailer (Hostinger SMTP)", () => {
  it("throws when SMTP is not configured and escapes HTML when dispatching reset email", async () => {
    await expect(sendPasswordResetEmail("a@b.com", "https://dhiraj.app/reset")).rejects.toThrow(
      "SMTP_NOT_CONFIGURED"
    );

    process.env.SMTP_HOST = "smtp.hostinger.com";
    process.env.SMTP_USER = "noreply@dhiraj.app";
    process.env.SMTP_PASS = "pw";
    process.env.SMTP_PORT = "587";
    process.env.SMTP_SECURE = "false";
    await sendPasswordResetEmail(
      "user@example.com",
      'https://dhiraj.app/reset-password?token=abc&x=<script>"1"</script>'
    );

    expect(createTransportMock).toHaveBeenCalledWith(
      expect.objectContaining({ host: "smtp.hostinger.com", port: 587, secure: false })
    );
    const mailArg = sendMailMock.mock.calls[0]?.[0] as { html: string; to: string };
    expect(mailArg.to).toBe("user@example.com");
    expect(mailArg.html).not.toContain("<script>");
    expect(mailArg.html).toContain("&lt;script&gt;");
  });
});

describe("rate limiter & IP extraction", () => {
  it("extracts client IP from proxy headers and falls back to local", () => {
    expect(
      getClientIp(
        new Request("https://dhiraj.app", { headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" } })
      )
    ).toBe("1.2.3.4");
    expect(
      getClientIp(new Request("https://dhiraj.app", { headers: { "x-real-ip": "9.8.7.6" } }))
    ).toBe("9.8.7.6");
    expect(getClientIp(new Request("https://dhiraj.app"))).toBe("local");
  });

  it("resets windows and caps bucket growth", () => {
    for (let i = 0; i < 10_002; i += 1) {
      checkRateLimit(`ip-${i}`, 5, 60_000);
    }
    expect(checkRateLimit("fresh", 1, 60_000).ok).toBe(true);
    expect(checkRateLimit("fresh", 1, 60_000).ok).toBe(false);
  });
});

describe("validation edge cases", () => {
  it("validates deleteAccount, non-JSON values, and syncImport limits", () => {
    expect(deleteAccountSchema.safeParse({ password: "" }).success).toBe(false);
    expect(deleteAccountSchema.safeParse({ password: "secret" }).success).toBe(true);

    expect(syncDataPutSchema.safeParse({ key: "gk_favorites_v1", value: undefined }).success).toBe(
      false
    );

    const tooMany: Record<string, unknown> = {};
    for (let i = 0; i < MAX_SYNC_KEYS + 1; i += 1) {
      tooMany[`gk_planner_p${i}_v1`] = {};
    }
    expect(syncImportSchema.safeParse({ items: tooMany }).success).toBe(false);

    expect(
      syncImportSchema.safeParse({
        items: { gk_favorites_v1: "x".repeat(MAX_SYNC_VALUE_BYTES + 5) },
      }).success
    ).toBe(false);

    expect(
      syncImportSchema.safeParse({
        items: {
          gk_planner_a_v1: "a".repeat(60_000),
          gk_planner_b_v1: "b".repeat(60_000),
          gk_planner_c_v1: "c".repeat(60_000),
          gk_planner_d_v1: "d".repeat(60_000),
          gk_planner_e_v1: "e".repeat(60_000),
        },
      }).success
    ).toBe(false);

    expect(
      syncImportSchema.safeParse({
        items: { gk_favorites_v1: ["age-calculator"], bad_key: "ignored" },
      }).success
    ).toBe(true);
  });
});

describe("session helpers", () => {
  it("handles HTTPS detection, origin resolution, cookies, and jsonNoStore", async () => {
    expect(
      isSecureRequest(
        new Request("http://127.0.0.1", { headers: { "x-forwarded-proto": "https" } })
      )
    ).toBe(true);
    expect(isSecureRequest(new Request("https://dhiraj.app"))).toBe(true);
    expect(isSecureRequest(new Request("http://127.0.0.1:3000"))).toBe(false);

    process.env.NEXT_PUBLIC_SITE_URL = "https://dhiraj.app/";
    expect(getPublicAppOrigin(new Request("http://127.0.0.1"))).toBe("https://dhiraj.app");
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(
      getPublicAppOrigin(
        new Request("http://localhost:3000", {
          headers: { "x-forwarded-proto": "https", "x-forwarded-host": "dhiraj.app" },
        })
      )
    ).toBe("https://dhiraj.app");
    expect(getPublicAppOrigin(new Request("http://localhost:3000"))).toBe("http://localhost:3000");

    // Non-HTTPS cookie + invalid Origin URL branch
    const httpRes = jsonNoStore({ ok: true });
    attachSessionCookie(httpRes, new Request("http://localhost:3000/api/auth/login"), "tok-http");
    expect(httpRes.cookies.get("fut_session")?.secure).toBe(false);

    const { verifySameOrigin } = await import("@/lib/auth/session");
    expect(
      verifySameOrigin(
        new Request("http://localhost:3000", {
          method: "POST",
          headers: { origin: "not-a-valid-url", host: "localhost:3000" },
        })
      )
    ).toBe(false);
    expect(
      verifySameOrigin(
        new Request("http://localhost:3000", {
          method: "POST",
          headers: { origin: "http://localhost:3000" },
        })
      )
    ).toBe(false);

    // Non-empty cookie lookup returning null for missing session
    cookieGetMock.mockReturnValue({ value: "nonexistent-tok" });
    process.env.AUTH_STORE_MODE = "file";
    expect(await getSessionToken()).toBe("nonexistent-tok");
    expect(await getCurrentUser()).toBeNull();

    // safeErrorMeta strips sensitive messages/PII while keeping diagnostic codes
    expect(
      safeErrorMeta({
        code: "ER_ACCESS_DENIED_ERROR",
        errno: 1045,
        sqlState: "28000",
        sqlMessage: "Access denied for secret@dhiraj.app",
      })
    ).toEqual({
      code: "ER_ACCESS_DENIED_ERROR",
      errno: 1045,
      sqlState: "28000",
    });
    expect(safeErrorMeta("plain-error")).toEqual({ type: "string" });

    const res = jsonNoStore({ ok: true }, 201, { "X-Test": "1" });
    expect(res.status).toBe(201);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.headers.get("X-Test")).toBe("1");

    const req = new Request("https://dhiraj.app/api/auth/login");
    attachSessionCookie(res, req, "tok-123");
    expect(res.cookies.get("fut_session")?.value).toBe("tok-123");
    expect(res.cookies.get("fut_session")?.httpOnly).toBe(true);
    expect(res.cookies.get("fut_session")?.secure).toBe(true);

    clearSessionCookie(res, req);
    expect(res.cookies.get("fut_session")?.maxAge).toBe(0);

    cookieGetMock.mockReturnValue(undefined);
    expect(await getSessionToken()).toBeNull();
    expect(await getCurrentUser()).toBeNull();

    // safeErrorMeta strips sensitive messages/PII while keeping diagnostic codes
    expect(
      safeErrorMeta({
        code: "ER_ACCESS_DENIED_ERROR",
        errno: 1045,
        sqlState: "28000",
        sqlMessage: "Access denied for secret@dhiraj.app",
      })
    ).toEqual({
      code: "ER_ACCESS_DENIED_ERROR",
      errno: 1045,
      sqlState: "28000",
    });
    expect(safeErrorMeta("plain-error")).toEqual({ type: "string" });

    // Verify createUserSession uses an isolated temp file store
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "fut-sess-test-"));
    try {
      process.env.AUTH_DATA_DIR = tmpDir;
      process.env.AUTH_STORE_MODE = "file";
      const session = await createUserSession("u-1");
      expect(session.token.length).toBeGreaterThanOrEqual(40);
    } finally {
      resetAuthStoreForTests();
      delete process.env.AUTH_DATA_DIR;
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("MysqlAuthStore (mocked mysql2/promise)", () => {
  it("runs parameterized queries, handles duplicates, transactions, and data merge", async () => {
    process.env.MYSQL_HOST = "127.0.0.1";
    process.env.MYSQL_DATABASE = "appdb";
    process.env.MYSQL_USER = "appuser";
    process.env.MYSQL_PASSWORD = "pw";
    process.env.MYSQL_SSL = "true";
    resetAuthStoreForTests();

    const store = getAuthStore();
    expect(store.mode).toBe("mysql");

    // First call triggers ensureSchema (4 CREATE TABLE statements) + INSERT
    poolExecuteMock.mockResolvedValue([[]]);
    const user = await store.createUser({
      id: "u1",
      email: "a@dhiraj.app",
      name: "Dhiraj",
      passwordHash: "scrypt:00:11",
    });
    expect(user.email).toBe("a@dhiraj.app");

    // Duplicate email throws EMAIL_EXISTS
    poolExecuteMock.mockRejectedValueOnce({ code: "ER_DUP_ENTRY" });
    await expect(
      store.createUser({ id: "u2", email: "a@dhiraj.app", name: "", passwordHash: "h" })
    ).rejects.toThrow("EMAIL_EXISTS");

    // findUserByEmail / findUserById
    poolExecuteMock.mockResolvedValueOnce([
      [
        {
          id: "u1",
          email: "a@dhiraj.app",
          name: "Dhiraj",
          password_hash: "h",
          created_at: new Date(),
        },
      ],
    ]);
    expect((await store.findUserByEmail("a@dhiraj.app"))?.id).toBe("u1");
    poolExecuteMock.mockResolvedValueOnce([[]]);
    expect(await store.findUserById("missing")).toBeNull();

    // password, session, reset token lifecycle
    poolExecuteMock.mockResolvedValue([[]]);
    await store.updateUserPassword("u1", "h2");
    await store.createSession({
      tokenHash: "th",
      userId: "u1",
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    poolExecuteMock.mockResolvedValueOnce([
      [{ id: "u1", email: "a@dhiraj.app", name: "Dhiraj", created_at: "2026-01-01T00:00:00.000Z" }],
    ]);
    expect((await store.findValidSessionUser("th", new Date().toISOString()))?.id).toBe("u1");
    await store.deleteSession("th");
    await store.deleteAllUserSessions("u1");
    await store.createResetToken({
      tokenHash: "rh",
      userId: "u1",
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    await store.invalidateUserResetTokens("u1", new Date().toISOString());

    // consumeResetToken commit + miss rollback
    connMock.execute.mockResolvedValueOnce([
      [
        {
          token_hash: "rh",
          user_id: "u1",
          expires_at: new Date(Date.now() + 60_000),
          used_at: null,
          created_at: new Date(),
        },
      ],
    ]);
    connMock.execute.mockResolvedValueOnce([[]]);
    expect((await store.consumeResetToken("rh", new Date().toISOString()))?.userId).toBe("u1");
    expect(connMock.commit).toHaveBeenCalledTimes(1);

    connMock.execute.mockResolvedValueOnce([[]]);
    expect(await store.consumeResetToken("bad", new Date().toISOString())).toBeNull();
    expect(connMock.rollback).toHaveBeenCalledTimes(1);

    // getUserData / mergeUserData
    poolExecuteMock.mockResolvedValueOnce([
      [
        { data_key: "gk_favorites_v1", data_value: '["age-calculator"]' },
        { data_key: "bad_key", data_value: '"skip"' },
        { data_key: "gk_habits_v1", data_value: "{bad-json" },
      ],
    ]);
    const merged = await store.mergeUserData("u1", {
      gk_favorites_v1: ["age-calculator", "pdf-merge"],
      gk_planner_daily_v1: { Notes: "Hi" },
      bad_key: "ignored",
    });
    expect(merged.gk_favorites_v1).toEqual(["age-calculator", "pdf-merge"]);
    expect(merged.gk_planner_daily_v1).toEqual({ Notes: "Hi" });
    await store.deleteUser("u1");
    expect(NextResponse).toBeDefined();
  });
});
