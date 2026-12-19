export interface AuthUser {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface StoredUser extends AuthUser {
  passwordHash: string;
}

export interface StoredSession {
  tokenHash: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
}

export interface StoredResetToken {
  tokenHash: string;
  userId: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}

export type SyncDataMap = Record<string, unknown>;

export const SESSION_COOKIE_NAME = "fut_session";
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
export const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes
export const MAX_SYNC_VALUE_BYTES = 64 * 1024; // 64 KB per key
export const MAX_SYNC_IMPORT_BYTES = 256 * 1024; // 256 KB total import
export const MAX_SYNC_KEYS = 30;

const EXACT_ALLOWED_KEYS = new Set([
  "gk_favorites_v1",
  "gk_recents_v1",
  "gk_saved_notes_v1",
  "gk_preferences_v1",
  "gk_inventory_v1",
  "gk_biz_expenses_v1",
  "gk_habits_v1",
  "gk_eisenhower_v1",
]);

const PATTERN_ALLOWED_KEYS = [
  /^gk_timetable_[a-z0-9_-]{1,32}_v1$/,
  /^gk_checklist_[a-z0-9_-]{1,32}_v1$/,
  /^gk_planner_[a-z0-9_-]{1,32}_v1$/,
];

export function isAllowedSyncKey(key: string): boolean {
  if (typeof key !== "string" || key.length === 0 || key.length > 64) return false;
  if (EXACT_ALLOWED_KEYS.has(key)) return true;
  return PATTERN_ALLOWED_KEYS.some((re) => re.test(key));
}

export interface AuthStore {
  readonly mode: "mysql" | "file";
  createUser(input: {
    id: string;
    email: string;
    name: string;
    passwordHash: string;
  }): Promise<AuthUser>;
  findUserByEmail(email: string): Promise<StoredUser | null>;
  findUserById(id: string): Promise<StoredUser | null>;
  updateUserProfile(userId: string, name: string): Promise<AuthUser | null>;
  updateUserPassword(userId: string, passwordHash: string): Promise<void>;
  deleteUser(userId: string): Promise<void>;

  createSession(input: { tokenHash: string; userId: string; expiresAt: string }): Promise<void>;
  findValidSessionUser(tokenHash: string, nowIso: string): Promise<AuthUser | null>;
  deleteSession(tokenHash: string): Promise<void>;
  deleteAllUserSessions(userId: string): Promise<void>;

  createResetToken(input: { tokenHash: string; userId: string; expiresAt: string }): Promise<void>;
  invalidateUserResetTokens(userId: string, nowIso: string): Promise<void>;
  consumeResetToken(tokenHash: string, nowIso: string): Promise<StoredResetToken | null>;

  getUserData(userId: string): Promise<SyncDataMap>;
  setUserData(userId: string, key: string, value: unknown): Promise<void>;
  deleteUserData(userId: string, key: string): Promise<void>;
  mergeUserData(userId: string, items: SyncDataMap): Promise<SyncDataMap>;
}
