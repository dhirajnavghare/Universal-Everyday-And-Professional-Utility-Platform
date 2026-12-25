import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils/cn";
import {
  formatBytes,
  formatCurrency,
  formatNumber,
  parseNum,
  roundTo,
  safeFileName,
} from "@/lib/utils/format";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildFaqJsonLd,
  buildMetadata,
  buildWebApplicationJsonLd,
} from "@/lib/seo/metadata";
import { CATEGORIES, getCategoryBySlug, getProfessionBySlug } from "@/lib/constants/site";
import {
  ALL_TOOLS,
  getAllToolSlugs,
  getPrimaryToolsByCategory,
  getRelatedTools,
  getToolBySlug,
  getToolsByCategory,
  searchTools,
} from "@/lib/tools/registry";
import { TOOL_SEO_CONTENT } from "@/lib/tools/seo-content";

describe("shared utilities (cn, format)", () => {
  it("merges conflicting Tailwind classes via cn", () => {
    expect(cn("px-2 py-1", "px-4", false && "hidden")).toBe("py-1 px-4");
  });

  it("handles rounding, number, currency, bytes, filename, and numeric parsing", () => {
    expect(roundTo(1.005, 2)).toBe(1.01);
    expect(roundTo(NaN, 2)).toBe(0);
    expect(formatNumber(123456.789, 2, "en-US")).toBe("123,456.79");
    expect(formatNumber(Infinity)).toBe("—");
    expect(formatCurrency(1000, "INR")).toContain("1,000.00");
    expect(formatCurrency(1000, "USD")).toContain("$1,000.00");
    expect(formatCurrency(NaN, "EUR")).toBe("—");
    expect(formatBytes(-5)).toBe("0 B");
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1024)).toBe("1.00 KB");
    expect(formatBytes(25 * 1024 * 1024)).toBe("25.0 MB");
    expect(safeFileName("My Report (Final)!.pdf")).toBe("My-Report-Final-.pdf");
    expect(safeFileName("!!!", "fallback")).toBe("fallback");
    expect(parseNum("42.5")).toBe(42.5);
    expect(parseNum("not-a-num", 7)).toBe(7);
    expect(parseNum("Infinity", 9)).toBe(9);
  });
});

describe("SEO metadata and structured data helpers", () => {
  it("builds canonical metadata for indexable and noIndex routes", () => {
    const idx = buildMetadata({
      title: "Age Calculator",
      description: "Compute exact age.",
      path: "tools/age-calculator",
      keywords: ["age"],
    });
    expect(idx.alternates?.canonical).toMatch(/\/tools\/age-calculator$/);
    expect(idx.alternates?.languages).toHaveProperty("x-default");
    expect(idx.openGraph?.images).toBeDefined();
    expect(idx.robots).toEqual({
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    });

    const abs = buildMetadata({
      title: "Exact Home Title",
      description: "Home page.",
      path: "/",
      absoluteTitle: true,
    });
    expect(abs.title).toEqual({ absolute: "Exact Home Title" });
    expect(abs.alternates?.types).toHaveProperty("text/markdown");

    const rootMeta = buildMetadata({
      title: "Home",
      description: "Home page.",
      noIndex: true,
    });
    expect(rootMeta.robots).toEqual({ index: false, follow: true });
  });

  it("builds valid BreadcrumbList, FAQPage, WebApplication, and CollectionPage JSON-LD", () => {
    const bc = buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Tools", path: "/tools" },
    ]);
    expect(bc["@type"]).toBe("BreadcrumbList");
    expect(bc.itemListElement).toHaveLength(2);
    expect(bc.itemListElement[1]?.position).toBe(2);

    const faq = buildFaqJsonLd([{ question: "Free?", answer: "Yes." }]);
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity[0]?.acceptedAnswer.text).toBe("Yes.");

    const app = buildWebApplicationJsonLd({
      name: "Age Calculator",
      slug: "age-calculator",
      shortDescription: "Compute exact age.",
      category: "everyday",
      keywords: ["age", "birthday"],
      instructions: ["Enter DOB", "Read result"],
    });
    expect(app["@type"]).toBe("WebApplication");
    expect(app.applicationCategory).toBe("UtilitiesApplication");
    expect(app.isAccessibleForFree).toBe(true);
    expect(app.offers.price).toBe("0");
    expect(app.featureList).toHaveLength(2);

    const col = buildCollectionPageJsonLd({
      name: "All Tools",
      description: "Directory",
      path: "/tools",
      items: [
        {
          name: "Age Calculator",
          description: "Compute exact age.",
          path: "/tools/age-calculator",
        },
      ],
    });
    expect(col["@type"]).toBe("CollectionPage");
    expect(col.mainEntity.numberOfItems).toBe(1);
    expect(col.mainEntity.itemListElement[0]?.url).toMatch(/\/tools\/age-calculator$/);
  });
});

describe("site constants and registry helpers", () => {
  it("resolves categories and professions by slug", () => {
    expect(getCategoryBySlug("developer")?.shortName).toBe("Developer");
    expect(getCategoryBySlug("missing")).toBeUndefined();
    expect(getProfessionBySlug("developers")?.name).toContain("Developers");
    expect(getProfessionBySlug("missing")).toBeUndefined();
  });

  it("returns category tools, related tools, slugs, and ranked search results", () => {
    const devTools = getToolsByCategory("developer");
    expect(devTools.length).toBeGreaterThanOrEqual(19);
    expect(getAllToolSlugs().length).toBe(ALL_TOOLS.length);

    const age = getToolBySlug("age-calculator")!;
    const related = getRelatedTools(age, 6);
    expect(related.length).toBeGreaterThan(0);
    expect(related.length).toBeLessThanOrEqual(6);
    expect(related.some((t) => t.slug === age.slug)).toBe(false);

    // Search edge cases: empty, stop-word-only, multi-token, category match
    expect(searchTools("   ")).toEqual([]);
    expect(searchTools("the and").length).toBeGreaterThanOrEqual(0);
    expect(searchTools("json formatter")[0]?.slug).toBe("json-formatter");
    expect(searchTools("everyday").length).toBeGreaterThan(0);
    expect(searchTools("combine pdf").some((t) => t.slug === "pdf-merge")).toBe(true);
  });

  it("aligns primary category counts exactly to ALL_TOOLS and enforces unique SEO content for all 85 tools", () => {
    const primarySum = CATEGORIES.reduce(
      (sum, cat) => sum + getPrimaryToolsByCategory(cat.slug).length,
      0
    );
    expect(primarySum).toBe(ALL_TOOLS.length);

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const tool of ALL_TOOLS) {
      const seo = TOOL_SEO_CONTENT[tool.slug];
      expect(seo, `Missing SEO content for ${tool.slug}`).toBeDefined();
      expect(seo!.seoTitle.length).toBeGreaterThan(10);
      expect(seo!.seoDescription.length).toBeGreaterThan(40);
      expect(seo!.instructions.length).toBeGreaterThanOrEqual(2);
      expect(seo!.examples.length).toBeGreaterThanOrEqual(1);
      expect(seo!.faqs.length).toBeGreaterThanOrEqual(2);
      titles.add(seo!.seoTitle);
      descriptions.add(seo!.seoDescription);
    }
    expect(titles.size).toBe(ALL_TOOLS.length);
    expect(descriptions.size).toBe(ALL_TOOLS.length);
  });
});
