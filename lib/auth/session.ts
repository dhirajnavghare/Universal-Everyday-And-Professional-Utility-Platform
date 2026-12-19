import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { generateOpaqueToken, sha256Hex } from "./crypto";
import { getAuthStore } from "./store";
import { SESSION_COOKIE_NAME, SESSION_TTL_MS, type AuthUser } from "./types";

export function isSecureRequest(req: Request): boolean {
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwardedProto) return forwardedProto === "https";
  return req.url.startsWith("https://");
}

/**
 * Verifies same-origin for cookie-authenticated mutating requests (CSRF defense alongside SameSite=Lax).
 */
export function verifySameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const host = (forwardedHost || req.headers.get("host") || "").toLowerCase();
    if (!host) return false;
    return originUrl.host.toLowerCase() === host;
  } catch {
    return false;
  }
}

export async function createUserSession(
  userId: string
): Promise<{ token: string; expiresAt: string }> {
  const token = generateOpaqueToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  await getAuthStore().createSession({
    tokenHash: sha256Hex(token),
    userId,
    expiresAt,
  });
  return { token, expiresAt };
}

export function attachSessionCookie(res: NextResponse, req: Request, token: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
    secure: isSecureRequest(req),
  });
}

export function clearSessionCookie(res: NextResponse, req: Request): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isSecureRequest(req),
  });
}

export async function getSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = await getSessionToken();
  if (!token) return null;
  return getAuthStore().findValidSessionUser(sha256Hex(token), new Date().toISOString());
}

export function getPublicAppOrigin(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, "");
  }
  const proto = isSecureRequest(req) ? "https" : "http";
  const host =
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.headers.get("host") ||
    "localhost:3000";
  return `${proto}://${host}`;
}

export function jsonNoStore(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

/**
 * Extracts non-sensitive error metadata (no SQL messages, emails, tokens, or passwords)
 * so production logs remain actionable without leaking personal data.
 */
export function safeErrorMeta(err: unknown): Record<string, string | number> {
  if (!err || typeof err !== "object") return { type: typeof err };
  const e = err as Record<string, unknown>;
  const out: Record<string, string | number> = {};
  for (const key of ["name", "code", "errno", "sqlState", "syscall", "command", "responseCode"]) {
    const val = e[key];
    if (typeof val === "string" || typeof val === "number") out[key] = val;
  }
  return out;
}
