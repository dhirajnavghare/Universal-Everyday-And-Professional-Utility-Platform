import Link from "next/link";
import { ShieldCheck, Wrench } from "lucide-react";
import { CATEGORIES, PROFESSIONS, SITE_CONFIG } from "@/lib/constants/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-16 border-t border-[var(--border)] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2 text-[var(--fg)]">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-fg)]"
              >
                <Wrench className="h-4 w-4" />
              </span>
              <span className="text-lg font-bold tracking-tight">{SITE_CONFIG.name}</span>
            </Link>
            <p className="text-sm text-[var(--fg-muted)]">{SITE_CONFIG.tagline}</p>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              Optional login. Browser-first processing.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-bold text-[var(--fg)]">Categories</h2>
            <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="hover:text-[var(--accent)] hover:underline"
                  >
                    {cat.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-bold text-[var(--fg)]">By Role</h2>
            <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
              {PROFESSIONS.map((prof) => (
                <li key={prof.slug}>
                  <Link
                    href={`/professions/${prof.slug}`}
                    className="hover:text-[var(--accent)] hover:underline"
                  >
                    {prof.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-bold text-[var(--fg)]">Information & Legal</h2>
            <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
              <li>
                <Link href="/about" className="hover:text-[var(--accent)] hover:underline">
                  About This Site
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--accent)] hover:underline">
                  Contact & Feedback
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[var(--accent)] hover:underline">
                  Privacy Policy & Cookies
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--accent)] hover:underline">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-[var(--accent)] hover:underline">
                  Disclaimer &amp; Disclosures
                </Link>
              </li>
              <li>
                <Link href="/licenses" className="hover:text-[var(--accent)] hover:underline">
                  Open-Source &amp; Copyright
                </Link>
              </li>
              <li>
                <a href="/llms.txt" className="hover:text-[var(--accent)] hover:underline">
                  llms.txt (AI Directory)
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/dhirajnavghare/Universal-Everyday-And-Professional-Utility-Platform"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--accent)] hover:underline"
                >
                  Source on GitHub (AGPL-3.0)
                </a>
              </li>
              {SITE_CONFIG.contactEmail && (
                <li>
                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}`}
                    className="hover:text-[var(--accent)] hover:underline"
                  >
                    {SITE_CONFIG.contactEmail}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--fg-subtle)] sm:flex-row sm:items-center">
          <p>
            © {year} {SITE_CONFIG.name} · Built by{" "}
            <a
              href={SITE_CONFIG.creatorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              {SITE_CONFIG.creatorName}
            </a>
            . Practical tools for everyone.
          </p>
          <p>
            Calculators and templates are provided for general informational use — verify critical
            financial, tax, legal, or medical decisions with a qualified professional.
          </p>
        </div>
      </div>
    </footer>
  );
}
