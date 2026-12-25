"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Menu, Search, ShieldCheck, User, Wrench, X } from "lucide-react";
import { CATEGORIES, SITE_CONFIG } from "@/lib/constants/site";
import { SearchDialog } from "@/components/search/SearchDialog";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuth } from "@/components/auth/AuthProvider";

const NAV_ITEMS = [
  { href: "/tools", label: "All Tools" },
  { href: "/categories", label: "Categories" },
  { href: "/professions", label: "By Role" },
  { href: "/about", label: "About" },
] as const;

function getShortcutLabel(): string {
  if (typeof window === "undefined") return "";
  const isTouch =
    typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  if (isTouch) return "";
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = (
    nav.userAgentData?.platform ||
    navigator.platform ||
    navigator.userAgent ||
    ""
  ).toLowerCase();
  return platform.includes("mac") ? "⌘K" : "Ctrl K";
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const [searchOpen, setSearchOpen] = useState(false);
  const { user, loading } = useAuth();
  const shortcutLabel = useSyncExternalStore(
    () => () => {},
    getShortcutLabel,
    () => ""
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (
        e.key === "/" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement) &&
        !(e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setMenuPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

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
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm sm:h-9 sm:w-9"
            >
              <Wrench className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-[15px] font-bold tracking-tight sm:text-lg">
                {SITE_CONFIG.name}
              </span>
              <span className="hidden text-[11px] font-medium text-[var(--fg-subtle)] sm:block">
                Free · No signup required
              </span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                      : "text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              title="Search tools (Ctrl+K, Cmd+K, or /)"
              className="inline-flex min-h-[40px] min-w-[38px] items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-muted)] px-2 text-sm text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--fg)] sm:px-3 cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Search tools…</span>
              <span className="sr-only sm:hidden">Search tools</span>
              {shortcutLabel && (
                <kbd
                  aria-hidden="true"
                  className="hidden rounded border border-[var(--border-strong)] bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[var(--fg-subtle)] md:inline"
                >
                  {shortcutLabel}
                </kbd>
              )}
            </button>

            <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200 xl:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Privacy-first
            </span>

            <ThemeToggle />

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
              onClick={() => setMenuPath((prev) => (prev === pathname ? null : pathname))}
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
            className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-[var(--border)] bg-white px-4 py-4 shadow-lg lg:hidden"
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
              ].map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuPath(null)}
                    className={`flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-base font-medium ${
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                        : "text-[var(--fg)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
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
                    onClick={() => setMenuPath(null)}
                    className={`flex min-h-[42px] items-center rounded-lg px-3 py-2 text-sm ${
                      isActive(`/categories/${cat.slug}`)
                        ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                        : "text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
                    }`}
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
