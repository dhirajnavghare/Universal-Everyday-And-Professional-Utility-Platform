import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { CATEGORIES, getCategoryBySlug, type CategorySlug } from "@/lib/constants/site";
import { getPrimaryToolsByCategory, getToolsByCategory } from "@/lib/tools/registry";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildMetadata,
} from "@/lib/seo/metadata";
import { CategoryIcon } from "@/components/shared/CategoryIcon";
import { ToolCard } from "@/components/tools/ToolCard";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return buildMetadata({ title: "Category Not Found", description: "", noIndex: true });
  return buildMetadata({
    title: `${cat.name} — Free Online Tools`,
    description: cat.description,
    path: `/categories/${cat.slug}`,
    keywords: [cat.name, cat.shortName, "free online tools", "no login"],
  });
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const primaryTools = getPrimaryToolsByCategory(cat.slug as CategorySlug);
  const allTools = getToolsByCategory(cat.slug as CategorySlug);
  const secondaryTools = allTools.filter((t) => t.category !== cat.slug);
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Categories", path: "/categories" },
    { name: cat.name, path: `/categories/${cat.slug}` },
  ]);
  const collectionLd = buildCollectionPageJsonLd({
    name: cat.name,
    description: cat.description,
    path: `/categories/${cat.slug}`,
    items: allTools.map((t) => ({
      name: t.name,
      description: t.shortDescription,
      path: `/tools/${t.slug}`,
    })),
  });
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: breadcrumbLd.itemListElement },
      collectionLd,
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex items-center gap-1.5 text-sm text-[var(--fg-muted)]"
      >
        <Link href="/" className="hover:text-[var(--accent)] hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/categories" className="hover:text-[var(--accent)] hover:underline">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[var(--fg)]">{cat.shortName}</span>
      </nav>

      <div className="flex items-start gap-4">
        <span
          className={`hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${cat.accentClass}`}
        >
          <CategoryIcon name={cat.icon} className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">{cat.name}</h1>
          <p className="mt-2 max-w-3xl text-base text-[var(--fg-muted)]">{cat.description}</p>
          <p className="mt-1 text-sm font-semibold text-[var(--accent)]">
            {primaryTools.length} primary {primaryTools.length === 1 ? "tool" : "tools"}
            {secondaryTools.length > 0
              ? ` · ${secondaryTools.length} related from other categories`
              : ""}{" "}
            — no signup required
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {primaryTools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>

      {secondaryTools.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-[var(--fg)]">
            Also helpful from other categories
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {secondaryTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} showCategory />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
