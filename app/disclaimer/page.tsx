import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Disclaimer & Disclosures",
  description: "Important informational, template, calculation, advertising, and affiliate disclosures for this website.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6 text-sm leading-relaxed text-[var(--fg-muted)]">
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">Disclaimer &amp; Disclosures</h1>
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
        <strong>Initial Draft — Legal Review Required:</strong> Review alongside your jurisdiction&apos;s consumer and advertising rules prior to public launch.
      </div>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">General Informational Scope</h2>
        <p>
          To keep this website simple, independent, and low-risk, regulated professional tools such as income-tax filing calculators, GST invoice generators, loan/investment advisory calculators, legal notice drafting, and medical/health estimators are intentionally excluded. All remaining calculators, converters, planners, and reference tables are general-purpose informational tools only — verify important figures independently.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">Business &amp; Interest Math</h2>
        <p>
          Simple/compound interest, margin, markup, break-even, budget, electricity, fuel, and hourly-rate tools perform basic user-supplied arithmetic. They do not constitute financial, investment, accounting, or tax advice.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">Templates &amp; No Government Affiliation</h2>
        <p>
          Resume, cover letter, leave request, meeting, worksheet, and communication templates are generic starting points only — not legal or HR advice. This is an independent utility website operated by an individual and is not affiliated with, endorsed by, or certified by any government department, university, bank, or regulatory body.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">Advertising &amp; Affiliate Disclosure</h2>
        <p>
          This website currently runs with third-party advertising and affiliate integrations disabled by default. If future editions display Google AdSense ads, sponsored placements, or affiliate links to sustain free utilities, such placements will be clearly labelled upfront (e.g., <em>Advertisement</em>, <em>Sponsored</em>, or <em>Affiliate link</em>) in line with ASCI guidelines and separated from tool results.
        </p>
      </section>
    </article>
  );
}
