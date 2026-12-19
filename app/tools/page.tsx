import Link from "next/link";
import { CATEGORIES } from "@/lib/constants/site";
import { ALL_TOOLS, searchTools } from "@/lib/tools/registry";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildMetadata,
} from "@/lib/seo/metadata";
import { ToolCard } from "@/components/tools/ToolCard";
import { SearchBar } from "@/components/search/SearchBar";

export const metadata = buildMetadata({
  title: "All Tools Directory",
  description: `Browse and search all ${ALL_TOOLS.length} free, privacy-first utility tools across everyday life, work, education, IT, finance, files, writing, lifestyle, and business.`,
  path: "/tools",
});

export default async function ToolsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const trimmed = q.trim();
  const displayTools = trimmed ? searchTools(trimmed, 100) : ALL_TOOLS;
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "All Tools", path: "/tools" },
  ]);
  const collectionLd = buildCollectionPageJsonLd({
    name: "All Free Utility Tools",
    description: `${ALL_TOOLS.length} free, browser-first utility tools. No signup required.`,
    path: "/tools",
    items: ALL_TOOLS.map((t) => ({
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
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
          All Free Utility Tools
        </h1>
        <p className="mt-2 text-base text-[var(--fg-muted)]">
          {trimmed
            ? `Showing ${displayTools.length} matching tool(s) for "${trimmed}".`
            : `${ALL_TOOLS.length} free, browser-first tools. No signup required.`}
        </p>
      </div>

      <div className="mt-6 max-w-2xl">
        <SearchBar />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={`/categories/${c.slug}`}
            className="rounded-full border border-[var(--border-strong)] bg-white px-3.5 py-1.5 text-sm font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {c.shortName}
          </Link>
        ))}
      </div>

      {displayTools.length === 0 ? (
        <div className="mt-10 gk-card p-8 text-center">
          <p className="text-lg font-bold text-[var(--fg)]">No matching tools found</p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Try broader keywords or browse by category above.
          </p>
          <Link href="/tools" className="gk-btn-primary mt-4 inline-flex">
            Show all tools
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {displayTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} showCategory />
          ))}
        </div>
      )}
    </div>
  );
}
