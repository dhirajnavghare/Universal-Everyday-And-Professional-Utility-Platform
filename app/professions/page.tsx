import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { PROFESSIONS } from "@/lib/constants/site";
import { getToolBySlug, type ToolDefinition } from "@/lib/tools/registry";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Browse by Profession or Activity",
  description:
    "Find curated toolkits for developers, employees, teachers, students, accountants, freelancers, business owners, homemakers, and seniors.",
  path: "/professions",
});

export default function ProfessionsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex items-center gap-1.5 text-sm text-[var(--fg-muted)]"
      >
        <Link href="/" className="hover:text-[var(--accent)] hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[var(--fg)]" aria-current="page">
          By Role
        </span>
      </nav>

      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        Browse by Role or Activity
      </h1>
      <p className="mt-2 max-w-2xl text-base text-[var(--fg-muted)]">
        These tools are built for everyone. Pick your role or everyday need to jump straight to
        relevant utilities.
      </p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PROFESSIONS.map((prof) => {
          const preview = prof.featuredSlugs
            .slice(0, 3)
            .map((s) => getToolBySlug(s))
            .filter((t): t is ToolDefinition => Boolean(t));
          return (
            <div key={prof.slug} className="gk-card-interactive flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/professions/${prof.slug}`}
                    className="text-xl font-bold text-[var(--fg)] hover:text-[var(--accent)]"
                  >
                    {prof.name}
                  </Link>
                  <span className="gk-tabular shrink-0 rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-semibold text-[var(--fg-subtle)]">
                    {prof.featuredSlugs.length} starter
                  </span>
                </div>
                <p className="mt-2 text-sm text-[var(--fg-muted)]">{prof.description}</p>
                {preview.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {preview.map((tool) => (
                      <Link
                        key={tool.slug}
                        href={`/tools/${tool.slug}`}
                        className="rounded-md border border-[var(--border)] bg-[var(--surface-tint)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        {tool.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <Link
                href={`/professions/${prof.slug}`}
                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Open toolkit
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
