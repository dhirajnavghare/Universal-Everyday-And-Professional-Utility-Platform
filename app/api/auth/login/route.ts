import { verifyPassword } from "@/lib/auth/crypto";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import {
  attachSessionCookie,
  createUserSession,
  jsonNoStore,
  safeErrorMeta,
  verifySameOrigin,
} from "@/lib/auth/session";
import { getAuthStore } from "@/lib/auth/store";
import { loginSchema } from "@/lib/auth/validation";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return jsonNoStore({ error: "Cross-origin request rejected." }, 403);
  }

  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`login-ip:${ip}`, 25, 15 * 60 * 1000);
  if (!ipLimit.ok) {
    return jsonNoStore({ error: "Too many sign-in attempts. Please wait and try again." }, 429, {
      "Retry-After": String(ipLimit.retryAfterSeconds),
    });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonNoStore({ error: "Invalid JSON request body." }, 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonNoStore({ error: parsed.error.issues[0]?.message || "Invalid credentials." }, 400);
  }

  const { email, password } = parsed.data;
  const emailLimit = checkRateLimit(`login-acct:${email}`, 12, 15 * 60 * 1000);
  if (!emailLimit.ok) {
    return jsonNoStore(
      { error: "Too many sign-in attempts for this account. Please wait and try again." },
      429,
      { "Retry-After": String(emailLimit.retryAfterSeconds) }
    );
  }

  try {
    const user = await getAuthStore().findUserByEmail(email);
    const valid = user ? await verifyPassword(password, user.passwordHash) : false;
    if (!user || !valid) {
      return jsonNoStore({ error: "Invalid email or password." }, 401);
    }

    const session = await createUserSession(user.id);
    const res = jsonNoStore({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
    });
    attachSessionCookie(res, req, session.token);
    return res;
  } catch (err: unknown) {
    console.error("[auth/login] Sign-in error.", safeErrorMeta(err));
    return jsonNoStore({ error: "Could not sign in right now. Please try again." }, 500);
  }
}
