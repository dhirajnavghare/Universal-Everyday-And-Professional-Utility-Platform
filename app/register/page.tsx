import { RegisterForm } from "@/components/auth/AuthForms";
import { MemberBenefitsCard } from "@/components/auth/MemberBenefitsCard";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Create Optional Account",
  description:
    "Create a free optional account to sync favourites, planners, checklists, notes, preferences, and backups across devices.",
  path: "/register",
  noIndex: true,
});

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">Create account</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          No email verification required. All 144 tools still work without an account.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 items-start">
        <RegisterForm />
        <MemberBenefitsCard compact />
      </div>
    </div>
  );
}
