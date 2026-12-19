import {
  MAX_NOTE_CONTENT_LENGTH,
  MAX_NOTE_TITLE_LENGTH,
  MAX_SAVED_NOTES,
  normalizeSavedNotes,
  normalizeUserPreferences,
  type SavedNote,
  type UserPreferences,
} from "@/lib/auth/benefits";

const FAVORITES_KEY = "gk_favorites_v1";
const RECENTS_KEY = "gk_recents_v1";
export const SAVED_NOTES_KEY = "gk_saved_notes_v1";
export const PREFERENCES_KEY = "gk_preferences_v1";

export const STORAGE_SYNC_EVENT = "fut-storage-change";

const EXACT_SYNC_KEYS = new Set([
  FAVORITES_KEY,
  RECENTS_KEY,
  SAVED_NOTES_KEY,
  PREFERENCES_KEY,
  "gk_inventory_v1",
  "gk_biz_expenses_v1",
  "gk_habits_v1",
  "gk_eisenhower_v1",
]);

const PATTERN_SYNC_KEYS = [
  /^gk_timetable_[a-z0-9_-]{1,32}_v1$/,
  /^gk_checklist_[a-z0-9_-]{1,32}_v1$/,
  /^gk_planner_[a-z0-9_-]{1,32}_v1$/,
];

export function isSyncAllowedKey(key: string): boolean {
  if (EXACT_SYNC_KEYS.has(key)) return true;
  return PATTERN_SYNC_KEYS.some((re) => re.test(key));
}

let accountMode = false;
let accountCache: Record<string, unknown> = {};
const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function notifySyncChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORAGE_SYNC_EVENT));
  }
}

export function setAccountStorageState(
  signedIn: boolean,
  initialItems?: Record<string, unknown>
): void {
  for (const timer of pendingTimers.values()) clearTimeout(timer);
  pendingTimers.clear();
  accountMode = signedIn;
  accountCache = signedIn && initialItems ? { ...initialItems } : {};
  notifySyncChange();
}

export function getAccountCachedKeys(): string[] {
  return accountMode ? Object.keys(accountCache) : [];
}

export function getAccountDataSnapshot(): Record<string, unknown> {
  return accountMode ? { ...accountCache } : {};
}

export function deleteAccountCachedKey(key: string): void {
  if (!accountMode || !isSyncAllowedKey(key)) return;
  const existing = pendingTimers.get(key);
  if (existing) {
    clearTimeout(existing);
    pendingTimers.delete(key);
  }
  delete accountCache[key];
  notifySyncChange();
}

export function isUsingAccountStorage(): boolean {
  return accountMode;
}

function scheduleRemoteSave(key: string, value: unknown): void {
  if (!isBrowser() || !accountMode || !isSyncAllowedKey(key)) return;
  const existing = pendingTimers.get(key);
  if (existing) clearTimeout(existing);
  const timer = setTimeout(() => {
    pendingTimers.delete(key);
    void fetch("/api/user/data", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    }).catch(() => {
      // keep optimistic in-memory value; user remains uninterrupted if offline
    });
  }, 250);
  pendingTimers.set(key, timer);
}

export function readLocalJSON<T>(key: string, fallback: T): T {
  if (accountMode && isSyncAllowedKey(key)) {
    if (Object.prototype.hasOwnProperty.call(accountCache, key)) {
      return accountCache[key] as T;
    }
    return fallback;
  }
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalJSON<T>(key: string, value: T): boolean {
  if (accountMode && isSyncAllowedKey(key)) {
    accountCache[key] = value;
    scheduleRemoteSave(key, value);
    notifySyncChange();
    return true;
  }
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    notifySyncChange();
    return true;
  } catch {
    return false;
  }
}

export function removeLocalKey(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
    notifySyncChange();
  } catch {
    // ignore storage errors
  }
}

export function collectLocalSyncItems(): Record<string, unknown> {
  if (!isBrowser()) return {};
  const items: Record<string, unknown> = {};
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (!k || !isSyncAllowedKey(k)) continue;
      const raw = window.localStorage.getItem(k);
      if (!raw) continue;
      try {
        items[k] = JSON.parse(raw);
      } catch {
        // ignore invalid local JSON entries
      }
    }
  } catch {
    return {};
  }
  return items;
}

export function getFavorites(): string[] {
  const list = readLocalJSON<unknown>(FAVORITES_KEY, []);
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
}

export function toggleFavorite(slug: string): string[] {
  const current = getFavorites();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [slug, ...current].slice(0, 50);
  writeLocalJSON(FAVORITES_KEY, next);
  return next;
}

export function getRecents(): string[] {
  const list = readLocalJSON<unknown>(RECENTS_KEY, []);
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
}

export function recordRecent(slug: string): string[] {
  const current = getRecents().filter((s) => s !== slug);
  const next = [slug, ...current].slice(0, 12);
  writeLocalJSON(RECENTS_KEY, next);
  return next;
}

export function getSavedNotes(): SavedNote[] {
  return normalizeSavedNotes(readLocalJSON<unknown>(SAVED_NOTES_KEY, []));
}

export function saveSavedNote(input: {
  id?: string;
  title: string;
  content: string;
  toolSlug?: string;
}): SavedNote[] {
  const current = getSavedNotes();
  const cleanTitle = input.title.trim().slice(0, MAX_NOTE_TITLE_LENGTH) || "Untitled note";
  const cleanContent = input.content.trim().slice(0, MAX_NOTE_CONTENT_LENGTH);
  const cleanSlug =
    input.toolSlug && /^[a-z0-9-]{1,80}$/.test(input.toolSlug.trim())
      ? input.toolSlug.trim()
      : undefined;
  if (!cleanContent && !input.title.trim()) return current;

  const id =
    input.id?.trim() ||
    (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `note-${Date.now()}-${Math.floor(Math.random() * 100000)}`);

  const entry: SavedNote = {
    id,
    title: cleanTitle,
    content: cleanContent,
    ...(cleanSlug ? { toolSlug: cleanSlug } : {}),
    updatedAt: new Date().toISOString(),
  };

  const next = [entry, ...current.filter((n) => n.id !== id)].slice(0, MAX_SAVED_NOTES);
  writeLocalJSON(SAVED_NOTES_KEY, next);
  return next;
}

export function deleteSavedNote(id: string): SavedNote[] {
  const next = getSavedNotes().filter((n) => n.id !== id);
  writeLocalJSON(SAVED_NOTES_KEY, next);
  return next;
}

export function getUserPreferences(): UserPreferences {
  return normalizeUserPreferences(readLocalJSON<unknown>(PREFERENCES_KEY, null));
}

export function saveUserPreferences(prefs: Partial<UserPreferences>): UserPreferences {
  const merged = normalizeUserPreferences({ ...getUserPreferences(), ...prefs });
  writeLocalJSON(PREFERENCES_KEY, merged);
  return merged;
}
