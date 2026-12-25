"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Star, X } from "lucide-react";
import { CATEGORIES, type CategorySlug } from "@/lib/constants/site";
import { ALL_TOOLS, getPrimaryToolsByCategory, searchTools } from "@/lib/tools/registry";
import { STORAGE_SYNC_EVENT, getFavorites, getRecents } from "@/lib/utils/storage";
import { SearchBar } from "@/components/search/SearchBar";
import { ToolCard } from "@/components/tools/ToolCard";

type FilterValue = "all" | "favorites" | CategorySlug;
type SortValue = "default" | "az" | "category";

const CATEGORY_ORDER = new Map<string, number>(CATEGORIES.map((c, idx) => [c.slug, idx]));
const VALID_CATEGORIES = new Set<string>(CATEGORIES.map((c) => c.slug));
const VALID_SORTS = new Set<SortValue>(["default", "az", "category"]);

function parseFilter(raw?: string): FilterValue {
  if (!raw || raw === "all") return "all";
  if (raw === "favorites") return "favorites";
  if (VALID_CATEGORIES.has(raw)) return raw as CategorySlug;
  return "all";
}

function parseSort(raw?: string): SortValue {
  if (raw && VALID_SORTS.has(raw as SortValue)) return raw as SortValue;
  return "default";
}

function buildDirectoryUrl(query: string, filter: FilterValue, sort: SortValue): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (filter !== "all") params.set("cat", filter);
  if (sort !== "default") params.set("sort", sort);
  const qs = params.toString();
  return qs ? `/tools?${qs}` : "/tools";
}

