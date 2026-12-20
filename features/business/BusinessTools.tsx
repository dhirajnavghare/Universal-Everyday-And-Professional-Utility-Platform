"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  downloadTextFile,
  formatCurrency,
  formatNumber,
  localTodayISO,
  offsetLocalISO,
  parseNum,
} from "@/lib/utils/format";
import { STORAGE_SYNC_EVENT, readLocalJSON, writeLocalJSON } from "@/lib/utils/storage";
import {
  CopyButton,
  DownloadButton,
  PrintButton,
  ResultStat,
} from "@/components/tools/ActionButtons";

const todayISO = () => localTodayISO();

export function BusinessDocGeneratorTool({ docType = "Invoice" }: { docType?: string }) {
  const [docNo, setDocNo] = useState(`${docType.slice(0, 3).toUpperCase()}-2026-001`);
  const [issueDate, setIssueDate] = useState(todayISO);
  const [dueDate, setDueDate] = useState(() => offsetLocalISO(15));
  const [currency, setCurrency] = useState<"INR" | "USD" | "EUR" | "GBP">("INR");
  const [from, setFrom] = useState("Your Business Name\nAddress Line\nEmail / Phone / Tax ID");
  const [to, setTo] = useState("Client / Vendor Name\nAddress Line\nEmail / Tax ID");
  const [taxRate, setTaxRate] = useState("18");
  const [discount, setDiscount] = useState("0");
  const [notes, setNotes] = useState(
    "Thank you for your business. Please include the document number with payment."
  );
  const [items, setItems] = useState([
    { desc: "Consulting / Service Item", qty: "1", rate: "10000" },
    { desc: "Additional Deliverable", qty: "2", rate: "2500" },
  ]);

  const subtotal = items.reduce((s, i) => s + parseNum(i.qty) * parseNum(i.rate), 0);
  const discAmt = (subtotal * parseNum(discount)) / 100;
  const taxable = Math.max(0, subtotal - discAmt);
  const taxAmt = (taxable * parseNum(taxRate)) / 100;
  const total = taxable + taxAmt;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap gap-3 items-end">
        <div>
          <label className="gk-label text-xs" htmlFor="bdoc-cur">
            Currency
          </label>
          <select
            id="bdoc-cur"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as "INR" | "USD" | "EUR" | "GBP")}
            className="min-h-[40px]"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>
        <div>
          <label className="gk-label text-xs" htmlFor="bdoc-tax">
            Tax / GST (%)
          </label>
          <input
            id="bdoc-tax"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.5"
            value={taxRate}
            onChange={(e) => setTaxRate(e.target.value)}
            className="w-24 min-h-[40px]"
          />
        </div>
        <div>
          <label className="gk-label text-xs" htmlFor="bdoc-disc">
            Discount (%)
          </label>
          <input
            id="bdoc-disc"
            type="number"
            inputMode="decimal"
            min="0"
            max="100"
            step="0.5"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className="w-24 min-h-[40px]"
          />
        </div>
        <PrintButton label={`Print / Save ${docType} PDF`} />
      </div>

      <div className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-3.5 sm:p-6 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between border-b border-[var(--border)] pb-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--accent)]">
              {docType.toUpperCase()}
            </h2>
            <p className="text-xs text-[var(--fg-subtle)] mt-1">
              Generated locally in your browser
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:w-64 text-sm min-w-0">
            <input
              type="text"
              value={docNo}
              onChange={(e) => setDocNo(e.target.value)}
              aria-label="Document number"
              className="w-full min-h-[38px] font-mono"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                aria-label="Issue date"
                className="w-full min-h-[38px] text-xs"
              />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-label="Due or valid date"
                className="w-full min-h-[38px] text-xs"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="gk-label text-xs" htmlFor="bdoc-from">
              {docType === "Purchase Order" ? "Buyer Details" : "From (Your Business)"}
            </label>
            <textarea
              id="bdoc-from"
              rows={3}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full text-sm"
            />
          </div>
          <div>
            <label className="gk-label text-xs" htmlFor="bdoc-to">
              {docType === "Purchase Order" ? "Vendor Details" : "Bill To (Client)"}
            </label>
            <textarea
              id="bdoc-to"
              rows={3}
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full text-sm"
            />
          </div>
        </div>

        <div className="relative overflow-x-auto max-w-full">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-[var(--surface-muted)] text-left text-xs uppercase text-[var(--fg-subtle)]">
              <tr>
                <th className="px-3 py-2">Description</th>
                <th className="px-3 py-2 w-24">Qty</th>
                <th className="px-3 py-2 w-32">Rate</th>
                <th className="px-3 py-2 w-32 text-right">Amount</th>
                <th className="no-print relative px-2 py-2 w-10">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {items.map((it, i) => (
                <tr key={i}>
                  <td className="p-2">
                    <input
                      type="text"
                      aria-label={`Item ${i + 1} description`}
                      value={it.desc}
                      onChange={(e) =>
                        setItems(
                          items.map((x, idx) => (idx === i ? { ...x, desc: e.target.value } : x))
                        )
                      }
                      className="w-full min-h-[38px]"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      inputMode="decimal"
                      aria-label={`Item ${i + 1} quantity`}
                      min="0"
                      step="any"
                      value={it.qty}
                      onChange={(e) =>
                        setItems(
                          items.map((x, idx) => (idx === i ? { ...x, qty: e.target.value } : x))
                        )
                      }
                      className="w-full min-h-[38px]"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      inputMode="decimal"
                      aria-label={`Item ${i + 1} rate`}
                      min="0"
                      step="any"
                      value={it.rate}
                      onChange={(e) =>
                        setItems(
                          items.map((x, idx) => (idx === i ? { ...x, rate: e.target.value } : x))
                        )
                      }
                      className="w-full min-h-[38px]"
                    />
                  </td>
                  <td className="p-2 text-right font-mono font-semibold">
                    {formatCurrency(parseNum(it.qty) * parseNum(it.rate), currency)}
                  </td>
                  <td className="no-print p-2">
                    <button
                      type="button"
                      onClick={() => setItems(items.filter((_, idx) => idx !== i))}
                      aria-label="Remove line item"
                      className="text-[var(--fg-subtle)] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            type="button"
            onClick={() => setItems([...items, { desc: "New item", qty: "1", rate: "0" }])}
            className="no-print gk-btn-secondary mt-3 text-xs min-h-[36px]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Line Item
          </button>
        </div>

        <div className="flex flex-col items-end gap-1.5 text-sm border-t border-[var(--border)] pt-4">
          <div className="flex w-full max-w-64 justify-between">
            <span>Subtotal:</span>
            <span className="font-mono">{formatCurrency(subtotal, currency)}</span>
          </div>
          {discAmt > 0 && (
            <div className="flex w-full max-w-64 justify-between text-emerald-800">
              <span>Discount ({discount}%):</span>
              <span className="font-mono">−{formatCurrency(discAmt, currency)}</span>
            </div>
          )}
          <div className="flex w-full max-w-64 justify-between">
            <span>Tax / GST ({taxRate}%):</span>
            <span className="font-mono">{formatCurrency(taxAmt, currency)}</span>
          </div>
          <div className="flex w-full max-w-64 justify-between border-t border-[var(--border-strong)] pt-2 text-lg font-extrabold text-[var(--accent)]">
            <span>Total:</span>
            <span className="font-mono">{formatCurrency(total, currency)}</span>
          </div>
        </div>

        <div>
          <label className="gk-label text-xs" htmlFor="bdoc-notes">
            Payment Terms / Notes
          </label>
          <textarea
            id="bdoc-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full text-xs"
          />
        </div>
      </div>
    </div>
  );
}

const ESTIMATOR_PRESETS: Record<string, Array<{ label: string; qty: string; unitCost: string }>> = {
  renovation: [
    { label: "Interior Painting (sq ft)", qty: "1200", unitCost: "28" },
    { label: "Flooring & Labour (sq ft)", qty: "800", unitCost: "110" },
    { label: "Electrical & Lighting", qty: "1", unitCost: "45000" },
  ],
  travel: [
    { label: "Flights / Train (round trip)", qty: "2", unitCost: "6500" },
    { label: "Hotel Nights", qty: "4", unitCost: "4500" },
    { label: "Food & Local Transport (days)", qty: "5", unitCost: "2500" },
  ],
  freelance: [
    { label: "Discovery & Planning (hrs)", qty: "6", unitCost: "1500" },
    { label: "Design & Build (hrs)", qty: "30", unitCost: "1500" },
    { label: "QA, Revisions & Handover (hrs)", qty: "8", unitCost: "1500" },
  ],
};

export function LineItemEstimatorTool({ preset = "freelance" }: { preset?: string }) {
  const [items, setItems] = useState(ESTIMATOR_PRESETS[preset] ?? ESTIMATOR_PRESETS.freelance!);
  const [buffer, setBuffer] = useState("10");

  const subtotal = items.reduce((s, i) => s + parseNum(i.qty) * parseNum(i.unitCost), 0);
  const contingency = (subtotal * parseNum(buffer)) / 100;
  const total = subtotal + contingency;

  return (
    <div className="space-y-5">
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

export function InventoryWorksheetTool() {
  const key = "gk_inventory_v1";
  const [rows, setRows] = useState([
    { sku: "SKU-001", name: "Item Alpha", qty: "24", reorder: "10", unitCost: "150" },
    { sku: "SKU-002", name: "Item Beta", qty: "5", reorder: "10", unitCost: "400" },
  ]);

  useEffect(() => {
    const load = () => {
      const saved = readLocalJSON<typeof rows | null>(key, null);
      if (saved && Array.isArray(saved)) setRows(saved);
    };
    load();
    window.addEventListener(STORAGE_SYNC_EVENT, load);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, load);
  }, []);

  const save = (next: typeof rows) => {
    setRows(next);
    writeLocalJSON(key, next);
  };

  const totalValue = rows.reduce((s, r) => s + parseNum(r.qty) * parseNum(r.unitCost), 0);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface-muted)] text-left text-xs uppercase text-[var(--fg-subtle)]">
            <tr>
              <th className="p-2">SKU</th>
              <th className="p-2">Product</th>
              <th className="p-2">Qty</th>
              <th className="p-2">Reorder At</th>
              <th className="p-2">Unit Cost</th>
              <th className="p-2">Status</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {rows.map((r, i) => {
              const low = parseNum(r.qty) <= parseNum(r.reorder);
              return (
                <tr key={i} className={low ? "bg-amber-50/70" : ""}>
                  <td className="p-1.5">
                    <input
                      type="text"
                      aria-label={`Row ${i + 1} SKU`}
                      value={r.sku}
                      onChange={(e) =>
                        save(rows.map((x, idx) => (idx === i ? { ...x, sku: e.target.value } : x)))
                      }
                      className="w-24 min-h-[36px] text-xs font-mono"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="text"
                      aria-label={`Row ${i + 1} product name`}
                      value={r.name}
                      onChange={(e) =>
                        save(rows.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))
                      }
                      className="w-40 min-h-[36px] text-xs"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="number"
                      inputMode="decimal"
                      aria-label={`Row ${i + 1} quantity`}
                      value={r.qty}
                      onChange={(e) =>
                        save(rows.map((x, idx) => (idx === i ? { ...x, qty: e.target.value } : x)))
                      }
                      className="w-20 min-h-[36px] text-xs"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="number"
                      inputMode="decimal"
                      aria-label={`Row ${i + 1} reorder level`}
                      value={r.reorder}
                      onChange={(e) =>
                        save(
                          rows.map((x, idx) => (idx === i ? { ...x, reorder: e.target.value } : x))
                        )
                      }
                      className="w-20 min-h-[36px] text-xs"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="number"
                      inputMode="decimal"
                      aria-label={`Row ${i + 1} unit cost`}
                      value={r.unitCost}
                      onChange={(e) =>
                        save(
                          rows.map((x, idx) => (idx === i ? { ...x, unitCost: e.target.value } : x))
                        )
                      }
                      className="w-24 min-h-[36px] text-xs"
                    />
                  </td>
                  <td className="p-2 text-xs font-bold">
                    {low ? (
                      <span className="text-amber-800">Low Stock</span>
                    ) : (
                      <span className="text-emerald-800">OK</span>
                    )}
                  </td>
                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => save(rows.filter((_, idx) => idx !== i))}
                      aria-label="Remove"
                    >
                      <Trash2 className="h-4 w-4 text-[var(--fg-subtle)]" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ResultStat label="Total Inventory Value" value={formatNumber(totalValue, 2)} highlight />
      <div className="no-print flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            save([
              ...rows,
              {
                sku: `SKU-00${rows.length + 1}`,
                name: "New Product",
                qty: "0",
                reorder: "5",
                unitCost: "0",
              },
            ])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add SKU
        </button>
        <DownloadButton
          label="Export CSV"
          onClick={() =>
            downloadTextFile(
              "inventory.csv",
              [
                "SKU,Product,Qty,Reorder,UnitCost",
                ...rows.map((r) => `${r.sku},"${r.name}",${r.qty},${r.reorder},${r.unitCost}`),
              ].join("\n"),
              "text/csv"
            )
          }
        />
        <PrintButton />
      </div>
    </div>
  );
}

