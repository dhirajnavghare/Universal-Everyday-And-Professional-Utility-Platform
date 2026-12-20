# Free Utility Tools — Comprehensive Legal Compliance, Business Structure & Risk Audit

**Audit Date:** 2026-12-19  
**Website:** Configured via `NEXT_PUBLIC_SITE_URL` (generic descriptive title: `Free Utility Tools`)  
**Operating Location:** Nagpur, Maharashtra, India  
**Owner Profile:** Individual operating in personal capacity (no Pvt Ltd, no LLP, no trademark registration)  
**Target Audience:** India initially; accessible globally  
**Status:** **Research & Compliance Audit Draft — Not Legal Advice.** Verify all marked items with a practicing Indian Advocate and Chartered Accountant (CA) before commercial launch or revenue collection.

> [!IMPORTANT]
> This report analyzes actual Indian and international laws as researched on **2026-12-19** alongside the actual Free Utility Tools Next.js codebase. Nothing here guarantees legal immunity or substitutes for qualified professional counsel.

---

## Executive Summary & Final Recommendation

**Can the proposed Free Utility Tools business model proceed under the owner's stated constraints?**

**Yes — conditionally.** An individual resident in Nagpur, Maharashtra can lawfully build, own, launch, and monetize a **free, browser-first utility website with optional sync accounts** in their personal capacity (legally treated as a **sole proprietorship / individual business** with no separate entity) **without incorporating a Private Limited Company, without forming an LLP, and without registering a trademark** — provided the platform stays strictly inside its defined scope (no tutoring marketplace, no student/tutor matching, no job placement, no payment collection, no customer funds, no professional advice, no retained document uploads). Optional email/password accounts make the site a Data Fiduciary for those minimal account records under India's DPDP Act, 2023.

**Key Statutory Shifts Active as of Audit Date (2026-12-19):**
- **Income-tax Act, 2025** came into effect **April 1, 2026** (Tax Year 2026–27 onwards; replaces "Previous/Assessment Year" with "Tax Year", consolidates presumptive taxation into **Section 58**).
- **Digital Personal Data Protection (DPDP) Rules, 2025** were notified on **November 13–14, 2025**: Data Protection Board of India (DPBI) is live (Nov 13, 2025); Consent Manager rules active (Nov 13, 2026); **core Data Fiduciary obligations take full effect May 13, 2027**.
- **Consumer Protection (E-Commerce) (Amendment) Rules, 2026** take effect **January 1, 2027** (primarily relevant only if the site later sells paid digital goods/templates directly).

---

## A. Business Model & Structure Legal Assessment

Under Indian law, **no statute requires incorporating a company or LLP merely to own, operate, or monetize a website.** Operating as an individual in personal capacity is the simplest lawful structure:

- **Individual / Sole Proprietorship:** Legally indistinguishable from the owner — zero incorporation filing with MCA, zero annual ROC filings, zero statutory audit unless turnover exceeds tax-audit limits.
- **Personal PAN:** All website income is reported under the owner's personal PAN.
- **Bank Account:** AdSense and affiliate networks accept an **individual savings or personal bank account** matching the payee name (confirm specific bank terms — some Indian banks discourage high-volume commercial receipts in savings accounts and ask for a sole-proprietorship current account once recurring revenue grows).
- **Trade Name Usage:** Using a plain descriptive title (`Free Utility Tools`) is lawful without registering a company or trademark; any distinctive brand or domain name remains subject to **passing-off / third-party trademark rights** (see Section B).
- **Domain Ownership:** Registering a `.com` domain gives contractual domain control through the registrar, **not** trademark rights.
- **Liability Tradeoff:** Without a company/LLP, the owner bears **unlimited personal liability** for legal claims. Keeping the site free, browser-first, non-advisory, non-transactional, and free of user-uploaded retention minimizes that exposure.

---

## B. Trademark, Brand & Domain Risk Assessment

**UI Strategy:** All visible UI text, metadata defaults, package names, and docs use the plain descriptive name **`Free Utility Tools`** rather than a coined brand word.

