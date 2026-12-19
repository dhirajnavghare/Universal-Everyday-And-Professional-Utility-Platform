import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/AuthForms";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Reset Password",
  description: "Choose a new password using your single-use email reset link.",
  path: "/reset-password",
  noIndex: true,
});

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">Reset password</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Choose a new password for your account (at least 8 characters).
        </p>
      </div>
      <Suspense
        fallback={<div className="gk-card p-6 text-sm text-[var(--fg-muted)]">Loading…</div>}
      >
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
