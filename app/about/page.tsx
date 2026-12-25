import Link from "next/link";
import { ALL_TOOLS } from "@/lib/tools/registry";
import { SITE_CONFIG } from "@/lib/constants/site";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "About Free Utility Tools",
  description:
    "Learn about this website's mission: practical, accessible, privacy-first everyday and professional tools with no signup required.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        About This Website
      </h1>
      <p className="text-lg text-[var(--fg-muted)]">
        <strong>Everything you need. Nothing to sign up for.</strong>
      </p>
      <p className="text-[var(--fg-muted)]">
        Free Utility Tools brings together {ALL_TOOLS.length} practical online tools covering
        everyday calculations, workplace productivity, software development, education, household
        finance, document/file processing, writing templates, lifestyle planning, and small-business
        operations.
      </p>
      <section className="gk-card p-6 space-y-3">
        <h2 className="text-xl font-bold text-[var(--fg)]">Design principles</h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[var(--fg-muted)]">
          <li>
            <strong>Optional accounts only:</strong> Open a tool, complete your task, and leave
            without sharing an email. Sign in only if you want favourites, checklists, and planners
            synced across devices instead of stored locally in one browser.
          </li>
          <li>
            <strong>Browser-first privacy:</strong> Calculations, code formatting, and supported
            PDF/image tools run directly inside your browser.
          </li>
          <li>
            <strong>Accessible to everyone:</strong> Built with readable text, strong contrast,
            keyboard navigation, and clear labels so students, professionals, families, and senior
            citizens can use it comfortably.
          </li>
          <li>
            <strong>Honest assumptions:</strong> Calculators, estimators, and templates state their
            assumptions and limitations clearly instead of presenting estimates as guaranteed
            advice.
          </li>
        </ul>
      </section>
      <section className="gk-card p-6 space-y-3">
        <h2 className="text-xl font-bold text-[var(--fg)]">Why I built this</h2>
        <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
          Most free online utility sites bury simple calculators under pop-ups, mandatory signups,
          and file-upload queues. I wanted one calm, fast, trustworthy place where anyone —
          students, developers, office teams, small business owners, and families — can calculate a
          date, format JSON, merge a PDF, or plan a budget right in the browser and get on with
          their day.
        </p>
        <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
          The platform is{" "}
          <a
            href="https://github.com/dhirajnavghare/Universal-Everyday-And-Professional-Utility-Platform"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            open-source on GitHub (AGPL-3.0)
          </a>{" "}
          so anyone can inspect how calculations and local file processing work — zero hidden
          uploads, zero ad trackers.
        </p>
      </section>
      <p className="text-sm text-[var(--fg-muted)]">
        Built and maintained by{" "}
        <a
          href={SITE_CONFIG.creatorUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[var(--accent)] hover:underline"
        >
          {SITE_CONFIG.creatorName}
        </a>
        .
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/tools" className="gk-btn-primary">
          Explore all tools
        </Link>
        <Link href="/privacy" className="gk-btn-secondary">
          Read Privacy Policy
        </Link>
      </div>
    </article>
  );
}