> [!WARNING]
> **Official IP India Registry Search Status: UNVERIFIED (Manual Check Required).**  
> The official Trademark Public Search portal ([tmrsearch.ipindia.gov.in](https://tmrsearch.ipindia.gov.in/)) uses an interactive web interface gated by anti-bot/CAPTCHA controls. In compliance with security guidelines, automated scraping was not performed. **The owner must manually search** any chosen domain/brand name before public launch!

**What to check manually on [tmrsearch.ipindia.gov.in](https://tmrsearch.ipindia.gov.in/) (Wordmark + Phonetic):**
- Terms: Search your chosen domain wordmark and phonetic variations.
- Relevant Nice Classes:
  - **Class 9:** Downloadable software / utilities
  - **Class 35:** Advertising, business calculators, office functions
  - **Class 36:** Financial/tax calculators & monetary tools
  - **Class 41:** Education tools, teacher/student utilities
  - **Class 42:** Online non-downloadable SaaS / developer tools / web utilities

**Risk Analysis Without Trademark Registration:**
- **Passing-off risk:** Unregistered prior commercial users with established goodwill in India can sue under common-law passing off even if you own the `.com`. Note *"Guru"* + *"Khojo"* literally means *"Search/Find a Teacher/Mentor"*, which makes the name suggestive/weak for education — *confirm whether confusingly similar "Guru..." marks exist in Class 41/42*.
- **ICANN UDRP risk:** Owning a `.com` domain does not block a UDRP complaint if someone proves (1) identical/confusingly similar mark, (2) no legitimate interest, and (3) bad-faith registration/use. Genuine operation as a utility platform with dated records supports legitimate-interest defense.
- **No `®` symbol:** **Never** use `®` (punishable misrepresentation under the Trade Marks Act, 1999 without registration). Do not copy third-party logos, slogans, or brand identities.

**Practical Precautions (Without Filing a Trademark):**
1. Complete and screenshot the manual IP India search (save date-stamped PDFs).
2. Retain dated evidence of legitimate first use (Git commits, domain invoice, hosting invoice, Wayback snapshots, launch notes).
3. Clearly clarify on `/about` that the site is a **general utility platform** (not a tutoring portal) and unaffiliated with any government agency or third-party brand.
4. **When to consider renaming or consulting an IP lawyer:** Only if manual IP India search shows an active conflicting mark in Classes 35/36/41/42, if a legal cease-and-desist arrives, or if the brand later builds substantial commercial value justifying registration.

---

## C. Registration Checklist

| Registration / Requirement | Classification | Trigger / Threshold | Official Authority / Notes |
| --- | --- | --- | --- |
| Personal PAN & Income Tax Filing | **Mandatory** (when income exceeds basic exemption or filing triggers apply) | Existing personal PAN; report business/ad income | [incometax.gov.in](https://www.incometax.gov.in/) |
| Private Limited Company / LLP (MCA) | **Not required** | Not needed for individual utility website | [mca.gov.in](https://www.mca.gov.in/) |
| Trademark Registration (IP India) | **Optional / Not mandatory** | Never required just to operate | [ipindia.gov.in](https://ipindia.gov.in/) |
| GST Registration (Sec 22 / Sec 24) | **Conditional** | Mandatory if aggregate PAN-wide turnover > **₹20 lakh** (₹10 lakh special states), OR interstate **goods** supply, OR certain non-exempt Sec 24 cases | [gst.gov.in](https://www.gst.gov.in/) · Notification No. 10/2017-IT exempts interstate **services** up to ₹20L |
| GST LUT (Form RFD-11) | **Conditional** (only once GST-registered) | Required to export AdSense/foreign services at 0% tax without paying IGST upfront | [gst.gov.in](https://www.gst.gov.in/) |
| Maharashtra Shops & Establishments **Intimation** (Form F → Form G) | **Requires Lawyer/Local Confirmation** (Low/Free statutory filing) | Under Sec 7(1) of Maharashtra S&E Act 2017, commercial establishments with **0–9 workers** submit free online **intimation** (not full registration), lifetime validity, via Aaple Sarkar / LMS within 60 days of commencing commercial operations | [maharashtra.gov.in](https://www.maharashtra.gov.in/) · Confirm whether pure solo home-based ad-free/low-revenue website qualifies prior to monetization |
| Maharashtra Profession Tax — **PTEC** | **Conditional / Requires CA Confirmation** | For employers: PTRC is **NOT required** (0 employees). For solo proprietors/business owners, PTEC is generally **₹2,500/year** (due June 30) via `mahagst.gov.in` once carrying on a taxable trade/profession/business (not collected by Nagpur Municipal Corporation) | [mahagst.gov.in](https://www.mahagst.gov.in) |
| Maharashtra Profession Tax — **PTRC** | **Not applicable** | Applies only if hiring employees | [mahagst.gov.in](https://www.mahagst.gov.in) |
| Nagpur Municipal Corporation (NMC) Trade License | **Generally Not Applicable / Verify** | Home-based digital software/website with zero physical customers, signage, or inventory typically doesn't attract physical shop trade licensing; verify local NMC rules if opening a commercial office | Local NMC rules (verify) |
| Udyam (MSME) Registration | **Optional** | Useful only if wanting MSME proof or bank current account without fees | Official Udyam portal (free) |
| FSSAI / Drug / RBI / SEBI / Medical / RERA | **Not applicable** | Keep excluded: no food, medicine, lending, investment advice, or brokerage | — |

---

## D. Indian Taxation & GST Assessment (FY / TY 2026–27)

**Direct Tax — Income-tax Act, 2025 (effective April 1, 2026; Tax Year 2026–27):**
- **Income Classification:** Net website income (AdSense, affiliate, sponsorships, digital templates) is typically **Profits & Gains of Business or Profession (PGBP)** — verify exact classification (business vs. specified technical profession) with an Indian CA.
- **New Tax Regime Default Slabs (TY 2026–27):** `0–₹4L: Nil`, `₹4L–₹8L: 5%`, `₹8L–₹12L: 10%`, `₹12L–₹16L: 15%`, `₹16L–₹20L: 20%`, `₹20L–₹24L: 25%`, `>₹24L: 30%`. Section 87A equivalent rebate: resident individuals with taxable income **up to ₹12 lakh** get up to **₹60,000 rebate** (Nil basic tax). Confirm current Finance Act amendments with your CA before filing.
- **Presumptive Taxation — Section 58** (consolidating legacy 44AD / 44ADA): Business turnover up to ₹2 Cr (₹3 Cr if cash ≤ 5%) deemed profit 6% digital / 8% cash; specified professions up to ₹50L (₹75L if cash ≤ 5%) deemed profit 50%.
- **Deductible Expenses (if regular books maintained):** Domain renewal, Hostinger hosting, optional Cloudflare, legal/CA fees, software tools, internet proportion.
- **Advance Tax:** Triggered if estimated net tax liability after TDS/TCS ≥ **₹10,000** (4 instalments: Jun 15 / Sep 15 / Dec 15 / Mar 15; or single instalment by Mar 15 if under presumptive taxation).
- **TDS Note:** Furnish PAN to Google AdSense / Indian affiliate programs so higher non-PAN TDS withholding is avoided.

### Revenue-Wise GST & Compliance Matrix

| Revenue Source | Tax & GST Treatment | Registration Trigger | Threshold / Condition | Invoicing | Records Required | Practical Steps |
| --- | --- | --- | --- | --- | --- | --- |
| **Free utilities (no revenue)** | No income, no taxable supply | **None** | N/A | None | Hosting/domain receipts | Operate freely |
| **Google AdSense** (contract with Google LLC / Google Asia Pacific outside India) | Typically **Export of Services** under IGST Sec 2(6) — **Zero-Rated (0% GST)**; NOT OIDAR | Conditional: **Sec 22** (exempt up to ₹20L under Notification 10/2017-IT despite inter-state status) | Aggregate PAN-wide turnover > **₹20L** (₹10L special states); forex/RBI-permitted realization required | Export invoice under **LUT (Form RFD-11)** once GST-registered | AdSense statements, FIRC / e-BRC / bank remittance proof | Track turnover on PAN basis; file LUT if crossing ₹20L |
| **Display Advertising (Indian ad network / direct Indian sponsor)** | Domestic taxable supply of ad space / marketing service (typically 18% GST once registered) | Conditional (Sec 22) | Aggregate turnover > **₹20L** | Tax invoice with SAC code & GSTIN once registered | Contracts, invoices, bank statements | Confirm HSN/SAC with CA |
| **Affiliate Commissions (Foreign, e.g., Amazon US / SaaS)** | Potentially Export of Services (0% under LUT) **OR** intermediary service (place-of-supply analysis required — **CA review critical!**) | Conditional (Sec 22 / Sec 24 analysis) | Verify whether activity is intermediary vs. principal marketing service | Export/tax invoice per CA guidance | Program agreements, payout statements, FIRC | Do not assume all affiliate commissions are zero-rated |
| **Affiliate Commissions (Indian programs, e.g., Amazon India)** | Domestic taxable supply (typically 18% GST once registered) | Conditional (Sec 22) | Aggregate turnover > **₹20L** | Tax invoice once registered | Payout reports, Form 26AS / AIS TDS credits | Reconcile TDS credits in annual ITR |
| **Sponsored Placements / Editorial** | Taxable advertising/promotional service | Conditional (Sec 22) | Aggregate turnover > **₹20L** | Tax invoice (if Indian) / Export invoice (if foreign qualifying) | Sponsor agreement, proof of ASCI label | Disclose clearly as *Sponsored* / *Ad* |
| **Paid Downloadable Templates / Digital Products** | Taxable digital supply (GST + Consumer E-Commerce Rules!) — **foreign B2C sales may create foreign VAT/GST obligations!** | Conditional (Sec 22) + **triggers E-Commerce Rules & payment gateway** | Avoid at launch to keep model ultra-lean | Tax invoice per sale + refund policy | Order logs, customer invoices | **Defer from v1** to avoid E-Commerce/VAT/payment compliance |

---

## E. Privacy, Data Protection & Actual Codebase Data Flow

### Current Legal Status (as of 2026-12-19)
- **Digital Personal Data Protection (DPDP) Act, 2023 + DPDP Rules, 2025** (notified **Nov 13–14, 2025**):
  - **In force since Nov 13, 2025:** Rules 1, 2, 17–21 (Data Protection Board of India established).
  - **In force since Nov 13, 2026:** Rule 4 (Consent Manager registration).
  - **Full compliance deadline — May 13, 2027:** Rules 3, 5–16, 22–23 (itemized privacy notice, valid consent, reasonable security safeguards, breach notification to DPBI & affected individuals, children's data rules, retention/erasure).
- **Information Technology Act, 2000 & IT Rules:** Basic reasonable security practices; intermediary due diligence applies only if acting as an intermediary hosting user-generated content (this site does not).
- **CERT-In Directions (2022):** 6-hour cyber-incident reporting and 180-day rolling logs physically in India apply to service providers, intermediaries, data centres, body corporates, and government organizations (individuals in purely personal capacity excluded; commercial sole-proprietorship applicability should be confirmed with a lawyer once monetized). Confirm Hostinger's log-retention location and incident notification features.

### Verified Actual Codebase Data Inventory

| Surface / System | Data Processed | Processed By | Purpose | Storage / Retention |
| --- | --- | --- | --- | --- |
| **Core Calculators, Converters, Dev Tools, Writing Templates** | User inputs (numbers, text, code, regex) | **User's browser only** (zero `fetch()` calls in tool code) | Compute outputs locally | Not stored remotely; cleared on tab close |
| **PDF & Image Tools (`pdf-lib`, `pdfjs-dist`, Canvas)** | Selected local files (`≤ 25 MB`) | **User's browser only** (self-hosted `/pdf.worker.min.mjs`) | Merge, split, compress, extract, rotate, convert | Not uploaded; object URLs revoked after use |
| **Favourites, Recents, Saved Notes, Preferences, Planners, Checklists, Timetables, Priority Matrix** _(plus any legacy synced items)_ | Optional user entries & preferences | **Browser `localStorage`** (guests) or **Hostinger MySQL** (`user_data`, signed-in users) | Convenience & optional cross-device sync | Local until cleared, or deleted with account via `/account` |
| **Optional User Accounts (`/login`, `/register`, `/account`)** | Email address, optional display name, salted `scrypt` password hash, SHA-256 hashed session token (`fut_session` `HttpOnly` cookie, 30 days) & single-use reset token (30 min) | Next.js runtime + Hostinger MySQL (`mysql2`; local `.auth-data/` fallback in dev/tests) | Optional sign-in & password reset | Retained until user deletes account via `/account` (cascades all rows) |
| **Password Reset Email (Hostinger SMTP)** | Account holder's email + single-use reset URL | Hostinger SMTP (`nodemailer`) | **Password reset only** (no verification, marketing, or newsletter emails) | Per mail-provider delivery logs |
| **Hostinger Web Hosting / HTTP Requests** | IP address, request URL, timestamp, HTTP status, user agent | Hostinger (hosting provider) | Serving pages, security, reliability | Per Hostinger server log retention (verify exact period in hPanel) |
| **Optional Cloudflare DNS/CDN (if enabled later)** | Request metadata / IP | Cloudflare | CDN / DDoS protection | Per Cloudflare policy |
| **Contact Email (`NEXT_PUBLIC_CONTACT_EMAIL`, not yet set)** | Whatever sender emails directly | Owner's email provider | Responding to bug reports / privacy requests | Retain only as needed to resolve inquiry |
| **Analytics / Advertising / External AI** | **None currently** (zero ad flags/scripts, zero analytics scripts, zero AI APIs) | N/A | Disabled in v1 | N/A |

---

## F. Consumer Protection, Advertising & Affiliate Compliance

- **Consumer Protection Act, 2019 & E-Commerce Rules, 2020 (+ Amendment Rules, 2026 eff. Jan 1, 2027):**
  - **Free, ad-supported utility website (no sales/transactions):** Generally **outside** the E-Commerce Rules definition of "e-commerce entity" (though general prohibitions against **unfair trade practices** and **misleading advertisements** under the Act still apply!).
  - **If the site later sells paid templates/subscriptions directly:** Full E-Commerce Rules apply — mandatory **Grievance Officer** details, 48-hour acknowledgment, 1-month redressal, providing consumers a **copy of recorded complaint** (2026 Amendment), NCH convergence, refund/cancellation terms, physical address disclosure. **Keep paid direct sales out of v1 to avoid this burden.**
- **Google AdSense Publisher Rules:** Requires ≥18 yrs age, PAN submission (to avoid higher TDS), matching Indian bank account, valid Privacy Policy disclosing Google advertising cookies + opt-out links, **no accidental-click or deceptive ad placements**, and a **Google-certified CMP** (e.g., Google's built-in Privacy & Messaging CMP) if serving ads to **EEA/UK/Switzerland** visitors.
- **ASCI Guidelines & CCPA Endorsement Rules:** Any affiliate link, sponsorship, or paid partnership **must** carry upfront, unmistakable labels (*`Ad` / `Advertisement`*, *`Sponsored`*, *`Affiliate`*) placed **before** the first link or mention — never buried only in the footer. Misleading endorsements carry CCPA penalties up to **₹10 lakh** (first offense) / **₹50 lakh** (repeat).

---

## G. Copyright, Software Licensing & Content Ownership

### Real Production Dependency License Inventory (Verified from `package-lock.json` on 2026-12-19)

| Package | Version | License | Commercial Use | Attribution / Notes |
| --- | --- | --- | --- | --- |
| `next` | `16.5.3` | MIT | Permitted | Keep copyright notice in `/licenses` |
| `react`, `react-dom` | `19.3.1` | MIT | Permitted | Permissive |
| `pdf-lib` | `1.17.1` | MIT | Permitted | Permissive |
| `pdfjs-dist` | `6.5.438` | Apache-2.0 | Permitted | Include Apache-2.0 notice; self-hosted worker |
| `dompurify` | `3.5.1` | MPL-2.0 OR Apache-2.0 | Permitted | Elect Apache-2.0 |
| `diff` | `8.0.4` | BSD-3-Clause | Permitted | Keep copyright notice |
| `lucide-react` | `1.93.0` | ISC | Permitted | Permissive |
| `js-beautify` | `2.0.3` | MIT | Permitted | Permissive |
| `js-yaml` | `5.6.0` | MIT | Permitted | Permissive |
| `marked` | `18.4.2` | MIT | Permitted | Permissive |
| `qrcode` | `1.5.4` | MIT | Permitted | Permissive |
| `sql-formatter` | `15.10.1` | MIT | Permitted | Permissive |
| `zod` | `4.6.7` | MIT | Permitted | Permissive |
| `react-hook-form` | `7.94.0` | MIT | Permitted | Permissive |
| `@hookform/resolvers` | `7.0.21` | MIT | Permitted | Permissive |
| `clsx` | `2.1.1` | MIT | Permitted | Permissive |
| `tailwind-merge` | `3.7.3` | MIT | Permitted | Permissive |
| `mysql2` | `3.27.0` | MIT | Permitted | Server-side MySQL client for optional accounts |
| `nodemailer` | `10.6.8` | MIT-0 | Permitted | Hostinger SMTP client (password reset only) |
| `caniuse-lite` _(transitive)_ | `1.0.30001835` | **CC-BY-4.0** | Permitted | **Attribution required** — credited on `/licenses`! |
| `argparse` _(transitive)_ | `2.0.1` | Python-2.0 | Permitted | Permissive |
| `@img/sharp-libvips-*` _(optional native transitive)_ | `1.2.4` | **LGPL-3.0-or-later** | Not redistributed | Pulled optionally by `next`; **disabled at runtime via `images.unoptimized: true`** and never distributed to visitors |

- **Zero GPL, AGPL, SSPL, Non-Commercial, or Unlicensed packages** exist in the production lockfile.
- **Fonts & Assets:** Uses system UI font stack (`ui-sans-serif, system-ui...`) — zero third-party licensed font files bundled. Icons via `lucide-react` (ISC). All calculator formulas and copy are original.

---

## H. Feature-Level Legal Risk Assessment (Post-Pruning & Consolidation: 85 Safe Tools Retained)

Following online legal-risk research (SEBI Investment Advisers Regulations, Advocates Act 1961, CA Act 1949, CGST Act 2017 invoicing/IRN rules, NMC medical-advice risks, Income-tax Act 2025 churn, and credential-paste liability), **20 higher-risk tools were removed** from the registry, renderer, navigation, and sitemap (returning HTTP `404`), and later clutter/duplicate utilities were pruned or consolidated into unified workspaces (with **49 permanent `301` redirects** in `next.config.ts` preserving old URLs):
- **Tax / Statutory Billing (8):** `tax-estimator`, `gst-calculator`, `salary-calculator`, `gross-net-salary-estimator`, `invoice-generator`, `quotation-generator`, `estimate-generator`, `purchase-order-template`
- **Loan / Investment Projections (6):** `sip-calculator`, `emi-calculator`, `loan-amortization-calculator`, `loan-comparison-calculator`, `savings-goal-calculator`, `inflation-calculator`
- **Health / Medical-Adjacent (3):** `bmi-calculator`, `calorie-calculator`, `water-intake-calculator`
- **Legal/Regulatory Letters & Credential/Security (3):** `formal-letter-templates`, `jwt-decoder`, `password-generator`

> [!NOTE]
> Unused legacy React exports and calculation helpers for the removed higher-risk tools and pruned clutter utilities have been deleted from `features/` and `lib/engines/`. Consolidated slugs (`49` pairs) return permanent `301` redirects in `next.config.ts`.

| Category | Key Tools Retained | Legal Risk | Required Safeguards (Verified in App) |
| --- | --- | --- | --- |
| Everyday (`18`) | Age & Birthday, Dates, Unified Unit Converter, Percentage, Ratio, Discount, SI/CI, Timers, Clocks | Low | Pure math/date/unit conversions |
| Productivity (`16`) | Working/Business Days, Timesheet, Overtime, Leave, Notice, Salary Hike/Compare, Priority Matrix, Pomodoro, Planner | Low | Configurable weekends/holidays; local-only storage note |
| Developer (`19`) | JSON/XML/YAML/HTML/CSS/JS/SQL Formatters, Base64, URL, UUID, Hash, Regex, Cron, Timestamp, Color, Diff, CSV↔JSON, QR | Low-Med | Zero server upload; `DOMPurify`-sanitized Markdown |
| Education (`6`) | Marks & Average, Grades, GPA, CGPA, Study Timetable, Scientific Calculator | Low | Editable grading scale & CGPA multiplier disclaimer |
| Finance (`6`) | Monthly Budget, Expense Splitter, Margin/Markup, Break-Even, Fuel, Electricity | Low | Basic arithmetic/budgeting only; non-advice disclaimers |
| Documents (`15`) | PDF Merge/Split/Compress/Extract/Rotate/Metadata/Watermark/To-Img, Image Compress/Resize/Crop/Convert, Word Counter, Case/Text Cleanup | Low-Med (privacy/files) | Local browser processing, `%PDF-` / PNG / JPEG / WebP magic-byte checks, 0-byte & 25 MB limits, zero server retention |
| Writing (`1`) | Unified Live-Filled Templates (emails, leave requests, agendas, cover letters, bios, lesson plans, worksheets, exam headers) | Low | Templates flagged as starting points; local-only fill & copy |
| Lifestyle (`1`) | Unified Reusable Checklists (packing, shopping, maintenance, goals, assignments, date plan) | Low | Non-medical everyday checklists; local-only / optional sync |
| Business (`3`) | Hourly Rate, Itemized Project/Budget Estimator (freelance, renovation, travel), Payment Due Date | Low | Internal planning worksheets only (no statutory tax invoicing) |

**Features Intentionally Kept Out of Scope (Minimize Legal Risk):**
Mandatory registration/paywalls, tutor-student matching, job recruitment/placement, buyer-seller marketplace, payment collection, holding customer funds, lending, investment execution or projections, statutory tax/GST invoicing, medical/health estimates or diagnoses, formal legal letter templates/advice, credential/password/JWT handling, marketing/verification email blasts, cloud storage of sensitive documents, KYC/identity verification, unmoderated public uploads, public UGC/comments, and GPS/location tracking.

---

## I. Legal Documentation (Implemented as Reviewable Drafts)

- `/privacy` — Privacy Policy, DPDP Rules 2025 timeline, guest `localStorage` vs optional account/MySQL/SMTP disclosure, `fut_session` cookie, Data Retention & self-service account deletion, File Processing Notice (`app/privacy/page.tsx`)
- `/terms` — Terms of Use, permitted use, optional accounts, no warranties, local backup notice (`app/terms/page.tsx`)
- `/disclaimer` — Excluded higher-risk tools note, basic interest/business math, templates & no government affiliation, Advertising/Affiliate (ASCI) Disclosures (`app/disclaimer/page.tsx`)
- `/licenses` — Third-Party Open-Source Notices, `CC-BY-4.0` attribution (`caniuse-lite`), and Copyright/IP Policy (`app/licenses/page.tsx`)
- `/contact` — Operator & Grievance/Privacy contact placeholder driven by `NEXT_PUBLIC_CONTACT_EMAIL` (`app/contact/page.tsx`)

> [!CAUTION]
> Legal pages intentionally contain **no fabricated addresses, registrations, PANs, phone numbers, or certifications**. Have `/privacy`, `/terms`, and `/disclaimer` reviewed by qualified counsel before commercial monetization.

---

## J. International Users Assessment

- **GDPR (EEA) & UK GDPR:** Applies if the site *targets* EEA/UK residents (e.g., localized pricing/language/ads) or *monitors* their behavior (e.g., behavioral ad cookies). Passive accessibility alone typically does not trigger full targeting, **HOWEVER enabling Google AdSense triggers Google's EU User Consent Policy**, requiring a **Google-certified TCF CMP** for EEA/UK/Switzerland traffic.
- **ePrivacy:** Cookie consent required before non-essential ad/analytics cookies in EEA/UK. Currently only one strictly necessary session cookie (`fut_session`) is set when a user optionally signs in (zero ad/analytics cookies).
- **CCPA/CPRA (California):** Applies only above high thresholds (e.g., $25M+ revenue, 100k+ CA consumers/households, or 50%+ revenue from selling/sharing personal info). Monitor if US traffic scales.
- **Initial Strategy:** Target India primarily, keep tracking/ads disabled at launch, and activate Google's built-in certified CMP automatically inside AdSense *before* enabling ads globally.

---

## K. Consolidated Risk Register

| Risk ID | Risk | Applicable Law | Applicability | Severity | Likelihood | Required Action | Est. Cost | Ongoing Effort | Official Source | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R-001 | Third-party trademark / passing-off conflict on chosen domain name | Trade Marks Act, 1999 & common law | Applicable | High | Unknown | Run manual IP India search (Classes 9, 35, 36, 41, 42); save proof | Free (self-search) | One-time + periodic check | [tmrsearch.ipindia.gov.in](https://tmrsearch.ipindia.gov.in/) | **Requires review** |
| R-002 | Unpaid income tax / wrong head / non-advance tax | Income-tax Act, 2025 (TY 2026–27) | Applicable once earning | High | Medium | Track receipts/expenses; furnish PAN to AdSense; consult CA | CA fee | Annual ITR (+ Qtrly adv tax if ≥₹10k) | [incometax.gov.in](https://www.incometax.gov.in/) | Open (pre-revenue) |
| R-003 | GST threshold breach (>₹20L) or misclassified affiliate export | CGST/IGST Acts 2017, Notif. 10/2017 | Conditional | High | Low initially | Track PAN-wide turnover; register + file LUT RFD-11 before crossing ₹20L | Free gov't filing | Monthly/Qtrly if registered | [cbic-gst.gov.in](https://cbic-gst.gov.in/) | Open (monitor) |
| R-004 | Maharashtra S&E Intimation (Form F) missed | MH S&E Act 2017 Sec 7(1) | Conditional / Confirm | Medium | Medium | Confirm w/ local consultant/lawyer; file online if operating commercial establishment | ₹0 gov't fee | Lifetime validity | [maharashtra.gov.in](https://www.maharashtra.gov.in/) | **Requires review** |
| R-005 | Maharashtra PTEC unpaid once business commences | MH State Tax on Professions Act | Conditional / Confirm | Medium | Medium | Confirm w/ Nagpur CA; pay ₹2,500/yr if applicable (no PTRC needed w/ 0 staff) | ₹2,500/yr if applicable | Annual (Jun 30) | [mahagst.gov.in](https://www.mahagst.gov.in) | **Requires review** |
| R-006 | DPDP Act / Rules 2025 full obligations deadline | DPDP Act 2023 + Rules 2025 | Applicable May 13, 2027 | Medium | Medium | Finalize Privacy Policy, contact email, retention schedule & breach SOP before May 2027 | Low | Low (minimal data) | [meity.gov.in](https://www.meity.gov.in/) | Open (before May 2027) |
| R-007 | Missing ad/affiliate disclosure | ASCI Code & CCPA Endorsement Rules | Conditional (when monetizing) | High | Medium | Place `Ad`/`Sponsored`/`Affiliate` upfront before links | Free | Per page/link | [ascionline.in](https://www.ascionline.in/) | Guarded (disabled v1) |
| R-008 | Direct digital sales triggering E-Commerce Rules 2020/2026 | Consumer Protection Act 2019 | Not applicable (v1) | High | Low | Keep paid digital sales deferred; if added, appoint Grievance Officer + NCH | N/A in v1 | High if enabled | [consumeraffairs.nic.in](https://consumeraffairs.nic.in/) | Deferred |
| R-009 | EEA/UK ad compliance without CMP | Google EU User Consent Policy / GDPR | Conditional (when ads ON) | High | Medium | Enable Google-certified CMP before serving AdSense to EEA/UK | Free (Google CMP) | Low | [Google CMP policy](https://support.google.com/adsense/answer/13554116) | Deferred (ads OFF) |
| R-010 | Reliance on tax/health/legal estimate causing dispute | Tort / Consumer Protection Act | Applicable | Medium | Low | Keep prominent non-advice disclaimers & FY dates on tools | Free | Annual rate review | [consumeraffairs.nic.in](https://consumeraffairs.nic.in/) | Implemented |
| R-011 | `caniuse-lite` CC-BY-4.0 attribution omitted | Copyright Act / CC-BY-4.0 | Applicable | Low | Low | Maintain `/licenses` open-source notices page | Free | On dep changes | Package lockfile | **Resolved** |
| R-012 | Transitive npm advisories (`postcss`, `sharp`, `js-beautify`) | Security best practice / IT Act | Applicable | Medium | Low (mitigated) | `images.unoptimized: true`; self-hosted PDF worker; track Next 16 | Free | Periodic audit | `docs/BUG_TRACKER.md` | Mitigated / Tracked |
| R-013 | CERT-In log location / 6-hr reporting applicability | IT Act Sec 70B(6) / CERT-In 2022 | Uncertain for solo site | Low-Med | Low | Confirm Hostinger log location & incident contact path | Low | Ad-hoc on incident | [cert-in.org.in](https://www.cert-in.org.in/) | **Requires review** |

---

## L. Phased Action Plan & Estimated Compliance Cost Categories

1. **Before Public Launch:** Manually search `tmrsearch.ipindia.gov.in`; set verified `NEXT_PUBLIC_CONTACT_EMAIL`; finalize `/privacy`, `/terms`, `/disclaimer` with a lawyer; verify Hostinger server log retention & SSL.
2. **Before Monetization (AdSense / Affiliates):** Furnish PAN to AdSense; configure matching bank account; add Google ad-cookie notice + opt-out links to `/privacy`; enable Google's built-in CMP for EEA/UK/CH traffic; confirm MH S&E Form F & PTEC (₹2,500/yr) with Nagpur CA; label every affiliate/sponsored item upfront.
3. **As Revenue Grows:** Maintain clean income/expense ledger; watch ₹10,000 advance-tax threshold; watch ₹20 lakh aggregate PAN-wide GST threshold (register + file LUT RFD-11 *before* exceeding); consider a sole-proprietorship current bank account if bank requests it; reassess whether Pvt Ltd/LLP limited liability ever becomes worth the cost.
4. **If Expanding Internationally / Adding Paid Digital Products:** Complete dedicated EU/UK/US privacy assessment, Consumer Protection E-Commerce Rules (incl. 2026 Amendment eff. Jan 1, 2027) Grievance Officer + NCH setup, and foreign VAT/sales-tax obligations *before* enabling payments.

**Cost Categories (do not rely on fixed fee assumptions):**
- **Mandatory gov't fees (launch, pre-revenue):** **₹0** (no company, no LLP, no TM, no GST, MH S&E Form F intimation has no statutory fee).
- **Conditional gov't fees (if trading/commercial threshold met):** MH PTEC (commonly **₹2,500/yr** if applicable); GST registration/LUT (**₹0** gov't fee, only professional filing help if outsourced).
- **Optional:** Trademark filing (not required), Udyam MSME (free), Pvt Ltd/LLP (not recommended for v1).
- **Professional review (strongly recommended once):** 1-time consultation with an Indian Advocate (legal draft review + IP clearance opinion) and Nagpur CA (PTEC / S&E Form F / TY 2026–27 tax & GST head confirmation).
- **Hosting & Security:** Domain renewal + Hostinger Premium Web Hosting (already planned); optional free Cloudflare DNS/CDN.
- **Ongoing:** Annual ITR filing (+ GST returns only if >₹20L; annual tax-slab/GST content review).
