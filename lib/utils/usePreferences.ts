"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_USER_PREFERENCES, type UserPreferences } from "@/lib/auth/benefits";
import { STORAGE_SYNC_EVENT, getUserPreferences } from "./storage";

function subscribe(cb: () => void) {
  window.addEventListener(STORAGE_SYNC_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(STORAGE_SYNC_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

let cachedRaw = "";
let cachedPrefs: UserPreferences = DEFAULT_USER_PREFERENCES;

function getSnapshot(): UserPreferences {
  const next = getUserPreferences();
  const serialized = JSON.stringify(next);
  if (serialized !== cachedRaw) {
    cachedRaw = serialized;
    cachedPrefs = next;
  }
  return cachedPrefs;
}

export function useUserPreferences(): UserPreferences {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_USER_PREFERENCES);
}

export function formatIsoDateByPreference(
  iso: string,
  format: UserPreferences["dateFormat"]
): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return iso;
  const [, y, mo, d] = m;
  if (format === "MM/DD/YYYY") return `${mo}/${d}/${y}`;
  if (format === "YYYY-MM-DD") return `${y}-${mo}-${d}`;
  return `${d}/${mo}/${y}`;
}
