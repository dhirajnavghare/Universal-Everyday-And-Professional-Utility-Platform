"use client";

import { useEffect, useState } from "react";
import { CloudOff, RefreshCw } from "lucide-react";
import {
  SYNC_STATUS_EVENT,
  flushPendingRemoteSaves,
  getSyncStatusSnapshot,
  hasPendingRemoteSaves,
  type SyncStatusSnapshot,
} from "@/lib/utils/storage";

/**
 * Displays a compact, non-intrusive bottom bar ONLY when signed-in cloud sync
 * fails/goes offline, auto-flushes on reconnect, and warns on tab close if writes are pending.
 */
export function SyncStatusBanner() {
  const [status, setStatus] = useState<SyncStatusSnapshot>(() => getSyncStatusSnapshot());
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    const sync = () => setStatus(getSyncStatusSnapshot());
    const onOnline = () => {
      if (hasPendingRemoteSaves()) {
        void flushPendingRemoteSaves();
      }
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasPendingRemoteSaves()) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    sync();
    window.addEventListener(SYNC_STATUS_EVENT, sync);
    window.addEventListener("online", onOnline);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener(SYNC_STATUS_EVENT, sync);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  if (status.state !== "error" || status.pendingCount === 0) return null;

  const onRetry = async () => {
    setRetrying(true);
    await flushPendingRemoteSaves();
    setRetrying(false);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-4 left-1/2 z-50 flex w-[min(94vw,460px)] -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 shadow-lg"
    >
      <div className="flex items-start gap-2 min-w-0">
        <CloudOff className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold">
            {status.pendingCount} unsaved {status.pendingCount === 1 ? "change" : "changes"} pending
          </p>
          <p className="text-amber-900">{status.lastError || "Could not sync right now."}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => void onRetry()}
        disabled={retrying}
        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-400 bg-white px-2.5 py-1.5 font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} aria-hidden="true" />
        Retry
      </button>
    </div>
  );
}
