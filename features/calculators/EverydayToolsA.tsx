"use client";

import { useMemo, useState } from "react";
import {
  addSubtractDate,
  calculateAge,
  calculateCompoundInterest,
  calculateDateDifference,
  calculateDiscount,
  calculateGst,
  calculatePercentageSuite,
  calculateRatio,
  calculateSimpleInterest,
  calculateTimeDuration,
  calculateTipAndSplit,
} from "@/lib/engines/everyday";
import { formatCurrency, formatNumber, localTodayISO, parseNum } from "@/lib/utils/format";
import { formatIsoDateByPreference, useUserPreferences } from "@/lib/utils/usePreferences";
import { CopyButton, ResetButton, ResultStat } from "@/components/tools/ActionButtons";

const todayISO = () => localTodayISO();

export function AgeCalculatorTool() {
  const prefs = useUserPreferences();
  const [dob, setDob] = useState("1995-08-15");
  const [asOf, setAsOf] = useState(todayISO);

  const result = useMemo(() => calculateAge(dob, asOf), [dob, asOf]);
  const copyText = result
    ? `Age: ${result.years} years, ${result.months} months, ${result.days} days (Total: ${result.totalDays} days). Born on ${result.weekdayBorn}. Next birthday in ${result.nextBirthdayDays} days (${formatIsoDateByPreference(result.nextBirthdayDate, prefs.dateFormat)}).`
    : "";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="age-dob">
            Date of Birth
          </label>
          <input
            id="age-dob"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="age-asof">
            Calculate as of
          </label>
          <input
            id="age-asof"
            type="date"
            value={asOf}
            onChange={(e) => setAsOf(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      {!result ? (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          Please enter valid dates with Date of Birth on or before the target date.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ResultStat
            label="Exact Age"
            value={`${result.years}y ${result.months}m ${result.days}d`}
            highlight
          />
          <ResultStat
            label="Total Days"
            value={formatNumber(result.totalDays, 0)}
            sub={`${formatNumber(result.totalWeeks, 1)} weeks`}
          />
          <ResultStat
            label="Total Months"
            value={formatNumber(result.totalMonths, 0)}
            sub={`${formatNumber(result.totalHours, 0)} hours`}
          />
          <ResultStat
            label="Next Birthday"
            value={`${result.nextBirthdayDays} days`}
            sub={`${formatIsoDateByPreference(result.nextBirthdayDate, prefs.dateFormat)} · Born on ${result.weekdayBorn}`}
          />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <CopyButton text={copyText} />
        <ResetButton
          onClick={() => {
            setDob("1995-08-15");
            setAsOf(todayISO());
          }}
        />
      </div>
    </div>
  );
}

export function DateDifferenceTool() {
  const [start, setStart] = useState("2025-01-01");
  const [end, setEnd] = useState(todayISO);
  const res = useMemo(() => calculateDateDifference(start, end), [start, end]);

  const copyText = res
    ? `${res.years} years, ${res.months} months, ${res.days} days (${res.totalDays} total days / ${res.totalWeeks} weeks).`
    : "";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="dd-start">
            Start Date
          </label>
          <input
            id="dd-start"
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="dd-end">
            End Date
          </label>
          <input
            id="dd-end"
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      {res ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ResultStat
            label="Difference"
            value={`${res.years}y ${res.months}m ${res.days}d`}
            sub={res.isNegative ? "End is before Start" : undefined}
            highlight
          />
          <ResultStat label="Total Days" value={formatNumber(res.totalDays, 0)} />
          <ResultStat label="Total Weeks" value={formatNumber(res.totalWeeks, 2)} />
          <ResultStat label="Total Hours" value={formatNumber(res.totalHours, 0)} />
        </div>
      ) : (
        <p className="text-sm text-red-700">Enter two valid calendar dates.</p>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton text={copyText} />
        <ResetButton
          onClick={() => {
            setStart("2025-01-01");
            setEnd(todayISO());
          }}
        />
      </div>
    </div>
  );
}

export function DateAddSubtractTool() {
  const [start, setStart] = useState(todayISO);
  const [op, setOp] = useState<"add" | "subtract">("add");
  const [years, setYears] = useState("0");
  const [months, setMonths] = useState("1");
  const [weeks, setWeeks] = useState("0");
  const [days, setDays] = useState("15");

  const res = useMemo(
    () =>
      addSubtractDate(
        start,
        op,
        parseNum(years),
        parseNum(months),
        parseNum(weeks),
        parseNum(days)
      ),
    [start, op, years, months, weeks, days]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="das-start">
            Starting Date
          </label>
          <input
            id="das-start"
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="das-op">
            Operation
          </label>
          <select
            id="das-op"
            value={op}
            onChange={(e) => setOp(e.target.value as "add" | "subtract")}
            className="w-full"
          >
            <option value="add">Add (+)</option>
            <option value="subtract">Subtract (−)</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <label className="gk-label" htmlFor="das-y">
            Years
          </label>
          <input
            id="das-y"
            type="number"
            inputMode="decimal"
            min="0"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="das-m">
            Months
          </label>
          <input
            id="das-m"
            type="number"
            inputMode="decimal"
            min="0"
            value={months}
            onChange={(e) => setMonths(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="das-w">
            Weeks
          </label>
          <input
            id="das-w"
            type="number"
            inputMode="decimal"
            min="0"
            value={weeks}
            onChange={(e) => setWeeks(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="das-d">
            Days
          </label>
          <input
            id="das-d"
            type="number"
            inputMode="decimal"
            min="0"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <ResultStat label="Resulting Date" value={`${res.resultISO} (${res.weekday})`} highlight />
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton text={res ? `${res.resultISO} (${res.weekday})` : ""} />
        <ResetButton
          onClick={() => {
            setStart(todayISO());
            setOp("add");
            setYears("0");
            setMonths("1");
            setWeeks("0");
            setDays("15");
          }}
        />
      </div>
    </div>
  );
}

export function PercentageCalculatorTool() {
  const [x, setX] = useState("25");
  const [y, setY] = useState("400");
  const res = useMemo(() => calculatePercentageSuite(parseNum(x), parseNum(y)), [x, y]);

  const summary = `${x}% of ${y} = ${res.percentOf} | ${x} is ${res.whatPercent ?? "—"}% of ${y} | Change ${x}→${y} = ${res.percentChange ?? "—"}%`;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="pct-x">
            Value X
          </label>
          <input
            id="pct-x"
            type="number"
            inputMode="decimal"
            step="any"
            value={x}
            onChange={(e) => setX(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="pct-y">
            Value Y
          </label>
          <input
            id="pct-y"
            type="number"
            inputMode="decimal"
            step="any"
            value={y}
            onChange={(e) => setY(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ResultStat
          label={`What is ${x}% of ${y}?`}
          value={formatNumber(res.percentOf, 4)}
          highlight
        />
        <ResultStat
          label={`${x} is what % of ${y}?`}
          value={
            res.whatPercent !== null ? `${formatNumber(res.whatPercent, 2)}%` : "Cannot divide by 0"
          }
        />
        <ResultStat
          label={`% Change (${x} → ${y})`}
          value={
            res.percentChange !== null
              ? `${res.percentChange >= 0 ? "+" : ""}${formatNumber(res.percentChange, 2)}%`
              : "Cannot divide by 0"
          }
        />
        <ResultStat label={`${x} increased by ${y}%`} value={formatNumber(res.increaseBy, 2)} />
        <ResultStat label={`${x} decreased by ${y}%`} value={formatNumber(res.decreaseBy, 2)} />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={summary} />
        <ResetButton
          onClick={() => {
            setX("25");
            setY("400");
          }}
        />
      </div>
    </div>
  );
}

export function RatioCalculatorTool() {
  const [a, setA] = useState("1920");
  const [b, setB] = useState("1080");
  const [c, setC] = useState("1280");
  const simplified = useMemo(() => calculateRatio(parseNum(a), parseNum(b)), [a, b]);
  const d = useMemo(() => {
    const na = parseNum(a);
    const nb = parseNum(b);
    const nc = parseNum(c);
    return na > 0 ? (nb * nc) / na : null;
  }, [a, b, c]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="rat-a">
            A
          </label>
          <input
            id="rat-a"
            type="number"
            inputMode="decimal"
            step="any"
            value={a}
            onChange={(e) => setA(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="rat-b">
            B
          </label>
          <input
            id="rat-b"
            type="number"
            inputMode="decimal"
            step="any"
            value={b}
            onChange={(e) => setB(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="rat-c">
            Solve Proportion C (for A:B = C:D)
          </label>
          <input
            id="rat-c"
            type="number"
            inputMode="decimal"
            step="any"
            value={c}
            onChange={(e) => setC(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <ResultStat
          label="Simplified Ratio (A : B)"
          value={
            simplified
              ? `${simplified.simplifiedA} : ${simplified.simplifiedB}`
              : "Enter positive values"
          }
          highlight
        />
        <ResultStat label="Decimal (A / B)" value={simplified ? String(simplified.decimal) : "—"} />
        <ResultStat
          label="Proportion D"
          value={d !== null ? formatNumber(d, 4) : "—"}
          sub={`${a}:${b} = ${c}:D`}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={simplified ? `${simplified.simplifiedA}:${simplified.simplifiedB}` : ""}
        />
        <ResetButton
          onClick={() => {
            setA("1920");
            setB("1080");
            setC("1280");
          }}
        />
      </div>
    </div>
  );
}

export function DiscountCalculatorTool() {
  const [price, setPrice] = useState("2500");
  const [discount, setDiscount] = useState("20");
  const [tax, setTax] = useState("0");
  const res = useMemo(
    () => calculateDiscount(parseNum(price), parseNum(discount), parseNum(tax)),
    [price, discount, tax]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="disc-price">
            Original Price
          </label>
          <input
            id="disc-price"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="disc-pct">
            Discount (%)
          </label>
          <input
            id="disc-pct"
            type="number"
            inputMode="decimal"
            min="0"
            max="100"
            step="any"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="disc-tax">
            Optional Tax (%)
          </label>
          <input
            id="disc-tax"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={tax}
            onChange={(e) => setTax(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat label="Final Price" value={formatNumber(res.finalPrice, 2)} highlight />
          <ResultStat
            label="You Save"
            value={formatNumber(res.savings, 2)}
            sub={`${discount}% off`}
          />
          <ResultStat
            label="Tax Added"
            value={formatNumber(res.taxAmount, 2)}
            sub={`After discount: ${formatNumber(res.discountedPrice, 2)}`}
          />
        </div>
      ) : (
        <p className="text-sm text-red-700">
          Enter a non-negative price and a discount between 0% and 100%.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton text={res ? `Final Price: ${res.finalPrice} (Saved ${res.savings})` : ""} />
        <ResetButton
          onClick={() => {
            setPrice("2500");
            setDiscount("20");
            setTax("0");
          }}
        />
      </div>
    </div>
  );
}

export function GstCalculatorTool() {
  const [amount, setAmount] = useState("10000");
  const [rate, setRate] = useState("18");
  const [mode, setMode] = useState<"exclusive" | "inclusive">("exclusive");
  const [currency, setCurrency] = useState<"INR" | "USD" | "EUR" | "GBP">("INR");

  const res = useMemo(
    () => calculateGst(parseNum(amount), parseNum(rate), mode),
    [amount, rate, mode]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[0, 5, 12, 18, 28].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRate(String(r))}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold cursor-pointer ${
              rate === String(r)
                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                : "border-[var(--border-strong)] bg-white text-[var(--fg)]"
            }`}
          >
            {r}% GST
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="gk-label" htmlFor="gst-amt">
            Amount
          </label>
          <input
            id="gst-amt"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="gst-rate">
            Tax Rate (%)
          </label>
          <input
            id="gst-rate"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="gst-mode">
            Calculation Mode
          </label>
          <select
            id="gst-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as "exclusive" | "inclusive")}
            className="w-full"
          >
            <option value="exclusive">Add GST (Exclusive)</option>
            <option value="inclusive">Remove GST (Inclusive)</option>
          </select>
        </div>
        <div>
          <label className="gk-label" htmlFor="gst-cur">
            Currency
          </label>
          <select
            id="gst-cur"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as "INR" | "USD" | "EUR" | "GBP")}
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ResultStat label="Base Amount" value={formatCurrency(res.baseAmount, currency)} />
          <ResultStat label="Total GST / IGST" value={formatCurrency(res.gstAmount, currency)} />
          <ResultStat
            label="CGST / SGST (50/50)"
            value={`${formatCurrency(res.cgst, currency)} each`}
          />
          <ResultStat
            label="Gross Total"
            value={formatCurrency(res.totalAmount, currency)}
            highlight
          />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={
            res
              ? `Base: ${formatCurrency(res.baseAmount, currency)}, GST (${rate}%): ${formatCurrency(res.gstAmount, currency)}, Total: ${formatCurrency(res.totalAmount, currency)}`
              : ""
          }
        />
        <ResetButton
          onClick={() => {
            setAmount("10000");
            setRate("18");
            setMode("exclusive");
          }}
        />
      </div>
    </div>
  );
}

export function SimpleInterestTool() {
  const prefs = useUserPreferences();
  const [principal, setPrincipal] = useState("100000");
  const [rate, setRate] = useState("7.5");
  const [years, setYears] = useState("5");
  const res = useMemo(
    () => calculateSimpleInterest(parseNum(principal), parseNum(rate), parseNum(years)),
    [principal, rate, years]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="si-p">
            Principal Amount
          </label>
          <input
            id="si-p"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="si-r">
            Annual Rate (%)
          </label>
          <input
            id="si-r"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="si-t">
            Time Period (Years)
          </label>
          <input
            id="si-t"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <div className="space-y-3">
          <div className="grid gap-4 sm:grid-cols-3">
            <ResultStat label="Principal" value={formatCurrency(res.principal, prefs.currency)} />
            <ResultStat
              label="Interest Earned"
              value={formatCurrency(res.interest, prefs.currency)}
            />
            <ResultStat
              label="Total Maturity Value"
              value={formatCurrency(res.totalAmount, prefs.currency)}
              highlight
            />
          </div>
          <p className="text-xs text-[var(--fg-subtle)]">
            Formula: SI = (P × R × T) / 100 · Display currency follows your workspace preference (
            {prefs.currency}).
          </p>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={
            res
              ? `Principal: ${res.principal}, Interest: ${res.interest}, Total: ${res.totalAmount}`
              : ""
          }
        />
        <ResetButton
          onClick={() => {
            setPrincipal("100000");
            setRate("7.5");
            setYears("5");
          }}
        />
      </div>
    </div>
  );
}

export function CompoundInterestTool() {
  const [principal, setPrincipal] = useState("100000");
  const [rate, setRate] = useState("8");
  const [years, setYears] = useState("10");
  const [freq, setFreq] = useState("4");
  const res = useMemo(
    () =>
      calculateCompoundInterest(
        parseNum(principal),
        parseNum(rate),
        parseNum(years),
        parseNum(freq, 4)
      ),
    [principal, rate, years, freq]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="gk-label" htmlFor="ci-p">
            Principal
          </label>
          <input
            id="ci-p"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="ci-r">
            Annual Rate (%)
          </label>
          <input
            id="ci-r"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="ci-t">
            Years
          </label>
          <input
            id="ci-t"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="ci-f">
            Compounding
          </label>
          <select
            id="ci-f"
            value={freq}
            onChange={(e) => setFreq(e.target.value)}
            className="w-full"
          >
            <option value="1">Yearly</option>
            <option value="2">Half-Yearly</option>
            <option value="4">Quarterly</option>
            <option value="12">Monthly</option>
            <option value="365">Daily</option>
          </select>
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ResultStat label="Principal" value={formatNumber(res.principal, 2)} />
          <ResultStat label="Compound Interest" value={formatNumber(res.interest, 2)} />
          <ResultStat label="Future Value" value={formatNumber(res.totalAmount, 2)} highlight />
          <ResultStat label="Effective Annual Rate" value={`${res.effectiveAnnualRate}%`} />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={
            res
              ? `Future Value: ${res.totalAmount}, Interest: ${res.interest}, EAR: ${res.effectiveAnnualRate}%`
              : ""
          }
        />
        <ResetButton
          onClick={() => {
            setPrincipal("100000");
            setRate("8");
            setYears("10");
            setFreq("4");
          }}
        />
      </div>
    </div>
  );
}

export function TipBillSplitterTool({ mode = "bill" }: { mode?: string }) {
  const [bill, setBill] = useState("2400");
  const [tip, setTip] = useState(mode === "bill" ? "10" : "15");
  const [people, setPeople] = useState(mode === "bill" ? "4" : "2");
  const res = useMemo(
    () =>
      calculateTipAndSplit(
        parseNum(bill),
        parseNum(tip),
        Math.max(1, Math.trunc(parseNum(people, 1)))
      ),
    [bill, tip, people]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="tb-bill">
            Bill Amount
          </label>
          <input
            id="tb-bill"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={bill}
            onChange={(e) => setBill(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tb-tip">
            Tip (%)
          </label>
          <input
            id="tb-tip"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={tip}
            onChange={(e) => setTip(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tb-ppl">
            Number of People
          </label>
          <input
            id="tb-ppl"
            type="number"
            inputMode="decimal"
            min="1"
            step="1"
            value={people}
            onChange={(e) => setPeople(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat
            label="Total per Person"
            value={formatNumber(res.perPersonTotal, 2)}
            sub={`Bill ${res.perPersonBill} + Tip ${res.perPersonTip}`}
            highlight
          />
          <ResultStat label="Total Tip" value={formatNumber(res.tipAmount, 2)} />
          <ResultStat label="Grand Total" value={formatNumber(res.totalAmount, 2)} />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={
            res
              ? `Total: ${res.totalAmount} (Tip: ${res.tipAmount}). Each of ${people} pays ${res.perPersonTotal}.`
              : ""
          }
        />
        <ResetButton
          onClick={() => {
            setBill("2400");
            setTip("10");
            setPeople("4");
          }}
        />
      </div>
    </div>
  );
}

export function TimeDurationTool() {
  const [start, setStart] = useState("09:15");
  const [end, setEnd] = useState("17:45");
  const res = useMemo(() => calculateTimeDuration(start, end, true), [start, end]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="td-start">
            Start Time
          </label>
          <input
            id="td-start"
            type="time"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="td-end">
            End Time
          </label>
          <input
            id="td-end"
            type="time"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat label="Duration" value={`${res.hours}h ${res.minutes}m`} highlight />
          <ResultStat label="Decimal Hours" value={`${res.decimalHours} hrs`} />
          <ResultStat label="Total Minutes" value={`${res.totalMinutes} min`} />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={res ? `${res.hours}h ${res.minutes}m (${res.decimalHours} decimal hours)` : ""}
        />
        <ResetButton
          onClick={() => {
            setStart("09:15");
            setEnd("17:45");
          }}
        />
      </div>
    </div>
  );
}
