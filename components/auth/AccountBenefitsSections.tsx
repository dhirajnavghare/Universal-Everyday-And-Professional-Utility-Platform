"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  NotebookPen,
  Plus,
  SlidersHorizontal,
  Trash2,
  Upload,
} from "lucide-react";
import {
  CURRENCY_OPTIONS,
  MAX_NOTE_CONTENT_LENGTH,
  MAX_NOTE_TITLE_LENGTH,
  describeSyncKey,
  formatBytes,
  type SavedNote,
  type UserPreferences,
} from "@/lib/auth/benefits";
import { copyToClipboard, downloadTextFile } from "@/lib/utils/format";
import {
  deleteAccountCachedKey,
  deleteSavedNote,
  getAccountDataSnapshot,
  isSyncAllowedKey,
  saveSavedNote,
  saveUserPreferences,
} from "@/lib/utils/storage";
import { ALL_TOOLS, getToolBySlug } from "@/lib/tools/registry";

export function SavedNotesSection({
  notes,
  onNotice,
}: {
  notes: SavedNote[];
  onNotice: (msg: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [toolSlug, setToolSlug] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setToolSlug("");
    setEditingId(null);
  };

  const onSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    saveSavedNote({
      id: editingId ?? undefined,
      title,
      content,
      toolSlug: toolSlug || undefined,
    });
    onNotice(
      editingId ? "Updated note and synced to your account." : "Saved note to your account."
    );
    resetForm();
  };

  const onEdit = (note: SavedNote) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setToolSlug(note.toolSlug ?? "");
  };

  const onCopy = async (note: SavedNote) => {
    const ok = await copyToClipboard(note.content ? `${note.title}\n${note.content}` : note.title);
    if (ok) {
      setCopiedId(note.id);
      setTimeout(() => setCopiedId((curr) => (curr === note.id ? null : curr)), 1800);
    }
  };

  const onDelete = (id: string) => {
    deleteSavedNote(id);
    setConfirmDeleteId(null);
    if (editingId === id) resetForm();
    onNotice("Removed note from your synced scratchpad.");
  };

  return (
    <section className="gk-card p-6 space-y-4" aria-labelledby="saved-notes-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="saved-notes-heading"
            className="inline-flex items-center gap-2 text-lg font-bold text-[var(--fg)]"
          >
            <NotebookPen className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            Synced notes &amp; calculation snippets
          </h2>
          <p className="text-xs text-[var(--fg-muted)]">
            Keep reference figures, templates, or reminders handy across every device you sign in on
            ({notes.length}/100 used).
          </p>
        </div>
      </div>

      <form
        onSubmit={onSave}
        className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="gk-label" htmlFor="note-title">
              Title
            </label>
            <input
              id="note-title"
              type="text"
              maxLength={MAX_NOTE_TITLE_LENGTH}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Monthly budget notes"
              className="w-full"
            />
          </div>
          <div>
            <label className="gk-label" htmlFor="note-tool">
              Link to tool (optional)
            </label>
            <select
              id="note-tool"
              value={toolSlug}
              onChange={(e) => setToolSlug(e.target.value)}
              className="w-full"
            >
              <option value="">None</option>
              {ALL_TOOLS.slice()
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((tool) => (
                  <option key={tool.slug} value={tool.slug}>
                    {tool.name}
                  </option>
                ))}
            </select>
          </div>
        </div>
        <div>
          <label className="gk-label" htmlFor="note-content">
            Note / snippet
          </label>
          <textarea
            id="note-content"
            rows={3}
            maxLength={MAX_NOTE_CONTENT_LENGTH}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste a calculation result, reminder, checklist snippet, or quick formula…"
            className="w-full"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="gk-btn-primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {editingId ? "Update note" : "Save note"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="gk-btn-secondary">
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {notes.length === 0 ? (
        <p className="text-sm text-[var(--fg-muted)]">
          No saved notes yet. Add one above to access it from any signed-in browser.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {notes.map((note) => {
            const linkedTool = note.toolSlug ? getToolBySlug(note.toolSlug) : undefined;
            return (
              <li
                key={note.id}
                className="rounded-xl border border-[var(--border)] bg-white p-4 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--fg)]">{note.title}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--fg-subtle)]">
                      <span>Updated {new Date(note.updatedAt).toLocaleDateString()}</span>
                      {linkedTool && (
                        <Link
                          href={`/tools/${linkedTool.slug}`}
                          className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                        >
                          {linkedTool.name}
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void onCopy(note)}
                      className="rounded-lg border border-[var(--border-strong)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer inline-flex items-center gap-1"
                    >
                      {copiedId === note.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(note)}
                      className="rounded-lg border border-[var(--border-strong)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteId === note.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onDelete(note.id)}
                          aria-label={`Confirm delete note ${note.title}`}
                          className="rounded-lg border border-red-600 bg-red-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-[var(--border-strong)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(note.id)}
                        aria-label={`Delete note ${note.title}`}
                        className="rounded-lg border border-red-200 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                {note.content && (
                  <p className="whitespace-pre-wrap break-words text-sm text-[var(--fg-muted)]">
                    {note.content}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function PreferencesSection({
  preferences,
  onNotice,
}: {
  preferences: UserPreferences;
  onNotice: (msg: string) => void;
}) {
  const updatePref = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    saveUserPreferences({ [key]: value });
    onNotice("Workspace preferences saved and synced to your account.");
  };

  return (
    <section className="gk-card p-6 space-y-4" aria-labelledby="preferences-heading">
      <div>
        <h2
          id="preferences-heading"
          className="inline-flex items-center gap-2 text-lg font-bold text-[var(--fg)]"
        >
          <SlidersHorizontal className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          Workspace preferences
        </h2>
        <p className="text-xs text-[var(--fg-muted)]">
          Synced defaults stored with your account for quick reference across devices.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="gk-label" htmlFor="pref-currency">
            Preferred currency
          </label>
          <select
            id="pref-currency"
            value={preferences.currency}
            onChange={(e) => updatePref("currency", e.target.value as UserPreferences["currency"])}
            className="w-full"
          >
            {CURRENCY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="gk-label" htmlFor="pref-date">
            Preferred date format
          </label>
          <select
            id="pref-date"
            value={preferences.dateFormat}
            onChange={(e) =>
              updatePref("dateFormat", e.target.value as UserPreferences["dateFormat"])
            }
            className="w-full"
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>

        <div>
          <label className="gk-label" htmlFor="pref-temp">
            Temperature unit
          </label>
          <select
            id="pref-temp"
            value={preferences.temperatureUnit}
            onChange={(e) =>
              updatePref("temperatureUnit", e.target.value as UserPreferences["temperatureUnit"])
            }
            className="w-full"
          >
            <option value="C">Celsius (°C)</option>
            <option value="F">Fahrenheit (°F)</option>
          </select>
        </div>

        <div>
          <label className="gk-label" htmlFor="pref-measure">
            Measurement system
          </label>
          <select
            id="pref-measure"
            value={preferences.measurementSystem}
            onChange={(e) =>
              updatePref(
                "measurementSystem",
                e.target.value as UserPreferences["measurementSystem"]
              )
            }
            className="w-full"
          >
            <option value="metric">Metric (cm, kg, km)</option>
            <option value="imperial">Imperial (in, lb, mi)</option>
          </select>
        </div>
      </div>
    </section>
  );
}

export function BackupAndDataSection({
  syncedKeys,
  onImportItems,
  onNotice,
  onError,
}: {
  syncedKeys: string[];
  onImportItems: (
    items: Record<string, unknown>
  ) => Promise<{ count: number; error: string | null }>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const snapshot = getAccountDataSnapshot();

  const onExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      schemaVersion: 1,
      items: snapshot,
    };
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      `free-utility-tools-backup-${dateStamp}.json`,
      JSON.stringify(payload, null, 2),
      "application/json"
    );
    onNotice(`Exported ${syncedKeys.length} synced item(s) to a JSON backup file.`);
  };

  const onRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 512 * 1024) {
      onError("Backup file exceeds the 512 KB limit.");
      return;
    }
    setImporting(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { items?: unknown } | Record<string, unknown>;
      const rawItems =
        parsed &&
        typeof parsed === "object" &&
        "items" in parsed &&
        parsed.items &&
        typeof parsed.items === "object"
          ? (parsed.items as Record<string, unknown>)
          : (parsed as Record<string, unknown>);
      const filtered: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(rawItems)) {
        if (isSyncAllowedKey(k)) filtered[k] = v;
      }
      if (Object.keys(filtered).length === 0) {
        onError("No supported synced items found in that backup file.");
        return;
      }
      const res = await onImportItems(filtered);
      if (res.error) {
        onError(res.error);
      } else {
        onNotice(`Restored ${res.count} item(s) from backup into your account.`);
      }
    } catch {
      onError("Could not read that JSON backup file.");
    } finally {
      setImporting(false);
    }
  };

  const onDeleteItem = async (key: string) => {
    setBusyKey(key);
    try {
      const res = await fetch(`/api/user/data?key=${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        onError(data.error || "Could not remove saved item.");
        return;
      }
      deleteAccountCachedKey(key);
      setConfirmKey(null);
      onNotice(`Removed "${describeSyncKey(key).label}" from your account.`);
    } catch {
      onError("Network error while removing saved item.");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <section className="gk-card p-6 space-y-4" aria-labelledby="backup-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="backup-heading" className="text-lg font-bold text-[var(--fg)]">
            Backup, restore &amp; synced data controls
          </h2>
          <p className="text-xs text-[var(--fg-muted)]">
            Export a portable copy of everything synced to your account, restore from a backup, or
            remove individual entries.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            disabled={syncedKeys.length === 0}
            className="gk-btn-secondary"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export JSON backup
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            className="gk-btn-secondary"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            {importing ? "Restoring…" : "Restore backup"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={onRestoreFile}
            className="sr-only"
            aria-label="Restore JSON backup file"
          />
        </div>
      </div>

      {syncedKeys.length === 0 ? (
        <p className="text-sm text-[var(--fg-muted)]">
          No items synced yet. Favourite a tool, save a note, or use a planner/checklist while
          signed in to see it here.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-white">
          {syncedKeys
            .slice()
            .sort()
            .map((key) => {
              const info = describeSyncKey(key);
              const sizeBytes = new TextEncoder().encode(
                JSON.stringify(snapshot[key] ?? null)
              ).length;
              return (
                <li
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {info.href ? (
                        <Link
                          href={info.href}
                          className="font-semibold text-[var(--fg)] hover:text-[var(--accent)] hover:underline"
                        >
                          {info.label}
                        </Link>
                      ) : (
                        <span className="font-semibold text-[var(--fg)]">{info.label}</span>
                      )}
                      <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--fg-subtle)]">
                        {info.category}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--fg-subtle)]">
                      Key: <code>{key}</code> · {formatBytes(sizeBytes)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {confirmKey === key ? (
                      <>
                        <button
                          type="button"
                          disabled={busyKey === key}
                          onClick={() => void onDeleteItem(key)}
                          aria-label={`Confirm remove ${info.label}`}
                          className="rounded-lg border border-red-600 bg-red-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer disabled:opacity-50"
                        >
                          {busyKey === key ? "Removing…" : "Confirm"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmKey(null)}
                          className="rounded-lg border border-[var(--border-strong)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={busyKey === key}
                        onClick={() => setConfirmKey(key)}
                        aria-label={`Remove ${info.label}`}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer disabled:opacity-50"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
        </ul>
      )}
    </section>
  );
}
