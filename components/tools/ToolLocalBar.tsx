"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import {
  STORAGE_SYNC_EVENT,
  getFavorites,
  isUsingAccountStorage,
  recordRecent,
  toggleFavorite,
} from "@/lib/utils/storage";

export function ToolLocalBar({ slug }: { slug: string }) {
  const [fav, setFav] = useState(false);

  useEffect(() => {
    recordRecent(slug);
    const syncFav = () => setFav(getFavorites().includes(slug));
    syncFav();
    window.addEventListener(STORAGE_SYNC_EVENT, syncFav);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, syncFav);
  }, [slug]);

  const onToggle = () => {
    const next = toggleFavorite(slug);
    setFav(next.includes(slug));
  };

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={fav}
      className={`no-print inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition cursor-pointer ${
        fav
          ? "border-amber-300 bg-amber-50 text-amber-900"
          : "border-[var(--border-strong)] bg-white text-[var(--fg-muted)] hover:border-[var(--accent)]"
      }`}
      title={
        isUsingAccountStorage()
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
  );
}
