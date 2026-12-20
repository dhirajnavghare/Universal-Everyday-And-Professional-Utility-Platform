"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, CornerDownLeft, Search, Star, X } from "lucide-react";
import { POPULAR_TOOL_SLUGS, getCategoryBySlug } from "@/lib/constants/site";
import { ALL_TOOLS, getToolBySlug, searchTools } from "@/lib/tools/registry";
import { STORAGE_SYNC_EVENT, getFavorites, getRecents } from "@/lib/utils/storage";

const DEFAULT_PLACEHOLDER = `Search ${ALL_TOOLS.length} tools — e.g. "Calculate my age", "merge PDF", "format JSON"…`;

const EXAMPLE_QUERIES = [
  "Calculate my age",
  "Calculate profit margin",
  "Convert PDF to images",
  "Format JSON",
  "Calculate working days",
  "Calculate salary increment",
];

export function SearchBar({
  autoFocus = false,
  onNavigate,
  onEscapeEmpty,
  defaultQuery = "",
  onQueryChange,
  showResultsDropdown = true,
  placeholder = DEFAULT_PLACEHOLDER,
  large = false,
}: {
  autoFocus?: boolean;
  onNavigate?: () => void;
  onEscapeEmpty?: () => void;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  showResultsDropdown?: boolean;
  placeholder?: string;
  large?: boolean;
}) {
  const router = useRouter();
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const [query, setQuery] = useState(defaultQuery);
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const sync = () => {
      setFavorites(getFavorites());
      setRecents(getRecents());
    };
    sync();
    window.addEventListener(STORAGE_SYNC_EVENT, sync);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, sync);
  }, []);

  const favSet = useMemo(() => new Set(favorites), [favorites]);
  const recentSet = useMemo(() => new Set(recents), [recents]);

  const results = useMemo(() => {
    if (!query.trim()) {
      const orderedSlugs: string[] = [];
      for (const s of [...favorites, ...recents, ...POPULAR_TOOL_SLUGS]) {
        if (!orderedSlugs.includes(s)) orderedSlugs.push(s);
        if (orderedSlugs.length >= 8) break;
      }
      return orderedSlugs
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t));
    }
    return searchTools(query, 10, { favoriteSlugs: favorites, recentSlugs: recents });
  }, [query, favorites, recents]);

  const clampedIndex = results.length === 0 ? -1 : Math.min(activeIndex, results.length - 1);
  const activeOptionId = open && clampedIndex >= 0 ? `${baseId}-opt-${clampedIndex}` : undefined;

  useEffect(() => {
    if (!open || clampedIndex < 0) return;
    optionRefs.current[clampedIndex]?.scrollIntoView?.({ block: "nearest" });
  }, [open, clampedIndex]);

  const navigate = (slug: string) => {
    inputRef.current?.blur();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setOpen(false);
    onNavigate?.();
    router.push(`/tools/${slug}`);
  };

  const updateQuery = (next: string) => {
    setQuery(next);
    setActiveIndex(0);
    onQueryChange?.(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showResultsDropdown) {
      if (e.key === "Escape" && query.trim()) {
        e.preventDefault();
        updateQuery("");
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (results.length === 0 ? 0 : (i + 1) % results.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (results.length === 0 ? 0 : (i - 1 + results.length) % results.length));
    } else if (e.key === "Enter" && clampedIndex >= 0 && results[clampedIndex]) {
      e.preventDefault();
      navigate(results[clampedIndex].slug);
    } else if (e.key === "Escape") {
      if (query.trim()) {
        e.preventDefault();
        e.stopPropagation();
        updateQuery("");
      } else {
        setOpen(false);
        onEscapeEmpty?.();
      }
    }
  };

  const hasPersonalDefaults = !query.trim() && (favorites.length > 0 || recents.length > 0);
  const headingLabel = query.trim()
    ? `Results (${results.length})`
    : hasPersonalDefaults
      ? "Quick Jump — Favourites, Recents & Popular"
      : "Popular Tools";

  return (
    <div className="relative w-full">
      <div className="relative">
        <Search
          className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--fg-subtle)] ${
            large ? "h-5 w-5" : "h-4 w-4"
          }`}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          autoFocus={autoFocus}
          value={query}
          onFocus={() => {
            if (showResultsDropdown) setOpen(true);
          }}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          onChange={(e) => {
            updateQuery(e.target.value);
            if (showResultsDropdown) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Search free utility tools"
          role={showResultsDropdown ? "combobox" : "searchbox"}
          aria-expanded={showResultsDropdown ? open : undefined}
          aria-controls={showResultsDropdown ? listboxId : undefined}
          aria-autocomplete={showResultsDropdown ? "list" : undefined}
          aria-activedescendant={showResultsDropdown ? activeOptionId : undefined}
          className={`w-full rounded-2xl border border-[var(--border-strong)] bg-white pl-12 pr-12 shadow-sm transition focus:border-[var(--ring)] focus:ring-4 focus:ring-blue-500/15 ${
            large ? "min-h-[56px] text-base sm:text-lg" : "min-h-[48px] text-base"
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              updateQuery("");
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--fg-subtle)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)] cursor-pointer"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showResultsDropdown && (
        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {open
            ? results.length === 0
              ? `No tools found for ${query}`
              : `${results.length} ${results.length === 1 ? "tool" : "tools"} available`
            : ""}
        </div>
      )}

      {showResultsDropdown && open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Tool search results"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[65vh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-white p-2 shadow-xl"
        >
          <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
            {headingLabel}
          </p>

          {results.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm font-medium text-[var(--fg)]">
                No tools matched &ldquo;{query}&rdquo;.
              </p>
              <p className="mt-1 text-xs text-[var(--fg-muted)]">Try searching by task, like:</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {EXAMPLE_QUERIES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setQuery(ex);
                      setActiveIndex(0);
                    }}
                    className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)] cursor-pointer"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((tool, idx) => {
                const cat = getCategoryBySlug(tool.category);
                const active = idx === clampedIndex;
                const isFav = favSet.has(tool.slug);
                const isRecent = !isFav && recentSet.has(tool.slug);
                return (
                  <li
                    key={tool.slug}
                    id={`${baseId}-opt-${idx}`}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    role="option"
                    aria-selected={active}
                  >
                    <button
                      type="button"
                      tabIndex={-1}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        navigate(tool.slug);
                      }}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition cursor-pointer ${
                        active
                          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "hover:bg-[var(--surface-muted)]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-sm text-[var(--fg)]">
                            {tool.name}
                          </span>
                          {isFav && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              <Star
                                className="h-2.5 w-2.5 fill-amber-500 text-amber-500"
                                aria-hidden="true"
                              />
                              Favourite
                            </span>
                          )}
                          {isRecent && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-50 border border-sky-200 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800">
                              <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                              Recent
                            </span>
                          )}
                          {cat && (
                            <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--fg-subtle)]">
                              {cat.shortName}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-[var(--fg-muted)] mt-0.5">
                          {tool.shortDescription}
                        </p>
                      </div>
                      {active ? (
                        <CornerDownLeft
                          className="h-4 w-4 shrink-0 text-[var(--accent)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-[var(--fg-subtle)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
