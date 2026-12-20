"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:py-20 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-700">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-extrabold tracking-tight text-[var(--fg)]">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm text-[var(--fg-muted)]">
        An unexpected error occurred while rendering this page. Your local inputs were not sent to
        any server.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="gk-btn-primary">
          Try again
        </button>
        <Link href="/tools" className="gk-btn-secondary">
          Browse all tools
        </Link>
        <Link href="/" className="gk-btn-secondary">
          Return home
        </Link>
      </div>
    </div>
  );
}
