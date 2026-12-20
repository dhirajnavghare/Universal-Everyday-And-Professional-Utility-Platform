# Free Utility Tools — Test Strategy

## 1. Philosophy

Testing is continuous and mandatory across every development step — never postponed to the end.

Every feature follows this cycle:
1. Understand requirements.
2. Inspect existing implementation.
3. Identify valid, invalid, empty, boundary, security, and accessibility scenarios.
4. Implement the smallest logical unit.
5. Run automated unit, component, integration, and static checks.
6. Run browser-based E2E, responsive, and accessibility checks.
7. Record and fix discovered defects in `docs/BUG_TRACKER.md`.
8. Rerun affected tests and regression suite.
9. Update `docs/TEST_COVERAGE_MATRIX.md` and `docs/RELEASE_TEST_REPORT.md`.

## 2. Test Pyramid & Toolchain

| Layer | Tooling | Environment | Location |
| --- | --- | --- | --- |
| Static Checks | TypeScript strict (`tsc --noEmit`), ESLint, Prettier, `scripts/check-config.mjs` | Node 24 / CI | Repository root |
| Unit Tests | Vitest + `@vitest/coverage-v8` | Node | `tests/unit/**/*.test.ts` |
| Integration Tests | Vitest (registry, renderer mapping, search, API handler, security helpers) | Node | `tests/integration/**/*.test.ts` |
| Component Tests | Vitest + React Testing Library + `jsdom` + `user-event` | jsdom | `tests/components/**/*.test.tsx` |
| End-to-End & Responsive | Playwright (Desktop Chrome, Mobile Pixel 7, 8 viewports: 320–1920px) | Headless Browser | `tests/e2e/journeys.spec.ts`, `tests/e2e/responsive.spec.ts`, `tests/e2e/auth.spec.ts` |
| File Processing & Security E2E | Playwright + real generated PDF bytes, invalid files, XSS payloads, CSP headers | Headless Browser | `tests/e2e/file-and-security.spec.ts` |
| Accessibility | Playwright + `@axe-core/playwright` (WCAG 2.2 AA tags) + keyboard-only checks | Headless Browser | `tests/e2e/accessibility.spec.ts` |

## 3. Execution Scope vs. Hosting

All automated tests execute **locally or in GitHub Actions CI**. Hostinger Premium Web Hosting serves only the compiled Next.js production runtime (`npm run build` / `npm run start`); shared hosting is not expected to run browser automation or background test workers.

## 4. Independent Expected Results Rule

Calculation tests must compare outputs against **independently derived reference values** and mathematical identities (e.g., `decode(encode(x)) === x`, amortization ending balance = `0`, GST inclusive of exclusive = original base, standard reducing-balance EMI formula verified by hand). Never assert `fn(x) === fn(x)`.

## 5. Browser & Viewport Matrix

Viewports automated in `tests/e2e/responsive.spec.ts`:
- `320×568` (Small mobile)
- `375×667` (Mobile)
- `390×844` (Mobile)
- `430×932` (Large mobile)
- `768×1024` (Tablet)
- `1024×768` (Laptop)
- `1366×768` (Desktop)
- `1920×1080` (Large desktop)

Browser note: Automated CI runs Chromium desktop + mobile emulation. Cross-browser manual verification on Firefox, Safari (macOS/iOS), and Edge is tracked as a pre-release checklist item in `docs/RELEASE_TEST_REPORT.md` when those browser engines are not installed locally.

## 6. Performance Budgets (`scripts/check-bundle-budget.mjs`)

- Total code-split client JS across all chunks: `≤ 3800 kB`
- Largest single lazy chunk (e.g., `pdfjs-dist` / `pdf-lib`): `≤ 750 kB`
- Heavy PDF, image, formatting, Markdown, diff, and QR libraries are dynamically imported only inside their respective tool workspaces, never loaded on `/`

## 7. Feature Completion Checklist

A feature is complete only when:
- [ ] Requirements understood
- [ ] Implementation completed
- [ ] Unit tests written and passing (independently verified)
- [ ] Component tests passing (where applicable)
- [ ] Integration tests passing (registry, renderer key, search, related slugs)
- [ ] E2E journey passing (where applicable)
- [ ] Invalid, empty, and boundary inputs tested
- [ ] Error handling verified
- [ ] Mobile & desktop layout verified (no horizontal overflow)
- [ ] Accessibility checked (axe-core + keyboard)
- [ ] Security reviewed (no XSS, no secret leakage, no unintended upload)
- [ ] Performance budget checked
- [ ] Regression suite passed
- [ ] Documentation & coverage matrix updated

## 8. Commands

- `npm run check:config` — Config, companion-package parity, lockfile, PDF worker, and CI sync validator
- `npm run typecheck` — TypeScript strict validation
- `npm run lint` — ESLint
- `npm run format:check` — Prettier formatting check
- `npm run test` — Unit, integration, and component tests
- `npm run test:coverage` — Coverage report (`lib/**/*.ts`) with V8 thresholds
- `npm run build` — Production Next.js webpack build (`next build --webpack`)
- `npm run check:budget` — Client JS bundle budget check
- `npm run verify` — Full CI quality-and-build gate
- `npm run test:e2e` — Playwright functional, responsive, file-processing, and security E2E tests
- `npm run test:a11y` — Playwright + axe-core WCAG 2.2 AA accessibility suite
- `npm run test:matrix` — Regenerates `docs/TEST_COVERAGE_MATRIX.md` from `lib/tools/registry.ts`
- `npm run validate` — Full local release gate (`verify` + `test:e2e` + `test:a11y`)
