import Link from "next/link";
import { SearchBar } from "@/components/search/SearchBar";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <p className="text-sm font-bold uppercase tracking-wide text-[var(--accent)]">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-[var(--fg)]">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 text-base text-[var(--fg-muted)]">
        Try searching for the calculator, converter, or utility you need below.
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
      </div>
    </div>
  );
}
