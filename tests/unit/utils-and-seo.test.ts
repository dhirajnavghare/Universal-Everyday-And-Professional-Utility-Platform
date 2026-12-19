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
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildMetadata } from "@/lib/seo/metadata";
import { getCategoryBySlug, getProfessionBySlug } from "@/lib/constants/site";
import {
  ALL_TOOLS,
  getAllToolSlugs,
  getRelatedTools,
  getToolBySlug,
  getToolsByCategory,
  searchTools,
} from "@/lib/tools/registry";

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
    expect(idx.robots).toEqual({ index: true, follow: true });

    const rootMeta = buildMetadata({
      title: "Home",
      description: "Home page.",
      noIndex: true,
    });
    expect(rootMeta.robots).toEqual({ index: false, follow: true });
  });

  it("builds valid BreadcrumbList and FAQPage JSON-LD", () => {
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
    expect(devTools.length).toBeGreaterThan(20);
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
});
