import type { CategorySlug } from "@/lib/constants/site";
import type { ToolDefinition } from "./types";
import { EVERYDAY_TOOLS } from "./definitions/everyday";
import { PRODUCTIVITY_TOOLS } from "./definitions/productivity";
import { DEVELOPER_TOOLS } from "./definitions/developer";
import { EDUCATION_TOOLS } from "./definitions/education";
import { FINANCE_TOOLS } from "./definitions/finance";
import { DOCUMENT_TOOLS } from "./definitions/documents";
import { WRITING_TOOLS } from "./definitions/writing";
import { LIFESTYLE_TOOLS } from "./definitions/lifestyle";
import { BUSINESS_TOOLS } from "./definitions/business";

export type { ToolDefinition, ToolFaq } from "./types";

export const ALL_TOOLS: ToolDefinition[] = [
  ...EVERYDAY_TOOLS,
  ...PRODUCTIVITY_TOOLS,
  ...DEVELOPER_TOOLS,
  ...EDUCATION_TOOLS,
  ...FINANCE_TOOLS,
  ...DOCUMENT_TOOLS,
  ...WRITING_TOOLS,
  ...LIFESTYLE_TOOLS,
  ...BUSINESS_TOOLS,
];

const TOOL_BY_SLUG = new Map<string, ToolDefinition>(ALL_TOOLS.map((t) => [t.slug, t]));

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOL_BY_SLUG.get(slug);
}

export function getToolsByCategory(category: CategorySlug): ToolDefinition[] {
  return ALL_TOOLS.filter(
    (t) => t.category === category || t.secondaryCategories?.includes(category)
  );
}

export function getRelatedTools(tool: ToolDefinition, limit = 6): ToolDefinition[] {
  const seen = new Set<string>([tool.slug]);
  const out: ToolDefinition[] = [];
  for (const slug of tool.relatedSlugs) {
    const found = TOOL_BY_SLUG.get(slug);
    if (found && !seen.has(found.slug)) {
      seen.add(found.slug);
      out.push(found);
    }
  }
  if (out.length < limit) {
    for (const candidate of ALL_TOOLS) {
      if (out.length >= limit) break;
      if (candidate.category === tool.category && !seen.has(candidate.slug)) {
        seen.add(candidate.slug);
        out.push(candidate);
      }
    }
  }
  return out.slice(0, limit);
}

export function searchTools(query: string, limit = 24): ToolDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const stopWords = new Set([
    "a",
    "an",
    "the",
    "my",
    "to",
    "for",
    "of",
    "in",
    "on",
    "with",
    "how",
    "i",
    "me",
    "and",
    "or",
  ]);
  const rawTokens = q.split(/[^a-z0-9+]+/).filter(Boolean);
  const tokens = rawTokens.filter((t) => !stopWords.has(t));
  const effectiveTokens = tokens.length > 0 ? tokens : rawTokens;

  const scored: Array<{ tool: ToolDefinition; score: number }> = [];

  for (const tool of ALL_TOOLS) {
    const name = tool.name.toLowerCase();
    const desc = tool.shortDescription.toLowerCase();
    const slug = tool.slug.toLowerCase();
    const kwText = tool.keywords.join(" ").toLowerCase();
    const cat = `${tool.category} ${(tool.secondaryCategories ?? []).join(" ")}`.toLowerCase();

    let score = 0;
    if (name === q || slug === q) score += 200;
    if (name.startsWith(q)) score += 90;
    if (name.includes(q)) score += 60;
    if (kwText.includes(q)) score += 50;
    if (desc.includes(q)) score += 25;

    let matchedCount = 0;
    for (const tok of effectiveTokens) {
      let matched = false;
      if (name.includes(tok)) {
        score += 30;
        matched = true;
      } else if (kwText.includes(tok)) {
        score += 22;
        matched = true;
      } else if (slug.includes(tok)) {
        score += 18;
        matched = true;
      } else if (desc.includes(tok)) {
        score += 10;
        matched = true;
      } else if (cat.includes(tok)) {
        score += 8;
        matched = true;
      }
      if (matched) matchedCount++;
    }

    if (matchedCount === effectiveTokens.length && effectiveTokens.length > 1) {
      score += 40;
    }

    if (score > 0) {
      scored.push({ tool, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
    .slice(0, limit)
    .map((s) => s.tool);
}

export function getAllToolSlugs(): string[] {
  return ALL_TOOLS.map((t) => t.slug);
}
