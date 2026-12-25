import Link from "next/link";
import { AlertTriangle, ArrowLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { getCategoryBySlug } from "@/lib/constants/site";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
} from "@/lib/seo/metadata";
import { getRelatedTools, type ToolDefinition } from "@/lib/tools/registry";
import { getToolSeoContent } from "@/lib/tools/seo-content";
import { ToolCard } from "./ToolCard";
import { ToolLocalBar } from "./ToolLocalBar";

export function ToolShell({ tool, children }: { tool: ToolDefinition; children: React.ReactNode }) {
  const category = getCategoryBySlug(tool.category);
  const related = getRelatedTools(tool, 6);
  const seo = getToolSeoContent(tool);

  const breadcrumbs = [
    { name: "Home", path: "/" },
    ...(category ? [{ name: category.shortName, path: `/categories/${category.slug}` }] : []),
    { name: tool.name, path: `/tools/${tool.slug}` },
  ];

  const defaultInstructions = tool.instructions ??
    seo?.instructions ?? [
      "Enter or select your values in the inputs below.",
      "Review the calculated or processed result immediately.",
      "Use Copy, Download, Print, or Reset as needed — no account required.",
    ];

  const defaultExamples =
    tool.examples && tool.examples.length > 0 ? tool.examples : (seo?.examples ?? []);

  const defaultPrivacy =
    tool.privacyNote ??
    "All tool calculations run locally in your browser; your inputs are not transmitted by our tool code (standard hosting access logs apply when loading web pages).";

  const defaultFaqs = tool.faqs ??
    seo?.faqs ?? [
      {
        question: `Do I need to sign up to use the ${tool.name}?`,
        answer:
          "No. Every core tool on this site works immediately without registration, email, or payment.",
      },
      {
        question: `Is my data private when using the ${tool.name}?`,
        answer: defaultPrivacy,
      },
    ];

  const breadcrumbLd = buildBreadcrumbJsonLd(breadcrumbs);
  const faqLd = buildFaqJsonLd(defaultFaqs);
  const appLd = buildWebApplicationJsonLd({
    ...tool,
    shortDescription: seo?.seoDescription ?? tool.shortDescription,
    instructions: defaultInstructions,
  });
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      appLd,
      { "@type": "BreadcrumbList", itemListElement: breadcrumbLd.itemListElement },
      { "@type": "FAQPage", mainEntity: faqLd.mainEntity },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <nav
        aria-label="Breadcrumb"
        className="no-print mb-5 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[var(--fg-muted)]"
      >
        <Link href="/" className="hover:text-[var(--accent)] hover:underline">
          Home
        </Link>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-[var(--fg-subtle)]" aria-hidden="true" />
            <Link
              href={`/categories/${category.slug}`}
              className="hover:text-[var(--accent)] hover:underline"
            >
              {category.shortName}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5 text-[var(--fg-subtle)]" aria-hidden="true" />
        <span className="font-medium text-[var(--fg)]" aria-current="page">
          {tool.name}
        </span>
      </nav>

      <header className="no-print mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--fg)] sm:text-3xl">
              {tool.name}
            </h1>
            {tool.badge && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
                {tool.badge}
              </span>
            )}
          </div>
          <p className="mt-2 text-base text-[var(--fg-muted)]">{tool.shortDescription}</p>
        </div>
        <div className="shrink-0">
          <ToolLocalBar slug={tool.slug} />
        </div>
      </header>

      {tool.disclaimer && (
        <div
          role="note"
          className="no-print mb-6 flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
          <p>{tool.disclaimer}</p>
        </div>
      )}

      <section
        aria-label={`${tool.name} interactive workspace`}
        className="gk-card print-area p-5 sm:p-6 shadow-xs"
      >
        {children}
      </section>

      <div className="no-print mt-8 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold">Privacy Note</p>
          <p className="mt-0.5 text-emerald-900">{defaultPrivacy}</p>
        </div>
      </div>

      {seo?.formula && (
        <section className="no-print mt-6 gk-card p-5 bg-[var(--surface-tint)]">
          <h2 className="text-base font-bold text-[var(--fg)]">How it works</h2>
          <p className="mt-1.5 font-mono text-xs sm:text-sm text-[var(--fg-muted)] break-words">
            {seo.formula}
          </p>
        </section>
      )}

      <div className="no-print mt-8 grid gap-6 md:grid-cols-2">
        <section className="gk-card p-5">
          <h2 className="text-lg font-bold text-[var(--fg)]">How to use</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--fg-muted)]">
            {defaultInstructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>

        <section className="gk-card p-5">
          <h2 className="text-lg font-bold text-[var(--fg)]">
            {defaultExamples.length > 0 ? "Practical examples" : "Helpful tips"}
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--fg-muted)]">
            {(defaultExamples.length > 0
              ? defaultExamples
              : [
                  "Double-check units, currency, or time zones before sharing outputs.",
                  "Use the Reset button to clear all fields and start fresh.",
                  "Save this tool to your local favourites for quick access next time.",
                ]
            ).map((ex, i) => (
              <li key={i}>{ex}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="no-print mt-8 gk-card p-5">
        <h2 className="text-lg font-bold text-[var(--fg)]">Frequently asked questions</h2>
        <div className="mt-4 divide-y divide-[var(--border)]">
          {defaultFaqs.map((faq, i) => (
            <details key={i} className="py-3 group" open={i === 0}>
              <summary className="cursor-pointer list-none font-semibold text-sm sm:text-base text-[var(--fg)] flex items-center justify-between gap-2">
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="text-[var(--fg-subtle)] group-open:rotate-45 transition-transform text-lg leading-none"
                >
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm text-[var(--fg-muted)] leading-relaxed">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="no-print mt-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[var(--fg)]">Related tools</h2>
            {category && (
              <Link
                href={`/categories/${category.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                More {category.shortName} tools
              </Link>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((rel) => (
              <ToolCard key={rel.slug} tool={rel} showCategory />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
