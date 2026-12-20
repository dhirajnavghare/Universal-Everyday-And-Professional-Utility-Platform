"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { formatNumber, localTodayISO, parseNum } from "@/lib/utils/format";
import { CopyButton, PrintButton, ResultStat } from "@/components/tools/ActionButtons";

interface EstimateLine {
  label: string;
  qty: string;
  unitCost: string;
}

const ESTIMATOR_PRESETS: Record<string, { label: string; rows: EstimateLine[] }> = {
  freelance: {
    label: "Freelance Project",
    rows: [
      { label: "Discovery & Planning (hrs)", qty: "8", unitCost: "1500" },
      { label: "Design & Build (hrs)", qty: "32", unitCost: "1500" },
      { label: "Testing & Handover (hrs)", qty: "8", unitCost: "1500" },
    ],
  },
  renovation: {
    label: "Home Renovation",
    rows: [
      { label: "Painting & Prep (sq ft)", qty: "800", unitCost: "35" },
      { label: "Electrical & Fixtures", qty: "1", unitCost: "25000" },
      { label: "Labor & Cleanup", qty: "1", unitCost: "18000" },
    ],
  },
  travel: {
    label: "Travel Budget",
    rows: [
      { label: "Flights / Train", qty: "2", unitCost: "6000" },
      { label: "Stay (nights)", qty: "4", unitCost: "4500" },
      { label: "Food & Local Transport (days)", qty: "4", unitCost: "2000" },
    ],
  },
};

export function LineItemEstimatorTool({ preset = "freelance" }: { preset?: string }) {
  const [activePreset, setActivePreset] = useState(
    preset in ESTIMATOR_PRESETS ? preset : "freelance"
  );
  const [items, setItems] = useState<EstimateLine[]>(
    ESTIMATOR_PRESETS[activePreset]?.rows ?? ESTIMATOR_PRESETS.freelance!.rows
  );
  const [buffer, setBuffer] = useState("10");

  const subtotal = items.reduce((s, i) => s + parseNum(i.qty) * parseNum(i.unitCost), 0);
  const contingency = (subtotal * parseNum(buffer)) / 100;
  const total = subtotal + contingency;

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap gap-2" role="tablist" aria-label="Estimate presets">
        {Object.entries(ESTIMATOR_PRESETS).map(([id, def]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activePreset === id}
            onClick={() => {
              setActivePreset(id);
              setItems(def.rows.map((r) => ({ ...r })));
            }}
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

      <div className="space-y-2">
        {items.map((it, i) => (
          <div
            key={i}
            className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] items-center rounded-xl border border-[var(--border)] p-3"
          >
            <input
              type="text"
              aria-label={`Estimate item ${i + 1} label`}
              value={it.label}
              onChange={(e) =>
                setItems(items.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)))
              }
            />
            <input
              type="number"
              inputMode="decimal"
              aria-label={`Estimate item ${i + 1} quantity`}
              min="0"
              step="any"
              value={it.qty}
              onChange={(e) =>
                setItems(items.map((x, idx) => (idx === i ? { ...x, qty: e.target.value } : x)))
              }
              placeholder="Qty"
            />
            <input
              type="number"
              inputMode="decimal"
              aria-label={`Estimate item ${i + 1} unit cost`}
              min="0"
              step="any"
              value={it.unitCost}
              onChange={(e) =>
                setItems(
                  items.map((x, idx) => (idx === i ? { ...x, unitCost: e.target.value } : x))
                )
              }
              placeholder="Unit Cost"
            />
            <span className="font-mono font-semibold text-sm text-right">
              {formatNumber(parseNum(it.qty) * parseNum(it.unitCost), 2)}
            </span>
            <button
              type="button"
              onClick={() => setItems(items.filter((_, idx) => idx !== i))}
              className="gk-btn-secondary px-2.5"
              aria-label="Remove"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setItems([...items, { label: "New Item", qty: "1", unitCost: "0" }])}
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </div>
      <div className="max-w-xs">
        <label className="gk-label" htmlFor="lie-buf">
          Contingency / Buffer (%)
        </label>
        <input
          id="lie-buf"
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={buffer}
          onChange={(e) => setBuffer(e.target.value)}
          className="w-full"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <ResultStat label="Subtotal" value={formatNumber(subtotal, 2)} />
        <ResultStat label={`Buffer (${buffer}%)`} value={formatNumber(contingency, 2)} />
        <ResultStat label="Total Estimate" value={formatNumber(total, 2)} highlight />
      </div>
      <PrintButton />
    </div>
  );
}

export function PaymentDueDateTool() {
  const [invoiceDate, setInvoiceDate] = useState(localTodayISO);
  const [terms, setTerms] = useState("30");

  const d = new Date(`${invoiceDate}T00:00:00Z`);
  let due = "Invalid date";
  if (!Number.isNaN(d.getTime())) {
    d.setUTCDate(d.getUTCDate() + Math.max(0, Math.trunc(parseNum(terms))));
    due = d.toISOString().slice(0, 10);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[7, 15, 30, 45, 60, 90].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTerms(String(t))}
            className={terms === String(t) ? "gk-btn-primary text-xs" : "gk-btn-secondary text-xs"}
          >
            Net {t}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 max-w-lg">
        <div>
          <label className="gk-label" htmlFor="pdd-date">
            Invoice Date
          </label>
          <input
            id="pdd-date"
            type="date"
            value={invoiceDate}
            onChange={(e) => setInvoiceDate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="pdd-terms">
            Payment Terms (days)
          </label>
          <input
            id="pdd-terms"
            type="number"
            inputMode="decimal"
            min="0"
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      <ResultStat label={`Due Date (Net ${terms})`} value={due} highlight />
      <CopyButton text={due} />
    </div>
  );
}
