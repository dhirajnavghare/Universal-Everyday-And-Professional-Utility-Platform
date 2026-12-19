export interface SavedNote {
  id: string;
  title: string;
  content: string;
  toolSlug?: string;
  updatedAt: string;
}

export interface UserPreferences {
  currency: "INR" | "USD" | "EUR" | "GBP" | "AED" | "SGD" | "AUD" | "CAD";
  gstRate: 0 | 5 | 12 | 18 | 28;
  temperatureUnit: "C" | "F";
  measurementSystem: "metric" | "imperial";
  dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  currency: "INR",
  gstRate: 18,
  temperatureUnit: "C",
  measurementSystem: "metric",
  dateFormat: "DD/MM/YYYY",
};

export const CURRENCY_OPTIONS: { value: UserPreferences["currency"]; label: string }[] = [
  { value: "INR", label: "INR (₹)" },
  { value: "USD", label: "USD ($)" },
  { value: "EUR", label: "EUR (€)" },
  { value: "GBP", label: "GBP (£)" },
  { value: "AED", label: "AED (د.إ)" },
  { value: "SGD", label: "SGD (S$)" },
  { value: "AUD", label: "AUD (A$)" },
  { value: "CAD", label: "CAD (C$)" },
];

export const GST_RATE_OPTIONS: UserPreferences["gstRate"][] = [0, 5, 12, 18, 28];

export const MAX_SAVED_NOTES = 100;
export const MAX_NOTE_TITLE_LENGTH = 80;
export const MAX_NOTE_CONTENT_LENGTH = 2000;

export interface MemberBenefit {
  id: string;
  title: string;
  description: string;
}

export const MEMBER_BENEFITS: MemberBenefit[] = [
  {
    id: "cloud-sync",
    title: "Cross-device cloud sync",
    description:
      "Access your favourites, planners, checklists, timetables, habits, expenses, and inventory on any device.",
  },
  {
    id: "recent-resume",
    title: "Resume recent tools anywhere",
    description:
      "Pick up right where you left off with your recently used utilities synced to your homepage shortcuts.",
  },
  {
    id: "saved-notes",
    title: "Synced notes & calculation snippets",
    description:
      "Pin up to 100 quick notes, reference numbers, or calculation results and optionally link them to a tool.",
  },
  {
    id: "preferences",
    title: "Saved workspace preferences",
    description:
      "Store your preferred currency, default GST rate, temperature unit, measurement system, and date format.",
  },
  {
    id: "json-backup",
    title: "1-click JSON backup & restore",
    description:
      "Export every synced item into a portable backup file anytime, or restore a previous backup in seconds.",
  },
  {
    id: "data-control",
    title: "Item-level privacy controls",
    description:
      "Inspect the exact size of every saved item, remove individual entries, or permanently delete your account.",
  },
  {
    id: "session-security",
    title: "Multi-device session control",
    description:
      "Sign out of all browsers and devices with a single click whenever you finish on a shared computer.",
  },
];

export function normalizeSavedNotes(raw: unknown): SavedNote[] {
  if (!Array.isArray(raw)) return [];
  const notes: SavedNote[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === "string" ? obj.id.trim() : "";
    const title =
      typeof obj.title === "string" ? obj.title.trim().slice(0, MAX_NOTE_TITLE_LENGTH) : "";
    const content =
      typeof obj.content === "string" ? obj.content.trim().slice(0, MAX_NOTE_CONTENT_LENGTH) : "";
    if (!id || (!title && !content)) continue;
    const toolSlug =
      typeof obj.toolSlug === "string" && /^[a-z0-9-]{1,80}$/.test(obj.toolSlug.trim())
        ? obj.toolSlug.trim()
        : undefined;
    const updatedAt =
      typeof obj.updatedAt === "string" && !Number.isNaN(Date.parse(obj.updatedAt))
        ? obj.updatedAt
        : new Date(0).toISOString();
    notes.push({
      id: id.slice(0, 64),
      title: title || "Untitled note",
      content,
      ...(toolSlug ? { toolSlug } : {}),
      updatedAt,
    });
    if (notes.length >= MAX_SAVED_NOTES) break;
  }
  return notes;
}

