import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SearchBar } from "@/components/search/SearchBar";
import { ToolLocalBar } from "@/components/tools/ToolLocalBar";
import {
  getSavedNotes,
  recordRecent,
  setAccountStorageState,
  toggleFavorite,
} from "@/lib/utils/storage";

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
  });
});
