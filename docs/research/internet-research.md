# Deep Internet Research & Standards Log

**Research Date:** 2026-12-19  
**Scope:** Browser-first utility platforms, client-side PDF processing, calculator UX patterns, command palette / WAI-ARIA combobox accessibility, and WCAG 2.2 AA compliance.

---

## 1. Open-Source & Browser-First Utility Platforms

### Key Findings
- Developer and everyday users increasingly prefer **local-first, zero-telemetry web tools** over fragmented ad-heavy converter sites to avoid leaking tokens, JWTs, code, or documents to third-party servers.
- Leading platforms converge on three UX models:
  1. **Catalog/Grid Workbench (`IT-Tools`)**: Fast single-purpose cards for everyday dev/web helpers.
  2. **Pipeline/Recipe Chaining (`CyberChef`)**: Composable sequential data transforms (e.g., Hex → Gunzip → Base64).
  3. **Unified Multi-Domain Workbench (`OmniTools` / `DevOmniTools`)**: Combines developer utilities with local media/PDF/CSV processing, PWA installability, and clean categorized search.

### Sources Consulted (2026-12-19)
- DevOmniTools overview & local-first architecture: `https://devomnitools.com/`
- OmniTools platform: `https://omnitools.app/`
- ToolBit comparison (`IT-Tools` vs `CyberChef`): `https://toolbit.app/`
- LibHunt `IT-Tools` ecosystem: `https://www.libhunt.com/`
- Hacker News self-hosted IT-Tools discussion: `https://news.ycombinator.com/`
- CyberChef standalone offline architecture (referenced via ToolBit & web search summaries)

---

## 2. Client-Side Browser PDF & Document Processing

### Key Findings
- **Architectural shift:** Server-side self-hosted apps like **Stirling-PDF** (Java/PDFBox, Ghostscript, OCRmyPDF) deliver deep enterprise power but still transmit files to a server process. Pure client-side platforms like **BentoPDF** run parsing, merging, splitting, and WASM-compiled operations strictly inside browser RAM with zero network payload egress.
- **Core JS libraries:** `pdfjs-dist` (Mozilla PDF.js) excels at parsing/rendering onto `<canvas>`/`SVG`; `pdf-lib` excels at structural modification, merging, splitting, rotating, and font embedding.
- **Critical security pitfall ("CDN Trap"):** Fetching PDF worker scripts or WASM binaries dynamically from public CDNs undermines air-gapped/privacy guarantees. **Our app already self-hosts `public/pdf.worker.min.mjs`.**
- **Memory & thread best practices:** Run expensive parsing/re-encoding in Web Workers to avoid freezing the main UI thread; destroy PDF document instances, clear typed arrays, and call `URL.revokeObjectURL()` promptly.

### Sources Consulted (2026-12-19)
- Stirling-PDF official site: `https://www.stirlingpdf.com/`
- BentoPDF GitHub repository: `https://github.com/` (search result for `BentoPDF`)
- PrivacyFirst Tools client-side PDF best practices: `https://privacyfirst.tools/`
- Reddit r/selfhosted / privacy PDF discussion (browser RAM vs server upload trade-offs)

---

## 3. Calculator & Interactive Tool UX Best Practices

### Key Findings
- **Reactive live results** (as used by Omni Calculator) dramatically outperform submit-button forms by enabling instant "what-if" exploration.
- **Shareable URL state** (`history.replaceState` query params) enables bookmarking and sending exact scenarios to colleagues/family without backend storage.
- **Transparent math & breakdowns** (as used by CalculatorSoup) build trust through plain-language formulas, principal-vs-interest breakdowns, and inline validation guardrails instead of black-box answers.
- **Session calculation history** lets users compare Option A vs Option B without writing numbers down manually.
- **Mobile polish:** Proper `inputmode="decimal"` / `"numeric"`, realistic default inputs (no blank error states on load), and `aria-live="polite"` announcements for dynamic outputs.

### Sources Consulted (2026-12-19)
- Calnovix calculator UX guide: `https://calnovix.com/`
- Focos interactive calculator analysis: `https://focos.io/`
- UI Design Tips range/input guidelines: `https://uidesign.tips/`

---

## 4. Command Palette (`⌘K`) & WAI-ARIA 1.2 Combobox Accessibility

### Key Findings
- **Empty/default state:** Best-in-class palettes (**Raycast**, **Linear**) never show a blank popup or purely static list — they surface **Favourites & Recents (frecency)** first so frequent tools are 1 keystroke away.
- **Fuzzy / typo-tolerant matching:** Users routinely mistype (`calcultor`, `formater`, `expenese`). Combining token scoring with lightweight Levenshtein/subsequence tolerance keeps navigation effortless without pulling heavy dependencies.
- **WAI-ARIA 1.2 Combobox pattern:** Focus must stay inside the `<input>` while virtual selection moves via `aria-activedescendant="<option-id>"`, `role="listbox"` / `role="option"`, `aria-selected`, and an off-screen `aria-live="polite"` count announcement (e.g., *"4 tools found"*).
- **2-step Escape handling:** If text is entered, first `Esc` clears query; second `Esc` closes the palette.
- **Row affordances:** Leading category context, concise description/category pill, and trailing `↵` shortcut indicator.

### Sources Consulted (2026-12-19)
- W3C WAI-ARIA APG Combobox Pattern: `https://www.w3.org/WAI/ARIA/apg/patterns/combobox/`
- MDN ARIA `combobox` role: `https://developer.mozilla.org/`
- Accessibility.build `aria-activedescendant` guide: `https://accessibility.build/`
- SetProduct command palette UX patterns: `https://setproduct.com/`

---

## 5. WCAG 2.2 Level AA for Interactive Web Tools

### Key Findings
- **`2.5.8 Target Size (Minimum)` (AA):** Interactive controls must be at least 24×24 CSS px (or spaced to an equivalent target offset); 44×44 px remains best practice for touch devices.
- **`2.4.11 Focus Not Obscured (Minimum)` (AA):** Focused elements must not be completely hidden behind sticky headers or footers. CSS `scroll-padding-top` matching sticky header height (`5rem` for our `4rem` header + breathing room) prevents obscured focus on keyboard Tab and fragment jumps.
- **Dynamic result regions:** Wrap reactive outputs in `aria-live="polite"` with `aria-atomic="true"`; reserve `aria-live="assertive"` solely for urgent validation errors.
- **Reduced motion:** Honor `prefers-reduced-motion: reduce` (already present in `app/globals.css`).

### Sources Consulted (2026-12-19)
- W3C WCAG 2.2 Understanding documents: `https://www.w3.org/WAI/WCAG22/Understanding/`
- A11y Examples (`2.4.11 Focus Not Obscured`): `https://a11y-examples.com/`
- Deesu WCAG 2.2 Target Size reference: `https://deesu.org/`

---

## Notes on Research Limitations
- Research relied on publicly indexed search results retrieved on 2026-12-19. One query (`Next.js App Router manifest.ts` official docs) returned an empty search summary; `app/manifest.ts` implementation follows Next.js `MetadataRoute.Manifest` built-in TypeScript types directly verified via `tsc --noEmit` in this repository.
- No unverified claims or fabricated metrics are included.
