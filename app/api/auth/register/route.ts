import { randomUUID } from "node:crypto";
import { hashPassword } from "@/lib/auth/crypto";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import {
  attachSessionCookie,
  createUserSession,
  jsonNoStore,
  safeErrorMeta,
  verifySameOrigin,
} from "@/lib/auth/session";
import { getAuthStore } from "@/lib/auth/store";
import { registerSchema } from "@/lib/auth/validation";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return jsonNoStore({ error: "Cross-origin request rejected." }, 403);
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.ok) {
    return jsonNoStore({ error: "Too many registration attempts. Please try again later." }, 429, {
      "Retry-After": String(rl.retryAfterSeconds),
    });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonNoStore({ error: "Invalid JSON request body." }, 400);
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonNoStore({ error: parsed.error.issues[0]?.message || "Invalid input." }, 400);
  }

  const { name, email, password } = parsed.data;
  const store = getAuthStore();

  try {
    const passwordHash = await hashPassword(password);
    const user = await store.createUser({
      id: randomUUID(),
      email,
      name,
      passwordHash,
    });
    const session = await createUserSession(user.id);
    const res = jsonNoStore({ user }, 201);
    attachSessionCookie(res, req, session.token);
    return res;
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      return jsonNoStore(
        { error: "An account with this email already exists. Try signing in instead." },
        409
      );
    }
    console.error("[auth/register] Failed to create account.", {
      storeMode: store.mode,
      ...safeErrorMeta(err),
    });
    return jsonNoStore({ error: "Could not create account right now. Please try again." }, 500);
  }
}
