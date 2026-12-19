import { getCurrentUser, jsonNoStore, verifySameOrigin } from "@/lib/auth/session";
import { getAuthStore } from "@/lib/auth/store";
import { syncImportSchema } from "@/lib/auth/validation";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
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

  const parsed = syncImportSchema.safeParse(body);
  if (!parsed.success) {
    return jsonNoStore(
      { error: parsed.error.issues[0]?.message || "Invalid import payload." },
      400
    );
  }

  try {
    const items = await getAuthStore().mergeUserData(user.id, parsed.data.items);
    return jsonNoStore({ ok: true, items });
  } catch {
    console.error("[user/data/import] Failed to import local data.");
    return jsonNoStore({ error: "Could not import local browser data." }, 500);
  }
}
