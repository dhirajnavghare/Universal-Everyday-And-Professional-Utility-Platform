"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Users } from "lucide-react";

export interface RoleSummary {
  slug: string;
  name: string;
  description: string;
  starterCount: number;
}

export interface KitSummary {
  slug: string;
  title: string;
  description: string;
  tools: Array<{ slug: string; name: string }>;
}

export function DiscoveryTabs({ roles, kits }: { roles: RoleSummary[]; kits: KitSummary[] }) {
  const [tab, setTab] = useState<"roles" | "kits">("roles");

  const onTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setTab((prev) => (prev === "roles" ? "kits" : "roles"));
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-labelledby="discovery-heading">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="discovery-heading"
            className="text-2xl font-extrabold tracking-tight text-[var(--fg)]"
          >
            Shortcuts for your task
          </h2>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Jump straight in by your role or pick a ready-made kit of related tools.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Browse shortcuts"
            onKeyDown={onTabKeyDown}
            className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--surface-muted)] p-1"
          >
            <button
              id="tab-roles"
              type="button"
              role="tab"
              aria-selected={tab === "roles"}
              aria-controls="panel-roles"
              onClick={() => setTab("roles")}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition cursor-pointer ${
                tab === "roles"
                  ? "bg-white text-[var(--accent)] shadow-xs"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              By role ({roles.length})
            </button>
            <button
              id="tab-kits"
              type="button"
              role="tab"
              aria-selected={tab === "kits"}
              aria-controls="panel-kits"
              onClick={() => setTab("kits")}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition cursor-pointer ${
                tab === "kits"
                  ? "bg-white text-[var(--accent)] shadow-xs"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Tool kits ({kits.length})
            </button>
          </div>

          <Link
            href="/professions"
            className="text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            All roles →
          </Link>
        </div>
      </div>

      {tab === "roles" ? (
        <div
          id="panel-roles"
          role="tabpanel"
          aria-labelledby="tab-roles"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {roles.map((prof) => (
            <Link
              key={prof.slug}
              href={`/professions/${prof.slug}`}
              className="gk-card-interactive group flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-[var(--fg)] group-hover:text-[var(--accent)]">
                    {prof.name}
                  </h3>
                  <span className="gk-tabular shrink-0 rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--fg-subtle)]">
                    {prof.starterCount} starter
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[var(--fg-muted)]">{prof.description}</p>
              </div>
              <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                Open toolkit{" "}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div
          id="panel-kits"
          role="tabpanel"
          aria-labelledby="tab-kits"
          className="grid gap-4 md:grid-cols-2"
        >
          {kits.map((col) => (
            <div key={col.slug} className="gk-card p-5 bg-[var(--surface-tint)]">
              <h3 className="text-lg font-bold text-[var(--fg)]">{col.title}</h3>
              <p className="mt-1 text-sm text-[var(--fg-muted)]">{col.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {col.tools.map((t) => (
                  <Link
                    key={t.slug}
                    href={`/tools/${t.slug}`}
                    className="rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {t.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
