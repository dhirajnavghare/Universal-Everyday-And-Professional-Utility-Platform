# Application Audit — Complete Inventory

**Application:** Free Utility Tools (`https://dhiraj.app`)  
**Repository:** `Universal-Everyday-And-Professional-Utility-Platform`  
**Audit Date:** 2026-12-19  
**Stack:** Next.js `16.5.3` (App Router, webpack production build), React `19.3.1`, TypeScript strict mode, Tailwind CSS, Zod, Vitest `5.1.2`, Playwright, `mysql2`, `nodemailer` (SMTP password reset only), `AGPL-3.0-only`.  
**Hosting Target:** Hostinger Premium Web Hosting (Node.js `24.x` runtime, `npm run build` / `npm run start`, `.next` output dir).

---

## 1. Platform Footprint Summary

| Layer | Count | Notes |
|---|---:|---|
| Registered tools | **144** | Across 9 categories (20 higher-risk tools previously pruned for legal/compliance safety) |
| Category definitions | **9** | Everyday (25), Productivity (24), Developer (26), Education (17), Finance (9), Documents (16), Writing (9), Lifestyle (9), Business (9) |
| Profession hubs | **6** | Developers, Employees, Teachers & Students, Accountants/Finance, etc. |
| Feature UI modules | **13** | Client-side interactive tool suites under `features/` |
| Shared calculation engines | **6** | `developer.ts`, `education.ts`, `everyday.ts`, `finance.ts`, `productivity.ts`, `text-lifestyle.ts` |
| Shared UI components | **15** | Layout, search, auth, home shortcuts, tool shell/actions |
| API route handlers | **14** | Auth (9), User Data (2), Health (1), Markdown (1), Read-only MCP (1) |
| Static / SSG routes built | **184** | Prerendered static pages + dynamic auth/MCP/health endpoints |
| Database tables (optional MySQL) | **4** | `users`, `sessions`, `password_reset_tokens`, `user_data` (created lazily on first DB query) |

---

## 2. Subsystem-by-Subsystem Audit

### A. Tool Catalog & Search (`lib/tools/registry.ts`, `components/search/`)
- **What it does:** Indexes all 144 tools with weighted token scoring across name, keywords, slug, description, and categories; powers homepage search, `/tools`, and `Cmd/Ctrl+K` / `/` global search dialog.
- **Limitations found:**
  1. **No typo tolerance / fuzzy matching:** Queries like `calcultor`, `formater`, or `passwrd` drop results sharply because scoring uses exact `.includes()`.
  2. **No frecency / personalization in empty state:** Opening `⌘K` always shows static `POPULAR_TOOL_SLUGS` instead of prioritizing the visitor's saved favourites and recently used tools.
  3. **WAI-ARIA 1.2 Combobox gaps:** `SearchBar.tsx` lacked `aria-activedescendant`, per-option DOM IDs, and an `aria-live="polite"` result count announcement; hardcoded `id="gk-search-listbox"` collides when homepage `SearchBar` and `SearchDialog` are both mounted.
  4. **No keyboard-scroll-into-view** when arrowing through long result lists, and `Escape` always clears query even if a user wanted a 2-step close.
- **Security/Performance:** Pure client-side array scan (144 items = sub-millisecond). Zero external search service or telemetry.

### B. Tool Workspace Shell (`components/tools/ToolShell.tsx`, `ToolLocalBar.tsx`, `ActionButtons.tsx`)
- **What it does:** Renders breadcrumbs, JSON-LD (`BreadcrumbList`, `FAQPage`), disclaimers, privacy note, interactive workspace, and `Save favourite` toggle (which also records recents).
- **Limitations found:**
  1. **`ToolLocalBar.tsx` only has a single button (`Save favourite`)**: users lack 1-click **Copy tool link** and 1-click **Quick pin note** directly from any tool page into their synced/local scratchpad.
  2. **`ResultStat` in `ActionButtons.tsx`**: primary highlighted results do not declare `aria-live="polite"` / `aria-atomic="true"` for screen reader announcements during reactive calculations.
  3. **No shareable URL state / history drawer** yet across multi-input calculators (tracked as P2/P3 architecture evolution).

