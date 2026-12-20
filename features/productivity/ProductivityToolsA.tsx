"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { calculateDateDifference, calculateTimeDuration } from "@/lib/engines/everyday";
import {
  addWorkingDays,
  calculateAttendance,
  calculateLeaveBalance,
  calculateSalaryIncrement,
  calculateWorkingDays,
} from "@/lib/engines/productivity";
import {
  downloadTextFile,
  formatNumber,
  localTodayISO,
  offsetLocalISO,
  parseNum,
} from "@/lib/utils/format";
import {
  CopyButton,
  DownloadButton,
  PrintButton,
  ResetButton,
  ResultStat,
} from "@/components/tools/ActionButtons";

const todayISO = () => localTodayISO();

export function WorkingDaysTool({ mode = "working" }: { mode?: string }) {
  const [start, setStart] = useState(todayISO);
  const [end, setEnd] = useState(() => offsetLocalISO(30));
  const [daysToAdd, setDaysToAdd] = useState("15");
  const [weekendDays, setWeekendDays] = useState<number[]>([0, 6]);
  const [holidaysRaw, setHolidaysRaw] = useState("");

  const holidays = holidaysRaw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const toggleDay = (d: number) =>
    setWeekendDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));

  const countRes = useMemo(
    () => calculateWorkingDays(start, end, weekendDays, holidays),
    [start, end, weekendDays, holidays]
  );
  const addRes = useMemo(
    () => addWorkingDays(start, parseNum(daysToAdd), weekendDays, holidays),
    [start, daysToAdd, weekendDays, holidays]
  );

  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-6">
      <div>
        <p className="gk-label">Select Weekend Days</p>
        <div className="flex flex-wrap gap-2">
          {DAY_NAMES.map((name, idx) => (
            <button
              key={name}
              type="button"
              onClick={() => toggleDay(idx)}
              aria-pressed={weekendDays.includes(idx)}
              className={`rounded-full border px-3 py-1.5 text-sm font-semibold cursor-pointer ${
                weekendDays.includes(idx)
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--border-strong)] bg-white text-[var(--fg)]"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {mode === "working" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="gk-label" htmlFor="wd-start">
              Start Date
            </label>
            <input
              id="wd-start"
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="w-full"
            />
          </div>
          <div>
            <label className="gk-label" htmlFor="wd-end">
              End Date
            </label>
            <input
              id="wd-end"
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="w-full"
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="gk-label" htmlFor="wd-anchor">
              Start / Anchor Date
            </label>
            <input
              id="wd-anchor"
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="w-full"
            />
          </div>
          <div>
            <label className="gk-label" htmlFor="wd-add">
              Business Days (negative to subtract)
            </label>
            <input
              id="wd-add"
              type="number"
              inputMode="decimal"
              value={daysToAdd}
              onChange={(e) => setDaysToAdd(e.target.value)}
              className="w-full"
            />
          </div>
        </div>
      )}

      <div>
        <label className="gk-label" htmlFor="wd-hol">
          Optional Holidays (YYYY-MM-DD, comma or newline separated)
        </label>
        <textarea
          id="wd-hol"
          rows={2}
          value={holidaysRaw}
          onChange={(e) => setHolidaysRaw(e.target.value)}
          placeholder="2026-01-26, 2026-08-15, 2026-10-02"
          className="w-full font-mono text-sm"
        />
      </div>

      {mode === "working" && countRes && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ResultStat label="Working Days" value={String(countRes.workingDays)} highlight />
          <ResultStat label="Total Calendar Days" value={String(countRes.totalDays)} />
          <ResultStat label="Weekend Days" value={String(countRes.weekendCount)} />
          <ResultStat label="Holidays on Workdays" value={String(countRes.holidayOnWorkdayCount)} />
        </div>
      )}

      {mode !== "working" && addRes && (
        <ResultStat
          label={mode === "deadline" ? "Target Deadline Date" : "Resulting Business Date"}
          value={addRes}
          highlight
        />
      )}

      <CopyButton
        text={
          mode === "working"
            ? countRes
              ? `${countRes.workingDays} working days`
              : ""
            : (addRes ?? "")
        }
      />
    </div>
  );
}

export function WorkingHoursTool() {
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("18:00");
  const [breakMin, setBreakMin] = useState("60");

  const span = calculateTimeDuration(start, end, true);
  const netMin = span ? Math.max(0, span.totalMinutes - parseNum(breakMin)) : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="wh-in">
            Clock In
          </label>
          <input
            id="wh-in"
            type="time"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="wh-out">
            Clock Out
          </label>
          <input
            id="wh-out"
            type="time"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="wh-brk">
            Unpaid Break (minutes)
          </label>
          <input
            id="wh-brk"
            type="number"
            inputMode="decimal"
            min="0"
            value={breakMin}
            onChange={(e) => setBreakMin(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ResultStat
          label="Net Working Time"
          value={`${Math.floor(netMin / 60)}h ${netMin % 60}m`}
          highlight
        />
        <ResultStat label="Decimal Hours" value={`${(netMin / 60).toFixed(2)} hrs`} />
      </div>
    </div>
  );
}

export function TimesheetTool() {
  const [rate, setRate] = useState("500");
  const [rows, setRows] = useState([
    { day: "Monday", hours: "8", notes: "" },
    { day: "Tuesday", hours: "8", notes: "" },
    { day: "Wednesday", hours: "8.5", notes: "" },
    { day: "Thursday", hours: "8", notes: "" },
    { day: "Friday", hours: "7.5", notes: "" },
    { day: "Saturday", hours: "0", notes: "" },
    { day: "Sunday", hours: "0", notes: "" },
  ]);
  const totalHrs = rows.reduce((s, r) => s + parseNum(r.hours), 0);
  const gross = totalHrs * parseNum(rate);

  const exportCsv = () => {
    const csv = [
      "Day,Hours,Notes",
      ...rows.map((r) => `${r.day},${r.hours},"${r.notes.replace(/"/g, '""')}"`),
    ].join("\n");
    downloadTextFile("weekly-timesheet.csv", csv, "text/csv");
  };

  return (
    <div className="space-y-5">
      <div className="max-w-xs">
        <label className="gk-label" htmlFor="ts-rate">
          Hourly Rate (optional)
        </label>
        <input
          id="ts-rate"
          type="number"
          inputMode="decimal"
          min="0"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={r.day} className="grid gap-2 sm:grid-cols-[120px_110px_1fr] items-center">
            <span className="font-semibold text-sm">{r.day}</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.25"
              value={r.hours}
              onChange={(e) =>
                setRows(rows.map((x, idx) => (idx === i ? { ...x, hours: e.target.value } : x)))
              }
              aria-label={`${r.day} hours`}
            />
            <input
              type="text"
              placeholder="Task / notes"
              value={r.notes}
              onChange={(e) =>
                setRows(rows.map((x, idx) => (idx === i ? { ...x, notes: e.target.value } : x)))
              }
              aria-label={`${r.day} notes`}
            />
          </div>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ResultStat
          label="Total Weekly Hours"
          value={`${formatNumber(totalHrs, 2)} hrs`}
          highlight
        />
        <ResultStat label="Estimated Gross Pay" value={formatNumber(gross, 2)} />
      </div>
      <div className="flex flex-wrap gap-2">
        <DownloadButton label="Export CSV" onClick={exportCsv} />
        <PrintButton />
      </div>
    </div>
  );
}

