import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_USER_PREFERENCES,
  MEMBER_BENEFITS,
  describeSyncKey,
  formatBytes,
  normalizeSavedNotes,
  normalizeUserPreferences,
} from "@/lib/auth/benefits";
import { getAuthStore, resetAuthStoreForTests } from "@/lib/auth/store";
import { isAllowedSyncKey } from "@/lib/auth/types";
import { syncDataDeleteKeySchema, updateProfileSchema } from "@/lib/auth/validation";

describe("account benefits helpers", () => {
  it("exposes concrete member benefits with unique ids", () => {
    expect(MEMBER_BENEFITS.length).toBeGreaterThanOrEqual(6);
    const ids = new Set(MEMBER_BENEFITS.map((b) => b.id));
    expect(ids.size).toBe(MEMBER_BENEFITS.length);
  });

  it("normalizes saved notes safely and enforces bounds", () => {
    expect(normalizeSavedNotes(null)).toEqual([]);
    expect(normalizeSavedNotes("not-an-array")).toEqual([]);
    const notes = normalizeSavedNotes([
      null,
      { id: "bad-empty", title: "  ", content: "  " },
      {
        id: "n1",
        title: "  Loan note ",
        content: " EMI 12,500 ",
        toolSlug: "emi-calculator",
        updatedAt: "2026-12-19T10:00:00.000Z",
      },
      {
        id: "n2",
        title: "",
        content: "Only content",
        toolSlug: "INVALID SLUG!!",
        updatedAt: "not-a-date",
      },
    ]);
    expect(notes).toHaveLength(2);
    expect(notes[0]).toEqual({
      id: "n1",
      title: "Loan note",
      content: "EMI 12,500",
      toolSlug: "emi-calculator",
      updatedAt: "2026-12-19T10:00:00.000Z",
    });
    expect(notes[1]?.title).toBe("Untitled note");
    expect(notes[1]?.toolSlug).toBeUndefined();
    expect(notes[1]?.updatedAt).toBe(new Date(0).toISOString());

    const overLimit = Array.from({ length: 120 }, (_, i) => ({
      id: `note-${i}`,
      title: `Note ${i}`,
      content: "x",
      updatedAt: "2026-12-19T10:00:00.000Z",
    }));
    expect(normalizeSavedNotes(overLimit)).toHaveLength(100);
  });

  it("normalizes workspace preferences with safe fallbacks", () => {
    expect(normalizeUserPreferences(null)).toEqual(DEFAULT_USER_PREFERENCES);
    expect(
      normalizeUserPreferences({
        currency: "USD",
        gstRate: 12,
        temperatureUnit: "F",
        measurementSystem: "imperial",
        dateFormat: "YYYY-MM-DD",
      })
    ).toEqual({
      currency: "USD",
      gstRate: 12,
      temperatureUnit: "F",
      measurementSystem: "imperial",
      dateFormat: "YYYY-MM-DD",
    });
    expect(
      normalizeUserPreferences({
        currency: "XYZ",
        gstRate: 99,
        temperatureUnit: "K",
        measurementSystem: "nautical",
        dateFormat: "YY-DD-MM",
      })
    ).toEqual(DEFAULT_USER_PREFERENCES);
  });

  it("describes exact and pattern sync keys cleanly and formats bytes", () => {
    expect(describeSyncKey("gk_favorites_v1").label).toBe("Favourite tools");
    expect(describeSyncKey("gk_saved_notes_v1").category).toBe("Account");
    expect(describeSyncKey("gk_preferences_v1").label).toBe("Workspace preferences");
    expect(describeSyncKey("gk_timetable_class_a_v1").label).toBe("Class A timetable");
    expect(describeSyncKey("gk_checklist_trip_v1").label).toBe("Trip checklist");
    expect(describeSyncKey("gk_planner_daily_v1").label).toBe("Daily planner");
    expect(describeSyncKey("custom_unknown_key").label).toBe("custom_unknown_key");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
  });

  it("validates new sync keys and profile/delete schemas", () => {
    expect(isAllowedSyncKey("gk_saved_notes_v1")).toBe(true);
    expect(isAllowedSyncKey("gk_preferences_v1")).toBe(true);
    expect(updateProfileSchema.safeParse({ name: "  Dhiraj  " }).data).toEqual({ name: "Dhiraj" });
    expect(updateProfileSchema.safeParse({ name: "a".repeat(81) }).success).toBe(false);
    expect(syncDataDeleteKeySchema.safeParse("gk_saved_notes_v1").success).toBe(true);
    expect(syncDataDeleteKeySchema.safeParse("bad_key").success).toBe(false);
  });
});

describe("FileAuthStore profile update, item deletion, and notes merge", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "fut-benefits-"));
    process.env.AUTH_DATA_DIR = tmpDir;
    delete process.env.MYSQL_HOST;
    delete process.env.MYSQL_DATABASE;
    delete process.env.MYSQL_USER;
    delete process.env.MYSQL_PASSWORD;
    resetAuthStoreForTests();
  });

  afterEach(async () => {
    resetAuthStoreForTests();
    delete process.env.AUTH_DATA_DIR;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("updates profile name, merges saved notes by unique id, and deletes single synced items", async () => {
    const store = getAuthStore();
    const user = await store.createUser({
      id: "u-1",
      email: "member@example.com",
      name: "Initial",
      passwordHash: "hash",
    });

    const updated = await store.updateUserProfile(user.id, "Updated Name");
    expect(updated?.name).toBe("Updated Name");
    expect(await store.updateUserProfile("missing-user", "Nope")).toBeNull();

    await store.setUserData(user.id, "gk_saved_notes_v1", [
      { id: "n1", title: "Existing", content: "One", updatedAt: "2026-12-19T10:00:00.000Z" },
    ]);
    await store.setUserData(user.id, "gk_preferences_v1", {
      ...DEFAULT_USER_PREFERENCES,
      currency: "USD",
    });

    const merged = await store.mergeUserData(user.id, {
      gk_saved_notes_v1: [
        {
          id: "n1",
          title: "Duplicate ignored",
          content: "Dup",
          updatedAt: "2026-12-19T11:00:00.000Z",
        },
        { id: "n2", title: "New", content: "Two", updatedAt: "2026-12-19T11:00:00.000Z" },
      ],
    });
    const mergedNotes = merged.gk_saved_notes_v1 as { id: string; title: string }[];
    expect(mergedNotes.map((n) => n.id)).toEqual(["n1", "n2"]);
    expect(mergedNotes[0]?.title).toBe("Existing");

    await store.deleteUserData(user.id, "gk_preferences_v1");
    await store.deleteUserData(user.id, "gk_nonexistent_v1");
    const afterDelete = await store.getUserData(user.id);
    expect("gk_preferences_v1" in afterDelete).toBe(false);
    expect("gk_saved_notes_v1" in afterDelete).toBe(true);
  });
});
