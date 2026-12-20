import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { copyToClipboard, downloadBlob, downloadTextFile } from "@/lib/utils/format";
import {
  STORAGE_SYNC_EVENT,
  collectLocalSyncItems,
  deleteAccountCachedKey,
  deleteSavedNote,
  flushPendingRemoteSaves,
  getAccountCachedKeys,
  getAccountDataSnapshot,
  getFavorites,
  getRecents,
  getSavedNotes,
  getSyncStatusSnapshot,
  getUserPreferences,
  hasPendingRemoteSaves,
  isSyncAllowedKey,
  isUsingAccountStorage,
  readLocalJSON,
  recordRecent,
  removeLocalKey,
  saveSavedNote,
  saveUserPreferences,
  setAccountStorageState,
  toggleFavorite,
  writeLocalJSON,
} from "@/lib/utils/storage";

beforeEach(() => {
  window.localStorage.clear();
  setAccountStorageState(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("storage utility (guest localStorage & signed-in account sync)", () => {
  it("handles guest localStorage CRUD, corrupt JSON, favorites, and recents", () => {
    const events: string[] = [];
    window.addEventListener(STORAGE_SYNC_EVENT, () => events.push("sync"));

    expect(isSyncAllowedKey("gk_favorites_v1")).toBe(true);
    expect(isSyncAllowedKey("gk_checklist_trip_v1")).toBe(true);
    expect(isSyncAllowedKey("unrelated")).toBe(false);

    expect(readLocalJSON("gk_favorites_v1", ["fallback"])).toEqual(["fallback"]);
    window.localStorage.setItem("gk_favorites_v1", "{bad-json");
    expect(readLocalJSON("gk_favorites_v1", ["fallback"])).toEqual(["fallback"]);

    expect(writeLocalJSON("gk_favorites_v1", ["age-calculator"])).toBe(true);
    expect(getFavorites()).toEqual(["age-calculator"]);
    expect(toggleFavorite("json-formatter")).toEqual(["json-formatter", "age-calculator"]);
    expect(toggleFavorite("age-calculator")).toEqual(["json-formatter"]);

    recordRecent("pdf-merge");
    recordRecent("word-counter");
    recordRecent("pdf-merge");
    expect(getRecents()).toEqual(["pdf-merge", "word-counter"]);

    window.localStorage.setItem("ignored_key", "123");
    window.localStorage.setItem("gk_planner_daily_v1", "{corrupt");
    const collected = collectLocalSyncItems();
    expect(collected.gk_favorites_v1).toEqual(["json-formatter"]);
    expect("ignored_key" in collected).toBe(false);
    expect("gk_planner_daily_v1" in collected).toBe(false);

    removeLocalKey("gk_favorites_v1");
    expect(getFavorites()).toEqual([]);
    expect(events.length).toBeGreaterThan(0);
  });

  it("reads from account cache and debounces PUT /api/user/data when signed in", async () => {
    vi.useFakeTimers();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));

    setAccountStorageState(true, { gk_favorites_v1: ["age-calculator"] });
    expect(isUsingAccountStorage()).toBe(true);
    expect(getAccountCachedKeys()).toEqual(["gk_favorites_v1"]);
    expect(getFavorites()).toEqual(["age-calculator"]);
    expect(readLocalJSON("gk_planner_daily_v1", { Notes: "Default" })).toEqual({
      Notes: "Default",
    });

    toggleFavorite("pdf-merge");
    writeLocalJSON("gk_planner_daily_v1", { Notes: "One" });
    writeLocalJSON("gk_planner_daily_v1", { Notes: "Two" });

    // Debounced saves not fired yet
    expect(fetchSpy).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(300);

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/user/data",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({ key: "gk_planner_daily_v1", value: { Notes: "Two" } }),
      })
    );

    setAccountStorageState(false);
    expect(isUsingAccountStorage()).toBe(false);
    expect(getAccountCachedKeys()).toEqual([]);
  });

  it("supports saved notes, preferences, snapshot export, and single-key cache deletion", () => {
    setAccountStorageState(true, {});
    const afterEmpty = saveSavedNote({ title: "   ", content: "   " });
    expect(afterEmpty).toEqual([]);

    const created = saveSavedNote({
      title: "SIP target",
      content: "15000/month",
      toolSlug: "sip-calculator",
    });
    expect(created).toHaveLength(1);
    const first = created[0];
    expect(first).toBeDefined();
    expect(getSavedNotes()[0]?.toolSlug).toBe("sip-calculator");

    const updated = saveSavedNote({
      id: first?.id,
      title: "SIP target updated",
      content: "20000/month",
      toolSlug: "sip-calculator",
    });
    expect(updated).toHaveLength(1);
    expect(updated[0]?.title).toBe("SIP target updated");

    const prefs = saveUserPreferences({ currency: "USD", temperatureUnit: "F" });
    expect(prefs.currency).toBe("USD");
    expect(getUserPreferences().temperatureUnit).toBe("F");

    const snapshot = getAccountDataSnapshot();
    expect("gk_saved_notes_v1" in snapshot).toBe(true);
    expect("gk_preferences_v1" in snapshot).toBe(true);

    if (first) deleteSavedNote(first.id);
    expect(getSavedNotes()).toEqual([]);

    deleteAccountCachedKey("gk_preferences_v1");
    expect(getAccountCachedKeys()).not.toContain("gk_preferences_v1");
  });

  it("retains pending remote saves on failure and flushes cleanly on retry", async () => {
    vi.useFakeTimers();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("Offline"))
      .mockResolvedValueOnce(new Response("{}", { status: 200 }));

    setAccountStorageState(true, {});
    writeLocalJSON("gk_favorites_v1", ["pdf-merge"]);
    expect(hasPendingRemoteSaves()).toBe(true);
    expect(getSyncStatusSnapshot().state).toBe("saving");

    await vi.advanceTimersByTimeAsync(300);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(getSyncStatusSnapshot().state).toBe("error");
    expect(hasPendingRemoteSaves()).toBe(true);

    await flushPendingRemoteSaves();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(getSyncStatusSnapshot().state).toBe("synced");
    expect(hasPendingRemoteSaves()).toBe(false);
  });

  it("handles copyToClipboard (modern + fallback) and file download helpers", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window, "isSecureContext", { value: true, configurable: true });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    expect(await copyToClipboard("hello")).toBe(true);
    expect(writeText).toHaveBeenCalledWith("hello");

    // Fallback path when Clipboard API unavailable
    Object.defineProperty(window, "isSecureContext", { value: false, configurable: true });
    document.execCommand = vi.fn().mockReturnValue(true);
    expect(await copyToClipboard("fallback")).toBe(true);

    // Download helpers create/click/revoke object URL
    vi.useFakeTimers();
    const createUrl = vi.fn(() => "blob:mock-url");
    const revokeUrl = vi.fn();
    URL.createObjectURL = createUrl;
    URL.revokeObjectURL = revokeUrl;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    downloadTextFile("notes.txt", "abc");
    downloadBlob("raw.bin", new Blob(["1"]));
    expect(createUrl).toHaveBeenCalledTimes(2);
    expect(clickSpy).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(1100);
    expect(revokeUrl).toHaveBeenCalledTimes(2);
  });
});
