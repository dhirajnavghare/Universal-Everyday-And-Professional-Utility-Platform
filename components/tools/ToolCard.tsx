import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategoryBySlug } from "@/lib/constants/site";
import type { ToolDefinition } from "@/lib/tools/types";

export function ToolCard({
  tool,
  showCategory = false,
}: {
  tool: ToolDefinition;
  showCategory?: boolean;
}) {
  const cat = showCategory ? getCategoryBySlug(tool.category) : undefined;

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="gk-card group flex flex-col justify-between p-4 transition hover:border-[var(--accent)] hover:shadow-md focus-visible:ring-2"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--fg)] group-hover:text-[var(--accent)]">
            {tool.name}
          </h3>
          {tool.badge && (
            <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
              {tool.badge}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-muted)] line-clamp-2">
          {tool.shortDescription}
        </p>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[var(--accent)]">
        <span className="text-[var(--fg-subtle)] font-medium">
          {cat ? cat.shortName : "Free · Browser-first"}
        </span>
        <span className="inline-flex items-center gap-1">
          Open{" "}
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
