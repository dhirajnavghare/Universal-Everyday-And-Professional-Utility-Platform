import type { CategorySlug } from "@/lib/constants/site";

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: string;
  name: string;
  shortDescription: string;
  category: CategorySlug;
  secondaryCategories?: CategorySlug[];
  keywords: string[];
  /** Key mapping to the dynamic client component renderer */
  componentKey: string;
  /** Optional configuration passed into reusable tool engines */
  config?: Record<string, string | number | boolean>;
  relatedSlugs: string[];
  examples?: string[];
  instructions?: string[];
  faqs?: ToolFaq[];
  privacyNote?: string;
  disclaimer?: string;
  featured?: boolean;
  /** Mark tools that support print/PDF export */
  printable?: boolean;
  /** Optional badge like "Browser-only" */
  badge?: string;
}
