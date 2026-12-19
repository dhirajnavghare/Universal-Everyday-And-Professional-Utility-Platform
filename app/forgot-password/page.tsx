import { ForgotPasswordForm } from "@/components/auth/AuthForms";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Forgot Password",
  description: "Request a single-use password reset link by email.",
  path: "/forgot-password",
  noIndex: true,
});

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">Forgot password</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Enter your email and we will send a single-use reset link valid for 30 minutes.
        </p>
      </div>
      <ForgotPasswordForm />
    </div>
  );
}
