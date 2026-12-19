import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Open-Source Notices & Copyright Policy",
  description:
    "Third-party open-source license attributions, CC-BY-4.0 notice, and copyright/intellectual property policy for this website.",
  path: "/licenses",
});

const DIRECT_LICENSES: Array<{ name: string; version: string; license: string; note: string }> = [
  { name: "next", version: "16.5.3", license: "MIT", note: "Framework & runtime" },
  { name: "react / react-dom", version: "19.1.1", license: "MIT", note: "UI library" },
  { name: "pdf-lib", version: "1.17.1", license: "MIT", note: "Browser-side PDF manipulation" },
  {
    name: "pdfjs-dist",
    version: "6.5.438",
    license: "Apache-2.0",
    note: "Browser-side PDF rendering (self-hosted worker)",
  },
  {
    name: "dompurify",
    version: "3.5.1",
    license: "Apache-2.0 (dual MPL-2.0 / Apache-2.0)",
    note: "HTML sanitization for Markdown preview",
  },
  { name: "diff", version: "8.0.4", license: "BSD-3-Clause", note: "Line-by-line text comparison" },
  { name: "lucide-react", version: "0.544.0", license: "ISC", note: "UI icon set" },
  { name: "js-beautify", version: "2.0.3", license: "MIT", note: "HTML/CSS/JS formatting" },
  { name: "js-yaml", version: "4.3.3", license: "MIT", note: "YAML parser & formatter" },
  { name: "marked", version: "16.4.2", license: "MIT", note: "Markdown parser" },
  { name: "qrcode", version: "1.5.4", license: "MIT", note: "Local QR code generator" },
  { name: "sql-formatter", version: "15.10.1", license: "MIT", note: "SQL query formatter" },
  { name: "zod", version: "4.6.7", license: "MIT", note: "Schema validation" },
  { name: "react-hook-form", version: "7.94.0", license: "MIT", note: "Form state utilities" },
  { name: "@hookform/resolvers", version: "5.9.2", license: "MIT", note: "Validation resolver" },
  { name: "clsx", version: "2.1.1", license: "MIT", note: "Class helper" },
  { name: "tailwind-merge", version: "3.7.3", license: "MIT", note: "Tailwind class merging" },
  {
    name: "mysql2",
    version: "3.27.0",
    license: "MIT",
    note: "Server-side MySQL client for optional accounts & synced data",
  },
  {
    name: "nodemailer",
    version: "10.6.8",
    license: "MIT-0",
    note: "Hostinger SMTP client used strictly for password reset emails",
  },
  {
    name: "caniuse-lite (transitive)",
    version: "1.0.30001835",
    license: "CC-BY-4.0",
    note: "Browser compatibility data (attribution: Fyrd / caniuse.com)",
  },
];

export default function LicensesPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6 text-sm leading-relaxed text-[var(--fg-muted)]">
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        Open-Source Notices &amp; Copyright Policy
      </h1>
      <p>
        This website uses permissive open-source software libraries to process calculations,
        formatting, and files locally inside your browser. Zero copyleft (GPL/AGPL/SSPL) or
        non-commercial dependencies are used in the client bundle.
      </p>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[var(--fg)]">Production Open-Source Dependencies</h2>
        <div
          role="region"
          aria-label="Open-source license table"
          tabIndex={0}
          className="overflow-x-auto rounded-xl border border-[var(--border)] bg-white"
        >
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[var(--surface-muted)] uppercase text-[var(--fg-subtle)]">
              <tr>
                <th className="px-4 py-2.5">Package</th>
                <th className="px-4 py-2.5">Version</th>
                <th className="px-4 py-2.5">License</th>
                <th className="px-4 py-2.5">Usage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {DIRECT_LICENSES.map((pkg) => (
                <tr key={pkg.name}>
                  <td className="px-4 py-2 font-mono font-semibold text-[var(--fg)]">{pkg.name}</td>
                  <td className="px-4 py-2 font-mono">{pkg.version}</td>
                  <td className="px-4 py-2 font-medium text-[var(--accent)]">{pkg.license}</td>
                  <td className="px-4 py-2">{pkg.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-[var(--fg-subtle)]">
          Note: Next.js declares optional native binary sub-dependencies under{" "}
          <code>@img/sharp-libvips-*</code> (LGPL-3.0-or-later). This site sets{" "}
          <code>images.unoptimized: true</code>, does not invoke <code>sharp</code> at runtime, and
          does not redistribute those binaries to visitors. Typography uses the operating
          system&apos;s native UI font stack with no bundled third-party font files.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-[var(--fg)]">
          Copyright &amp; Intellectual Property Policy
        </h2>
        <p>
          Original explanatory copy, layout, and custom utility logic on this site are provided for
          visitors&apos; personal and professional use of the tools. Third-party trademarks,
          standards, and package names remain the property of their respective owners. This website
          does not claim government affiliation or registered trademark status.
        </p>
        <p>
          Files and text you enter into these tools remain yours — browser-first utilities do not
          upload or claim ownership of your content. To report an alleged copyright or attribution
          concern, visit our{" "}
          <Link href="/contact" className="font-semibold text-[var(--accent)] underline">
            Contact page
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
