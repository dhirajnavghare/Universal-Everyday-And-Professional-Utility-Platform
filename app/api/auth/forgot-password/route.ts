import { generateOpaqueToken, sha256Hex } from "@/lib/auth/crypto";
import { isSmtpConfigured, sendPasswordResetEmail } from "@/lib/auth/mailer";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import {
  getPublicAppOrigin,
  jsonNoStore,
  safeErrorMeta,
  verifySameOrigin,
} from "@/lib/auth/session";
import { getAuthStore } from "@/lib/auth/store";
import { RESET_TOKEN_TTL_MS } from "@/lib/auth/types";
import { forgotPasswordSchema } from "@/lib/auth/validation";

export const dynamic = "force-dynamic";

const GENERIC_OK =
  "If an account exists for that email address, a password reset link has been sent.";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return jsonNoStore({ error: "Cross-origin request rejected." }, 403);
  }

  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`forgot-ip:${ip}`, 10, 60 * 60 * 1000);
  if (!ipLimit.ok) {
    return jsonNoStore({ error: "Too many reset requests. Please try again later." }, 429, {
      "Retry-After": String(ipLimit.retryAfterSeconds),
    });
  }

  if (!isSmtpConfigured()) {
    return jsonNoStore(
      {
        error:
          "Password reset email is not configured on this server yet. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in Hostinger.",
      },
      503
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonNoStore({ error: "Invalid JSON request body." }, 400);
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return jsonNoStore({ error: parsed.error.issues[0]?.message || "Invalid email address." }, 400);
  }

  const { email } = parsed.data;
  const acctLimit = checkRateLimit(`forgot-acct:${email}`, 5, 60 * 60 * 1000);
  if (!acctLimit.ok) {
    // Still return generic OK to avoid leaking account existence or enabling abuse
    return jsonNoStore({ ok: true, message: GENERIC_OK });
  }

  try {
    const store = getAuthStore();
    const user = await store.findUserByEmail(email);
    if (user) {
      const nowIso = new Date().toISOString();
      await store.invalidateUserResetTokens(user.id, nowIso);

      const rawToken = generateOpaqueToken();
      const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS).toISOString();
      await store.createResetToken({
        tokenHash: sha256Hex(rawToken),
        userId: user.id,
        expiresAt,
      });

      const origin = getPublicAppOrigin(req);
      const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(rawToken)}`;
      await sendPasswordResetEmail(user.email, resetUrl);
    }

    return jsonNoStore({ ok: true, message: GENERIC_OK });
  } catch (err: unknown) {
    console.error("[auth/forgot-password] Failed to dispatch reset email.", safeErrorMeta(err));
    return jsonNoStore(
      { error: "Unable to send password reset email right now. Please try again later." },
      502
    );
  }
}
