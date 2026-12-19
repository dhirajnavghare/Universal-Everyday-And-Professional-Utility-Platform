import { AccountDashboard } from "@/components/auth/AuthForms";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "My Account",
  description:
    "Manage your optional account, synced favourites, recent tools, notes, preferences, backups, and privacy controls.",
  path: "/account",
  noIndex: true,
});

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--fg)]">My Account</h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">
          Your personal workspace for synced tools, saved notes, preferences, backups, and privacy
          controls.
        </p>
      </div>
      <AccountDashboard />
    </div>
  );
}
