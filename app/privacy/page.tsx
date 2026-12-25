import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants/site";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Privacy Policy & Cookie Information",
  description: `Privacy Policy for ${SITE_CONFIG.url} explaining optional accounts, browser-first data processing, local storage, and cookie information.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6 text-sm leading-relaxed text-[var(--fg-muted)]">
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        Privacy Policy & Cookie Information
      </h1>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">
          1. Core Privacy Principle &amp; Optional Accounts
        </h2>
        <p>
          {SITE_CONFIG.name} ({SITE_CONFIG.url}) is designed so visitors can use every tool without
          creating an account, signing in, or providing an email address or phone number. Creating
          an account is strictly optional and only used to remember your saved favourites, recent
          tools, saved notes, preferences, planners, checklists, timetables, and priority matrix
          across devices.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">2. Local Browser Processing</h2>
        <p>
          Core calculators, converters, code/data formatters, UUID/hash generators, and supported
          PDF and image tools execute directly inside your browser. By default, inputs and uploaded
          files are not transmitted to or stored on our servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">
          3. Guest Local Storage vs. Optional Account Sync
        </h2>
        <p>
          When you are <strong>not signed in</strong>, saved favourites, recently used tools, saved
          notes, preferences, planners, checklists, timetables, and priority matrix items are stored
          solely in your browser&apos;s <code>localStorage</code>.
        </p>
        <p>
          When you <strong>optionally create an account and sign in</strong>, we collect only an
          itemized minimal set of data: your email address, optional display name, a salted{" "}
          <code>scrypt</code> password hash, a SHA-256 hash of your session token (sent in an{" "}
          <code>HttpOnly</code>, <code>SameSite=Lax</code> cookie for up to 30 days), and your
          synced tool items (favourites, recents, saved notes/snippets, workspace preferences,
          planners, checklists, timetables, and priority matrix, plus any legacy synced items from
          earlier versions) stored in the website&apos;s database (MySQL on Hostinger in
          production). We never store plaintext passwords or raw session/reset tokens. From{" "}
          <code>/account</code>, you can export a JSON backup, remove individual synced items, sign
          out of all devices, or permanently delete your account and all server-stored items at any
          time after confirming your password.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">
          4. Data Retention &amp; File Handling Notice
        </h2>
        <p>
          Uploaded PDF and image files are processed exclusively in your browser memory via
          client-side libraries (<code>pdf-lib</code>, self-hosted <code>pdfjs-dist</code> worker,
          and HTML5 Canvas) with a 25 MB safety limit per file. Our servers do not receive, retain,
          or archive uploaded files. Temporary browser object URLs are released after download or
          reset.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">
          5. Email, Cookies &amp; Future Advertising
        </h2>
        <p>
          Email delivery (via Hostinger SMTP) is used{" "}
          <strong>exclusively for password reset links</strong> requested by the account holder — we
          do not send verification, newsletter, or marketing emails. Password reset tokens are
          single-use, stored hashed, and expire after 30 minutes. Only one strictly necessary
          session cookie (<code>fut_session</code>) is set when you sign in. Third-party analytics
          and advertising are not active on this site. If advertising or affiliate links are ever
          enabled in the future, this policy will be updated beforehand to disclose cookie usage and
          opt-out controls.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">
          6. Indian Data Protection Law Status (DPDP Act, 2023)
        </h2>
        <p>
          India&apos;s Digital Personal Data Protection Rules, 2025 (notified November 13–14, 2025)
          phase in substantive Data Fiduciary obligations with a full compliance deadline of May 13,
          2027. Because optional accounts collect an email address and user-saved tool items:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>Explicit, optional consent:</strong> Creating an account is voluntary — every
            tool works for guests without sharing any personal data.
          </li>
          <li>
            <strong>Data minimization:</strong> Only email, optional display name, salted password
            hash, hashed session/reset tokens, and items you choose to sync are stored.
          </li>
          <li>
            <strong>Self-service access, export &amp; erasure:</strong> On <code>/account</code>,
            you can download a JSON backup, remove individual synced items, sign out all devices, or
            permanently delete your account and cascaded server data.
          </li>
          <li>
            <strong>Age &amp; parental permission:</strong> Optional accounts are intended for
            adults (18+) or minors with verifiable parental/guardian permission where required by
            law.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">7. Server Logs &amp; Security</h2>
        <p>
          Hosting infrastructure (Hostinger) may maintain standard technical access logs (e.g., IP
          address, request path, timestamp, status code, user agent) required for reliability and
          abuse prevention. This site does not intentionally log sensitive tool inputs. No online
          system can guarantee absolute security.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-[var(--fg)]">8. Privacy &amp; Grievance Contact</h2>
        <p>
          {SITE_CONFIG.contactEmail ? (
            <>
              For privacy, data-access, correction, deletion, or grievance requests, email{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-semibold text-[var(--accent)] underline"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              . You can also reach the operator via the{" "}
              <Link href="/contact" className="font-semibold text-[var(--accent)] underline">
                Contact page
              </Link>
              .
            </>
          ) : (
            <>
              For privacy, data-access, correction, deletion, or grievance requests, please use the{" "}
              <Link href="/contact" className="font-semibold text-[var(--accent)] underline">
                Contact page
              </Link>
              .
            </>
          )}
        </p>
      </section>
    </article>
  );
}
