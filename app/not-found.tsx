import Link from "next/link";
import { Compass } from "lucide-react";
import { SearchBar } from "@/components/search/SearchBar";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:py-20 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--accent-soft)] text-[var(--accent)]">
        <Compass className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-sm font-bold uppercase tracking-wide text-[var(--accent)]">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 text-base text-[var(--fg-muted)]">
        The link may have moved or been mistyped. Search for the tool you need below.
      </p>
      <div className="mt-6 text-left">
        <SearchBar />
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="gk-btn-primary">
          Back to Home
        </Link>
        <Link href="/tools" className="gk-btn-secondary">
          Browse All Tools
        </Link>
        <Link href="/categories" className="gk-btn-secondary">
          Browse Categories
        </Link>
      </div>
    </div>
  );
}
