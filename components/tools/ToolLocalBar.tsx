"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Link2, NotebookPen, Star, X } from "lucide-react";
import { MAX_NOTE_CONTENT_LENGTH, MAX_NOTE_TITLE_LENGTH } from "@/lib/auth/benefits";
import { getToolBySlug } from "@/lib/tools/registry";
import { copyToClipboard } from "@/lib/utils/format";
import {
  STORAGE_SYNC_EVENT,
  getFavorites,
  getSavedNotes,
  isUsingAccountStorage,
  recordRecent,
  saveSavedNote,
  toggleFavorite,
} from "@/lib/utils/storage";

export function ToolLocalBar({ slug }: { slug: string }) {
  const [fav, setFav] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [toolNotesCount, setToolNotesCount] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const toolName = getToolBySlug(slug)?.name ?? "Tool note";

  useEffect(() => {
    recordRecent(slug);
    const syncState = () => {
      setFav(getFavorites().includes(slug));
      setToolNotesCount(getSavedNotes().filter((n) => n.toolSlug === slug).length);
    };
    syncState();
    window.addEventListener(STORAGE_SYNC_EVENT, syncState);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, syncState);
  }, [slug]);

  useEffect(() => {
    if (!noteOpen) return;
    titleInputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNoteOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setNoteOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [noteOpen]);

  const onToggle = () => {
    const next = toggleFavorite(slug);
    setFav(next.includes(slug));
  };

  const onCopyLink = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (!url) return;
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  const onSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteContent.trim()) return;
    saveSavedNote({
      title: noteTitle.trim() || toolName,
      content: noteContent.trim(),
      toolSlug: slug,
    });
    setNoteTitle("");
    setNoteContent("");
    setNoteSaved(true);
    setTimeout(() => {
      setNoteSaved(false);
      setNoteOpen(false);
    }, 1200);
  };

  const synced = isUsingAccountStorage();

  return (
    <div ref={wrapRef} className="no-print relative flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={fav}
        className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition cursor-pointer ${
          fav
            ? "border-amber-300 bg-amber-50 text-amber-900"
            : "border-[var(--border-strong)] bg-white text-[var(--fg-muted)] hover:border-[var(--accent)]"
        }`}
        title={
          synced
            ? "Saved to your account"
            : "Saved locally in your browser — sign in optionally to sync across devices"
        }
      >
        <Star
          className={`h-3.5 w-3.5 ${fav ? "fill-amber-500 text-amber-500" : ""}`}
          aria-hidden="true"
        />
        {fav ? "Saved to favourites" : "Save favourite"}
      </button>

      <button
        type="button"
        onClick={() => void onCopyLink()}
        aria-live="polite"
        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-3.5 text-xs font-semibold text-[var(--fg-muted)] transition hover:border-[var(--accent)] cursor-pointer"
        title="Copy direct link to this tool"
      >
        {copiedLink ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            Link copied
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            Copy link
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => setNoteOpen((o) => !o)}
        aria-expanded={noteOpen}
        className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition cursor-pointer ${
          noteOpen
            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
            : "border-[var(--border-strong)] bg-white text-[var(--fg-muted)] hover:border-[var(--accent)]"
        }`}
        title={synced ? "Save a quick note synced to your account" : "Save a quick note locally"}
      >
        <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
        Pin note{toolNotesCount > 0 ? ` (${toolNotesCount})` : ""}
      </button>

      {noteOpen && (
        <form
          onSubmit={onSaveNote}
          aria-label={`Pin a quick note for ${toolName}`}
          className="absolute left-0 sm:left-auto sm:right-0 top-[calc(100%+8px)] z-30 w-[min(92vw,320px)] rounded-2xl border border-[var(--border-strong)] bg-white p-4 shadow-xl space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--fg)]">Quick note ({toolName})</span>
            <button
              type="button"
              onClick={() => setNoteOpen(false)}
              aria-label="Close note form"
              className="rounded-lg p-1 text-[var(--fg-subtle)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <input
            ref={titleInputRef}
            type="text"
            maxLength={MAX_NOTE_TITLE_LENGTH}
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            placeholder={toolName}
            aria-label="Quick note title"
            className="w-full text-base sm:text-sm"
          />
          <textarea
            rows={3}
            maxLength={MAX_NOTE_CONTENT_LENGTH}
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            placeholder="Paste a result or reminder to keep handy…"
            aria-label="Quick note content"
            className="w-full text-base sm:text-sm"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--fg-subtle)]">
              {noteSaved ? (
                <span className="font-semibold text-emerald-700">Saved!</span>
              ) : synced ? (
                <Link
                  href="/account#saved-notes-heading"
                  className="text-[var(--accent)] hover:underline"
                >
                  View notes
                </Link>
              ) : (
                <Link href="/register" className="text-[var(--accent)] hover:underline">
                  Sync across devices
                </Link>
              )}
            </span>
            <button type="submit" className="gk-btn-primary min-h-[38px] px-3 py-1.5 text-xs">
              Save note
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
