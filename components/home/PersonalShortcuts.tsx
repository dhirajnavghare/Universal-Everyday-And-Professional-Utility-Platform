"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Star } from "lucide-react";
import {
  STORAGE_SYNC_EVENT,
  getFavorites,
  getRecents,
  isUsingAccountStorage,
} from "@/lib/utils/storage";
import { getToolBySlug, type ToolDefinition } from "@/lib/tools/registry";

export function PersonalShortcuts() {
  const [favorites, setFavorites] = useState<ToolDefinition[]>([]);
  const [recents, setRecents] = useState<ToolDefinition[]>([]);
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
      setSynced(isUsingAccountStorage());
    };
    load();
    window.addEventListener(STORAGE_SYNC_EVENT, load);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, load);
  }, []);

  if (favorites.length === 0 && recents.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6" aria-label="Your local shortcuts">
      <div className="gk-card p-5 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-bold text-[var(--fg)]">Your saved shortcuts</h2>
          <span className="text-xs text-[var(--fg-subtle)]">
            {synced ? "Synced to your account" : "Stored locally on this device"}
          </span>
        </div>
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
              <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Recently used
              </p>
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
      </div>
    </section>
  );
}
