"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_STORAGE_KEY = "fut_theme_v1";
const THEME_EVENT = "fut-theme-change";

function readIsDark(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "dark") return true;
    if (raw === "light") return false;
  } catch {
    // ignore storage restrictions
  }
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function subscribeTheme(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore<boolean>(subscribeTheme, readIsDark, () => false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    if (typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === "dark" || stored === "light") return;
      } catch {
        // follow OS preference when storage is blocked
      }
      document.documentElement.classList.toggle("dark", mql.matches);
      window.dispatchEvent(new Event(THEME_EVENT));
    };
    mql.addEventListener?.("change", onChange);
    return () => mql.removeEventListener?.("change", onChange);
  }, [isDark]);

  const toggle = () => {
    const nextDark = !document.documentElement.classList.contains("dark");
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextDark ? "dark" : "light");
    } catch {
      // ignore storage restrictions
    }
    document.documentElement.classList.toggle("dark", nextDark);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-white text-[var(--fg-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:w-10 cursor-pointer"
    >
      <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
      <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
    </button>
  );
}
