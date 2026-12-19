import type { MetadataRoute } from "next";
import { CATEGORIES, PROFESSIONS, SITE_CONFIG } from "@/lib/constants/site";
import { getAllToolSlugs } from "@/lib/tools/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.url;
  const now = new Date();

  const staticRoutes = [
    "",
    "/tools",
    "/categories",
    "/professions",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/licenses",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1.0 : 0.7,
  }));

  const categoryRoutes = CATEGORIES.map((c) => ({
    url: `${base}/categories/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const professionRoutes = PROFESSIONS.map((p) => ({
    url: `${base}/professions/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const toolRoutes = getAllToolSlugs().map((slug) => ({
    url: `${base}/tools/${slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...professionRoutes, ...toolRoutes];
}
