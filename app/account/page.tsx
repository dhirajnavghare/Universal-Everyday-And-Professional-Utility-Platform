import { AccountDashboard } from "@/components/auth/AuthForms";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "My Account",
  description: "Manage your optional account, synced favourites, and saved browser data.",
  path: "/account",
  noIndex: true,
});

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">My Account</h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">
          Manage your optional sign-in, synced items, and account deletion.
        </p>
      </div>
      <AccountDashboard />
    </div>
  );
}
