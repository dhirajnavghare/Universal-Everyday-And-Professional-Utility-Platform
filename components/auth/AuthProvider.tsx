"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { collectLocalSyncItems, setAccountStorageState } from "@/lib/utils/storage";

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
  signOut: () => Promise<void>;
  importLocalBrowserData: () => Promise<{ count: number; error: string | null }>;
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

  const importLocalBrowserData = useCallback(async (): Promise<{
    count: number;
    error: string | null;
  }> => {
    const localItems = collectLocalSyncItems();
    const keys = Object.keys(localItems);
    if (keys.length === 0) return { count: 0, error: null };
    try {
      const res = await fetch("/api/user/data/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: localItems }),
      });
      const data = (await res.json()) as { items?: Record<string, unknown>; error?: string };
      if (!res.ok) {
        return { count: 0, error: data.error || "Could not import browser data." };
      }
      if (data.items && typeof data.items === "object") {
        setAccountStorageState(true, data.items);
      }
      return { count: keys.length, error: null };
    } catch {
      return { count: 0, error: "Network error while importing browser data." };
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, refreshUser, applySignedInUser, signOut, importLocalBrowserData }}
    >
      {children}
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
