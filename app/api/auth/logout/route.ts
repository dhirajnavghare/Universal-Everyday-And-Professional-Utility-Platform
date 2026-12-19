import { sha256Hex } from "@/lib/auth/crypto";
import {
  clearSessionCookie,
  getSessionToken,
  jsonNoStore,
  verifySameOrigin,
} from "@/lib/auth/session";
import { getAuthStore } from "@/lib/auth/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return jsonNoStore({ error: "Cross-origin request rejected." }, 403);
  }

  try {
    const token = await getSessionToken();
    if (token) {
      await getAuthStore().deleteSession(sha256Hex(token));
    }
  } catch {
    // still clear client cookie even if store deletion fails
  }

  const res = jsonNoStore({ ok: true });
  clearSessionCookie(res, req);
  return res;
}
