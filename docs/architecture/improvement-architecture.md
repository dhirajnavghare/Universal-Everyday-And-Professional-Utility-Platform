# Improvement Architecture

**Date:** 2026-12-19  
**Architectural Principle:** Evolve cleanly within the existing Next.js `16.5.3` App Router + zero-extra-infrastructure Hostinger shared hosting architecture. Avoid new npm dependencies wherever standard Web APIs and concise TypeScript cover the need.

---

## 1. Typo-Tolerant, Frecency-Aware Search Engine (`lib/tools/registry.ts`)

### Current Design
`searchTools(query, limit)` splits on punctuation, filters stop words, and accumulates exact/substring weights across `name`, `keywords`, `slug`, `shortDescription`, and `category`.

### Enhanced Design
Add a lightweight, zero-dependency, deterministic fuzzy + frecency layer right in `lib/tools/registry.ts`:
- **Bounded Levenshtein distance helper** (`editDistanceWithin(a, b, maxDist)` with early row pruning): matches single-edit typos on short tokens (length 4–6) and up to 2-edit typos on longer tokens (length ≥ 7) against individual words in tool `name` and `keywords`.
- **Subsequence shorthand check**: optional small bonus for short initialisms/subsequences? Kept conservative so irrelevant matches never pollute top results.
- **Optional `boostSlugs` parameter** (`searchTools(query, limit, options?: { favoriteSlugs?: string[]; recentSlugs?: string[] })`):
  - Exact/prefix/keyword relevance still dominates so unrelated favourites never hijack an exact query.
  - Favourites receive `+14`, recents receive `+8` (small tie-breaker / frecency nudge).
- **Backward compatible:** existing callers `searchTools(query, limit)` require zero changes.
- **Complexity:** 144 tools × ~8 tokens per tool = ~1,150 small comparisons → < 1 ms in browser & Node.

---

## 2. WAI-ARIA 1.2 Combobox Search (`components/search/SearchBar.tsx`, `SearchDialog.tsx`)

- **Unique IDs via `useId()`:** Prevents duplicate `id="gk-search-listbox"` collisions when homepage hero `SearchBar` and modal `SearchDialog` coexist in the DOM.
- **Virtual focus:** Keep DOM focus in `<input role="combobox">` and expose `aria-activedescendant={activeOptionId}`.
- **Live result announcement:** Screen-reader-only `<div role="status" aria-live="polite" aria-atomic="true">` announces `"Showing N results"` or `"No matching tools found"`.
- **Frecency default list:** When query is empty, assemble **Favourites → Recents → Popular Tools** (deduplicated, up to 8 items) with clear section badges (`Favourite`, `Recent`, category).
- **Keyboard ergonomics:**
  - `ArrowDown` / `ArrowUp` wraps smoothly or clamps cleanly and calls `scrollIntoView({ block: "nearest" })`.
  - `Escape`: clears non-empty query first; when query is already empty, closes dropdown/dialog.
  - Trailing `↵` hint on the active option row.
  - Optional `SearchDialog` respects 2-step `Escape` so pressing `Esc` with text clears text instead of unexpectedly dismissing the whole modal.

---

## 3. Unified Tool Workbench Bar (`components/tools/ToolLocalBar.tsx`)

Expand `ToolLocalBar` from a single favourite toggle into a compact, accessible action bar across **all 144 tools** with zero per-tool boilerplate:
1. **Save favourite** (existing synced/local toggle).
2. **Copy link** (uses `copyToClipboard(window.location.href)` with instant `aria-live="polite"` feedback).
3. **Pin note** (lightweight inline popover/form to save a quick note/result pre-tagged with `toolSlug={slug}` directly into `saveSavedNote()` — automatically stored in `localStorage` for guests and synced to MySQL across devices for signed-in users!).

---

## 4. WCAG 2.2 AA Enhancements (`app/globals.css`, `components/tools/ActionButtons.tsx`)

- Add `scroll-padding-top: 5rem;` on `html` to satisfy **WCAG 2.2 AA `2.4.11 Focus Not Obscured`** against the `4rem` sticky `SiteHeader`.
- Add `aria-live="polite"` and `aria-atomic="true"` on `ResultStat` when `highlight={true}` so screen readers announce primary reactive calculation updates without spamming secondary stats.

---

## 5. Installable Web App Manifest (`app/manifest.ts`)

Use Next.js native `MetadataRoute.Manifest`:
- `name`: `"Free Utility Tools"`
- `short_name`: `"Utility Tools"`
- `display`: `"standalone"`
- `start_url`: `"/"`
- `theme_color`: `"#0f4c81"` / `background_color`: `"#f8fafc"`
- `icons`: existing `/icon.svg` and `/apple-icon`
- `shortcuts`: **All Tools** (`/tools`), **Categories** (`/categories`), **My Account** (`/account`)

*(Note: No Service Worker added yet — keeps auth/API caching risk at zero while immediately enabling home-screen installation and OS shortcuts.)*

---

## 6. Security & Privacy Verification
- Zero new third-party dependencies or external network calls.
- All note creation in `ToolLocalBar` runs through the existing bounded/validated `saveSavedNote()` (`MAX_NOTE_TITLE_LENGTH = 80`, `MAX_NOTE_CONTENT_LENGTH = 2000`, `MAX_SAVED_NOTES = 100`) and existing authenticated `PUT /api/user/data` sync.
- `app/manifest.ts` exposes only public metadata (`no PII`).
