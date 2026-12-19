"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { SearchBar } from "./SearchBar";

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 px-4 pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Global tool search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white p-4 shadow-2xl border border-[var(--border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-[var(--fg)]">Find a tool</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--fg-subtle)] hover:bg-[var(--surface-muted)] cursor-pointer"
            aria-label="Close search dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <SearchBar autoFocus onNavigate={onClose} onEscapeEmpty={onClose} />
        <p className="mt-3 text-xs text-[var(--fg-subtle)]">
          Use ↑/↓ to select, Enter to open, Esc to clear or close. Typos are matched automatically.
        </p>
      </div>
    </div>
  );
}
