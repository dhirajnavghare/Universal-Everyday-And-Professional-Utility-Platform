# Free Utility Tools — Universal Everyday & Professional Utility Platform

**Everything you need. Nothing to sign up for.**

Free Utility Tools is a privacy-first, accessible, browser-first utility platform built with **Next.js App Router**, **TypeScript (strict mode)**, **Tailwind CSS v4**, and **npm**, designed for **Hostinger Premium Web Hosting (Web App deployment, Node.js 24.x)**.

## Architecture

- **Framework:** Next.js 16 App Router (Turbopack, Server Components by default, Client Components only for interactive workspaces; **full runtime**, NOT static export)
- **Language:** TypeScript (strict + `noUncheckedIndexedAccess`)
- **Styling:** Tailwind CSS v4 with WCAG 2.2 AA accessible design tokens, high-contrast focus rings, large touch targets, reduced-motion support, and print stylesheets
- **Central Tool Registry:** `lib/tools/registry.ts` (combining 9 modular definitions under `lib/tools/definitions/`) powers homepage, directory, category pages, profession pages, related tools, search, and `sitemap.xml`
- **Pure Calculation Engines:** `lib/engines/` (everyday, finance, productivity, education, developer, text-lifestyle) — unit-tested via Vitest
- **Local-First Document Processing:** `pdf-lib`, `pdfjs-dist` (with self-hosted `/public/pdf.worker.min.mjs`), and HTML5 Canvas API — zero server uploads
- **Optional Accounts & Sync:** Visitors can use every tool without logging in (guest saves stay in `localStorage`). Optional sign-in/registration syncs favourites, recents, planners, checklists, habits, timetables, priority matrix, inventory, and expense tracker using `scrypt` password hashes, hashed `HttpOnly` sessions, **Hostinger MySQL** in production (`mysql2`), and automatic local file fallback (`.auth-data/`) in dev/tests. **Hostinger SMTP (`nodemailer`) is used strictly for single-use password reset links** — no verification or marketing emails are sent.
- **Monetization:** Disabled by default (`NEXT_PUBLIC_ADSENSE_ENABLED=false`)

## Environment Variables

Copy `.env.example` to `.env.local` for local development:

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes (prod) | `https://dhiraj.app` | Canonical URLs, Open Graph, `sitemap.xml`, `robots.txt` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Recommended | _(empty)_ | Displayed on `/contact` and `/privacy` once verified |
| `NEXT_PUBLIC_ADSENSE_ENABLED` | No | `false` | Feature flag for future approved advertising |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | No | _(empty)_ | Future approved AdSense client ID |
| `MYSQL_HOST` / `MYSQL_PORT` / `MYSQL_DATABASE` / `MYSQL_USER` / `MYSQL_PASSWORD` | Yes (prod accounts) | _(empty)_ | Hostinger MySQL for persistent accounts & synced data (falls back to `.auth-data/` JSON locally) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | Yes (password reset) | `smtp.hostinger.com:465` | Hostinger SMTP used **only** for password reset emails |

## Local Development & Verification

```bash
npm install
npm run dev          # http://localhost:3000
npm run check:config # Verify Vite/Vitest/Next/ESLint/lockfile compatibility
npm run typecheck    # TypeScript strict check (app + tests + *.config.ts)
npm run lint         # ESLint (Next 16 flat config + React Hooks v7)
npm run format:check # Prettier formatting check
npm run test:coverage # Vitest 5 unit, integration & component tests + V8 thresholds
npm run build        # Production Next.js 16 build
npm run check:budget # Client JS bundle budget check
npm run verify       # Full local gate (same as CI quality-and-build job)
npm run prepush      # Executed automatically by Husky pre-push hook
npm run test:e2e     # Playwright end-to-end tests (requires built app)
npm run test:a11y    # axe-core WCAG 2.2 AA accessibility suite
npm run validate     # verify + test:e2e + test:a11y
```

## Hostinger Premium Web Hosting Deployment

1. Push this repository to GitHub on branch `main`.
2. In **Hostinger hPanel → Websites → Add / Manage Web App**:
   - **Source:** Connect GitHub repository, branch `main`.
   - **Framework:** `Next.js` (frontend & backend).
   - **Node.js version:** `24.x` (also pinned in `.nvmrc`).
   - **Package manager:** `npm`.
   - **Build command:** `npm run build`
   - **Start command:** `npm run start`
3. Add environment variables in Hostinger Web App settings:
   - `NEXT_PUBLIC_SITE_URL=https://dhiraj.app`
   - `NEXT_PUBLIC_CONTACT_EMAIL=<your-verified-email>`
   - `NEXT_PUBLIC_ADSENSE_ENABLED=false`
4. Trigger deployment and enable SSL/HTTPS on the domain.
5. Verify:
   - `/` loads and search works
   - `/tools/age-calculator`, `/tools/json-formatter`, `/tools/pdf-merge` work
   - `/sitemap.xml` and `/robots.txt` return HTTP 200
   - `/api/health` returns `{"status":"ok","service":"free-utility-tools",...}`
   - Hard-refreshing nested routes works
   - Mobile layout & menu work

### Updates & Rollback

- **Update:** Push verified changes to `main` (CI passes via `.github/workflows/ci.yml`), then redeploy in Hostinger.
- **Rollback:** In GitHub or locally, `git revert <commit>` and push to `main` (or select the previous deployment revision if offered in Hostinger's deployment history) and redeploy.

### Troubleshooting

- **PDF-to-Image fails:** Verify `public/pdf.worker.min.mjs` is present in the deployed repository (`node_modules/pdfjs-dist/build/pdf.worker.min.mjs`).
- **Build fails due to Node version:** Confirm Hostinger is set to Node.js `24.x`.
- **Contact email missing:** Set `NEXT_PUBLIC_CONTACT_EMAIL` in Hostinger environment variables and trigger a rebuild (NEXT_PUBLIC_ variables are read at build time).

## Pre-Publication Checklist

- [ ] Review and finalize legal drafts on `/privacy`, `/terms`, `/disclaimer`, and `/contact` with verified operator identity and jurisdiction.
- [ ] Confirm `NEXT_PUBLIC_CONTACT_EMAIL` is set before launch.
- [ ] Run Playwright E2E suite against the staging/production URL.
- [ ] Confirm SSL/HTTPS and domain canonical redirect (`www` ↔ apex) in Hostinger.

## License

This project's source code is licensed under the **GNU Affero General Public License v3.0 (`AGPL-3.0-only`)** — see [LICENSE](LICENSE). Third-party dependencies retain their own permissive licenses; see `/licenses` (`app/licenses/page.tsx`) for notices and attributions.
