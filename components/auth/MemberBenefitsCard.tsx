import {
  Cloud,
  Download,
  History,
  NotebookPen,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
} from "lucide-react";
import { MEMBER_BENEFITS } from "@/lib/auth/benefits";

const BENEFIT_ICONS: Record<string, typeof Cloud> = {
  "cloud-sync": Cloud,
  "recent-resume": History,
  "saved-notes": NotebookPen,
  preferences: SlidersHorizontal,
  "json-backup": Download,
  "data-control": ShieldCheck,
  "session-security": Smartphone,
};

export function MemberBenefitsCard({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      aria-label="Free account benefits"
      className="gk-card p-6 bg-gradient-to-b from-sky-50/70 to-white space-y-4"
    >
      <div>
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
          100% Free &amp; Optional
        </span>
        <h2 className="mt-2.5 text-lg font-bold text-[var(--fg)]">What you get when you sign in</h2>
        <p className="mt-1 text-xs text-[var(--fg-muted)]">
          All 144 tools remain open without an account. Sign in only if you want these extras:
        </p>
      </div>

      <ul className={compact ? "space-y-2.5" : "grid gap-3 sm:grid-cols-2"}>
        {MEMBER_BENEFITS.map((benefit) => {
          const Icon = BENEFIT_ICONS[benefit.id] ?? Cloud;
          return (
            <li
              key={benefit.id}
              className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-white p-3"
            >
              <Icon className="h-4 w-4 shrink-0 text-[var(--accent)] mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--fg)]">{benefit.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                  {benefit.description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
