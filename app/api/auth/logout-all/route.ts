import {
  clearSessionCookie,
  getCurrentUser,
  jsonNoStore,
  safeErrorMeta,
  verifySameOrigin,
} from "@/lib/auth/session";
import { getAuthStore } from "@/lib/auth/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return jsonNoStore({ error: "Cross-origin request rejected." }, 403);
  }

  const user = await getCurrentUser();
  if (!user) {
    return jsonNoStore({ error: "Authentication required." }, 401);
  }

  try {
    await getAuthStore().deleteAllUserSessions(user.id);
    const res = jsonNoStore({ ok: true });
    clearSessionCookie(res, req);
    return res;
  } catch (err) {
    console.error("[auth/logout-all] Failed to revoke sessions.", safeErrorMeta(err));
    return jsonNoStore({ error: "Could not sign out of all devices right now." }, 500);
  }
}
