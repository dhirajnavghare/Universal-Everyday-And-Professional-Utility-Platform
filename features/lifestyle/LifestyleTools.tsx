"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { STORAGE_SYNC_EVENT, readLocalJSON, writeLocalJSON } from "@/lib/utils/storage";
import { CopyButton, PrintButton, ResetButton } from "@/components/tools/ActionButtons";

const CHECKLIST_PRESETS: Record<string, { label: string; items: string[] }> = {
  packing: {
    label: "Packing",
    items: [
      "ID / Passport & travel tickets",
      "Phone, charger & power bank",
      "Essential medicines & toiletries",
      "Weather-appropriate clothing",
      "Emergency contacts copy",
    ],
  },
  shopping: {
    label: "Shopping",
    items: [
      "Fruits & vegetables",
      "Grains / rice / flour",
      "Dairy / milk / eggs",
      "Household soap & supplies",
      "Check pantry before buying",
    ],
  },
  maintenance: {
    label: "Home Maintenance",
    items: [
      "Inspect water filters & leaks",
      "Clean AC / fan blades",
      "Test smoke detector & fuses",
      "Check gas pipe & safety valve",
      "Review monthly utility bills",
    ],
  },
  goals: {
    label: "Goals",
    items: [
      "Define one measurable target",
      "Break into 3 weekly milestones",
      "Block focus time on calendar",
      "Review progress every Sunday",
    ],
  },
  assignment: {
    label: "Assignments",
    items: [
      "Read prompt & rubric carefully",
      "Gather references & outline",
      "Write first draft",
      "Proofread & check formatting",
      "Submit before deadline",
    ],
  },
  date: {
    label: "Date Plan",
    items: [
      "Confirm date & time window",
      "Book venue / tickets if needed",
      "Plan travel buffer",
      "Set reminder 24 hours ahead",
    ],
  },
};

export function ChecklistPlannerTool({ preset = "packing" }: { preset?: string }) {
  const [activePreset, setActivePreset] = useState(
    preset in CHECKLIST_PRESETS ? preset : "packing"
  );
  const key = `gk_checklist_${activePreset}_v1`;
  const [items, setItems] = useState<Array<{ id: number; text: string; done: boolean }>>(
    (CHECKLIST_PRESETS[activePreset]?.items ?? []).map((text, i) => ({
      id: i + 1,
      text,
      done: false,
    }))
  );
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const load = () => {
      const defaults = (CHECKLIST_PRESETS[activePreset]?.items ?? []).map((text, i) => ({
        id: i + 1,
        text,
        done: false,
      }));
      const saved = readLocalJSON<typeof items | null>(key, null);
      setItems(saved && Array.isArray(saved) && saved.length > 0 ? saved : defaults);
    };
    load();
    window.addEventListener(STORAGE_SYNC_EVENT, load);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, load);
  }, [key, activePreset]);

  const save = (next: typeof items) => {
    setItems(next);
    writeLocalJSON(key, next);
  };

  const doneCount = items.filter((i) => i.done).length;

  return (
    <div className="space-y-4">
      <div
        className="no-print flex flex-wrap gap-2"
        role="tablist"
        aria-label="Checklist templates"
      >
        {Object.entries(CHECKLIST_PRESETS).map(([id, def]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activePreset === id}
            onClick={() => setActivePreset(id)}
            className={
              activePreset === id
                ? "gk-btn-primary min-h-[36px] text-xs px-3"
                : "gk-btn-secondary min-h-[36px] text-xs px-3"
            }
          >
            {def.label}
          </button>
        ))}
      </div>

      <div className="no-print flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft.trim()) {
              save([...items, { id: Date.now(), text: draft.trim(), done: false }]);
              setDraft("");
            }
          }}
          placeholder="Add a new item…"
          aria-label="New checklist item"
          className="min-w-0 flex-1 w-full"
        />
        <button
          type="button"
          onClick={() => {
            if (!draft.trim()) return;
            save([...items, { id: Date.now(), text: draft.trim(), done: false }]);
            setDraft("");
          }}
          className="gk-btn-primary shrink-0"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>
      <p className="text-xs font-semibold text-[var(--fg-subtle)]">
        {doneCount} of {items.length} completed
      </p>
      <ul className="space-y-2">
        {items.map((it) => (
          <li
            key={it.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] px-3 py-2.5 bg-white"
          >
            <label className="flex items-center gap-3 flex-1 cursor-pointer">
              <input
                type="checkbox"
                checked={it.done}
                onChange={() =>
                  save(items.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)))
                }
                className="h-5 w-5"
              />
              <span
                className={
                  it.done ? "line-through text-[var(--fg-subtle)]" : "text-[var(--fg)] font-medium"
                }
              >
                {it.text}
              </span>
            </label>
            <button
              type="button"
              onClick={() => save(items.filter((x) => x.id !== it.id))}
              className="no-print text-[var(--fg-subtle)] hover:text-red-700 cursor-pointer"
              aria-label="Delete item"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      <div className="no-print flex flex-wrap gap-2">
        <CopyButton
          text={items.map((i) => `[${i.done ? "x" : " "}] ${i.text}`).join("\n")}
          label="Copy list"
        />
        <PrintButton />
        <ResetButton
          onClick={() =>
            save(
              (CHECKLIST_PRESETS[activePreset]?.items ?? []).map((t, i) => ({
                id: i + 1,
                text: t,
                done: false,
              }))
            )
          }
          label="Reset Defaults"
        />
      </div>
    </div>
  );
}