export function OvertimeTool() {
  const [rate, setRate] = useState("400");
  const [regularHrs, setRegularHrs] = useState("40");
  const [otHrs, setOtHrs] = useState("8");
  const [multiplier, setMultiplier] = useState("1.5");

  const regPay = parseNum(rate) * parseNum(regularHrs);
  const otPay = parseNum(rate) * parseNum(multiplier) * parseNum(otHrs);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="gk-label" htmlFor="ot-rate">
            Regular Hourly Rate
          </label>
          <input
            id="ot-rate"
            type="number"
            inputMode="decimal"
            min="0"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="ot-reg">
            Regular Hours
          </label>
          <input
            id="ot-reg"
            type="number"
            inputMode="decimal"
            min="0"
            value={regularHrs}
            onChange={(e) => setRegularHrs(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="ot-hrs">
            Overtime Hours
          </label>
          <input
            id="ot-hrs"
            type="number"
            inputMode="decimal"
            min="0"
            value={otHrs}
            onChange={(e) => setOtHrs(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="ot-mul">
            OT Multiplier (e.g. 1.5x)
          </label>
          <input
            id="ot-mul"
            type="number"
            inputMode="decimal"
            min="1"
            step="0.25"
            value={multiplier}
            onChange={(e) => setMultiplier(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <ResultStat label="Regular Pay" value={formatNumber(regPay, 2)} />
        <ResultStat label="Overtime Pay" value={formatNumber(otPay, 2)} />
        <ResultStat label="Total Gross Pay" value={formatNumber(regPay + otPay, 2)} highlight />
      </div>
    </div>
  );
}

export function AttendanceCalculatorTool() {
  const [total, setTotal] = useState("60");
  const [attended, setAttended] = useState("42");
  const [target, setTarget] = useState("75");
  const res = useMemo(
    () => calculateAttendance(parseNum(total), parseNum(attended), parseNum(target)),
    [total, attended, target]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="att-tot">
            Total Classes / Days
          </label>
          <input
            id="att-tot"
            type="number"
            inputMode="decimal"
            min="0"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="att-att">
            Attended
          </label>
          <input
            id="att-att"
            type="number"
            inputMode="decimal"
            min="0"
            value={attended}
            onChange={(e) => setAttended(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="att-tgt">
            Required Target (%)
          </label>
          <input
            id="att-tgt"
            type="number"
            inputMode="decimal"
            min="1"
            max="99"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat label="Current Attendance" value={`${res.currentPercent}%`} highlight />
          <ResultStat label="Status" value={res.meetsTarget ? "On track" : "Below target"} />
          <ResultStat
            label={res.meetsTarget ? "Sessions Above Target" : "Must Attend Next"}
            value={
              res.meetsTarget
                ? `${res.classesCanMiss} session(s)`
                : `${res.classesNeeded} session(s)`
            }
          />
        </div>
      ) : (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          Attended cannot exceed total classes. Target must be between 1% and 99%.
        </p>
      )}
    </div>
  );
}

export function LeaveBalanceTool() {
  const [opening, setOpening] = useState("4");
  const [perMonth, setPerMonth] = useState("1.5");
  const [months, setMonths] = useState("8");
  const [taken, setTaken] = useState("5");
  const [cap, setCap] = useState("12");
  const res = calculateLeaveBalance(
    parseNum(opening),
    parseNum(perMonth),
    parseNum(months),
    parseNum(taken),
    parseNum(cap)
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="gk-label" htmlFor="lb-open">
            Opening Balance
          </label>
          <input
            id="lb-open"
            type="number"
            inputMode="decimal"
            step="0.5"
            value={opening}
            onChange={(e) => setOpening(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="lb-pm">
            Accrued / Month
          </label>
          <input
            id="lb-pm"
            type="number"
            inputMode="decimal"
            step="0.25"
            value={perMonth}
            onChange={(e) => setPerMonth(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="lb-mo">
            Months Elapsed
          </label>
          <input
            id="lb-mo"
            type="number"
            inputMode="decimal"
            min="0"
            value={months}
            onChange={(e) => setMonths(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="lb-tkn">
            Leaves Taken
          </label>
          <input
            id="lb-tkn"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.5"
            value={taken}
            onChange={(e) => setTaken(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="lb-cap">
            Carry-Forward Cap
          </label>
          <input
            id="lb-cap"
            type="number"
            inputMode="decimal"
            min="0"
            value={cap}
            onChange={(e) => setCap(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ResultStat label="Closing Balance" value={`${res.closingBalance} days`} highlight />
        <ResultStat label="Earned This Period" value={`${res.earned} days`} />
        <ResultStat label="Carried Forward" value={`${res.carriedForward} days`} />
        <ResultStat label="Lapsed Days" value={`${res.lapsed} days`} />
      </div>
    </div>
  );
}

export function WorkExperienceTool() {
  const [roles, setRoles] = useState([
    { company: "Company A", start: "2020-06-01", end: "2023-03-31" },
    { company: "Company B", start: "2023-04-15", end: todayISO() },
  ]);
  const totalDays = roles.reduce((sum, r) => {
    const d = calculateDateDifference(r.start, r.end);
    return sum + (d && !d.isNegative ? d.totalDays : 0);
  }, 0);
  const years = Math.floor(totalDays / 365.25);
  const remMonths = Math.floor((totalDays % 365.25) / 30.44);
  const remDays = Math.round(totalDays - years * 365.25 - remMonths * 30.44);

  return (
    <div className="space-y-5">
      {roles.map((r, i) => (
        <div
          key={i}
          className="grid gap-3 rounded-xl border border-[var(--border)] p-3 sm:grid-cols-[1.5fr_1fr_1fr_auto] items-end"
        >
          <div>
            <label className="gk-label text-xs" htmlFor={`we-co-${i}`}>
              Employer / Role
            </label>
            <input
              id={`we-co-${i}`}
              type="text"
              value={r.company}
              onChange={(e) =>
                setRoles(roles.map((x, idx) => (idx === i ? { ...x, company: e.target.value } : x)))
              }
              className="w-full"
            />
          </div>
          <div>
            <label className="gk-label text-xs" htmlFor={`we-st-${i}`}>
              Start Date
            </label>
            <input
              id={`we-st-${i}`}
              type="date"
              value={r.start}
              onChange={(e) =>
                setRoles(roles.map((x, idx) => (idx === i ? { ...x, start: e.target.value } : x)))
              }
              className="w-full"
            />
          </div>
          <div>
            <label className="gk-label text-xs" htmlFor={`we-en-${i}`}>
              End Date
            </label>
            <input
              id={`we-en-${i}`}
              type="date"
              value={r.end}
              onChange={(e) =>
                setRoles(roles.map((x, idx) => (idx === i ? { ...x, end: e.target.value } : x)))
              }
              className="w-full"
            />
          </div>
          <button
            type="button"
            disabled={roles.length <= 1}
            onClick={() => setRoles(roles.filter((_, idx) => idx !== i))}
            className="gk-btn-secondary px-2.5"
            aria-label="Remove role"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          setRoles([
            ...roles,
            { company: `Role ${roles.length + 1}`, start: todayISO(), end: todayISO() },
          ])
        }
        className="gk-btn-secondary"
      >
        <Plus className="h-4 w-4" /> Add Role
      </button>
      <ResultStat
        label="Total Experience"
        value={`${years} years, ${remMonths} months, ${Math.max(0, remDays)} days`}
        sub={`${totalDays} total calendar days`}
        highlight
      />
    </div>
  );
}

export function NoticePeriodTool() {
  const [resignDate, setResignDate] = useState(todayISO);
  const [noticeDays, setNoticeDays] = useState("60");
  const [kind, setKind] = useState<"calendar" | "working">("calendar");

  const lwd = useMemo(() => {
    const n = Math.max(0, Math.trunc(parseNum(noticeDays)));
    if (kind === "working") return addWorkingDays(resignDate, n, [0, 6]);
    const d = new Date(`${resignDate}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return null;
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }, [resignDate, noticeDays, kind]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="np-date">
            Resignation Date
          </label>
          <input
            id="np-date"
            type="date"
            value={resignDate}
            onChange={(e) => setResignDate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="np-days">
            Notice Period (days)
          </label>
          <input
            id="np-days"
            type="number"
            inputMode="decimal"
            min="0"
            value={noticeDays}
            onChange={(e) => setNoticeDays(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="np-kind">
            Count Type
          </label>
          <select
            id="np-kind"
            value={kind}
            onChange={(e) => setKind(e.target.value as "calendar" | "working")}
            className="w-full"
          >
            <option value="calendar">Calendar days</option>
            <option value="working">Working days (Mon–Fri)</option>
          </select>
        </div>
      </div>
      <ResultStat label="Estimated Last Working Day" value={lwd ?? "Invalid date"} highlight />
      <ResetButton
        onClick={() => {
          setResignDate(todayISO());
          setNoticeDays("60");
        }}
      />
    </div>
  );
}

export function SalaryIncrementTool() {
  const [current, setCurrent] = useState("1000000");
  const [mode, setMode] = useState<"percent" | "new">("percent");
  const [val, setVal] = useState("15");

  const res = useMemo(
    () =>
      mode === "percent"
        ? calculateSalaryIncrement(parseNum(current), parseNum(val))
        : calculateSalaryIncrement(parseNum(current), undefined, parseNum(val)),
    [current, mode, val]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="si-cur">
            Current Annual Salary
          </label>
          <input
            id="si-cur"
            type="number"
            inputMode="decimal"
            min="0"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="si-mode">
            Input Mode
          </label>
          <select
            id="si-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as "percent" | "new")}
            className="w-full"
          >
            <option value="percent">By Increment %</option>
            <option value="new">By New Salary</option>
          </select>
        </div>
        <div>
          <label className="gk-label" htmlFor="si-val">
            {mode === "percent" ? "Increment (%)" : "New Annual Salary"}
          </label>
          <input
            id="si-val"
            type="number"
            inputMode="decimal"
            step="any"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ResultStat label="New Annual Salary" value={formatNumber(res.newSalary, 2)} highlight />
          <ResultStat label="Hike Amount" value={formatNumber(res.hikeAmount, 2)} />
          <ResultStat label="Increment %" value={`${res.incrementPercent}%`} />
          <ResultStat label="Monthly Change" value={`+${formatNumber(res.monthlyDelta, 2)}/mo`} />
        </div>
      )}
    </div>
  );
}

export function SalaryComparisonTool() {
  const [a, setA] = useState({
    name: "Current Role",
    base: "1200000",
    bonus: "100000",
    perks: "30000",
  });
  const [b, setB] = useState({
    name: "New Offer",
    base: "1450000",
    bonus: "150000",
    perks: "50000",
  });
  const totA = parseNum(a.base) + parseNum(a.bonus) + parseNum(a.perks);
  const totB = parseNum(b.base) + parseNum(b.bonus) + parseNum(b.perks);
  const diff = totB - totA;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {[
          [a, setA, totA],
          [b, setB, totB],
        ].map(([st, set, tot], idx) => {
          const s = st as typeof a;
          const setter = set as typeof setA;
          return (
            <div key={idx} className="space-y-3 rounded-xl border border-[var(--border)] p-4">
              <input
                type="text"
                aria-label={`Offer ${idx + 1} label`}
                value={s.name}
                onChange={(e) => setter({ ...s, name: e.target.value })}
                className="w-full font-bold"
              />
              <div>
                <label className="gk-label text-xs" htmlFor={`sc-base-${idx}`}>
                  Base Annual Salary
                </label>
                <input
                  id={`sc-base-${idx}`}
                  type="number"
                  inputMode="decimal"
                  value={s.base}
                  onChange={(e) => setter({ ...s, base: e.target.value })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="gk-label text-xs" htmlFor={`sc-bon-${idx}`}>
                  Annual Bonus / Variable
                </label>
                <input
                  id={`sc-bon-${idx}`}
                  type="number"
                  inputMode="decimal"
                  value={s.bonus}
                  onChange={(e) => setter({ ...s, bonus: e.target.value })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="gk-label text-xs" htmlFor={`sc-prk-${idx}`}>
                  Perks / Benefits Value
                </label>
                <input
                  id={`sc-prk-${idx}`}
                  type="number"
                  inputMode="decimal"
                  value={s.perks}
                  onChange={(e) => setter({ ...s, perks: e.target.value })}
                  className="w-full"
                />
              </div>
              <ResultStat label="Total Package" value={formatNumber(tot as number, 0)} highlight />
            </div>
          );
        })}
      </div>
      <ResultStat
        label="Difference"
        value={`${b.name} is ${diff >= 0 ? "+" : ""}${formatNumber(diff, 0)} (${totA > 0 ? ((diff / totA) * 100).toFixed(1) : "0"}%) vs ${a.name}`}
        highlight
      />
    </div>
  );
}
