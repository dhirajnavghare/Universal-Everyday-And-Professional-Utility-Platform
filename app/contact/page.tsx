import { SITE_CONFIG } from "@/lib/constants/site";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Contact & Feedback",
  description: "How to reach the website operator for feedback, bug reports, accessibility requests, or legal/grievance inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  const email = SITE_CONFIG.contactEmail;

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">Contact & Feedback</h1>
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <strong>Pre-publication notice:</strong> Set <code>NEXT_PUBLIC_CONTACT_EMAIL</code> and verified operator/grievance details in your production environment before public launch.
      </div>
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
            Contact email is not configured in this deployment environment yet. Once set via <code>NEXT_PUBLIC_CONTACT_EMAIL</code>, it will appear here automatically.
          </p>
        )}
        <p>Website: {SITE_CONFIG.url}</p>
        <p>
          When reporting a bug or calculation issue, please include the tool URL, input values (without personal or confidential information), and the browser/device used.
        </p>
      </section>
    </article>
  );
}
