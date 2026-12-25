import { SITE_CONFIG } from "@/lib/constants/site";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Contact & Feedback",
  description:
    "How to reach the website operator for feedback, bug reports, accessibility requests, or legal/grievance inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  const email = SITE_CONFIG.contactEmail;

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        Contact & Feedback
      </h1>
      <section className="gk-card p-6 space-y-3 text-sm text-[var(--fg-muted)]">
        <h2 className="text-lg font-bold text-[var(--fg)]">Operator & Grievance Contact</h2>
        {email ? (
          <p>
            Email:{" "}
            <a href={`mailto:${email}`} className="font-semibold text-[var(--accent)] underline">
              {email}
            </a>
          </p>
        ) : (
          <p>
            You can report bugs, accessibility issues, or questions via{" "}
            <a
              href="https://github.com/dhirajnavghare/Universal-Everyday-And-Professional-Utility-Platform/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--accent)] underline"
            >
              GitHub Issues
            </a>{" "}
            or visit the creator&apos;s site below.
          </p>
        )}
        <p>Website: {SITE_CONFIG.url}</p>
        <p>
          Creator:{" "}
          <a
            href={SITE_CONFIG.creatorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent)] underline"
          >
            {SITE_CONFIG.creatorUrl}
          </a>
        </p>
        <p>
          When reporting a bug or calculation issue, please include the tool URL, input values
          (without personal or confidential information), and the browser/device used.
        </p>
      </section>
    </article>
  );
}
