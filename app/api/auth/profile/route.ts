import { getCurrentUser, jsonNoStore, safeErrorMeta, verifySameOrigin } from "@/lib/auth/session";
import { getAuthStore } from "@/lib/auth/store";
import { updateProfileSchema } from "@/lib/auth/validation";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return jsonNoStore({ error: "Cross-origin request rejected." }, 403);
  }

  const user = await getCurrentUser();
  if (!user) {
    return jsonNoStore({ error: "Authentication required." }, 401);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonNoStore({ error: "Invalid JSON request body." }, 400);
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return jsonNoStore({ error: parsed.error.issues[0]?.message || "Invalid profile input." }, 400);
  }

  try {
    const updated = await getAuthStore().updateUserProfile(user.id, parsed.data.name);
    if (!updated) {
      return jsonNoStore({ error: "Account not found." }, 404);
    }
    return jsonNoStore({ user: updated });
  } catch (err) {
    console.error("[auth/profile] Failed to update profile.", safeErrorMeta(err));
    return jsonNoStore({ error: "Could not update profile right now." }, 500);
  }
}