export function ExpenseTrackerTool() {
  const key = "gk_biz_expenses_v1";
  const [rows, setRows] = useState([
    { date: todayISO(), category: "Software", desc: "Hosting renewal", amount: "2400" },
  ]);

  useEffect(() => {
    const load = () => {
      const saved = readLocalJSON<typeof rows | null>(key, null);
      if (saved && Array.isArray(saved)) setRows(saved);
    };
    load();
    window.addEventListener(STORAGE_SYNC_EVENT, load);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, load);
  }, []);

  const save = (next: typeof rows) => {
    setRows(next);
    writeLocalJSON(key, next);
  };

  const total = rows.reduce((s, r) => s + parseNum(r.amount), 0);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div
            key={i}
            className="grid gap-2 sm:grid-cols-[140px_140px_1fr_120px_auto] items-center rounded-xl border border-[var(--border)] p-2.5"
          >
            <input
              type="date"
              aria-label={`Expense ${i + 1} date`}
              value={r.date}
              onChange={(e) =>
                save(rows.map((x, idx) => (idx === i ? { ...x, date: e.target.value } : x)))
              }
              className="min-h-[38px] text-xs"
            />
            <input
              type="text"
              aria-label={`Expense ${i + 1} category`}
              value={r.category}
              onChange={(e) =>
                save(rows.map((x, idx) => (idx === i ? { ...x, category: e.target.value } : x)))
              }
              placeholder="Category"
              className="min-h-[38px] text-xs"
            />
            <input
              type="text"
              aria-label={`Expense ${i + 1} description`}
              value={r.desc}
              onChange={(e) =>
                save(rows.map((x, idx) => (idx === i ? { ...x, desc: e.target.value } : x)))
              }
              placeholder="Description"
              className="min-h-[38px] text-xs"
            />
            <input
              type="number"
              inputMode="decimal"
              aria-label={`Expense ${i + 1} amount`}
              min="0"
              value={r.amount}
              onChange={(e) =>
                save(rows.map((x, idx) => (idx === i ? { ...x, amount: e.target.value } : x)))
              }
              placeholder="Amount"
              className="min-h-[38px] text-xs"
            />
            <button
              type="button"
              onClick={() => save(rows.filter((_, idx) => idx !== i))}
              aria-label="Remove"
            >
              <Trash2 className="h-4 w-4 text-[var(--fg-subtle)]" />
            </button>
          </div>
        ))}
      </div>
      <ResultStat label="Total Recorded Expenses" value={formatNumber(total, 2)} highlight />
      <div className="no-print flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            save([...rows, { date: todayISO(), category: "General", desc: "", amount: "0" }])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Expense
        </button>
        <DownloadButton
          label="Export CSV"
          onClick={() =>
            downloadTextFile(
              "expenses.csv",
              [
                "Date,Category,Description,Amount",
                ...rows.map((r) => `${r.date},"${r.category}","${r.desc}",${r.amount}`),
              ].join("\n"),
              "text/csv"
            )
          }
        />
        <PrintButton />
      </div>
    </div>
  );
}

