"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Cloud,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Smartphone,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { DEFAULT_USER_PREFERENCES } from "@/lib/auth/benefits";
import { MemberBenefitsCard } from "./MemberBenefitsCard";
import {
  BackupAndDataSection,
  PreferencesSection,
  SavedNotesSection,
} from "./AccountBenefitsSections";
import {
  STORAGE_SYNC_EVENT,
  collectLocalSyncItems,
  getAccountCachedKeys,
  getFavorites,
  getRecents,
  getSavedNotes,
  getUserPreferences,
  toggleFavorite,
} from "@/lib/utils/storage";
import { getToolBySlug } from "@/lib/tools/registry";

function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
    >
      {message}
    </div>
  );
}

function SuccessBanner({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
  required,
  minLength,
  maxLength,
  className = "",
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  className?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pr-11"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--fg-subtle)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)] cursor-pointer"
      >
        {visible ? (
          <EyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const { applySignedInUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        user?: { id: string; email: string; name: string; createdAt: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Could not sign in.");
        return;
      }
      await applySignedInUser(data.user);
      router.push("/account");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="gk-card p-6 space-y-4">
      {error && <ErrorBanner message={error} />}
      <div>
        <label className="gk-label" htmlFor="login-email">
          Email address
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <div className="flex items-center justify-between gap-2">
          <label className="gk-label mb-0" htmlFor="login-password">
            Password
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          required
          value={password}
          onChange={setPassword}
          className="mt-1.5"
        />
      </div>
      <button type="submit" disabled={busy} className="gk-btn-primary w-full">
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm text-[var(--fg-muted)]">
        New here?{" "}
        <Link href="/register" className="font-semibold text-[var(--accent)] hover:underline">
          Create an optional account
        </Link>
      </p>
      <p className="rounded-lg bg-[var(--surface-muted)] p-3 text-xs text-[var(--fg-subtle)]">
        Login is completely optional. Without an account, all tools still work and your favourites,
        checklists, and planners stay saved in this browser&apos;s local storage.
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const { applySignedInUser } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await res.json()) as {
        user?: { id: string; email: string; name: string; createdAt: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Could not create account.");
        return;
      }
      await applySignedInUser(data.user);
      router.push("/account");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="gk-card p-6 space-y-4">
      {error && <ErrorBanner message={error} />}
      <div>
        <label className="gk-label" htmlFor="reg-name">
          Display name (optional)
        </label>
        <input
          id="reg-name"
          type="text"
          autoComplete="name"
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full"
          placeholder="How should we greet you?"
        />
      </div>
      <div>
        <label className="gk-label" htmlFor="reg-email">
          Email address
        </label>
        <input
          id="reg-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full"
          placeholder="you@example.com"
        />
        <p className="mt-1 text-xs text-[var(--fg-subtle)]">
          Used only to sign in and send password reset links if you forget your password.
        </p>
      </div>
      <div>
        <label className="gk-label" htmlFor="reg-password">
          Password (min 8 characters)
        </label>
        <PasswordInput
          id="reg-password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
          value={password}
          onChange={setPassword}
        />
      </div>
      <button type="submit" disabled={busy} className="gk-btn-primary w-full">
        {busy ? "Creating account…" : "Create account"}
      </button>
      <p className="text-center text-sm text-[var(--fg-muted)]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[var(--accent)] hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not request password reset.");
        return;
      }
      setMessage(
        data.message ||
          "If an account exists for that email address, a password reset link has been sent."
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="gk-card p-6 space-y-4">
      {error && <ErrorBanner message={error} />}
      {message && <SuccessBanner message={message} />}
      <div>
        <label className="gk-label" htmlFor="forgot-email">
          Account email address
        </label>
        <input
          id="forgot-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full"
          placeholder="you@example.com"
        />
      </div>
      <button type="submit" disabled={busy} className="gk-btn-primary w-full">
        {busy ? "Sending reset link…" : "Send reset link"}
      </button>
      <p className="text-center text-sm text-[var(--fg-muted)]">
        <Link href="/login" className="font-semibold text-[var(--accent)] hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!token) {
      setError("Reset token is missing. Please open the full link from your email.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not reset password.");
        return;
      }
      setMessage(data.message || "Password updated. You can now sign in.");
      setPassword("");
      setConfirm("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="gk-card p-6 space-y-4">
      {error && <ErrorBanner message={error} />}
      {message && (
        <>
          <SuccessBanner message={message} />
          <Link href="/login" className="gk-btn-primary w-full justify-center">
            Go to sign in
          </Link>
        </>
      )}
      {!message && (
        <>
          {!token && (
            <ErrorBanner message="No reset token found in this link. Request a new link from Forgot password." />
          )}
          <div>
            <label className="gk-label" htmlFor="reset-password">
              New password (min 8 characters)
            </label>
            <PasswordInput
              id="reset-password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={setPassword}
            />
          </div>
          <div>
            <label className="gk-label" htmlFor="reset-confirm">
              Confirm new password
            </label>
            <PasswordInput
              id="reset-confirm"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              value={confirm}
              onChange={setConfirm}
            />
          </div>
          <button type="submit" disabled={busy || !token} className="gk-btn-primary w-full">
            {busy ? "Updating password…" : "Update password"}
          </button>
        </>
      )}
      <p className="text-center text-sm text-[var(--fg-muted)]">
        <Link
          href="/forgot-password"
          className="font-semibold text-[var(--accent)] hover:underline"
        >
          Request a new reset link
        </Link>
      </p>
    </form>
  );
}

function subscribeStorage(callback: () => void) {
  window.addEventListener(STORAGE_SYNC_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(STORAGE_SYNC_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function AccountDashboard() {
  const router = useRouter();
  const {
    user,
    loading,
    signOut,
    signOutAll,
    updateUserName,
    importLocalBrowserData,
    importBackupItems,
    refreshUser,
  } = useAuth();
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const syncSnapshot = useSyncExternalStore(
    subscribeStorage,
    () =>
      [
        Object.keys(collectLocalSyncItems()).length,
        getAccountCachedKeys().length,
        getFavorites().join(","),
        getRecents().join(","),
        getSavedNotes()
          .map((n) => `${n.id}:${n.updatedAt}`)
          .join(","),
        JSON.stringify(getUserPreferences()),
      ].join("|"),
    () => "0|0||||"
  );
  const localCount = Number(syncSnapshot.split("|")[0] || "0");
  const [, setSyncTick] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [busy, setBusy] = useState(false);

  const syncedKeys = hydrated && user ? getAccountCachedKeys() : [];
  const favoriteSlugs = hydrated && user ? getFavorites() : [];
  const recentSlugs = hydrated && user ? getRecents() : [];
  const savedNotes = hydrated && user ? getSavedNotes() : [];
  const preferences = hydrated && user ? getUserPreferences() : DEFAULT_USER_PREFERENCES;

  if (loading) {
    return <div className="gk-card p-6 text-sm text-[var(--fg-muted)]">Loading account…</div>;
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <div className="gk-card p-6 space-y-4">
          <h2 className="text-xl font-bold text-[var(--fg)]">You are browsing as a guest</h2>
          <p className="text-sm text-[var(--fg-muted)]">
            All tools work without signing in. Your favourites, checklists, planners, and trackers
            are saved locally in this browser ({localCount} local{" "}
            {localCount === 1 ? "item" : "items"} found).
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/login" className="gk-btn-primary">
              Sign in
            </Link>
            <Link href="/register" className="gk-btn-secondary">
              Create optional account
            </Link>
          </div>
        </div>
        <MemberBenefitsCard />
      </div>
    );
  }

  const onSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    setBusy(true);
    const res = await updateUserName(draftName);
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setEditingName(false);
    setNotice("Display name updated.");
  };

  const onImport = async () => {
    setNotice(null);
    setError(null);
    setBusy(true);
    const result = await importLocalBrowserData();
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSyncTick((n) => n + 1);
    setNotice(
      result.count > 0
        ? `Imported ${result.count} browser item(s) into your account.`
        : "No saved browser items found to import."
    );
  };

  const onSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const onSignOutAll = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    const res = await signOutAll();
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    router.push("/");
  };

  const onDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not delete account.");
        return;
      }
      await refreshUser();
      router.push("/");
    } catch {
      setError("Network error while deleting account.");
    } finally {
      setBusy(false);
    }
  };

  const memberSince = (() => {
    const parsed = Date.parse(user.createdAt);
    return Number.isNaN(parsed)
      ? null
      : new Date(parsed).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
  })();

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} />}
      {notice && <SuccessBanner message={notice} />}

      <section className="gk-card p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              Cloud sync active
            </span>
            {!editingName ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <h2 className="text-2xl font-bold text-[var(--fg)]">
                  {user.name || "Your Account"}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(user.name);
                    setEditingName(true);
                  }}
                  aria-label="Edit display name"
                  className="rounded-lg border border-[var(--border-strong)] p-1.5 text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <form onSubmit={onSaveName} className="flex flex-wrap items-center gap-2 pt-1">
                <label htmlFor="edit-display-name" className="sr-only">
                  Display name
                </label>
                <input
                  id="edit-display-name"
                  type="text"
                  maxLength={80}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Your display name"
                  className="max-w-xs"
                />
                <button type="submit" disabled={busy} className="gk-btn-primary">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  className="gk-btn-secondary"
                >
                  Cancel
                </button>
              </form>
            )}
            <p className="text-sm text-[var(--fg-muted)]">
              {user.email}
              {memberSince ? ` · Member since ${memberSince}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onSignOut} className="gk-btn-secondary">
              <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
            </button>
            <button
              type="button"
              onClick={() => void onSignOutAll()}
              disabled={busy}
              className="gk-btn-secondary"
              title="Revoke active sessions on every browser and device"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" /> Sign out all devices
            </button>
          </div>
        </div>

        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 pt-2">
          {[
            { label: "Synced items", value: syncedKeys.length },
            { label: "Favourite tools", value: favoriteSlugs.length },
            { label: "Recent tools", value: recentSlugs.length },
            { label: "Saved notes", value: savedNotes.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3"
            >
              <p className="gk-tabular text-2xl font-extrabold text-[var(--fg)]">{stat.value}</p>
              <p className="text-xs font-medium text-[var(--fg-muted)]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {localCount > 0 && (
        <section className="gk-card p-6 space-y-3 bg-sky-50/40">
          <h2 className="text-lg font-bold text-[var(--fg)]">
            Import saved data from this browser
          </h2>
          <p className="text-sm text-[var(--fg-muted)]">
            Found <strong>{localCount}</strong> {localCount === 1 ? "item" : "items"} stored locally
            in this browser before you signed in. Import them to merge favourites/recents/notes and
            keep your existing account worksheets.
          </p>
          <button type="button" onClick={onImport} disabled={busy} className="gk-btn-primary">
            <Upload className="h-4 w-4" aria-hidden="true" />
            {busy ? "Importing…" : "Import local browser data"}
          </button>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="gk-card p-6 space-y-3">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold text-[var(--fg)]">
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
            Synced favourite tools
          </h2>
          {favoriteSlugs.length === 0 ? (
            <p className="text-sm text-[var(--fg-muted)]">
              Click <strong>Save favourite</strong> on any tool page to pin it here across devices.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {favoriteSlugs.map((slug) => {
                const t = getToolBySlug(slug);
                if (!t) return null;
                return (
                  <div
                    key={slug}
                    className="inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface-muted)] overflow-hidden"
                  >
                    <Link
                      href={`/tools/${slug}`}
                      className="px-3 py-1.5 text-sm font-medium text-[var(--fg)] hover:text-[var(--accent)]"
                    >
                      {t.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(slug)}
                      aria-label={`Remove ${t.name} from favourites`}
                      className="border-l border-[var(--border-strong)] px-2 py-1.5 text-xs text-[var(--fg-subtle)] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="gk-card p-6 space-y-3">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold text-[var(--fg)]">
            <Clock className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            Recently used tools
          </h2>
          {recentSlugs.length === 0 ? (
            <p className="text-sm text-[var(--fg-muted)]">
              Tools you open while signed in appear here so you can resume quickly on any device.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {recentSlugs.map((slug) => {
                const t = getToolBySlug(slug);
                if (!t) return null;
                return (
                  <Link
                    key={slug}
                    href={`/tools/${slug}`}
                    className="rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-sm font-medium text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {t.name}
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <SavedNotesSection
        notes={savedNotes}
        onNotice={(msg) => {
          setError(null);
          setNotice(msg);
          setSyncTick((n) => n + 1);
        }}
      />

      <PreferencesSection
        preferences={preferences}
        onNotice={(msg) => {
          setError(null);
          setNotice(msg);
          setSyncTick((n) => n + 1);
        }}
      />

      <BackupAndDataSection
        syncedKeys={syncedKeys}
        onImportItems={importBackupItems}
        onNotice={(msg) => {
          setError(null);
          setNotice(msg);
          setSyncTick((n) => n + 1);
        }}
        onError={(msg) => {
          setNotice(null);
          setError(msg);
        }}
      />

      <section className="gk-card p-6 space-y-3 border-red-200">
        <h2 className="text-lg font-bold text-[var(--fg)]">Delete account</h2>
        <p className="text-sm text-[var(--fg-muted)]">
          Permanently removes your account, active sessions, and saved server-side tool data. Data
          stored locally in your browser is not affected.
        </p>
        {!deleteOpen ? (
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="gk-btn-secondary text-red-800 border-red-300 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete my account
          </button>
        ) : (
          <form onSubmit={onDeleteAccount} className="space-y-3 max-w-sm">
            <div>
              <label className="gk-label" htmlFor="del-pw">
                Confirm current password
              </label>
              <PasswordInput
                id="del-pw"
                autoComplete="current-password"
                required
                value={deletePassword}
                onChange={setDeletePassword}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={busy}
                className="gk-btn-primary bg-red-700 hover:bg-red-800 border-red-700"
              >
                {busy ? "Deleting…" : "Confirm permanent deletion"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false);
                  setDeletePassword("");
                }}
                className="gk-btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
