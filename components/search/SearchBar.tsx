"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { POPULAR_TOOL_SLUGS, getCategoryBySlug } from "@/lib/constants/site";
import { getToolBySlug, searchTools } from "@/lib/tools/registry";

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
  placeholder = 'Search 140+ tools — e.g. "Calculate my age", "merge PDF", "format JSON"…',
  large = false,
}: {
  autoFocus?: boolean;
  onNavigate?: () => void;
  placeholder?: string;
  large?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    if (!query.trim()) {
      return POPULAR_TOOL_SLUGS.slice(0, 8)
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t));
    }
    return searchTools(query, 10);
  }, [query]);

  const navigate = (slug: string) => {
    setOpen(false);
    onNavigate?.();
    router.push(`/tools/${slug}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      navigate(results[activeIndex]!.slug);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  };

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
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Search free utility tools"
          role="combobox"
          aria-expanded={open}
          aria-controls="gk-search-listbox"
          aria-autocomplete="list"
          className={`w-full rounded-2xl border border-[var(--border-strong)] bg-white pl-12 pr-12 shadow-sm transition focus:border-[var(--ring)] focus:ring-4 focus:ring-blue-500/15 ${
            large ? "min-h-[56px] text-base sm:text-lg" : "min-h-[48px] text-sm sm:text-base"
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--fg-subtle)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)] cursor-pointer"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && (
        <div
          id="gk-search-listbox"
          role="listbox"
          aria-label="Tool search results"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[65vh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-white p-2 shadow-xl"
        >
          <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
            {query.trim() ? `Results (${results.length})` : "Popular Tools"}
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
                const active = idx === activeIndex;
                return (
                  <li key={tool.slug} role="option" aria-selected={active}>
                    <button
                      type="button"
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
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-[var(--fg)]">
                            {tool.name}
                          </span>
                          {cat && (
                            <span className="hidden shrink-0 rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--fg-subtle)] sm:inline">
                              {cat.shortName}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-[var(--fg-muted)]">
                          {tool.shortDescription}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-[var(--fg-subtle)]"
                        aria-hidden="true"
                      />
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
