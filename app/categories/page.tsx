import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { CATEGORIES } from "@/lib/constants/site";
import { getPrimaryToolsByCategory, getToolsByCategory } from "@/lib/tools/registry";
import { buildMetadata } from "@/lib/seo/metadata";
import { CategoryIcon } from "@/components/shared/CategoryIcon";

export const metadata = buildMetadata({
  title: "Browse Categories",
  description:
    "Explore all 9 utility categories: everyday, productivity, developer, education, finance, documents, writing, lifestyle, and business.",
  path: "/categories",
});

export default function CategoriesPage() {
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
          Categories
        </span>
      </nav>

      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        Browse by Category
      </h1>
      <p className="mt-2 max-w-2xl text-base text-[var(--fg-muted)]">
        85 unique tools across 9 categories. Primary counts add up to 85; related tools from other
        categories are listed inside each page.
      </p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => {
          const primaryTools = getPrimaryToolsByCategory(cat.slug);
          const totalInCat = getToolsByCategory(cat.slug).length;
          const extra = Math.max(0, totalInCat - primaryTools.length);
          return (
            <div key={cat.slug} className="gk-card-interactive flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${cat.accentClass}`}
                  >
                    <CategoryIcon name={cat.icon} className="h-5 w-5" />
                  </span>
                  <span className="gk-tabular rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-semibold text-[var(--fg-subtle)]">
                    {primaryTools.length} {primaryTools.length === 1 ? "tool" : "tools"}
                    {extra > 0 ? ` (+${extra} related)` : ""}
                  </span>
                </div>
                <Link
                  href={`/categories/${cat.slug}`}
                  className="mt-4 block text-xl font-bold text-[var(--fg)] hover:text-[var(--accent)]"
                >
                  {cat.name}
                </Link>
                <p className="mt-2 text-sm text-[var(--fg-muted)]">{cat.description}</p>
                {primaryTools.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {primaryTools.slice(0, 3).map((tool) => (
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
                href={`/categories/${cat.slug}`}
                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Explore {cat.shortName}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
