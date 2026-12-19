import { SITE_CONFIG } from "@/lib/constants/site";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Terms of Use",
  description: "Draft Terms of Use governing access to these free online utilities and templates.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6 text-sm leading-relaxed text-[var(--fg-muted)]">
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">Terms of Use</h1>
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
        <strong>Initial Draft — Legal Review Required:</strong> Add governing law, jurisdiction, and verified operator legal entity before public launch.
      </div>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">1. Independent Operation &amp; Permitted Use</h2>
        <p>
          {SITE_CONFIG.name} ({SITE_CONFIG.url}) is an independent utility website operated by an individual in personal capacity. It is not a registered company, partnership, government portal, bank, healthcare clinic, or law/tax firm. You may use all tools without registration, or create an optional account to sync saved items across devices (email is used only for sign-in and password reset). Do not misuse the site, attempt unauthorized access, or disrupt hosting availability.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">2. No Professional Advice</h2>
        <p>
          Calculators, converters, estimators, reference tables, and templates are general informational starting points only — not financial, investment, tax, payroll, legal, engineering, or medical advice. Always verify critical outputs and institutional or statutory requirements with official authorities or qualified professionals.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">3. &ldquo;As-Is&rdquo; Service &amp; Limitation of Liability</h2>
        <p>
          Tools are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of uninterrupted availability, error-free operation, or fitness for a particular regulatory filing. To the maximum extent permitted by applicable law, the operator shall not be liable for indirect, incidental, or consequential loss arising from reliance on estimates, calculations, or templates. Nothing in these terms excludes or limits any liability that cannot legally be excluded under applicable law.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">4. User Files, Local Storage &amp; Backups</h2>
        <p>
          Because browser-local tools process files on your device and optional planners store data only in your browser storage, clearing storage or switching devices may remove drafts. Always keep backup copies of original PDFs, images, spreadsheets, and important documents.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">5. Third-Party Marks &amp; Changes</h2>
        <p>
          Third-party product names, standards, and open-source software remain the property of their respective owners. No trademark registration or government endorsement is claimed. These terms and the tools may be updated as features evolve or applicable laws change.
        </p>
      </section>
    </article>
  );
}
