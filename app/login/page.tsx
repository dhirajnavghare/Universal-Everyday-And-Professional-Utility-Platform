import { LoginForm } from "@/components/auth/AuthForms";
import { MemberBenefitsCard } from "@/components/auth/MemberBenefitsCard";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Sign in (Optional)",
  description:
    "Optional sign-in to sync favourites, planners, checklists, saved notes, preferences, and backups across devices.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">Sign in</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Optional — sync your workspace, saved notes, preferences, and backups across devices.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 items-start">
        <LoginForm />
        <MemberBenefitsCard compact />
      </div>
    </div>
  );
}
