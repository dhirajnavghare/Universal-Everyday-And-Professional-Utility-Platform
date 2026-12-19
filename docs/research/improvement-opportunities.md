# Improvement Opportunities Matrix

**Date:** 2026-12-19

| ID | Area | Problem / Opportunity | Priority | User Benefit | Complexity | Status |
|---|---|---|---|---|---|---|
| OPP-01 | Accessibility (`WCAG 2.4.11`) | Sticky `h-16` header can obscure focused inputs/anchors on Tab or fragment navigation | **P0** | Keyboard users always see active focus clearly | Low | **Implementing now** |
| OPP-02 | Accessibility (Search Combobox) | `SearchBar` missing `aria-activedescendant`, unique IDs, option IDs, and `aria-live="polite"` result announcements | **P0** | Full WAI-ARIA 1.2 screen reader & keyboard support without duplicate IDs | Low | **Implementing now** |
| OPP-03 | Accessibility (`ResultStat`) | Primary dynamic calculation results don't announce updates politely to screen readers | **P1** | Blind/low-vision users hear live recalculated answers | Low | **Implementing now** |
| OPP-04 | Search Intelligence | Exact/token search misses typos (`calcultor`, `formater`) and ignores user's favourites/recents | **P1** | Raycast-like instant discovery even with typos; 1-keystroke access to frequent tools | Low-Med | **Implementing now** |
| OPP-05 | Search UX | `⌘K` empty state ignores personal favourites/recents; `Esc` doesn't follow 2-step clear-then-close; active option doesn't scroll into view | **P1** | Faster repeat workflows and predictable keyboard behavior | Low | **Implementing now** |
| OPP-06 | Tool Workbench (`ToolLocalBar`) | Tool pages only offer `Save favourite` | **P1** | Add 1-click **Copy link** + inline **Pin note** (saves directly into local/cloud-synced notes!) from every tool page | Low-Med | **Implementing now** |
| OPP-07 | Installability (PWA) | Missing `app/manifest.ts` prevents mobile/desktop home-screen installation and OS launcher shortcuts | **P1** | App-like launching with shortcuts to All Tools, Categories, and Account | Low | **Implementing now** |
| OPP-08 | Calculator UX | Shareable URL query-param state (`useUrlState`) and comparison history drawer on top calculators | **P2** | Send exact EMI/SIP/date scenarios via link; compare Option A vs Option B | Medium | Planned (Roadmap) |
| OPP-09 | Preferences Integration | Feed synced `UserPreferences` (`currency`, `gstRate`, `temperatureUnit`, `dateFormat`) into Finance/GST/Everyday calculators as smart defaults | **P2** | Signed-in preferences immediately pre-fill calculators without re-selecting | Medium | Planned (Roadmap) |
| OPP-10 | Cross-Tool Chaining | "Open result in…" quick actions linking compatible text/developer tools (e.g., JSON ↔ CSV, Text Cleanup → Diff/Word Counter) | **P3** | Eliminates manual copy-paste between sequential tools | Medium | Planned (Roadmap) |
| OPP-11 | PDF/Image Performance | Move canvas image resize/compression into Web Worker with progress bar and large-file memory advisories | **P3** | Keeps UI silky-smooth on multi-megabyte files | High | Planned (Roadmap) |
| OPP-12 | CDN Caching Hardening | Enforce `Vary: Accept` on HTML `/` responses via middleware/proxy so aggressive CDNs never cache HTML over Markdown responses | **P2** | Rock-solid Markdown vs HTML content negotiation behind Cloudflare/CDNs | Low | Planned (Roadmap) |
| OPP-13 | Optional Offline Shell | Minimal Service Worker precaching core static shell & manifest assets (no caching of `/api/auth/*` or `/api/user/*`!) | **P4** | Instant offline startup for calculators on spotty mobile networks | Medium | Future backlog |
