"use client";

import { useState } from "react";
import { Check, Copy, Download, Printer, RotateCcw } from "lucide-react";
import { copyToClipboard } from "@/lib/utils/format";

export function CopyButton({
  text,
  label = "Copy result",
  className = "",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const handleCopy = async () => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    setState(ok ? "copied" : "failed");
    setTimeout(() => setState("idle"), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!text}
      className={`gk-btn-secondary ${className}`}
      aria-live="polite"
    >
      {state === "copied" ? (
        <>
          <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          Copied
        </>
      ) : state === "failed" ? (
        <>
          <Copy className="h-4 w-4 text-red-700" aria-hidden="true" />
          Copy failed
        </>
      ) : (
        <>
          <Copy className="h-4 w-4" aria-hidden="true" />
          {label}
        </>
      )}
    </button>
  );
}

export function ResetButton({ onClick, label = "Reset" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} className="gk-btn-secondary">
      <RotateCcw className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}

export function PrintButton({ label = "Print / Save PDF" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="gk-btn-secondary">
      <Printer className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}

export function DownloadButton({
  onClick,
  label = "Download",
  disabled = false,
}: {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="gk-btn-primary">
      <Download className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}

export function ResultStat({
  label,
  value,
  sub,
  highlight = false,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div
      aria-live={highlight ? "polite" : undefined}
      aria-atomic={highlight ? "true" : undefined}
      className={`rounded-xl border p-4 ${
        highlight
          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
          : "border-[var(--border)] bg-[var(--surface-muted)]"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
        {label}
      </p>
      <p
        className={`mt-1 text-xl font-extrabold sm:text-2xl break-words gk-tabular ${highlight ? "text-[var(--accent)]" : "text-[var(--fg)]"}`}
      >
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-[var(--fg-muted)]">{sub}</p>}
    </div>
  );
}
