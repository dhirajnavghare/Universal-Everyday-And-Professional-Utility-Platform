"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { collectLocalSyncItems, setAccountStorageState } from "@/lib/utils/storage";
import { SyncStatusBanner } from "./SyncStatusBanner";

export interface ClientUser {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

interface AuthContextValue {
  user: ClientUser | null;
  loading: boolean;
  refreshUser: () => Promise<ClientUser | null>;
  applySignedInUser: (user: ClientUser) => Promise<void>;
  updateUserName: (name: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  signOutAll: () => Promise<{ error: string | null }>;
  importLocalBrowserData: () => Promise<{ count: number; error: string | null }>;
  importBackupItems: (
    items: Record<string, unknown>
  ) => Promise<{ count: number; error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchAccountData(): Promise<Record<string, unknown>> {
  try {
    const res = await fetch("/api/user/data", { cache: "no-store" });
    if (!res.ok) return {};
    const data = (await res.json()) as { items?: Record<string, unknown> };
    return data.items && typeof data.items === "object" ? data.items : {};
  } catch {
    return {};
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [loading, setLoading] = useState(true);

  const applySignedInUser = useCallback(async (nextUser: ClientUser) => {
    setUser(nextUser);
    const items = await fetchAccountData();
    setAccountStorageState(true, items);
  }, []);

  const refreshUser = useCallback(async (): Promise<ClientUser | null> => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        setAccountStorageState(false);
        return null;
      }
      const data = (await res.json()) as { user: ClientUser | null };
      if (data.user) {
        await applySignedInUser(data.user);
        return data.user;
      }
      setUser(null);
      setAccountStorageState(false);
      return null;
    } catch {
      setUser(null);
      setAccountStorageState(false);
      return null;
    } finally {
      setLoading(false);
    }
  }, [applySignedInUser]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!active) return;
        if (!res.ok) {
          setUser(null);
          setAccountStorageState(false);
          return;
        }
        const data = (await res.json()) as { user: ClientUser | null };
        if (!active) return;
        if (data.user) {
          setUser(data.user);
          const items = await fetchAccountData();
          if (!active) return;
          setAccountStorageState(true, items);
          return;
        }
        setUser(null);
        setAccountStorageState(false);
      } catch {
        if (!active) return;
        setUser(null);
        setAccountStorageState(false);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // still clear client state
    }
    setUser(null);
    setAccountStorageState(false);
  }, []);

  const signOutAll = useCallback(async (): Promise<{ error: string | null }> => {
    try {
      const res = await fetch("/api/auth/logout-all", { method: "POST" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        return { error: data.error || "Could not sign out of all devices." };
      }
      setUser(null);
      setAccountStorageState(false);
      return { error: null };
    } catch {
      return { error: "Network error while signing out of all devices." };
    }
  }, []);

  const updateUserName = useCallback(async (name: string): Promise<{ error: string | null }> => {
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await res.json()) as { user?: ClientUser; error?: string };
      if (!res.ok || !data.user) {
        return { error: data.error || "Could not update display name." };
      }
      setUser(data.user);
      return { error: null };
    } catch {
      return { error: "Network error while updating profile." };
    }
  }, []);

  const importBackupItems = useCallback(
    async (items: Record<string, unknown>): Promise<{ count: number; error: string | null }> => {
      const keys = Object.keys(items);
      if (keys.length === 0) return { count: 0, error: null };
      try {
        const res = await fetch("/api/user/data/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
        });
        const data = (await res.json()) as { items?: Record<string, unknown>; error?: string };
        if (!res.ok) {
          return { count: 0, error: data.error || "Could not import data." };
        }
        if (data.items && typeof data.items === "object") {
          setAccountStorageState(true, data.items);
        }
        return { count: keys.length, error: null };
      } catch {
        return { count: 0, error: "Network error while importing data." };
      }
    },
    []
  );

  const importLocalBrowserData = useCallback(async (): Promise<{
    count: number;
    error: string | null;
  }> => {
    return importBackupItems(collectLocalSyncItems());
  }, [importBackupItems]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        refreshUser,
        applySignedInUser,
        updateUserName,
        signOut,
        signOutAll,
        importLocalBrowserData,
        importBackupItems,
      }}
    >
      {children}
      <SyncStatusBanner />
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
