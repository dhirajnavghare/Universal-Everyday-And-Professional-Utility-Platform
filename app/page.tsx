import Link from "next/link";
import { ArrowRight, CheckCircle2, Code2, Lock } from "lucide-react";
import {
  CATEGORIES,
  POPULAR_TOOL_SLUGS,
  PROFESSIONS,
  SITE_CONFIG,
  TOOL_COLLECTIONS,
} from "@/lib/constants/site";
import { HOME_FAQS } from "@/lib/agent/content";
import { ALL_TOOLS, getPrimaryToolsByCategory, getToolBySlug } from "@/lib/tools/registry";
import { buildMetadata } from "@/lib/seo/metadata";
import { SearchBar } from "@/components/search/SearchBar";
import { CategoryIcon } from "@/components/shared/CategoryIcon";
import { ToolCard } from "@/components/tools/ToolCard";
import { PersonalShortcuts } from "@/components/home/PersonalShortcuts";
import { DiscoveryTabs } from "@/components/home/DiscoveryTabs";

export const metadata = buildMetadata({
  title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
  description: SITE_CONFIG.description,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  const popularTools = POPULAR_TOOL_SLUGS.map((s) => getToolBySlug(s)).filter(
    (t): t is NonNullable<typeof t> => Boolean(t)
  );

  const orgId = `${SITE_CONFIG.url}/#organization`;
  const websiteId = `${SITE_CONFIG.url}/#website`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.url,
        description: SITE_CONFIG.description,
        logo: `${SITE_CONFIG.url}/icon.svg`,
        founder: {
          "@type": "Person",
          name: SITE_CONFIG.creatorName,
          url: SITE_CONFIG.creatorUrl,
        },
        sameAs: SITE_CONFIG.sameAs,
        ...(SITE_CONFIG.contactEmail
          ? {
              email: SITE_CONFIG.contactEmail,
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer support",
                email: SITE_CONFIG.contactEmail,
                url: `${SITE_CONFIG.url}/contact`,
              },
            }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.url,
        description: SITE_CONFIG.description,
        publisher: { "@id": orgId },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_CONFIG.url}/tools?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "CollectionPage",
        "@id": `${SITE_CONFIG.url}/#collection`,
        name: `${SITE_CONFIG.name} Directory`,
        url: SITE_CONFIG.url,
        description: SITE_CONFIG.description,
        isPartOf: { "@id": websiteId },
        about: { "@id": orgId },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: CATEGORIES.map((cat, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: cat.name,
            description: cat.description,
            url: `${SITE_CONFIG.url}/categories/${cat.slug}`,
          })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: HOME_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      {/* Condensed search-first hero so Essential Tools sit high above the fold */}
      <section className="gk-hero border-b border-[var(--border)]">
        <div className="mx-auto max-w-5xl px-4 pb-8 pt-8 text-center sm:px-6 sm:pb-10 sm:pt-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)] sm:text-4xl lg:text-5xl">
            {SITE_CONFIG.tagline}
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm text-[var(--fg-muted)] sm:text-base">
            {ALL_TOOLS.length} unique browser-first tools for work, study, coding, finance, PDFs,
            and daily life — free with no signup required.
          </p>

          <div className="mx-auto mt-5 max-w-2xl text-left">
            <SearchBar large />
          </div>
          <div className="mx-auto mt-3 flex max-w-3xl flex-wrap items-center justify-center gap-2 text-xs text-[var(--fg-subtle)]">
            <span>Quick jump:</span>
            {[
              { slug: "age-calculator", label: "Age Calculator" },
              { slug: "percentage-calculator", label: "Percentage" },
              { slug: "bill-splitter", label: "Restaurant Bill" },
              { slug: "working-days-calculator", label: "Working Days" },
              { slug: "pdf-merge", label: "Merge PDF" },
              { slug: "json-formatter", label: "Format JSON" },
            ].map(({ slug, label }) => {
              const t = getToolBySlug(slug);
              if (!t) return null;
              return (
                <Link
                  key={slug}
                  href={`/tools/${slug}`}
                  className="inline-flex min-h-[34px] items-center rounded-full border border-[var(--border-strong)] bg-white px-3 py-1 font-medium text-[var(--fg-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {label}
                </Link>
              );
            })}
          </div>

          <div className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--fg-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              100% client-side — 0 files uploaded
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              WCAG 2.2 AA &amp; mobile-ready
            </span>
            <a
              href="https://github.com/dhirajnavghare/Universal-Everyday-And-Professional-Utility-Platform"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[var(--accent)] hover:underline"
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              Open-source (AGPL-3.0)
            </a>
          </div>
        </div>
      </section>

      {/* Optional local shortcuts (only renders if user has saved favourites/recents) */}
      <PersonalShortcuts />

      {/* Popular / Essential tools */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--fg)]">
              Essential tools
            </h2>
            <p className="mt-1 text-sm text-[var(--fg-muted)]">
              Start right away with frequently needed calculators and utilities.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            Browse all {ALL_TOOLS.length} tools{" "}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {popularTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} showCategory />
          ))}
        </div>
      </section>

      {/* Browse by category (primary counts sum exactly to ALL_TOOLS.length = 85) */}
      <section className="border-y border-[var(--border)] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[var(--fg)]">
                Browse by category
              </h2>
              <p className="mt-1 text-sm text-[var(--fg-muted)]">
                {ALL_TOOLS.length} unique tools organized across {CATEGORIES.length} categories.
              </p>
            </div>
            <Link
              href="/categories"
              className="text-sm font-semibold text-[var(--accent)] hover:underline"
            >
              View all categories →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const count = getPrimaryToolsByCategory(cat.slug).length;
              return (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="gk-card-interactive group flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${cat.accentClass}`}
                      >
                        <CategoryIcon name={cat.icon} className="h-5 w-5" />
                      </span>
                      <span className="gk-tabular rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-semibold text-[var(--fg-subtle)]">
                        {count} {count === 1 ? "tool" : "tools"}
                      </span>
                    </div>
                    <h3 className="mt-3.5 text-lg font-bold text-[var(--fg)] group-hover:text-[var(--accent)]">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--fg-muted)]">{cat.description}</p>
                  </div>
                  <span className="mt-3.5 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)]">
                    Explore {cat.shortName}{" "}
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Merged Role + Tool Kits tabbed discovery */}
      <DiscoveryTabs
        roles={PROFESSIONS.map((prof) => ({
          slug: prof.slug,
          name: prof.name,
          description: prof.description,
          starterCount: prof.featuredSlugs.length,
        }))}
        kits={TOOL_COLLECTIONS.map((col) => ({
          slug: col.slug,
          title: col.title,
          description: col.description,
          tools: col.toolSlugs
            .map((slug) => getToolBySlug(slug))
            .filter((t): t is NonNullable<typeof t> => Boolean(t))
            .map((t) => ({ slug: t.slug, name: t.name })),
        }))}
      />

      {/* Frequently asked questions (matches FAQPage JSON-LD) */}
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6" aria-labelledby="home-faq-heading">
        <h2
          id="home-faq-heading"
          className="text-2xl font-extrabold tracking-tight text-[var(--fg)]"
        >
          Frequently asked questions
        </h2>
        <div className="mt-5 space-y-3">
          {HOME_FAQS.map((faq) => (
            <details key={faq.question} className="gk-card group p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-[var(--fg)]">
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-lg leading-none text-[var(--fg-subtle)] transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
