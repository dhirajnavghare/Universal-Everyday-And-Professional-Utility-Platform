import Link from "next/link";
import { PROFESSIONS } from "@/lib/constants/site";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Browse by Profession or Activity",
  description:
    "Find curated toolkits for developers, employees, teachers, students, accountants, freelancers, business owners, homemakers, and seniors.",
  path: "/professions",
});

export default function ProfessionsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        Browse by Profession or Activity
      </h1>
      <p className="mt-2 max-w-2xl text-base text-[var(--fg-muted)]">
        These tools are built for everyone. Pick your role or everyday need to jump straight to
        relevant utilities.
      </p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PROFESSIONS.map((prof) => (
          <Link
            key={prof.slug}
            href={`/professions/${prof.slug}`}
            className="gk-card group p-6 transition hover:border-[var(--accent)] hover:shadow-md"
          >
            <h2 className="text-xl font-bold text-[var(--fg)] group-hover:text-[var(--accent)]">
              {prof.name}
            </h2>
            <p className="mt-2 text-sm text-[var(--fg-muted)]">{prof.description}</p>
            <span className="mt-4 inline-block text-sm font-semibold text-[var(--accent)]">
              View toolkit →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
