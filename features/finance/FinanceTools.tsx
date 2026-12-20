"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  calculateBreakEven,
  calculateFuelCost,
  calculateHourlyRate,
  calculateMarginAndMarkup,
} from "@/lib/engines/finance";
import { formatNumber, parseNum } from "@/lib/utils/format";
import { CopyButton, PrintButton, ResetButton, ResultStat } from "@/components/tools/ActionButtons";

const DEFAULT_APPLIANCES = [
  { name: "Air Conditioner (1.5T)", watts: "1500", hoursPerDay: "6", count: "1" },
  { name: "Refrigerator", watts: "150", hoursPerDay: "12", count: "1" },
  { name: "LED Lights", watts: "12", hoursPerDay: "6", count: "8" },
  { name: "Ceiling Fan", watts: "70", hoursPerDay: "10", count: "3" },
];

const DEFAULT_BUDGET_HOUSEHOLD = [
  { name: "Rent / EMI", amount: "22000", type: "Essential" },
  { name: "Groceries & Milk", amount: "12000", type: "Essential" },
  { name: "Electricity & Internet", amount: "4500", type: "Essential" },
  { name: "School / Family", amount: "8000", type: "Essential" },
];

const DEFAULT_BUDGET_STANDARD = [
  { name: "Housing / Rent", amount: "25000", type: "Essential" },
  { name: "Food & Groceries", amount: "12000", type: "Essential" },
  { name: "Transport", amount: "5000", type: "Essential" },
  { name: "Dining & Leisure", amount: "6000", type: "Discretionary" },
  { name: "SIP / Savings", amount: "15000", type: "Savings" },
];

const DEFAULT_EXPENSE_ENTRIES = [
  { name: "Asha", paid: "3000" },
  { name: "Rohan", paid: "1200" },
  { name: "Meera", paid: "600" },
];