export function ToolsDirectoryClient({
  initialQuery = "",
  initialCategory = "",
  initialSort = "",
}: {
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<FilterValue>(() => parseFilter(initialCategory));
  const [sort, setSort] = useState<SortValue>(() => parseSort(initialSort));
  const [searchResetKey, setSearchResetKey] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);

  const syncUrl = useCallback(
    (nextQuery: string, nextFilter: FilterValue, nextSort: SortValue, push: boolean) => {
      if (typeof window === "undefined") return;
      const target = buildDirectoryUrl(nextQuery, nextFilter, nextSort);
      const current = `${window.location.pathname}${window.location.search}`;
      if (current === target) return;
      if (push) {
        window.history.pushState(null, "", target);
      } else {
        window.history.replaceState(null, "", target);
      }
    },
    []
  );

  useEffect(() => {
    const syncStorage = () => {
      setFavorites(getFavorites());
      setRecents(getRecents());
    };
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const nextQ = (params.get("q") ?? "").trim();
      setQuery(nextQ);
      setFilter(parseFilter(params.get("cat") ?? undefined));
      setSort(parseSort(params.get("sort") ?? undefined));
      setSearchResetKey((k) => k + 1);
    };
    syncStorage();
    window.addEventListener(STORAGE_SYNC_EVENT, syncStorage);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener(STORAGE_SYNC_EVENT, syncStorage);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    syncUrl(nextQuery, filter, sort, false);
  };

  const handleFilterChange = (nextFilter: FilterValue) => {
    setFilter(nextFilter);
    syncUrl(query, nextFilter, sort, true);
  };

  const handleSortChange = (nextSort: SortValue) => {
    setSort(nextSort);
    syncUrl(query, filter, nextSort, true);
  };

  const favSet = useMemo(() => new Set(favorites), [favorites]);

  const filteredTools = useMemo(() => {
    const trimmed = query.trim();
    const base = trimmed
      ? searchTools(trimmed, ALL_TOOLS.length, { favoriteSlugs: favorites, recentSlugs: recents })
      : ALL_TOOLS;

    const byCategory =
      filter === "all"
        ? base
        : filter === "favorites"
          ? base.filter((t) => favSet.has(t.slug))
          : base.filter((t) => t.category === filter);

    if (sort === "az") {
      return [...byCategory].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === "category") {
      return [...byCategory].sort((a, b) => {
        const diff =
          (CATEGORY_ORDER.get(a.category) ?? 99) - (CATEGORY_ORDER.get(b.category) ?? 99);
        return diff !== 0 ? diff : a.name.localeCompare(b.name);
      });
    }
    return byCategory;
  }, [query, filter, sort, favorites, recents, favSet]);

  const activeCategoryName =
    filter === "all"
      ? null
      : filter === "favorites"
        ? "Saved favourites"
        : (CATEGORIES.find((c) => c.slug === filter)?.shortName ?? filter);

  const hasFilters = Boolean(query.trim()) || filter !== "all" || sort !== "default";

  const clearAll = () => {
    setQuery("");
    setFilter("all");
    setSort("default");
    setSearchResetKey((k) => k + 1);
    syncUrl("", "all", "default", true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex-1 max-w-2xl">
          <SearchBar
            key={searchResetKey}
            defaultQuery={query}
            onQueryChange={handleQueryChange}
            showResultsDropdown={false}
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="tools-sort" className="text-xs font-semibold text-[var(--fg-subtle)]">
            Sort
          </label>
          <select
            id="tools-sort"
            value={sort}
            onChange={(e) => handleSortChange(e.target.value as SortValue)}
            className="min-h-[44px] pr-8 text-base sm:text-sm"
          >
            <option value="default">Relevance / Default</option>
            <option value="az">Name (A–Z)</option>
            <option value="category">Category</option>
          </select>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter tools by category"
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          onClick={() => handleFilterChange("all")}
          aria-pressed={filter === "all"}
          className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 py-1 text-xs sm:text-[13px] font-medium transition cursor-pointer ${
            filter === "all"
              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
              : "border-[var(--border-strong)] bg-white text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          }`}
        >
          All <span className="gk-tabular text-[11px] opacity-85">({ALL_TOOLS.length})</span>
        </button>

        {(favorites.length > 0 || filter === "favorites") && (
          <button
            type="button"
            onClick={() => handleFilterChange("favorites")}
            aria-pressed={filter === "favorites"}
            className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 py-1 text-xs sm:text-[13px] font-medium transition cursor-pointer ${
              filter === "favorites"
                ? "border-amber-700 bg-amber-700 text-white"
                : "border-amber-300 bg-amber-50 text-amber-900 hover:border-amber-500"
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${filter === "favorites" ? "fill-white" : "fill-amber-500 text-amber-500"}`}
              aria-hidden="true"
            />
            Favourites{" "}
            <span className="gk-tabular text-[11px] opacity-90">({favorites.length})</span>
          </button>
        )}

        {CATEGORIES.map((c) => {
          const count = getPrimaryToolsByCategory(c.slug).length;
          const active = filter === c.slug;
          return (
            <button
              key={c.slug}
              type="button"
              onClick={() => handleFilterChange(c.slug)}
              aria-pressed={active}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 py-1 text-xs sm:text-[13px] font-medium transition cursor-pointer ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--border-strong)] bg-white text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              }`}
            >
              {c.shortName} <span className="gk-tabular text-[11px] opacity-80">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--fg-muted)]">
        <p aria-live="polite" aria-atomic="true">
          Showing <strong className="gk-tabular text-[var(--fg)]">{filteredTools.length}</strong>{" "}
          {filteredTools.length === 1 ? "tool" : "tools"}
          {activeCategoryName ? ` in ${activeCategoryName}` : ""}
          {query.trim() ? ` matching "${query.trim()}"` : ""}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>

      {filteredTools.length === 0 ? (
        <div className="gk-card p-8 text-center space-y-3">
          <p className="text-lg font-bold text-[var(--fg)]">No matching tools found</p>
          <p className="text-sm text-[var(--fg-muted)]">
            {filter === "favorites"
              ? "None of your saved favourites match this search. Try clearing the search box or viewing all tools."
              : "Try simpler everyday words (like “age”, “PDF”, “JSON”, or “budget”), or clear the active filter."}
          </p>
          <button type="button" onClick={clearAll} className="gk-btn-primary inline-flex">
            Show all {ALL_TOOLS.length} tools
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} showCategory />
          ))}
        </div>
      )}
    </div>
  );
}
