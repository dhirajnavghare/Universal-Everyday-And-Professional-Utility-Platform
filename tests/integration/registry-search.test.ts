import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CATEGORIES,
  POPULAR_TOOL_SLUGS,
  PROFESSIONS,
  TOOL_COLLECTIONS,
} from "@/lib/constants/site";
import { ALL_TOOLS, getToolBySlug, getToolsByCategory, searchTools } from "@/lib/tools/registry";
import { GET as healthGet } from "@/app/api/health/route";
import sitemap from "@/app/sitemap";
import { GET as robotsGet } from "@/app/robots.txt/route";
import manifest from "@/app/manifest";

describe("Tool Registry & Renderer Integrity", () => {
  it("contains all 9 categories and no duplicate tool slugs or names", () => {
    expect(CATEGORIES.length).toBe(9);
    const slugs = ALL_TOOLS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const names = ALL_TOOLS.map((t) => t.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
    expect(ALL_TOOLS.length).toBe(144);
  });

  it("maps every tool to a valid category, existing related slugs, and a registered ToolRenderer case", () => {
    const validCategories = new Set(CATEGORIES.map((c) => c.slug));
    const rendererSrc = fs.readFileSync(
      path.join(process.cwd(), "components/tools/ToolRenderer.tsx"),
      "utf8"
    );
    const handledKeys = new Set(
      Array.from(rendererSrc.matchAll(/case\s+"([^"]+)":/g), (m) => m[1]!)
    );

    for (const tool of ALL_TOOLS) {
      expect(validCategories.has(tool.category)).toBe(true);
      expect(tool.shortDescription.length).toBeGreaterThan(20);
      expect(
        handledKeys.has(tool.componentKey),
        `Unhandled componentKey "${tool.componentKey}" for "${tool.slug}"`
      ).toBe(true);
      for (const sec of tool.secondaryCategories ?? []) {
        expect(validCategories.has(sec)).toBe(true);
      }
      for (const rel of tool.relatedSlugs) {
        expect(getToolBySlug(rel), `Missing related slug "${rel}" on "${tool.slug}"`).toBeDefined();
      }
    }
  });

  it("populates every category, popular list, profession list, and collection with valid tools", () => {
    for (const cat of CATEGORIES) {
      expect(getToolsByCategory(cat.slug).length).toBeGreaterThan(0);
    }
    for (const slug of POPULAR_TOOL_SLUGS) {
      expect(getToolBySlug(slug)).toBeDefined();
    }
    for (const prof of PROFESSIONS) {
      for (const slug of prof.featuredSlugs) {
        expect(getToolBySlug(slug)).toBeDefined();
      }
    }
    for (const col of TOOL_COLLECTIONS) {
      for (const slug of col.toolSlugs) {
        expect(getToolBySlug(slug)).toBeDefined();
      }
    }
  });

  it("ensures sitemap, robots, and /api/health behave correctly", async () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThanOrEqual(
      ALL_TOOLS.length + CATEGORIES.length + PROFESSIONS.length
    );
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.some((u) => u.endsWith("/tools/age-calculator"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/privacy"))).toBe(true);

    const r = robotsGet();
    expect(r.status).toBe(200);
    const robotsText = await r.text();
    expect(robotsText).toContain("/sitemap.xml");
    expect(robotsText).toContain("Content-Signal: search=yes, ai-input=yes, ai-train=no");
    expect(robotsText).toContain("Allow: /api/mcp");

    const res = await healthGet();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const body = (await res.json()) as { status: string; service: string; timestamp: string };
    expect(body.status).toBe("ok");
    expect(body.service).toBe("free-utility-tools");
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);

    const webManifest = manifest();
    expect(webManifest.name).toBe("Free Utility Tools");
    expect(webManifest.display).toBe("standalone");
    expect(webManifest.shortcuts?.length).toBeGreaterThanOrEqual(3);
  });
});

describe("Global Search (exact, synonym, natural language, partial, empty)", () => {
  it("matches typos via fuzzy search and boosts favourites/recents lightly", () => {
    const fuzzyCalc = searchTools("calcultor", 10);
    expect(fuzzyCalc.length).toBeGreaterThan(0);
    expect(fuzzyCalc.some((t) => t.slug.includes("calculator"))).toBe(true);

    const fuzzyFmt = searchTools("json formater", 10);
    expect(fuzzyFmt[0]?.slug).toBe("json-formatter");

    const base = searchTools("calculator", 20);
    const targetSlug = base[5]?.slug;
    expect(targetSlug).toBeDefined();
    if (targetSlug) {
      const boosted = searchTools("calculator", 20, { favoriteSlugs: [targetSlug] });
      expect(boosted.findIndex((t) => t.slug === targetSlug)).toBeLessThan(
        base.findIndex((t) => t.slug === targetSlug)
      );
    }
  });

  it("finds expected tools for natural-language and task queries", () => {
    expect(searchTools("Calculate my age")[0]?.slug).toBe("age-calculator");
    expect(searchTools("Convert PDF to images")[0]?.slug).toBe("pdf-to-image");
    expect(searchTools("Format JSON")[0]?.slug).toBe("json-formatter");
    expect(searchTools("Calculate working days")[0]?.slug).toBe("working-days-calculator");
    expect(searchTools("Calculate salary increment")[0]?.slug).toBe("salary-increment-calculator");
    expect(searchTools("cgpa to percent")[0]?.slug).toBe("cgpa-calculator");
    expect(searchTools("combine pdf")[0]?.slug).toBe("pdf-merge");
  });

  it("handles empty, whitespace, and nonexistent queries gracefully", () => {
    expect(searchTools("")).toEqual([]);
    expect(searchTools("   ")).toEqual([]);
    expect(searchTools("zzzzqqqqnonexistent999")).toEqual([]);
  });
});
