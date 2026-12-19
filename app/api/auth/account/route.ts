import { verifyPassword } from "@/lib/auth/crypto";
import {
  clearSessionCookie,
  getCurrentUser,
  jsonNoStore,
  verifySameOrigin,
} from "@/lib/auth/session";
import { getAuthStore } from "@/lib/auth/store";
import { deleteAccountSchema } from "@/lib/auth/validation";

export const dynamic = "force-dynamic";

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return jsonNoStore({ error: "Cross-origin request rejected." }, 403);
  }

  const user = await getCurrentUser();
  if (!user) {
    return jsonNoStore({ error: "Please sign in first." }, 401);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonNoStore({ error: "Invalid JSON request body." }, 400);
  }

  const parsed = deleteAccountSchema.safeParse(body);
  if (!parsed.success) {
    return jsonNoStore({ error: parsed.error.issues[0]?.message || "Password required." }, 400);
  }

  try {
    const store = getAuthStore();
    const stored = await store.findUserById(user.id);
    if (!stored || !(await verifyPassword(parsed.data.password, stored.passwordHash))) {
      return jsonNoStore({ error: "Current password is incorrect." }, 403);
    }

    await store.deleteUser(user.id);
    const res = jsonNoStore({ ok: true });
    clearSessionCookie(res, req);
    return res;
  } catch {
    console.error("[auth/account] Failed to delete account.");
    return jsonNoStore({ error: "Could not delete account right now. Please try again." }, 500);
  }
}
