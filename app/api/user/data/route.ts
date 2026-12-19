import { getCurrentUser, jsonNoStore, safeErrorMeta, verifySameOrigin } from "@/lib/auth/session";
import { getAuthStore } from "@/lib/auth/store";
import { syncDataDeleteKeySchema, syncDataPutSchema } from "@/lib/auth/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return jsonNoStore({ error: "Authentication required." }, 401);
  }

  try {
    const items = await getAuthStore().getUserData(user.id);
    return jsonNoStore({ items });
  } catch (err) {
    console.error("[user/data] Failed to read user data.", safeErrorMeta(err));
    return jsonNoStore({ error: "Could not load saved data." }, 500);
  }
}

export async function PUT(req: Request) {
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

  const parsed = syncDataPutSchema.safeParse(body);
  if (!parsed.success) {
    return jsonNoStore({ error: parsed.error.issues[0]?.message || "Invalid payload." }, 400);
  }

  try {
    await getAuthStore().setUserData(user.id, parsed.data.key, parsed.data.value);
    return jsonNoStore({ ok: true });
  } catch (err) {
    console.error("[user/data] Failed to save user data.", safeErrorMeta(err));
    return jsonNoStore({ error: "Could not save data." }, 500);
  }
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return jsonNoStore({ error: "Cross-origin request rejected." }, 403);
  }

  const user = await getCurrentUser();
  if (!user) {
    return jsonNoStore({ error: "Authentication required." }, 401);
  }

  const url = new URL(req.url);
  const key = url.searchParams.get("key") ?? "";
  const parsed = syncDataDeleteKeySchema.safeParse(key);
  if (!parsed.success) {
    return jsonNoStore(
      { error: parsed.error.issues[0]?.message || "Unsupported storage key." },
      400
    );
  }

  try {
    await getAuthStore().deleteUserData(user.id, parsed.data);
    return jsonNoStore({ ok: true });
  } catch (err) {
    console.error("[user/data] Failed to delete user data.", safeErrorMeta(err));
    return jsonNoStore({ error: "Could not delete saved item." }, 500);
  }
}
