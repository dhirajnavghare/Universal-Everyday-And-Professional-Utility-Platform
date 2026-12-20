"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Cloud, Download, NotebookPen, Star } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { downloadTextFile } from "@/lib/utils/format";
import {
  STORAGE_SYNC_EVENT,
  clearRecents,
  collectLocalSyncItems,
  getFavorites,
  getRecents,
  getSavedNotes,
  isUsingAccountStorage,
} from "@/lib/utils/storage";
import { getToolBySlug, type ToolDefinition } from "@/lib/tools/registry";

export function PersonalShortcuts() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<ToolDefinition[]>([]);
  const [recents, setRecents] = useState<ToolDefinition[]>([]);
  const [notesCount, setNotesCount] = useState(0);
  const [localItemCount, setLocalItemCount] = useState(0);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    const load = () => {
      setFavorites(
        getFavorites()
          .map((s) => getToolBySlug(s))
          .filter((t): t is ToolDefinition => Boolean(t))
          .slice(0, 6)
      );
      setRecents(
        getRecents()
          .map((s) => getToolBySlug(s))
          .filter((t): t is ToolDefinition => Boolean(t))
          .slice(0, 6)
      );
      setNotesCount(getSavedNotes().length);
      setLocalItemCount(Object.keys(collectLocalSyncItems()).length);
      setSynced(isUsingAccountStorage());
    };
    load();
    window.addEventListener(STORAGE_SYNC_EVENT, load);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, load);
  }, []);

  const exportLocalBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      schemaVersion: 1,
      items: collectLocalSyncItems(),
    };
    downloadTextFile(
      `free-utility-tools-local-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      "application/json"
    );
  };

  if (!user && favorites.length === 0 && recents.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6" aria-label="Your saved shortcuts">
      <div className="gk-card p-5 bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-[var(--fg)]">
              {user?.name ? `Welcome back, ${user.name}` : "Your saved shortcuts"}
            </h2>
            {synced && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                <Cloud className="h-3 w-3" aria-hidden="true" />
                Cloud synced
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {user ? (
              <>
                {notesCount > 0 && (
                  <Link
                    href="/account#saved-notes-heading"
                    className="inline-flex items-center gap-1 font-medium text-[var(--fg-muted)] hover:text-[var(--accent)]"
                  >
                    <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                    {notesCount} {notesCount === 1 ? "note" : "notes"}
                  </Link>
                )}
                <Link
                  href="/account"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                >
                  Open dashboard
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <span className="text-[var(--fg-subtle)]">
                Stored locally on this device ·{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[var(--accent)] hover:underline"
                >
                  Sync across devices
                </Link>
              </span>
            )}
          </div>
        </div>

        {(favorites.length > 0 || recents.length > 0) && (
          <div className="grid gap-6 md:grid-cols-2">
            {favorites.length > 0 && (
              <div>
                <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-800">
                  <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                  Saved favourites
                </p>
                <div className="flex flex-wrap gap-2">
                  {favorites.map((t) => (
                    <Link
                      key={t.slug}
                      href={`/tools/${t.slug}`}
                      className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 py-1.5 text-sm font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {t.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {recents.length > 0 && (
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Recently used
                  </p>
                  <button
                    type="button"
                    onClick={clearRecents}
                    className="text-xs font-medium text-[var(--fg-subtle)] hover:text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    Clear recent
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recents.map((t) => (
                    <Link
                      key={t.slug}
                      href={`/tools/${t.slug}`}
                      className="rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-sm font-medium text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {t.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {!user && localItemCount >= 2 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs text-sky-950">
            <span>
              You have <strong className="gk-tabular">{localItemCount} saved items</strong> stored
              only in this browser. Clearing browser data removes them unless you download a backup
              or sync.
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={exportLocalBackup}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-white px-2.5 py-1 font-semibold text-sky-900 hover:border-[var(--accent)] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download backup
              </button>
              <Link href="/register" className="font-semibold text-[var(--accent)] hover:underline">
                Sync free →
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