export function MarginMarkupTool({ mode = "margin" }: { mode?: string }) {
  const [cost, setCost] = useState("800");
  const [revenue, setRevenue] = useState("1200");
  const res = useMemo(
    () => calculateMarginAndMarkup(parseNum(cost), parseNum(revenue)),
    [cost, revenue]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="mm-cost">
            Unit Cost / Expenses
          </label>
          <input
            id="mm-cost"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="mm-rev">
            {mode === "profit" ? "Total Revenue" : "Selling Price"}
          </label>
          <input
            id="mm-rev"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={revenue}
            onChange={(e) => setRevenue(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat label="Profit / Loss" value={formatNumber(res.profit, 2)} highlight />
          <ResultStat label="Profit Margin (%)" value={`${res.marginPercent}%`} />
          <ResultStat label="Markup / ROI (%)" value={`${res.markupPercent}%`} />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={
            res
              ? `Profit: ${res.profit}, Margin: ${res.marginPercent}%, Markup: ${res.markupPercent}%`
              : ""
          }
        />
        <ResetButton
          onClick={() => {
            setCost("800");
            setRevenue("1200");
          }}
        />
      </div>
    </div>
  );
}

export function BreakEvenTool() {
  const [fixed, setFixed] = useState("100000");
  const [price, setPrice] = useState("500");
  const [variable, setVariable] = useState("300");
  const res = useMemo(
    () => calculateBreakEven(parseNum(fixed), parseNum(price), parseNum(variable)),
    [fixed, price, variable]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="be-fixed">
            Fixed Costs
          </label>
          <input
            id="be-fixed"
            type="number"
            inputMode="decimal"
            min="0"
            value={fixed}
            onChange={(e) => setFixed(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="be-price">
            Selling Price per Unit
          </label>
          <input
            id="be-price"
            type="number"
            inputMode="decimal"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="be-var">
            Variable Cost per Unit
          </label>
          <input
            id="be-var"
            type="number"
            inputMode="decimal"
            min="0"
            value={variable}
            onChange={(e) => setVariable(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat
            label="Break-Even Units"
            value={formatNumber(res.breakEvenUnits, 0)}
            sub={`Exact: ${res.exactUnits}`}
            highlight
          />
          <ResultStat label="Break-Even Revenue" value={formatNumber(res.breakEvenRevenue, 2)} />
          <ResultStat
            label="Contribution / Unit"
            value={formatNumber(res.contributionPerUnit, 2)}
          />
        </div>
      ) : (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          Selling price per unit must be greater than variable cost per unit.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={
            res
              ? `Break-Even Units: ${res.breakEvenUnits} (Exact: ${res.exactUnits}), Revenue: ${formatNumber(res.breakEvenRevenue, 2)}, Contribution/Unit: ${formatNumber(res.contributionPerUnit, 2)}`
              : ""
          }
        />
        <ResetButton
          onClick={() => {
            setFixed("100000");
            setPrice("500");
            setVariable("300");
          }}
        />
      </div>
    </div>
  );
}

export function ElectricityEstimatorTool() {
  const [ratePerKwh, setRatePerKwh] = useState("7.5");
  const [items, setItems] = useState(() => DEFAULT_APPLIANCES.map((a) => ({ ...a })));

  const totalKwh = items.reduce(
    (s, it) => s + (parseNum(it.watts) * parseNum(it.hoursPerDay) * parseNum(it.count) * 30) / 1000,
    0
  );
  const estBill = totalKwh * parseNum(ratePerKwh);

  const summaryText = [
    ...items.map((it) => {
      const kwh = (parseNum(it.watts) * parseNum(it.hoursPerDay) * parseNum(it.count) * 30) / 1000;
      return `${it.name}: ${it.watts}W × ${it.hoursPerDay}h × ${it.count} = ${formatNumber(kwh, 1)} kWh/mo`;
    }),
    `Total Monthly Usage: ${formatNumber(totalKwh, 1)} kWh`,
    `Estimated Monthly Bill (@ ${ratePerKwh}/kWh): ${formatNumber(estBill, 2)}`,
  ].join("\n");

  return (
    <div className="space-y-5">
      <div className="max-w-xs">
        <label className="gk-label" htmlFor="elec-rate">
          Tariff Rate (per kWh / unit)
        </label>
        <input
          id="elec-rate"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.1"
          value={ratePerKwh}
          onChange={(e) => setRatePerKwh(e.target.value)}
          className="w-full"
        />
      </div>
      <div className="space-y-2.5">
        {items.map((it, i) => (
          <div
            key={i}
            className="grid grid-cols-3 gap-2.5 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-end rounded-xl border border-[var(--border)] bg-[var(--surface-tint)] p-3"
          >
            <div className="col-span-3 sm:col-span-1">
              <label className="gk-label text-xs" htmlFor={`elec-name-${i}`}>
                Appliance
              </label>
              <input
                id={`elec-name-${i}`}
                type="text"
                value={it.name}
                onChange={(e) =>
                  setItems(items.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label text-xs" htmlFor={`elec-watts-${i}`}>
                Watts
              </label>
              <input
                id={`elec-watts-${i}`}
                type="number"
                inputMode="decimal"
                min="0"
                value={it.watts}
                onChange={(e) =>
                  setItems(items.map((x, idx) => (idx === i ? { ...x, watts: e.target.value } : x)))
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label text-xs" htmlFor={`elec-hrs-${i}`}>
                Hrs/Day
              </label>
              <input
                id={`elec-hrs-${i}`}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.5"
                value={it.hoursPerDay}
                onChange={(e) =>
                  setItems(
                    items.map((x, idx) => (idx === i ? { ...x, hoursPerDay: e.target.value } : x))
                  )
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label text-xs" htmlFor={`elec-qty-${i}`}>
                Qty
              </label>
              <input
                id={`elec-qty-${i}`}
                type="number"
                inputMode="decimal"
                min="0"
                value={it.count}
                onChange={(e) =>
                  setItems(items.map((x, idx) => (idx === i ? { ...x, count: e.target.value } : x)))
                }
                className="w-full"
              />
            </div>
            <div className="col-span-3 sm:col-span-1 flex justify-end sm:block">
              <button
                type="button"
                onClick={() => setItems(items.filter((_, idx) => idx !== i))}
                className="gk-btn-secondary w-full sm:w-auto px-2.5 min-h-[40px] sm:min-h-[44px]"
                aria-label={`Remove appliance ${i + 1}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs sm:hidden">Remove appliance</span>
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setItems([...items, { name: "Appliance", watts: "100", hoursPerDay: "2", count: "1" }])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add Appliance
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ResultStat label="Estimated Monthly Usage" value={`${formatNumber(totalKwh, 1)} kWh`} />
        <ResultStat label="Estimated Monthly Bill" value={formatNumber(estBill, 2)} highlight />
      </div>
      <div className="no-print flex flex-wrap gap-2">
        <CopyButton text={summaryText} label="Copy estimate" />
        <PrintButton />
        <ResetButton
          onClick={() => {
            setRatePerKwh("7.5");
            setItems(DEFAULT_APPLIANCES.map((a) => ({ ...a })));
          }}
        />
      </div>
    </div>
  );
}

export function FuelCostTool() {
  const [distance, setDistance] = useState("250");
  const [mileage, setMileage] = useState("18");
  const [price, setPrice] = useState("104");
  const res = useMemo(
    () => calculateFuelCost(parseNum(distance), parseNum(mileage), parseNum(price)),
    [distance, mileage, price]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="fuel-dist">
            Distance (km)
          </label>
          <input
            id="fuel-dist"
            type="number"
            inputMode="decimal"
            min="0"
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="fuel-mil">
            Mileage (km / litre)
          </label>
          <input
            id="fuel-mil"
            type="number"
            inputMode="decimal"
            min="0.1"
            step="0.1"
            value={mileage}
            onChange={(e) => setMileage(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="fuel-price">
            Fuel Price (per litre)
          </label>
          <input
            id="fuel-price"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat label="Total Fuel Cost" value={formatNumber(res.totalCost, 2)} highlight />
          <ResultStat label="Fuel Needed" value={`${res.litresNeeded} L`} />
          <ResultStat label="Cost per km" value={formatNumber(res.costPerKm, 2)} />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={
            res
              ? `Fuel Cost: ${formatNumber(res.totalCost, 2)}, Needed: ${res.litresNeeded} L, Cost/km: ${formatNumber(res.costPerKm, 2)}`
              : ""
          }
        />
        <ResetButton
          onClick={() => {
            setDistance("250");
            setMileage("18");
            setPrice("104");
          }}
        />
      </div>
    </div>
  );
}

export function HourlyRateTool() {
  const [income, setIncome] = useState("1200000");
  const [expenses, setExpenses] = useState("180000");
  const [hoursPerWeek, setHoursPerWeek] = useState("25");
  const [weeksPerYear, setWeeksPerYear] = useState("46");
  const [taxBuffer, setTaxBuffer] = useState("20");
  const res = useMemo(
    () =>
      calculateHourlyRate(
        parseNum(income),
        parseNum(expenses),
        parseNum(hoursPerWeek),
        parseNum(weeksPerYear),
        parseNum(taxBuffer)
      ),
    [income, expenses, hoursPerWeek, weeksPerYear, taxBuffer]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="hr-inc">
            Desired Annual Take-Home
          </label>
          <input
            id="hr-inc"
            type="number"
            inputMode="decimal"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="hr-exp">
            Annual Business Expenses
          </label>
          <input
            id="hr-exp"
            type="number"
            inputMode="decimal"
            value={expenses}
            onChange={(e) => setExpenses(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="hr-hrs">
            Billable Hours / Week
          </label>
          <input
            id="hr-hrs"
            type="number"
            inputMode="decimal"
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="hr-wks">
            Working Weeks / Year
          </label>
          <input
            id="hr-wks"
            type="number"
            inputMode="decimal"
            value={weeksPerYear}
            onChange={(e) => setWeeksPerYear(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="hr-tax">
            Tax Buffer (%)
          </label>
          <input
            id="hr-tax"
            type="number"
            inputMode="decimal"
            min="0"
            max="60"
            value={taxBuffer}
            onChange={(e) => setTaxBuffer(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat
            label="Recommended Hourly Rate"
            value={formatNumber(res.hourlyRate, 2)}
            sub={`${res.annualBillableHours} billable hrs/yr`}
            highlight
          />
          <ResultStat label="Daily Rate (8 hrs)" value={formatNumber(res.dailyRate, 2)} />
          <ResultStat label="Monthly Revenue Target" value={formatNumber(res.monthlyTarget, 2)} />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={
            res
              ? `Hourly Rate: ${formatNumber(res.hourlyRate, 2)}, Daily Rate (8h): ${formatNumber(res.dailyRate, 2)}, Monthly Target: ${formatNumber(res.monthlyTarget, 2)}`
              : ""
          }
        />
        <ResetButton
          onClick={() => {
            setIncome("1200000");
            setExpenses("180000");
            setHoursPerWeek("25");
            setWeeksPerYear("46");
            setTaxBuffer("20");
          }}
        />
      </div>
    </div>
  );
}

export function BudgetPlannerTool({ mode = "budget" }: { mode?: string }) {
  const defaults = mode === "household" ? DEFAULT_BUDGET_HOUSEHOLD : DEFAULT_BUDGET_STANDARD;
  const [income, setIncome] = useState("80000");
  const [items, setItems] = useState(() => defaults.map((x) => ({ ...x })));

  const totalSpent = items.reduce((s, x) => s + parseNum(x.amount), 0);
  const balance = parseNum(income) - totalSpent;

  const summaryText = [
    `Monthly Income: ${formatNumber(parseNum(income), 2)}`,
    ...items.map((x) => `${x.name} (${x.type}): ${formatNumber(parseNum(x.amount), 2)}`),
    `Total Planned: ${formatNumber(totalSpent, 2)}`,
    `${balance >= 0 ? "Remaining Unallocated" : "Over Budget By"}: ${formatNumber(Math.abs(balance), 2)}`,
  ].join("\n");

  return (
    <div className="space-y-5">
      <div className="max-w-xs">
        <label className="gk-label" htmlFor="bud-inc">
          Monthly Income
        </label>
        <input
          id="bud-inc"
          type="number"
          inputMode="decimal"
          min="0"
          value={income}
          onChange={(e) => setIncome(e.target.value)}
          className="w-full"
        />
      </div>
      <div className="space-y-2.5">
        {items.map((it, i) => (
          <div
            key={i}
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end rounded-xl border border-[var(--border)] bg-[var(--surface-tint)] p-3"
          >
            <div className="col-span-2 sm:col-span-1">
              <label className="gk-label text-xs" htmlFor={`bud-name-${i}`}>
                Expense item
              </label>
              <input
                id={`bud-name-${i}`}
                type="text"
                value={it.name}
                onChange={(e) =>
                  setItems(items.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label text-xs" htmlFor={`bud-amt-${i}`}>
                Amount
              </label>
              <input
                id={`bud-amt-${i}`}
                type="number"
                inputMode="decimal"
                min="0"
                value={it.amount}
                onChange={(e) =>
                  setItems(
                    items.map((x, idx) => (idx === i ? { ...x, amount: e.target.value } : x))
                  )
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label text-xs" htmlFor={`bud-type-${i}`}>
                Type
              </label>
              <select
                id={`bud-type-${i}`}
                value={it.type}
                onChange={(e) =>
                  setItems(items.map((x, idx) => (idx === i ? { ...x, type: e.target.value } : x)))
                }
                className="w-full"
              >
                <option>Essential</option>
                <option>Discretionary</option>
                <option>Savings</option>
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1 flex justify-end sm:block">
              <button
                type="button"
                onClick={() => setItems(items.filter((_, idx) => idx !== i))}
                className="gk-btn-secondary w-full sm:w-auto px-2.5 min-h-[40px] sm:min-h-[44px]"
                aria-label={`Remove item ${i + 1}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs sm:hidden">Remove item</span>
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setItems([...items, { name: "New Expense", amount: "0", type: "Essential" }])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add Item
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <ResultStat label="Monthly Income" value={formatNumber(parseNum(income), 2)} />
        <ResultStat label="Total Planned" value={formatNumber(totalSpent, 2)} />
        <ResultStat
          label={balance >= 0 ? "Remaining Unallocated" : "Over Budget By"}
          value={formatNumber(Math.abs(balance), 2)}
          highlight
        />
      </div>
      <div className="no-print flex flex-wrap gap-2">
        <CopyButton text={summaryText} label="Copy budget" />
        <PrintButton />
        <ResetButton
          onClick={() => {
            setIncome("80000");
            setItems(defaults.map((x) => ({ ...x })));
          }}
        />
      </div>
    </div>
  );
}

export function ExpenseSplitterTool() {
  const [entries, setEntries] = useState(() => DEFAULT_EXPENSE_ENTRIES.map((e) => ({ ...e })));

  const total = entries.reduce((s, e) => s + parseNum(e.paid), 0);
  const share = entries.length > 0 ? total / entries.length : 0;

  const settlements = useMemo(() => {
    const debtors = entries
      .map((e) => ({ name: e.name || "Person", bal: parseNum(e.paid) - share }))
      .filter((x) => x.bal < -0.01)
      .map((x) => ({ ...x, amt: -x.bal }));
    const creditors = entries
      .map((e) => ({ name: e.name || "Person", bal: parseNum(e.paid) - share }))
      .filter((x) => x.bal > 0.01)
      .map((x) => ({ ...x, amt: x.bal }));

    const tx: string[] = [];
    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const d = debtors[i]!;
      const c = creditors[j]!;
      const pay = Math.min(d.amt, c.amt);
      if (pay > 0.01) tx.push(`${d.name} pays ${c.name} ${formatNumber(pay, 2)}`);
      d.amt -= pay;
      c.amt -= pay;
      if (d.amt <= 0.01) i++;
      if (c.amt <= 0.01) j++;
    }
    return tx;
  }, [entries, share]);

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        {entries.map((e, i) => (
          <div
            key={i}
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-[1.5fr_1fr_auto] sm:items-end rounded-xl border border-[var(--border)] bg-[var(--surface-tint)] p-3"
          >
            <div>
              <label className="gk-label text-xs" htmlFor={`exp-name-${i}`}>
                Person
              </label>
              <input
                id={`exp-name-${i}`}
                type="text"
                value={e.name}
                onChange={(ev) =>
                  setEntries(
                    entries.map((x, idx) => (idx === i ? { ...x, name: ev.target.value } : x))
                  )
                }
                placeholder="Name"
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label text-xs" htmlFor={`exp-paid-${i}`}>
                Amount paid
              </label>
              <input
                id={`exp-paid-${i}`}
                type="number"
                inputMode="decimal"
                min="0"
                value={e.paid}
                onChange={(ev) =>
                  setEntries(
                    entries.map((x, idx) => (idx === i ? { ...x, paid: ev.target.value } : x))
                  )
                }
                placeholder="Amount paid"
                className="w-full"
              />
            </div>
            <div className="col-span-2 sm:col-span-1 flex justify-end sm:block">
              <button
                type="button"
                disabled={entries.length <= 2}
                onClick={() => setEntries(entries.filter((_, idx) => idx !== i))}
                className="gk-btn-secondary w-full sm:w-auto px-2.5 min-h-[40px] sm:min-h-[44px]"
                aria-label={`Remove person ${i + 1}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs sm:hidden">Remove person</span>
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setEntries([...entries, { name: `Person ${entries.length + 1}`, paid: "0" }])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add Person
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ResultStat label="Total Group Spend" value={formatNumber(total, 2)} />
        <ResultStat label="Equal Share / Person" value={formatNumber(share, 2)} highlight />
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
        <p className="text-sm font-bold mb-2">Minimum Settlements</p>
        {settlements.length === 0 ? (
          <p className="text-sm text-[var(--fg-muted)]">Everyone is already settled up!</p>
        ) : (
          <ul className="space-y-1 text-sm font-medium gk-tabular">
            {settlements.map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={settlements.join("\n")} label="Copy settlements" />
        <ResetButton onClick={() => setEntries(DEFAULT_EXPENSE_ENTRIES.map((e) => ({ ...e })))} />
      </div>
    </div>
  );
}
