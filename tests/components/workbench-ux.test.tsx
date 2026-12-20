import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SearchBar } from "@/components/search/SearchBar";
import { ToolLocalBar } from "@/components/tools/ToolLocalBar";
import { ToolsDirectoryClient } from "@/components/tools/ToolsDirectoryClient";
import { BackupAndDataSection } from "@/components/auth/AccountBenefitsSections";
import {
  clearRecents,
  getRecents,
  getSavedNotes,
  recordRecent,
  setAccountStorageState,
  toggleFavorite,
} from "@/lib/utils/storage";
import * as formatUtils from "@/lib/utils/format";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

beforeEach(() => {
  pushMock.mockReset();
  window.localStorage.clear();
  setAccountStorageState(false);
});

describe("SearchBar WAI-ARIA 1.2 combobox & frecency UX", () => {
  it("shows favourites/recents first when empty, sets aria-activedescendant, and supports 2-step Escape", () => {
    toggleFavorite("word-counter");
    recordRecent("json-formatter");
    const onEscapeEmpty = vi.fn();

    render(<SearchBar onEscapeEmpty={onEscapeEmpty} />);
    const input = screen.getByRole("combobox", { name: /Search free utility tools/i });
    fireEvent.focus(input);

    expect(screen.getByText(/Favourites, Recents & Popular/i)).toBeInTheDocument();
    expect(screen.getByText("Favourite")).toBeInTheDocument();
    expect(screen.getByText("Recent")).toBeInTheDocument();

    const firstActiveId = input.getAttribute("aria-activedescendant");
    expect(firstActiveId).toBeTruthy();

    fireEvent.keyDown(input, { key: "ArrowDown" });
    const secondActiveId = input.getAttribute("aria-activedescendant");
    expect(secondActiveId).not.toBe(firstActiveId);

    // Search with typo and verify live announcement + Enter navigation
    fireEvent.change(input, { target: { value: "json formater" } });
    expect(screen.getByRole("status")).toHaveTextContent(/available/i);

    // First Escape clears query without closing modal
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveValue("");
    expect(onEscapeEmpty).not.toHaveBeenCalled();

    // Second Escape on empty query closes dialog
    fireEvent.keyDown(input, { key: "Escape" });
    expect(onEscapeEmpty).toHaveBeenCalledTimes(1);

    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(pushMock).toHaveBeenCalledWith("/tools/word-counter");
  });
});

describe("ToolLocalBar workbench actions", () => {
  it("supports favourite toggle, copy link, and inline quick note pinning", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window, "isSecureContext", { value: true, configurable: true });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<ToolLocalBar slug="age-calculator" />);

    // Copy link
    fireEvent.click(screen.getByRole("button", { name: /Copy link/i }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Link copied/i })).toBeInTheDocument();
    });
    expect(writeText).toHaveBeenCalled();

    // Pin quick note
    fireEvent.click(screen.getByRole("button", { name: /Pin note/i }));
    fireEvent.change(screen.getByLabelText("Quick note title"), {
      target: { value: "Family DOB reminder" },
    });
    fireEvent.change(screen.getByLabelText("Quick note content"), {
      target: { value: "Check next milestone" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save note" }));

    const notes = getSavedNotes();
    expect(notes).toHaveLength(1);
    expect(notes[0]?.title).toBe("Family DOB reminder");
    expect(notes[0]?.toolSlug).toBe("age-calculator");

    // Note count badge updates; Escape closes the still-open popover, reopening focuses title
    expect(screen.getByRole("button", { name: /Pin note \(1\)/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByLabelText("Quick note title")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Pin note \(1\)/i }));
    expect(screen.getByLabelText("Quick note title")).toHaveFocus();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByLabelText("Quick note title")).not.toBeInTheDocument();

    // clearRecents empties stored history cleanly
    expect(getRecents()).toContain("age-calculator");
    clearRecents();
    expect(getRecents()).toEqual([]);
  });
});

describe("ToolsDirectoryClient live filtering & sorting", () => {
  it("filters by category, favourites, live search, sort, and clears back to all tools", () => {
    toggleFavorite("age-calculator");
    render(<ToolsDirectoryClient />);

    expect(screen.getByText(/Showing/i)).toHaveTextContent(/85 tools/i);

    // Filter to saved favourites
    fireEvent.click(screen.getByRole("button", { name: /Favourites \(1\)/i }));
    expect(screen.getByText(/Showing/i)).toHaveTextContent(/1 tool in Saved favourites/i);

    // Empty state when search doesn't match favourites
    const input = screen.getByRole("searchbox", { name: /Search free utility tools/i });
    fireEvent.change(input, { target: { value: "zzzznonexistent" } });
    expect(screen.getByText("No matching tools found")).toBeInTheDocument();

    // Clear filters restores all 85
    fireEvent.click(screen.getByRole("button", { name: /Show all 85 tools/i }));
    expect(screen.getByText(/Showing/i)).toHaveTextContent(/85 tools/i);

    // Category filter & A-Z sort
    fireEvent.click(screen.getByRole("button", { name: /Developer/i }));
    expect(screen.getByText(/in Developer/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Sort"), { target: { value: "az" } });
    expect(screen.getByLabelText("Sort")).toHaveValue("az");
  });
});

describe("BackupAndDataSection export order & delete confirmation", () => {
  it("passes filename before JSON payload to downloadTextFile and confirms item removal", () => {
    const dlSpy = vi.spyOn(formatUtils, "downloadTextFile").mockImplementation(() => {});
    setAccountStorageState(true, { gk_favorites_v1: ["age-calculator"] });

    render(
      <BackupAndDataSection
        syncedKeys={["gk_favorites_v1"]}
        onImportItems={async () => ({ count: 0, error: null })}
        onNotice={vi.fn()}
        onError={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Export JSON backup/i }));
    expect(dlSpy).toHaveBeenCalledTimes(1);
    const [filename, content, mime] = dlSpy.mock.calls[0] ?? [];
    expect(filename).toMatch(/^free-utility-tools-backup-\d{4}-\d{2}-\d{2}\.json$/);
    expect(mime).toBe("application/json");
    const parsed = JSON.parse(String(content)) as { items?: { gk_favorites_v1?: string[] } };
    expect(parsed.items?.gk_favorites_v1).toEqual(["age-calculator"]);
    dlSpy.mockRestore();

    // Two-step destructive delete confirm
    fireEvent.click(screen.getByRole("button", { name: "Remove Favourite tools" }));
    expect(screen.getByRole("button", { name: "Confirm remove Favourite tools" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(
      screen.queryByRole("button", { name: "Confirm remove Favourite tools" })
    ).not.toBeInTheDocument();
  });
});
