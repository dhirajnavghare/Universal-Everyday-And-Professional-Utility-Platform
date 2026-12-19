import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Sparkles, Zap } from "lucide-react";
import {
  CATEGORIES,
  POPULAR_TOOL_SLUGS,
  PROFESSIONS,
  SITE_CONFIG,
  TOOL_COLLECTIONS,
} from "@/lib/constants/site";
import { HOME_FAQS } from "@/lib/agent/content";
import { ALL_TOOLS, getToolBySlug, getToolsByCategory } from "@/lib/tools/registry";
import { buildMetadata } from "@/lib/seo/metadata";
import { SearchBar } from "@/components/search/SearchBar";
import { CategoryIcon } from "@/components/shared/CategoryIcon";
import { ToolCard } from "@/components/tools/ToolCard";
import { PersonalShortcuts } from "@/components/home/PersonalShortcuts";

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

      {/* Search-first hero */}
      <section className="border-b border-[var(--border)] bg-gradient-to-b from-sky-50/90 via-white to-white">
        <div className="mx-auto max-w-5xl px-4 pb-14 pt-12 text-center sm:px-6 sm:pb-18 sm:pt-16">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            {ALL_TOOLS.length} practical tools · No login required · Browser-first privacy
          </p>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[var(--fg)] sm:text-5xl">
            {SITE_CONFIG.tagline}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[var(--fg-muted)] sm:text-lg">
            Free everyday and professional tools for work, education, technology, finance,
            documents, and daily life.
          </p>

          <div className="mx-auto mt-8 max-w-2xl text-left">
            <SearchBar large />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--fg-subtle)]">
              <span>Quick jump:</span>
              {[
                "age-calculator",
                "percentage-calculator",
                "working-days-calculator",
                "pdf-merge",
                "json-formatter",
              ].map((slug) => {
                const t = getToolBySlug(slug);
                if (!t) return null;
                return (
                  <Link
                    key={slug}
                    href={`/tools/${slug}`}
                    className="rounded-full border border-[var(--border-strong)] bg-white px-2.5 py-1 font-medium text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {t.name}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-3 text-left text-sm">
            {[
              {
                icon: Zap,
                title: "Open & use immediately",
                desc: "Optional sign-in only to sync saved items.",
              },
              {
                icon: Lock,
                title: "Privacy by design",
                desc: "Calculations and files stay on your device.",
              },
              {
                icon: CheckCircle2,
                title: "Accessible for all ages",
                desc: "Clean text, clear labels, mobile-ready.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-white p-3.5"
              >
                <Icon className="h-5 w-5 shrink-0 text-[var(--accent)] mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-[var(--fg)]">{title}</p>
                  <p className="text-xs text-[var(--fg-muted)]">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optional local shortcuts (only renders if user has saved favourites/recents) */}
      <PersonalShortcuts />

      {/* Popular / Essential tools */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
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

      {/* Browse by category */}
      <section className="border-y border-[var(--border)] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[var(--fg)]">
                Browse by category
              </h2>
              <p className="mt-1 text-sm text-[var(--fg-muted)]">
                Nine practical areas covering everyday life through specialized work.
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
              const count = getToolsByCategory(cat.slug).length;
              return (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="gk-card group flex flex-col justify-between p-5 transition hover:border-[var(--accent)] hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${cat.accentClass}`}
                      >
                        <CategoryIcon name={cat.icon} className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-semibold text-[var(--fg-subtle)]">
                        {count} tools
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[var(--fg)] group-hover:text-[var(--accent)]">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--fg-muted)]">{cat.description}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)]">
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

      {/* Browse by profession */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--fg)]">
              Browse by role or activity
            </h2>
            <p className="mt-1 text-sm text-[var(--fg-muted)]">
              Curated entry points built for everyone — from developers to senior citizens.
            </p>
          </div>
          <Link
            href="/professions"
            className="text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            All roles →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROFESSIONS.map((prof) => (
            <Link
              key={prof.slug}
              href={`/professions/${prof.slug}`}
              className="gk-card group p-5 transition hover:border-[var(--accent)] hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-[var(--fg)] group-hover:text-[var(--accent)]">
                {prof.name}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--fg-muted)]">{prof.description}</p>
              <p className="mt-3 text-xs font-semibold text-[var(--accent)]">Open toolkit →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Useful tool collections */}
      <section className="border-t border-[var(--border)] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-6 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--fg)]">
              Useful tool kits
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {TOOL_COLLECTIONS.map((col) => (
              <div key={col.slug} className="gk-card p-5 bg-[var(--surface-muted)]/40">
                <h3 className="text-lg font-bold text-[var(--fg)]">{col.title}</h3>
                <p className="mt-1 text-sm text-[var(--fg-muted)]">{col.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {col.toolSlugs.map((slug) => {
                    const t = getToolBySlug(slug);
                    if (!t) return null;
                    return (
                      <Link
                        key={slug}
                        href={`/tools/${slug}`}
                        className="rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        {t.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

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
            <details key={faq.question} className="gk-card p-4">
              <summary className="cursor-pointer font-semibold text-[var(--fg)]">
                {faq.question}
              </summary>
              <p className="mt-2 text-sm text-[var(--fg-muted)]">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