### C. Global Layout, PWA & Accessibility (`app/layout.tsx`, `app/globals.css`, `SiteHeader.tsx`)
- **What it does:** Responsive sticky header (`h-16`), skip link, reduced-motion media query, print stylesheet, `:focus-visible` outlines, and `@layer base` form rules.
- **Limitations found:**
  1. **Missing `app/manifest.ts` (Web App Manifest):** App is not installable as a PWA on mobile/desktop and lacks launcher shortcuts.
  2. **Missing `scroll-padding-top` (WCAG 2.2 AA `2.4.11 Focus Not Obscured`):** Because `SiteHeader` is `sticky top-0 h-16`, keyboard focus or anchor jumps can land behind the sticky header.
  3. **Custom `Vary: Accept` header quirk on `/`:** On default HTML requests to `/`, Next.js replaces custom `Vary: Accept` with `rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch`. Documented for optional CDN hardening via middleware/proxy.

### D. Optional Accounts, Sync & Privacy (`lib/auth/`, `app/api/auth/`, `app/api/user/data/`, `components/auth/`)
- **What it does:** Guests use `localStorage` seamlessly. Signed-in users sync favourites, recents, saved notes (up to 100), preferences, planners, checklists, timetables, habits, expenses, priority matrix, and inventory to Hostinger MySQL (with `.auth-data` file fallback for dev/tests). Hostinger SMTP is strictly reserved for single-use 30-min password reset emails.
- **Strengths:** `scrypt` password hashing, SHA-256 hashed session/reset tokens, `HttpOnly`/`SameSite=Lax` cookies, CSRF `verifySameOrigin`, rate limiting, `safeErrorMeta` PII-free logging, inline profile rename, sign-out-all-devices, 1-click JSON backup/restore, item-level `DELETE /api/user/data?key=...`, and permanent account deletion.
- **Opportunities:** Surface saved preferences (currency, GST rate, temperature/unit system, date format) automatically as smart defaults inside finance/everyday/GST calculators (P2).

### E. Document, PDF & Image Utilities (`features/documents/PdfAndImageTools.tsx`)
- **What it does:** Client-side PDF merge, split, compress, rotate, extract, image-to-PDF, PDF-to-image (`pdf-lib`, self-hosted `pdfjs-dist@6.5.438` worker), image resize/crop/compress/convert, and text utilities.
- **Strengths:** Zero server uploads, local worker bundle (avoids the runtime CDN trap), linear `stripHtmlTags()` and pure-JS `validateXmlStructure()`.
- **Opportunities:** Expand Web Worker offloading for heavy canvas image downsampling/compression, surface estimated memory/file-size guidance before processing large multi-page PDFs (P3), and consider future optional WASM engines (only with license & bundle-budget verification).

### F. Agent Readiness & SEO (`lib/agent/content.ts`, `app/llms.txt/`, `app/.well-known/`, `app/api/mcp/`, `app/robots.txt/`)
- **What it does:** Full live support for SEP-1649 MCP Server Card, read-only JSON-RPC 2.0 MCP endpoint (`search_tools`, `list_categories`, `get_tool_details`), `/llms.txt`, Markdown content negotiation (`Accept: text/markdown`), RFC 8288 `Link` headers, `Content-Signal` directive, and 4-node homepage JSON-LD `@graph` (`Organization`, `WebSite`, `CollectionPage`, `FAQPage`).
- **Status:** Verified live HTTP 200 on `https://dhiraj.app` (PR #26).

### G. Security, Dependencies & CI/CD
- **Dependencies:** `npm audit` previously confirmed **0 vulnerabilities** across 554 packages.
- **Quality gates:** `scripts/check-config.mjs`, `tsc --noEmit`, `eslint`, `prettier --check .`, `vitest run --coverage` (90/85/90/90 thresholds), `next build --webpack`, `scripts/check-bundle-budget.mjs` (3.8 MB total / 750 kB largest chunk).
- **CI:** `.github/workflows/ci.yml` (`permissions: contents: read`), Gitleaks, CodeQL Default Setup, Playwright E2E + axe-core.
