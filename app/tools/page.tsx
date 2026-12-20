import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ALL_TOOLS } from "@/lib/tools/registry";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildMetadata,
} from "@/lib/seo/metadata";
import { ToolsDirectoryClient } from "@/components/tools/ToolsDirectoryClient";

export const metadata = buildMetadata({
  title: "All Tools Directory",
  description: `Browse and search all ${ALL_TOOLS.length} free, privacy-first utility tools across everyday life, work, education, IT, finance, files, writing, lifestyle, and business.`,
  path: "/tools",
});

export default async function ToolsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string; sort?: string }>;
}) {
  const { q = "", cat = "", sort = "" } = await searchParams;
  const trimmed = q.trim();
  const initialCategory = cat.trim();
  const initialSort = sort.trim();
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-sm text-[var(--fg-muted)]"
      >
        <Link href="/" className="hover:text-[var(--accent)] hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[var(--fg)]" aria-current="page">
          All Tools
        </span>
      </nav>

      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
          All Free Utility Tools
        </h1>
        <p className="mt-2 text-base text-[var(--fg-muted)]">
          {ALL_TOOLS.length} free, browser-first tools. Filter by category, favourites, or search
          instantly — no signup required.
        </p>
      </div>

      <ToolsDirectoryClient
        initialQuery={trimmed}
        initialCategory={initialCategory}
        initialSort={initialSort}
      />
    </div>
  );
}
