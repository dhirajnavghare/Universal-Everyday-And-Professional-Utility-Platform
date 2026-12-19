import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { copyToClipboard, downloadBlob, downloadTextFile } from "@/lib/utils/format";
import {
  STORAGE_SYNC_EVENT,
  collectLocalSyncItems,
  getAccountCachedKeys,
  getFavorites,
  getRecents,
  isSyncAllowedKey,
  isUsingAccountStorage,
  readLocalJSON,
  recordRecent,
  removeLocalKey,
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
