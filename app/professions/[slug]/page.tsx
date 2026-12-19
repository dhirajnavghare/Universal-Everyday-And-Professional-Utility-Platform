import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { PROFESSIONS, getProfessionBySlug } from "@/lib/constants/site";
import { getToolBySlug, getToolsByCategory, type ToolDefinition } from "@/lib/tools/registry";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildMetadata,
} from "@/lib/seo/metadata";
import { ToolCard } from "@/components/tools/ToolCard";

export function generateStaticParams() {
  return PROFESSIONS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prof = getProfessionBySlug(slug);
  if (!prof) return buildMetadata({ title: "Not Found", description: "", noIndex: true });
  return buildMetadata({
    title: `Tools for ${prof.name}`,
    description: prof.description,
    path: `/professions/${prof.slug}`,
    keywords: [prof.name, "free utility tools", "online tools", "no login"],
  });
}

export default async function ProfessionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prof = getProfessionBySlug(slug);
  if (!prof) notFound();

  const featured = prof.featuredSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is ToolDefinition => Boolean(t));
  const featuredSet = new Set(featured.map((t) => t.slug));

  const additional: ToolDefinition[] = [];
  for (const cat of prof.categories) {
    for (const tool of getToolsByCategory(cat)) {
      if (!featuredSet.has(tool.slug) && !additional.some((a) => a.slug === tool.slug)) {
        additional.push(tool);
      }
    }
  }

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "By Role", path: "/professions" },
    { name: prof.name, path: `/professions/${prof.slug}` },
  ]);
  const collectionLd = buildCollectionPageJsonLd({
    name: `Tools for ${prof.name}`,
    description: prof.description,
    path: `/professions/${prof.slug}`,
    items: [...featured, ...additional.slice(0, 16)].map((t) => ({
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
        <Link href="/professions" className="hover:text-[var(--accent)] hover:underline">
          By Role
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[var(--fg)]">{prof.name}</span>
      </nav>

      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        Tools for {prof.name}
      </h1>
      <p className="mt-2 max-w-3xl text-base text-[var(--fg-muted)]">{prof.description}</p>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-bold text-[var(--fg)]">Recommended starter tools</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {featured.map((t) => (
            <ToolCard key={t.slug} tool={t} showCategory />
          ))}
        </div>
      </section>

      {additional.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-[var(--fg)]">More relevant tools</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {additional.slice(0, 16).map((t) => (
              <ToolCard key={t.slug} tool={t} showCategory />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
