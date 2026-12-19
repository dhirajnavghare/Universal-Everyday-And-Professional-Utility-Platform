import Link from "next/link";
import { CATEGORIES } from "@/lib/constants/site";
import { getToolsByCategory } from "@/lib/tools/registry";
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
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        Browse by Category
      </h1>
      <p className="mt-2 max-w-2xl text-base text-[var(--fg-muted)]">
        Choose a category below to see every related calculator, converter, planner, and template.
      </p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => {
          const count = getToolsByCategory(cat.slug).length;
          return (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="gk-card group p-6 transition hover:border-[var(--accent)] hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${cat.accentClass}`}
                >
                  <CategoryIcon name={cat.icon} className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold text-[var(--fg-subtle)]">{count} tools</span>
              </div>
              <h2 className="mt-4 text-xl font-bold text-[var(--fg)] group-hover:text-[var(--accent)]">
                {cat.name}
              </h2>
              <p className="mt-2 text-sm text-[var(--fg-muted)]">{cat.description}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
