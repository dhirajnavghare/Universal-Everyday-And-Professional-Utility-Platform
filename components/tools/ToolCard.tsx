import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { getCategoryBySlug } from "@/lib/constants/site";
import type { ToolDefinition } from "@/lib/tools/types";

const FILE_TOOL_KEYS = new Set(["pdf-tool", "pdf-to-image", "image-tool"]);

export function ToolCard({
  tool,
  showCategory = false,
}: {
  tool: ToolDefinition;
  showCategory?: boolean;
}) {
  const cat = showCategory ? getCategoryBySlug(tool.category) : undefined;
  const isFileTool = FILE_TOOL_KEYS.has(tool.componentKey);
  const badgeLabel = tool.badge ?? (isFileTool ? "No upload" : undefined);

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="gk-card-interactive group flex flex-col justify-between p-4 focus-visible:ring-2"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--fg)] group-hover:text-[var(--accent)]">
            {tool.name}
          </h3>
          {badgeLabel && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
              {isFileTool && <Lock className="h-2.5 w-2.5" aria-hidden="true" />}
              {badgeLabel}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-muted)] line-clamp-2">
          {tool.shortDescription}
        </p>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[var(--accent)]">
        <span className="text-[var(--fg-subtle)] font-medium">
          {cat ? cat.shortName : isFileTool ? "Runs on device" : "Instant · Local"}
        </span>
        <span className="inline-flex items-center gap-1">
          Use tool{" "}
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
