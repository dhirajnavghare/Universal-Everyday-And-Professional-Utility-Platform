import { getCurrentUser, jsonNoStore } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return jsonNoStore({ user });
  } catch {
    return jsonNoStore({ user: null });
  }
}
