import { hashPassword, sha256Hex } from "@/lib/auth/crypto";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import {
  clearSessionCookie,
  jsonNoStore,
  safeErrorMeta,
  verifySameOrigin,
} from "@/lib/auth/session";
import { getAuthStore } from "@/lib/auth/store";
import { resetPasswordSchema } from "@/lib/auth/validation";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return jsonNoStore({ error: "Cross-origin request rejected." }, 403);
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`reset:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.ok) {
    return jsonNoStore(
      { error: "Too many password reset attempts. Please try again later." },
      429,
      { "Retry-After": String(rl.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonNoStore({ error: "Invalid JSON request body." }, 400);
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return jsonNoStore({ error: parsed.error.issues[0]?.message || "Invalid input." }, 400);
  }

  try {
    const store = getAuthStore();
    const nowIso = new Date().toISOString();
    const tokenRecord = await store.consumeResetToken(sha256Hex(parsed.data.token), nowIso);
    if (!tokenRecord) {
      return jsonNoStore(
        { error: "This reset link is invalid, expired, or has already been used." },
        400
      );
    }

    const newHash = await hashPassword(parsed.data.password);
    await store.updateUserPassword(tokenRecord.userId, newHash);
    // Revoke all active sessions after password reset
    await store.deleteAllUserSessions(tokenRecord.userId);

    const res = jsonNoStore({
      ok: true,
      message: "Password updated successfully. You can now sign in with your new password.",
    });
    clearSessionCookie(res, req);
    return res;
  } catch (err: unknown) {
    console.error("[auth/reset-password] Failed to reset password.", safeErrorMeta(err));
    return jsonNoStore({ error: "Could not reset password right now. Please try again." }, 500);
  }
}
