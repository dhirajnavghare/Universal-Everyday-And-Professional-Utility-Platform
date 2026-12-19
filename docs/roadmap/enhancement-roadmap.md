# Enhancement Roadmap

**Last Updated:** 2026-12-19

## Phase A — Completed in This Cycle (P0 & P1)
- [x] **P0 · `OPP-01`**: Add `scroll-padding-top: 5rem` (`WCAG 2.2 AA 2.4.11 Focus Not Obscured`).
- [x] **P0 · `OPP-02`**: Upgrade `SearchBar` to full WAI-ARIA 1.2 Combobox (`useId`, `aria-activedescendant`, option IDs, `aria-live` count).
- [x] **P1 · `OPP-03`**: Add polite `aria-live` / `aria-atomic` announcements on highlighted `ResultStat` outputs.
- [x] **P1 · `OPP-04`**: Add typo-tolerant bounded fuzzy matching + optional frecency boosting to `searchTools()`.
- [x] **P1 · `OPP-05`**: Surface favourites & recents first in `⌘K` empty state, add `scrollIntoView`, row badges, `↵` hint, and 2-step `Escape`.
- [x] **P1 · `OPP-06`**: Upgrade `ToolLocalBar` across all 144 tools with 1-click **Copy link** and **Pin note** (linked directly to the synced/local notes scratchpad).
- [x] **P1 · `OPP-07`**: Add installable PWA Web App Manifest (`app/manifest.ts`) with app shortcuts.

## Phase B — Next High-Value Wave (P2)
- [ ] **`OPP-09` · Apply Synced Preferences as Smart Defaults**: Read `getUserPreferences()` inside GST, EMI, SIP, Budget, Profit Margin, Temperature, Length, and Date calculators to pre-select currency, GST slab, temperature/measurement unit, and date display format.
- [ ] **`OPP-08` · Shareable URL State & Calculation History**: Add reusable `useUrlState` and `useCalculationHistory` hooks (local-only, capped at 20 runs) starting with top calculators (EMI, SIP, Age, Working Days, GST, Profit Margin, Salary Increment).
- [ ] **`OPP-12` · Explicit `Vary: Accept` on `/` HTML**: Add lightweight middleware/proxy header guarantee so CDNs never mix cached HTML and Markdown representations of `/`.

## Phase C — Power-User & Performance Wave (P3)
- [ ] **`OPP-10` · Cross-Tool Output Chaining**: Add lightweight "Send output to…" links across compatible text/developer tools using transient `sessionStorage` or URL hash fragments (zero server transmission).
- [ ] **`OPP-11` · Web Worker Image & PDF Compression**: Offload heavy `<canvas>` downsampling and re-encoding to a dedicated Web Worker with cancel/progress reporting and large-file memory advisories.
- [ ] **Real-time `Cmd+K` Quick Actions**: Include direct action commands in `SearchDialog` (e.g., *"Open My Account"*, *"View Saved Notes"*, *"Export JSON Backup"* when signed in).

## Phase D — Future Research Backlog (P4)
- [ ] **`OPP-13` · Optional Offline App Shell Service Worker**: Cache static calculator chunks cleanly while strictly bypassing `/api/*`, `/account`, `/login`, and `/register`.
- [ ] **Periodic Dependency & Standards Review**: Re-audit `pdf-lib`, `pdfjs-dist`, `next`, `vitest`, WCAG updates, and MCP SEP-1649 spec revisions quarterly.
- [ ] **Optional Local WASM Modules**: Evaluate license-compatible WASM tools (e.g., PDF repair/optimization) only if total JS/WASM bundle budget and Hostinger static hosting constraints stay healthy.
