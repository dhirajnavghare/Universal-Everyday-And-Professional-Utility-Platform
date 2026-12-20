"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  buildAmortizationSchedule,
  calculateBreakEven,
  calculateEmi,
  calculateFuelCost,
  calculateHourlyRate,
  calculateInflation,
  calculateMarginAndMarkup,
  calculateProgressiveTax,
  calculateSavingsGoal,
  calculateSip,
  type TaxSlab,
} from "@/lib/engines/finance";
import { downloadTextFile, formatCurrency, formatNumber, parseNum } from "@/lib/utils/format";
import {
  CopyButton,
  DownloadButton,
  PrintButton,
  ResetButton,
  ResultStat,
} from "@/components/tools/ActionButtons";

type Cur = "INR" | "USD" | "EUR" | "GBP";

export function EmiCalculatorTool({ showSchedule = false }: { showSchedule?: boolean }) {
  const [principal, setPrincipal] = useState("2500000");
  const [rate, setRate] = useState("8.5");
  const [years, setYears] = useState("20");
  const [currency, setCurrency] = useState<Cur>("INR");

  const months = Math.max(1, Math.round(parseNum(years, 1) * 12));
  const summary = useMemo(
    () => calculateEmi(parseNum(principal), parseNum(rate), months),
    [principal, rate, months]
  );
  const schedule = useMemo(
    () =>
      showSchedule ? buildAmortizationSchedule(parseNum(principal), parseNum(rate), months) : [],
    [showSchedule, principal, rate, months]
  );

  const exportCsv = () => {
    const csv = [
      "Month,EMI,Principal,Interest,Remaining Balance",
      ...schedule.map((r) => `${r.month},${r.emi},${r.principal},${r.interest},${r.balance}`),
    ].join("\n");
    downloadTextFile("loan-amortization.csv", csv, "text/csv");
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="gk-label" htmlFor="emi-p">
            Loan Amount
          </label>
          <input
            id="emi-p"
            type="number"
            inputMode="decimal"
            min="0"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="emi-r">
            Interest Rate (% / yr)
          </label>
          <input
            id="emi-r"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.05"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="emi-y">
            Tenure (Years)
          </label>
          <input
            id="emi-y"
            type="number"
            inputMode="decimal"
            min="0.5"
            max="50"
            step="0.5"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="emi-c">
            Currency
          </label>
          <select
            id="emi-c"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Cur)}
            className="w-full"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>
      </div>

      {summary ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat
            label="Monthly EMI"
            value={formatCurrency(summary.emi, currency)}
            sub={`${months} monthly payments`}
            highlight
          />
          <ResultStat
            label="Total Interest"
            value={formatCurrency(summary.totalInterest, currency)}
          />
          <ResultStat
            label="Total Repayment"
            value={formatCurrency(summary.totalPayment, currency)}
          />
        </div>
      ) : (
        <p className="text-sm text-red-700">Enter a positive loan amount and tenure.</p>
      )}

      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={
            summary
              ? `EMI: ${formatCurrency(summary.emi, currency)}/month | Total Interest: ${formatCurrency(summary.totalInterest, currency)} | Total Payable: ${formatCurrency(summary.totalPayment, currency)}`
              : ""
          }
        />
        {showSchedule && schedule.length > 0 && (
          <DownloadButton label="Export Schedule CSV" onClick={exportCsv} />
        )}
        <ResetButton
          onClick={() => {
            setPrincipal("2500000");
            setRate("8.5");
            setYears("20");
          }}
        />
      </div>

      {showSchedule && schedule.length > 0 && (
        <div
          role="region"
          aria-label="Loan amortization schedule"
          tabIndex={0}
          className="max-h-96 overflow-auto rounded-xl border border-[var(--border)]"
        >
          <table className="w-full text-xs sm:text-sm">
            <thead className="sticky top-0 bg-[var(--surface-muted)] text-left uppercase text-[var(--fg-subtle)]">
              <tr>
                <th className="px-3 py-2">Month</th>
                <th className="px-3 py-2 text-right">EMI</th>
                <th className="px-3 py-2 text-right">Principal</th>
                <th className="px-3 py-2 text-right">Interest</th>
                <th className="px-3 py-2 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono">
              {schedule.map((row) => (
                <tr key={row.month}>
                  <td className="px-3 py-1.5">{row.month}</td>
                  <td className="px-3 py-1.5 text-right">{formatNumber(row.emi, 2)}</td>
                  <td className="px-3 py-1.5 text-right text-emerald-800">
                    {formatNumber(row.principal, 2)}
                  </td>
                  <td className="px-3 py-1.5 text-right text-amber-800">
                    {formatNumber(row.interest, 2)}
                  </td>
                  <td className="px-3 py-1.5 text-right">{formatNumber(row.balance, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function LoanComparisonTool() {
  const [a, setA] = useState({ p: "2500000", r: "8.5", y: "20" });
  const [b, setB] = useState({ p: "2500000", r: "8.9", y: "15" });
  const resA = calculateEmi(parseNum(a.p), parseNum(a.r), parseNum(a.y) * 12);
  const resB = calculateEmi(parseNum(b.p), parseNum(b.r), parseNum(b.y) * 12);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {[
          ["Loan Offer A", a, setA, resA],
          ["Loan Offer B", b, setB, resB],
        ].map(([title, state, setter, res]) => {
          const s = state as typeof a;
          const set = setter as typeof setA;
          const r = res as typeof resA;
          return (
            <div
              key={String(title)}
              className="space-y-3 rounded-xl border border-[var(--border)] p-4"
            >
              <h3 className="font-bold text-[var(--fg)]">{title as string}</h3>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="gk-label text-xs" htmlFor={`lc-p-${title}`}>
                    Amount
                  </label>
                  <input
                    id={`lc-p-${title}`}
                    type="number"
                    inputMode="decimal"
                    value={s.p}
                    onChange={(e) => set({ ...s, p: e.target.value })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="gk-label text-xs" htmlFor={`lc-r-${title}`}>
                    Rate %
                  </label>
                  <input
                    id={`lc-r-${title}`}
                    type="number"
                    inputMode="decimal"
                    step="0.05"
                    value={s.r}
                    onChange={(e) => set({ ...s, r: e.target.value })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="gk-label text-xs" htmlFor={`lc-y-${title}`}>
                    Years
                  </label>
                  <input
                    id={`lc-y-${title}`}
                    type="number"
                    inputMode="decimal"
                    value={s.y}
                    onChange={(e) => set({ ...s, y: e.target.value })}
                    className="w-full"
                  />
                </div>
              </div>
              {r && (
                <div className="grid gap-2 pt-2">
                  <ResultStat label="Monthly EMI" value={formatNumber(r.emi, 2)} highlight />
                  <ResultStat label="Total Interest" value={formatNumber(r.totalInterest, 2)} />
                  <ResultStat label="Total Payable" value={formatNumber(r.totalPayment, 2)} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {resA && resB && (
        <ResultStat
          label="Comparison Summary"
          value={
            resA.totalInterest === resB.totalInterest
              ? "Both loans have the same total interest."
              : resA.totalInterest < resB.totalInterest
                ? `Offer A saves ${formatNumber(resB.totalInterest - resA.totalInterest, 2)} in total interest.`
                : `Offer B saves ${formatNumber(resA.totalInterest - resB.totalInterest, 2)} in total interest.`
          }
          highlight
        />
      )}
    </div>
  );
}

export function SipCalculatorTool() {
  const [monthly, setMonthly] = useState("10000");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("15");
  const [currency, setCurrency] = useState<Cur>("INR");
  const res = useMemo(
    () => calculateSip(parseNum(monthly), parseNum(rate), parseNum(years)),
    [monthly, rate, years]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="gk-label" htmlFor="sip-m">
            Monthly SIP
          </label>
          <input
            id="sip-m"
            type="number"
            inputMode="decimal"
            min="0"
            value={monthly}
            onChange={(e) => setMonthly(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sip-r">
            Expected Return (%/yr)
          </label>
          <input
            id="sip-r"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sip-y">
            Duration (Years)
          </label>
          <input
            id="sip-y"
            type="number"
            inputMode="decimal"
            min="1"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sip-c">
            Currency
          </label>
          <select
            id="sip-c"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Cur)}
            className="w-full"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat label="Total Invested" value={formatCurrency(res.totalInvested, currency)} />
          <ResultStat
            label="Estimated Returns"
            value={formatCurrency(res.estimatedReturns, currency)}
          />
          <ResultStat
            label="Projected Value"
            value={formatCurrency(res.futureValue, currency)}
            highlight
          />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={
            res
              ? `Invested: ${formatCurrency(res.totalInvested, currency)} | Est. Returns: ${formatCurrency(res.estimatedReturns, currency)} | Projected Value: ${formatCurrency(res.futureValue, currency)}`
              : ""
          }
        />
        <ResetButton
          onClick={() => {
            setMonthly("10000");
            setRate("12");
            setYears("15");
          }}
        />
      </div>
    </div>
  );
}

export function InflationCalculatorTool() {
  const [amount, setAmount] = useState("100000");
  const [rate, setRate] = useState("6");
  const [years, setYears] = useState("10");
  const res = useMemo(
    () => calculateInflation(parseNum(amount), parseNum(rate), parseNum(years)),
    [amount, rate, years]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="inf-a">
            Current Amount
          </label>
          <input
            id="inf-a"
            type="number"
            inputMode="decimal"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="inf-r">
            Annual Inflation (%)
          </label>
          <input
            id="inf-r"
            type="number"
            inputMode="decimal"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="inf-y">
            Years
          </label>
          <input
            id="inf-y"
            type="number"
            inputMode="decimal"
            min="0"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat
            label={`Future Equivalent Cost`}
            value={formatNumber(res.futureCost, 2)}
            highlight
          />
          <ResultStat
            label={`Purchasing Power Today`}
            value={formatNumber(res.purchasingPower, 2)}
          />
          <ResultStat label="Value Erosion" value={`${res.lossPercent}%`} />
        </div>
      )}
    </div>
  );
}

export function SavingsGoalTool() {
  const [target, setTarget] = useState("1000000");
  const [current, setCurrent] = useState("100000");
  const [rate, setRate] = useState("8");
  const [years, setYears] = useState("5");
  const res = useMemo(
    () =>
      calculateSavingsGoal(parseNum(target), parseNum(current), parseNum(rate), parseNum(years)),
    [target, current, rate, years]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="gk-label" htmlFor="sg-target">
            Target Goal Amount
          </label>
          <input
            id="sg-target"
            type="number"
            inputMode="decimal"
            min="0"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sg-cur">
            Current Savings
          </label>
          <input
            id="sg-cur"
            type="number"
            inputMode="decimal"
            min="0"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sg-rate">
            Expected Annual Return (%)
          </label>
          <input
            id="sg-rate"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sg-yrs">
            Years to Goal
          </label>
          <input
            id="sg-yrs"
            type="number"
            inputMode="decimal"
            min="0.5"
            step="0.5"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat
            label="Required Monthly Saving"
            value={formatNumber(res.requiredMonthly, 2)}
            highlight
          />
          <ResultStat
            label="Future Value of Current Savings"
            value={formatNumber(res.futureCurrentSavings, 2)}
          />
          <ResultStat label="Shortfall Remaining" value={formatNumber(res.shortfall, 2)} />
        </div>
      )}
    </div>
  );
}

export function SalaryCalculatorTool() {
  const [annualGross, setAnnualGross] = useState("1200000");
  const [annualBonus, setAnnualBonus] = useState("100000");
  const [monthlyPf, setMonthlyPf] = useState("1800");
  const [monthlyPt, setMonthlyPt] = useState("200");
  const [monthlyTax, setMonthlyTax] = useState("6000");
  const [otherMonthly, setOtherMonthly] = useState("0");

  const fixedAnnual = Math.max(0, parseNum(annualGross) - parseNum(annualBonus));
  const monthlyGross = fixedAnnual / 12;
  const totalDeductions =
    parseNum(monthlyPf) + parseNum(monthlyPt) + parseNum(monthlyTax) + parseNum(otherMonthly);
  const monthlyInHand = Math.max(0, monthlyGross - totalDeductions);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="sal-gross">
            Annual CTC / Gross
          </label>
          <input
            id="sal-gross"
            type="number"
            inputMode="decimal"
            value={annualGross}
            onChange={(e) => setAnnualGross(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sal-bonus">
            Annual Variable / Bonus
          </label>
          <input
            id="sal-bonus"
            type="number"
            inputMode="decimal"
            value={annualBonus}
            onChange={(e) => setAnnualBonus(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sal-pf">
            Monthly PF / Retirement
          </label>
          <input
            id="sal-pf"
            type="number"
            inputMode="decimal"
            value={monthlyPf}
            onChange={(e) => setMonthlyPf(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sal-pt">
            Monthly Professional Tax
          </label>
          <input
            id="sal-pt"
            type="number"
            inputMode="decimal"
            value={monthlyPt}
            onChange={(e) => setMonthlyPt(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sal-tax">
            Estimated Monthly Income Tax
          </label>
          <input
            id="sal-tax"
            type="number"
            inputMode="decimal"
            value={monthlyTax}
            onChange={(e) => setMonthlyTax(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="sal-oth">
            Other Monthly Deductions
          </label>
          <input
            id="sal-oth"
            type="number"
            inputMode="decimal"
            value={otherMonthly}
            onChange={(e) => setOtherMonthly(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <ResultStat label="Monthly Fixed Gross" value={formatNumber(monthlyGross, 2)} />
        <ResultStat label="Total Monthly Deductions" value={formatNumber(totalDeductions, 2)} />
        <ResultStat
          label="Estimated Monthly In-Hand"
          value={formatNumber(monthlyInHand, 2)}
          sub={`Annualized fixed net: ${formatNumber(monthlyInHand * 12, 0)}`}
          highlight
        />
      </div>
      <CopyButton
        text={`Estimated Monthly In-Hand: ${formatNumber(monthlyInHand, 2)} (Gross ${formatNumber(monthlyGross, 2)} − Deductions ${formatNumber(totalDeductions, 2)})`}
      />
    </div>
  );
}

const DEFAULT_INDIA_NEW_SLABS: TaxSlab[] = [
  { upTo: 400000, ratePercent: 0 },
  { upTo: 800000, ratePercent: 5 },
  { upTo: 1200000, ratePercent: 10 },
  { upTo: 1600000, ratePercent: 15 },
  { upTo: 2000000, ratePercent: 20 },
  { upTo: 2400000, ratePercent: 25 },
  { upTo: null, ratePercent: 30 },
];

export function TaxEstimatorTool() {
  const [fyLabel, setFyLabel] = useState(
    "TY 2026-27 (Editable illustrative slabs — Income-tax Act, 2025)"
  );
  const [grossIncome, setGrossIncome] = useState("1500000");
  const [deductions, setDeductions] = useState("75000");
  const [cess, setCess] = useState("4");
  const [slabs, setSlabs] = useState<TaxSlab[]>(DEFAULT_INDIA_NEW_SLABS);

  const taxable = Math.max(0, parseNum(grossIncome) - parseNum(deductions));
  const res = useMemo(
    () => calculateProgressiveTax(taxable, slabs, parseNum(cess)),
    [taxable, slabs, cess]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="gk-label" htmlFor="tax-fy">
            FY / Regime Label
          </label>
          <input
            id="tax-fy"
            type="text"
            value={fyLabel}
            onChange={(e) => setFyLabel(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tax-gross">
            Annual Gross Income
          </label>
          <input
            id="tax-gross"
            type="number"
            inputMode="decimal"
            min="0"
            value={grossIncome}
            onChange={(e) => setGrossIncome(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tax-ded">
            Standard / Other Deductions
          </label>
          <input
            id="tax-ded"
            type="number"
            inputMode="decimal"
            min="0"
            value={deductions}
            onChange={(e) => setDeductions(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tax-cess">
            Health & Ed. Cess (%)
          </label>
          <input
            id="tax-cess"
            type="number"
            inputMode="decimal"
            min="0"
            value={cess}
            onChange={(e) => setCess(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      {res && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ResultStat label="Taxable Income" value={formatNumber(taxable, 0)} />
          <ResultStat
            label="Estimated Total Tax"
            value={formatNumber(res.totalTax, 2)}
            sub={`Base ${formatNumber(res.baseTax, 0)} + Cess ${formatNumber(res.cess, 0)}`}
            highlight
          />
          <ResultStat label="Effective Tax Rate" value={`${res.effectiveRate}%`} />
          <ResultStat label="Net After Tax" value={formatNumber(res.netIncome, 2)} />
        </div>
      )}

      <div>
        <h3 className="text-sm font-bold text-[var(--fg)] mb-2">
          Editable Progressive Slabs (up to blank = no upper limit)
        </h3>
        <div className="space-y-2">
          {slabs.map((slab, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[var(--fg-subtle)] w-16">
                Slab {i + 1}
              </span>
              <input
                type="number"
                inputMode="decimal"
                placeholder="No limit"
                value={slab.upTo ?? ""}
                onChange={(e) =>
                  setSlabs(
                    slabs.map((s, idx) =>
                      idx === i
                        ? { ...s, upTo: e.target.value === "" ? null : Number(e.target.value) }
                        : s
                    )
                  )
                }
                className="w-40"
                aria-label={`Slab ${i + 1} upper limit`}
              />
              <input
                type="number"
                inputMode="decimal"
                step="0.5"
                value={slab.ratePercent}
                onChange={(e) =>
                  setSlabs(
                    slabs.map((s, idx) =>
                      idx === i ? { ...s, ratePercent: Number(e.target.value) } : s
                    )
                  )
                }
                className="w-24"
                aria-label={`Slab ${i + 1} rate percent`}
              />
              <span className="text-xs text-[var(--fg-subtle)]">%</span>
              <button
                type="button"
                onClick={() => setSlabs(slabs.filter((_, idx) => idx !== i))}
                className="gk-btn-secondary min-h-[36px] px-2"
                aria-label="Remove slab"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setSlabs([...slabs, { upTo: null, ratePercent: 30 }])}
            className="gk-btn-secondary min-h-[36px] text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Slab
          </button>
        </div>
      </div>

      {res && res.breakdown.length > 0 && (
        <div
          role="region"
          aria-label="Tax slab breakdown"
          tabIndex={0}
          className="overflow-x-auto rounded-xl border border-[var(--border)]"
        >
          <table className="w-full text-sm">
            <thead className="bg-[var(--surface-muted)] text-left text-xs uppercase text-[var(--fg-subtle)]">
              <tr>
                <th className="px-4 py-2">Income Range</th>
                <th className="px-4 py-2">Rate</th>
                <th className="px-4 py-2 text-right">Taxable</th>
                <th className="px-4 py-2 text-right">Tax</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono">
              {res.breakdown.map((b, i) => (
                <tr key={i}>
                  <td className="px-4 py-2">{b.range}</td>
                  <td className="px-4 py-2">{b.rate}%</td>
                  <td className="px-4 py-2 text-right">{formatNumber(b.taxable, 0)}</td>
                  <td className="px-4 py-2 text-right">{formatNumber(b.tax, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ResetButton onClick={() => setSlabs(DEFAULT_INDIA_NEW_SLABS)} label="Reset Slabs" />
    </div>
  );
}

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
      <CopyButton
        text={
          res
            ? `Profit: ${res.profit}, Margin: ${res.marginPercent}%, Markup: ${res.markupPercent}%`
            : ""
        }
      />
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
        <p className="text-sm text-red-700">
          Selling price per unit must be greater than variable cost per unit.
        </p>
      )}
    </div>
  );
}

export function ElectricityEstimatorTool() {
  const [ratePerKwh, setRatePerKwh] = useState("7.5");
  const [items, setItems] = useState([
    { name: "Air Conditioner (1.5T)", watts: "1500", hoursPerDay: "6", count: "1" },
    { name: "Refrigerator", watts: "150", hoursPerDay: "12", count: "1" },
    { name: "LED Lights", watts: "12", hoursPerDay: "6", count: "8" },
    { name: "Ceiling Fan", watts: "70", hoursPerDay: "10", count: "3" },
  ]);

  const totalKwh = items.reduce(
    (s, it) => s + (parseNum(it.watts) * parseNum(it.hoursPerDay) * parseNum(it.count) * 30) / 1000,
    0
  );
  const estBill = totalKwh * parseNum(ratePerKwh);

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
          step="0.1"
          value={ratePerKwh}
          onChange={(e) => setRatePerKwh(e.target.value)}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div
            key={i}
            className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] items-end rounded-xl border border-[var(--border)] p-3"
          >
            <div>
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
                value={it.count}
                onChange={(e) =>
                  setItems(items.map((x, idx) => (idx === i ? { ...x, count: e.target.value } : x)))
                }
                className="w-full"
              />
            </div>
            <button
              type="button"
              onClick={() => setItems(items.filter((_, idx) => idx !== i))}
              className="gk-btn-secondary px-2.5"
              aria-label="Remove appliance"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setItems([...items, { name: "Appliance", watts: "100", hoursPerDay: "2", count: "1" }])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Appliance
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ResultStat label="Estimated Monthly Usage" value={`${formatNumber(totalKwh, 1)} kWh`} />
        <ResultStat label="Estimated Monthly Bill" value={formatNumber(estBill, 2)} highlight />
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
    </div>
  );
}

export function BudgetPlannerTool({ mode = "budget" }: { mode?: string }) {
  const [income, setIncome] = useState("80000");
  const [items, setItems] = useState(
    mode === "household"
      ? [
          { name: "Rent / EMI", amount: "22000", type: "Essential" },
          { name: "Groceries & Milk", amount: "12000", type: "Essential" },
          { name: "Electricity & Internet", amount: "4500", type: "Essential" },
          { name: "School / Family", amount: "8000", type: "Essential" },
        ]
      : [
          { name: "Housing / Rent", amount: "25000", type: "Essential" },
          { name: "Food & Groceries", amount: "12000", type: "Essential" },
          { name: "Transport", amount: "5000", type: "Essential" },
          { name: "Dining & Leisure", amount: "6000", type: "Discretionary" },
          { name: "SIP / Savings", amount: "15000", type: "Savings" },
        ]
  );

  const totalSpent = items.reduce((s, x) => s + parseNum(x.amount), 0);
  const balance = parseNum(income) - totalSpent;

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
          value={income}
          onChange={(e) => setIncome(e.target.value)}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div
            key={i}
            className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto] items-end rounded-xl border border-[var(--border)] p-3"
          >
            <input
              type="text"
              value={it.name}
              onChange={(e) =>
                setItems(items.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))
              }
              className="w-full"
              aria-label="Category name"
            />
            <input
              type="number"
              inputMode="decimal"
              value={it.amount}
              onChange={(e) =>
                setItems(items.map((x, idx) => (idx === i ? { ...x, amount: e.target.value } : x)))
              }
              className="w-full"
              aria-label="Amount"
            />
            <select
              value={it.type}
              onChange={(e) =>
                setItems(items.map((x, idx) => (idx === i ? { ...x, type: e.target.value } : x)))
              }
              className="w-full"
              aria-label="Type"
            >
              <option>Essential</option>
              <option>Discretionary</option>
              <option>Savings</option>
            </select>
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
          onClick={() =>
            setItems([...items, { name: "New Expense", amount: "0", type: "Essential" }])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Item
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
      <PrintButton />
    </div>
  );
}

export function ExpenseSplitterTool() {
  const [entries, setEntries] = useState([
    { name: "Asha", paid: "3000" },
    { name: "Rohan", paid: "1200" },
    { name: "Meera", paid: "600" },
  ]);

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
      <div className="space-y-2">
        {entries.map((e, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1.5fr_1fr_auto] items-center">
            <input
              type="text"
              value={e.name}
              onChange={(ev) =>
                setEntries(
                  entries.map((x, idx) => (idx === i ? { ...x, name: ev.target.value } : x))
                )
              }
              placeholder="Name"
            />
            <input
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
            />
            <button
              type="button"
              disabled={entries.length <= 2}
              onClick={() => setEntries(entries.filter((_, idx) => idx !== i))}
              className="gk-btn-secondary px-2.5"
              aria-label="Remove"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setEntries([...entries, { name: `Person ${entries.length + 1}`, paid: "0" }])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Person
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
          <ul className="space-y-1 text-sm font-medium">
            {settlements.map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        )}
      </div>
      <CopyButton text={settlements.join("\n")} label="Copy settlements" />
    </div>
  );
}
