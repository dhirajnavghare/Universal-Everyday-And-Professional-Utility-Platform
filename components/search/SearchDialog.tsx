"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { SearchBar } from "./SearchBar";

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const didNavigateRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeAndBlur = () => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      onClose();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        closeAndBlur();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      if (prevFocus && prevFocus.isConnected && !didNavigateRef.current) {
        prevFocus.focus();
      }
      didNavigateRef.current = false;
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onClose();
  };

  const handleNavigate = () => {
    didNavigateRef.current = true;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    document.body.style.overflow = "";
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-slate-900/50 px-4 pt-6 pb-8 sm:pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Global tool search"
      onClick={handleClose}
    >
      <div
        ref={panelRef}
        className="w-full max-w-2xl rounded-2xl bg-white p-4 shadow-2xl border border-[var(--border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-[var(--fg)]">Find a tool</span>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--fg-subtle)] hover:bg-[var(--surface-muted)] cursor-pointer"
            aria-label="Close search dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <SearchBar autoFocus onNavigate={handleNavigate} onEscapeEmpty={handleClose} />
        <p className="mt-3 text-xs text-[var(--fg-subtle)]">
          Use ↑/↓ to select, Enter to open, Esc to clear or close. Typos are matched automatically.
        </p>
      </div>
    </div>
  );
}
