import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllToolSlugs, getToolBySlug } from "@/lib/tools/registry";
import { getToolSeoContent } from "@/lib/tools/seo-content";
import { buildMetadata } from "@/lib/seo/metadata";
import { ToolShell } from "@/components/tools/ToolShell";
import { ToolRenderer } from "@/components/tools/ToolRenderer";

export function generateStaticParams() {
  return getAllToolSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool)
    return buildMetadata({
      title: "Tool Not Found",
      description: "Tool not found.",
      path: `/tools/${slug}`,
      noIndex: true,
    });
  const seo = getToolSeoContent(tool);
  return buildMetadata({
    title: seo?.seoTitle ?? `${tool.name} — Free Online Tool`,
    description:
      seo?.seoDescription ??
      `${tool.shortDescription} Free, accessible, privacy-first, and no login required.`,
    path: `/tools/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  return (
    <ToolShell tool={tool}>
      <ToolRenderer tool={tool} />
    </ToolShell>
  );
}