export function CashFlowPlannerTool() {
  const [opening, setOpening] = useState("100000");
  const [months, setMonths] = useState([
    { label: "Month 1", inflow: "150000", outflow: "110000" },
    { label: "Month 2", inflow: "160000", outflow: "115000" },
    { label: "Month 3", inflow: "180000", outflow: "120000" },
  ]);

  const computed = months.reduce<
    Array<{ label: string; inflow: string; outflow: string; net: number; ending: number }>
  >((acc, m) => {
    const prevEnding = acc.length > 0 ? acc[acc.length - 1]!.ending : parseNum(opening);
    const net = parseNum(m.inflow) - parseNum(m.outflow);
    acc.push({ ...m, net, ending: prevEnding + net });
    return acc;
  }, []);

  return (
    <div className="space-y-5">
      <div className="max-w-xs">
        <label className="gk-label" htmlFor="cf-open">
          Opening Cash Balance
        </label>
        <input
          id="cf-open"
          type="number"
          inputMode="decimal"
          value={opening}
          onChange={(e) => setOpening(e.target.value)}
          className="w-full"
        />
      </div>
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface-muted)] text-left text-xs uppercase text-[var(--fg-subtle)]">
            <tr>
              <th className="p-2">Period</th>
              <th className="p-2">Cash Inflow</th>
              <th className="p-2">Cash Outflow</th>
              <th className="p-2 text-right">Net Flow</th>
              <th className="p-2 text-right">Ending Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {computed.map((m, i) => (
              <tr key={i}>
                <td className="p-2">
                  <input
                    type="text"
                    aria-label={`Period ${i + 1} label`}
                    value={m.label}
                    onChange={(e) =>
                      setMonths(
                        months.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x))
                      )
                    }
                    className="w-28 min-h-[36px] text-xs"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    inputMode="decimal"
                    aria-label={`Period ${i + 1} cash inflow`}
                    value={m.inflow}
                    onChange={(e) =>
                      setMonths(
                        months.map((x, idx) => (idx === i ? { ...x, inflow: e.target.value } : x))
                      )
                    }
                    className="w-28 min-h-[36px] text-xs"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    inputMode="decimal"
                    aria-label={`Period ${i + 1} cash outflow`}
                    value={m.outflow}
                    onChange={(e) =>
                      setMonths(
                        months.map((x, idx) => (idx === i ? { ...x, outflow: e.target.value } : x))
                      )
                    }
                    className="w-28 min-h-[36px] text-xs"
                  />
                </td>
                <td
                  className={`p-2 text-right font-mono font-semibold ${m.net >= 0 ? "text-emerald-800" : "text-red-800"}`}
                >
                  {formatNumber(m.net, 0)}
                </td>
                <td className="p-2 text-right font-mono font-bold">{formatNumber(m.ending, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="no-print flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            setMonths([
              ...months,
              { label: `Month ${months.length + 1}`, inflow: "0", outflow: "0" },
            ])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Month
        </button>
        <PrintButton />
      </div>
    </div>
  );
}

export function PaymentDueDateTool() {
  const [invoiceDate, setInvoiceDate] = useState(todayISO);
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