const VALID_CURRENCIES = new Set<string>(CURRENCY_OPTIONS.map((c) => c.value));
const VALID_GST = new Set<number>(GST_RATE_OPTIONS);
const VALID_DATE_FORMATS = new Set<string>(["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]);

export function normalizeUserPreferences(raw: unknown): UserPreferences {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_USER_PREFERENCES };
  const obj = raw as Record<string, unknown>;
  const currency =
    typeof obj.currency === "string" && VALID_CURRENCIES.has(obj.currency)
      ? (obj.currency as UserPreferences["currency"])
      : DEFAULT_USER_PREFERENCES.currency;
  const gstNum = typeof obj.gstRate === "number" ? obj.gstRate : DEFAULT_USER_PREFERENCES.gstRate;
  const gstRate = VALID_GST.has(gstNum)
    ? (gstNum as UserPreferences["gstRate"])
    : DEFAULT_USER_PREFERENCES.gstRate;
  const temperatureUnit: UserPreferences["temperatureUnit"] =
    obj.temperatureUnit === "F" ? "F" : "C";
  const measurementSystem: UserPreferences["measurementSystem"] =
    obj.measurementSystem === "imperial" ? "imperial" : "metric";
  const dateFormat =
    typeof obj.dateFormat === "string" && VALID_DATE_FORMATS.has(obj.dateFormat)
      ? (obj.dateFormat as UserPreferences["dateFormat"])
      : DEFAULT_USER_PREFERENCES.dateFormat;
  return { currency, gstRate, temperatureUnit, measurementSystem, dateFormat };
}

export interface SyncKeyDescription {
  label: string;
  category: string;
  href?: string;
}

const EXACT_KEY_DESCRIPTIONS: Record<string, SyncKeyDescription> = {
  gk_favorites_v1: { label: "Favourite tools", category: "Shortcuts", href: "/tools" },
  gk_recents_v1: { label: "Recently used tools", category: "Shortcuts", href: "/tools" },
  gk_saved_notes_v1: { label: "Saved notes & snippets", category: "Account" },
  gk_preferences_v1: { label: "Workspace preferences", category: "Account" },
  gk_inventory_v1: {
    label: "Inventory worksheet",
    category: "Business",
    href: "/tools/inventory-worksheet",
  },
  gk_biz_expenses_v1: {
    label: "Business expense tracker",
    category: "Business",
    href: "/tools/expense-tracker",
  },
  gk_habits_v1: { label: "Habit tracker", category: "Lifestyle", href: "/tools/habit-tracker" },
  gk_eisenhower_v1: {
    label: "Task priority matrix",
    category: "Productivity",
    href: "/tools/task-priority-matrix",
  },
};

function humanizeSlugPart(part: string): string {
  return part
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function describeSyncKey(key: string): SyncKeyDescription {
  const exact = EXACT_KEY_DESCRIPTIONS[key];
  if (exact) return exact;

  const timetable = /^gk_timetable_([a-z0-9_-]{1,32})_v1$/.exec(key);
  if (timetable?.[1]) {
    return {
      label: `${humanizeSlugPart(timetable[1])} timetable`,
      category: "Education",
      href: "/categories/education",
    };
  }
  const checklist = /^gk_checklist_([a-z0-9_-]{1,32})_v1$/.exec(key);
  if (checklist?.[1]) {
    return {
      label: `${humanizeSlugPart(checklist[1])} checklist`,
      category: "Lifestyle",
      href: "/categories/lifestyle",
    };
  }
  const planner = /^gk_planner_([a-z0-9_-]{1,32})_v1$/.exec(key);
  if (planner?.[1]) {
    return {
      label: `${humanizeSlugPart(planner[1])} planner`,
      category: "Productivity",
      href: "/categories/productivity",
    };
  }
  return { label: key, category: "Synced data" };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
