import { RegisterForm } from "@/components/auth/AuthForms";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Create Optional Account",
  description:
    "Create a free optional account to sync favourites, planners, checklists, and worksheets.",
  path: "/register",
  noIndex: true,
});

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">Create account</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          No email verification required. All tools still work without an account.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
