"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Search, ShieldCheck, User, Wrench, X } from "lucide-react";
import { CATEGORIES, SITE_CONFIG } from "@/lib/constants/site";
import { SearchDialog } from "@/components/search/SearchDialog";
import { useAuth } from "@/components/auth/AuthProvider";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { user, loading } = useAuth();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (
        e.key === "/" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border)] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2 text-[var(--fg)] no-underline sm:gap-2.5 sm:shrink-0"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-sm sm:h-9 sm:w-9"
            >
              <Wrench className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-[15px] font-bold tracking-tight sm:text-lg">
                {SITE_CONFIG.name}
              </span>
              <span className="hidden text-[11px] font-medium text-[var(--fg-subtle)] sm:block">
                Free · Optional Login
              </span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            <Link
              href="/tools"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
            >
              All Tools
            </Link>
            <Link
              href="/categories"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
            >
              Categories
            </Link>
            <Link
              href="/professions"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
            >
              By Role
            </Link>
            <Link
              href="/about"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
            >
              About
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex min-h-[40px] min-w-[38px] items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-muted)] px-2 text-sm text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--fg)] sm:px-3 cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Search tools…</span>
              <span className="sr-only sm:hidden">Search tools</span>
              <kbd
                aria-hidden="true"
                className="hidden rounded border border-[var(--border-strong)] bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[var(--fg-subtle)] md:inline"
              >
                ⌘K
              </kbd>
            </button>

            <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200 xl:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Privacy-first
            </span>

            {!loading && (
              <Link
                href={user ? "/account" : "/login"}
                className="inline-flex min-h-[40px] min-w-[38px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-white px-2 text-sm font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] sm:px-3 shrink-0"
              >
                <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{user ? "Account" : "Sign in"}</span>
                <span className="sr-only sm:hidden">{user ? "Account" : "Sign in"}</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg)] sm:w-10 lg:hidden cursor-pointer"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--border)] bg-white px-4 py-4 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {[
                { href: "/tools", label: "All Tools" },
                { href: "/categories", label: "Categories" },
                { href: "/professions", label: "Browse by Role" },
                { href: "/about", label: "About This Site" },
                { href: "/contact", label: "Contact" },
                {
                  href: user ? "/account" : "/login",
                  label: user ? "My Account" : "Sign in (Optional)",
                },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base font-medium text-[var(--fg)] hover:bg-[var(--surface-muted)]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mt-4 border-t border-[var(--border)] pt-3">
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
                Categories
              </p>
              <div className="grid grid-cols-2 gap-1">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/categories/${cat.slug}`}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
                  >
                    {cat.shortName}
                  </Link>
                ))}
              </div>
            </div>
          </nav>
        )}
      </header>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
