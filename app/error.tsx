"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Something went wrong</h1>
      <p className="mt-3 text-sm text-[var(--fg-muted)]">
        An unexpected error occurred while rendering this page. Your local inputs were not sent to
        any server.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="gk-btn-primary">
          Try again
        </button>
        <Link href="/" className="gk-btn-secondary">
          Return home
        </Link>
      </div>
    </div>
  );
}
