import { LoginForm } from "@/components/auth/AuthForms";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Sign in (Optional)",
  description:
    "Optional sign-in to sync favourites, planners, checklists, and saved worksheets across devices.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">Sign in</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Optional — remember your favourites, checklists, and planners across devices.
        </p>
      </div>
      <LoginForm />
    </div>
  );
}
