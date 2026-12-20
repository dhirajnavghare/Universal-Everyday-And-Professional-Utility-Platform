"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  DEFAULT_GRADE_BANDS,
  US_GRADE_BANDS,
  calculateMarks,
  calculateWeightedGpa,
  cgpaToPercentage,
  evaluateMathExpression,
  resolveGrade,
  type GradeBand,
} from "@/lib/engines/education";
import { STORAGE_SYNC_EVENT, readLocalJSON, writeLocalJSON } from "@/lib/utils/storage";
import { parseNum } from "@/lib/utils/format";
import { CopyButton, PrintButton, ResetButton, ResultStat } from "@/components/tools/ActionButtons";

export function MarksCalculatorTool({ showStats = false }: { showStats?: boolean }) {
  const [subjects, setSubjects] = useState([
    { name: "Mathematics", obtained: "88", total: "100" },
    { name: "Science", obtained: "82", total: "100" },
    { name: "English", obtained: "91", total: "100" },
    { name: "Social Studies", obtained: "79", total: "100" },
  ]);

  const res = useMemo(
    () =>
      calculateMarks(
        subjects.map((s) => ({ obtained: parseNum(s.obtained), total: parseNum(s.total) }))
      ),
    [subjects]
  );
  const nums = subjects.map((s) => parseNum(s.obtained)).sort((a, b) => a - b);
  const highest = nums.length ? nums[nums.length - 1] : 0;
  const lowest = nums.length ? nums[0] : 0;
  const median = nums.length
    ? nums.length % 2 === 1
      ? nums[Math.floor(nums.length / 2)]
      : ((nums[nums.length / 2 - 1] ?? 0) + (nums[nums.length / 2] ?? 0)) / 2
    : 0;

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        {subjects.map((s, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto] items-center">
            <input
              type="text"
              value={s.name}
              onChange={(e) =>
                setSubjects(
                  subjects.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x))
                )
              }
              placeholder="Subject"
            />
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={s.obtained}
              onChange={(e) =>
                setSubjects(
                  subjects.map((x, idx) => (idx === i ? { ...x, obtained: e.target.value } : x))
                )
              }
              placeholder="Obtained"
            />
            <input
              type="number"
              inputMode="decimal"
              min="1"
              value={s.total}
              onChange={(e) =>
                setSubjects(
                  subjects.map((x, idx) => (idx === i ? { ...x, total: e.target.value } : x))
                )
              }
              placeholder="Max Marks"
            />
            <button
              type="button"
              onClick={() => setSubjects(subjects.filter((_, idx) => idx !== i))}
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
            setSubjects([
              ...subjects,
              { name: `Subject ${subjects.length + 1}`, obtained: "0", total: "100" },
            ])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Subject
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <ResultStat label="Total Marks" value={`${res.totalObtained} / ${res.totalMax}`} />
        <ResultStat label="Overall Percentage" value={`${res.percentage}%`} highlight />
        <ResultStat label="Average per Subject" value={String(res.averageMarks)} />
      </div>
      {showStats && (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat label="Highest Score" value={String(highest)} />
          <ResultStat label="Lowest Score" value={String(lowest)} />
          <ResultStat label="Median Score" value={String(median)} />
        </div>
      )}
    </div>
  );
}

export function GradeCalculatorTool() {
  const [score, setScore] = useState("84");
  const [bands, setBands] = useState<GradeBand[]>(DEFAULT_GRADE_BANDS);
  const grade = resolveGrade(parseNum(score), bands);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setBands(DEFAULT_GRADE_BANDS)}
          className="gk-btn-secondary text-xs"
        >
          10-Point Scale Preset
        </button>
        <button
          type="button"
          onClick={() => setBands(US_GRADE_BANDS)}
          className="gk-btn-secondary text-xs"
        >
          US 4.0 Scale Preset
        </button>
      </div>
      <div className="max-w-xs">
        <label className="gk-label" htmlFor="grd-score">
          Score Percentage (%)
        </label>
        <input
          id="grd-score"
          type="number"
          inputMode="decimal"
          min="0"
          max="100"
          step="any"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          className="w-full"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ResultStat label="Letter Grade" value={grade.label} highlight />
        <ResultStat label="Grade Points" value={String(grade.points)} />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-bold">Customizable Grading Bands</p>
        {bands.map((b, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={b.label}
              onChange={(e) =>
                setBands(bands.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)))
              }
              className="w-24"
              aria-label="Grade label"
            />
            <input
              type="number"
              inputMode="decimal"
              value={b.minPercent}
              onChange={(e) =>
                setBands(
                  bands.map((x, idx) =>
                    idx === i ? { ...x, minPercent: Number(e.target.value) } : x
                  )
                )
              }
              className="w-28"
              aria-label="Min percent"
            />
            <span className="text-xs text-[var(--fg-subtle)]">% min</span>
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              value={b.points}
              onChange={(e) =>
                setBands(
                  bands.map((x, idx) => (idx === i ? { ...x, points: Number(e.target.value) } : x))
                )
              }
              className="w-24"
              aria-label="Grade points"
            />
            <span className="text-xs text-[var(--fg-subtle)]">pts</span>
            <button
              type="button"
              onClick={() => setBands(bands.filter((_, idx) => idx !== i))}
              className="gk-btn-secondary min-h-[36px] px-2"
              aria-label="Remove band"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setBands([...bands, { label: "New", minPercent: 0, points: 0 }])}
          className="gk-btn-secondary text-xs"
        >
          <Plus className="h-3.5 w-3.5" /> Add Band
        </button>
      </div>
    </div>
  );
}

export function GpaCalculatorTool() {
  const [scale, setScale] = useState("10");
  const [courses, setCourses] = useState([
    { name: "Course 1", credits: "4", points: "9" },
    { name: "Course 2", credits: "3", points: "8" },
    { name: "Course 3", credits: "3", points: "9.5" },
  ]);
  const res = useMemo(
    () =>
      calculateWeightedGpa(
        courses.map((c) => ({ credits: parseNum(c.credits), gradePoints: parseNum(c.points) }))
      ),
    [courses]
  );

  return (
    <div className="space-y-5">
      <div className="max-w-xs">
        <label className="gk-label" htmlFor="gpa-scale">
          Scale
        </label>
        <select
          id="gpa-scale"
          value={scale}
          onChange={(e) => setScale(e.target.value)}
          className="w-full"
        >
          <option value="10">10.0 Scale</option>
          <option value="4">4.0 Scale</option>
          <option value="5">5.0 Scale</option>
        </select>
      </div>
      <div className="space-y-2">
        {courses.map((c, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto] items-center">
            <input
              type="text"
              value={c.name}
              onChange={(e) =>
                setCourses(
                  courses.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x))
                )
              }
              placeholder="Course"
            />
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.5"
              value={c.credits}
              onChange={(e) =>
                setCourses(
                  courses.map((x, idx) => (idx === i ? { ...x, credits: e.target.value } : x))
                )
              }
              placeholder="Credits"
            />
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.1"
              value={c.points}
              onChange={(e) =>
                setCourses(
                  courses.map((x, idx) => (idx === i ? { ...x, points: e.target.value } : x))
                )
              }
              placeholder="Grade Pts"
            />
            <button
              type="button"
              onClick={() => setCourses(courses.filter((_, idx) => idx !== i))}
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
            setCourses([
              ...courses,
              { name: `Course ${courses.length + 1}`, credits: "3", points: "8" },
            ])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Course
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ResultStat label={`Weighted GPA (out of ${scale})`} value={String(res.gpa)} highlight />
        <ResultStat label="Total Credits" value={String(res.totalCredits)} />
      </div>
    </div>
  );
}

export function CgpaCalculatorTool() {
  const [cgpa, setCgpa] = useState("8.6");
  const [multiplier, setMultiplier] = useState("9.5");
  const [offset, setOffset] = useState("0");
  const pct = cgpaToPercentage(parseNum(cgpa), parseNum(multiplier), parseNum(offset));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="cgpa-val">
            CGPA
          </label>
          <input
            id="cgpa-val"
            type="number"
            inputMode="decimal"
            min="0"
            max="10"
            step="0.01"
            value={cgpa}
            onChange={(e) => setCgpa(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="cgpa-mul">
            Multiplier (e.g. 9.5 or 10)
          </label>
          <input
            id="cgpa-mul"
            type="number"
            inputMode="decimal"
            step="0.1"
            value={multiplier}
            onChange={(e) => setMultiplier(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="cgpa-off">
            Offset (usually 0)
          </label>
          <input
            id="cgpa-off"
            type="number"
            inputMode="decimal"
            step="0.1"
            value={offset}
            onChange={(e) => setOffset(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      <ResultStat
        label="Converted Percentage"
        value={`${pct}%`}
        sub={`Formula: (${cgpa} × ${multiplier}) + ${offset}`}
        highlight
      />
      <CopyButton text={`${cgpa} CGPA = ${pct}% (using ×${multiplier})`} />
    </div>
  );
}

export function ScientificCalculatorTool() {
  const [expr, setExpr] = useState("sin(30) + sqrt(144) * 2");
  const [angleMode, setAngleMode] = useState<"deg" | "rad">("deg");
  const res = useMemo(() => evaluateMathExpression(expr, angleMode), [expr, angleMode]);

  const buttons = [
    "sin(",
    "cos(",
    "tan(",
    "sqrt(",
    "log(",
    "ln(",
    "(",
    ")",
    "^",
    "pi",
    "e",
    "/",
    "7",
    "8",
    "9",
    "*",
    "4",
    "5",
    "6",
    "-",
    "1",
    "2",
    "3",
    "+",
    "0",
    ".",
    "%",
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setAngleMode("deg")}
          className={angleMode === "deg" ? "gk-btn-primary text-xs" : "gk-btn-secondary text-xs"}
        >
          DEG
        </button>
        <button
          type="button"
          onClick={() => setAngleMode("rad")}
          className={angleMode === "rad" ? "gk-btn-primary text-xs" : "gk-btn-secondary text-xs"}
        >
          RAD
        </button>
        <ResetButton onClick={() => setExpr("")} label="Clear" />
      </div>
      <input
        type="text"
        value={expr}
        onChange={(e) => setExpr(e.target.value)}
        placeholder="Type expression e.g. 2^10 + sqrt(16)"
        className="w-full font-mono text-lg"
        aria-label="Math expression"
      />
      <ResultStat
        label={res.error ? "Error" : "Result"}
        value={res.error ?? String(res.value ?? "")}
        highlight={!res.error}
      />
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
        {buttons.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setExpr((e) => e + b)}
            className="gk-btn-secondary font-mono text-sm"
          >
            {b}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setExpr((e) => e.slice(0, -1))}
          className="gk-btn-secondary text-sm"
        >
          ⌫
        </button>
      </div>
      <CopyButton text={res.value !== null ? String(res.value) : ""} />
    </div>
  );
}

export function RandomPickerTool() {
  const [raw, setRaw] = useState("Aarav\nDiya\nKabir\nMeera\nRohan\nSana\nVihaan");
  const [picked, setPicked] = useState<string | null>(null);
  const [used, setUsed] = useState<string[]>([]);

  const all = raw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const remaining = all.filter((n) => !used.includes(n));

  const pickOne = () => {
    const pool = remaining.length > 0 ? remaining : all;
    if (pool.length === 0) return;
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    const chosen = pool[(buf[0] ?? 0) % pool.length]!;
    setPicked(chosen);
    setUsed((prev) => (remaining.length > 0 ? [...prev, chosen] : [chosen]));
  };

  return (
    <div className="space-y-5">
      <div>
        <label className="gk-label" htmlFor="rp-names">
          Student / Participant Names (one per line)
        </label>
        <textarea
          id="rp-names"
          rows={7}
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value);
            setUsed([]);
          }}
          className="w-full text-sm"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={pickOne} className="gk-btn-primary">
          Pick Random Student
        </button>
        <ResetButton
          onClick={() => {
            setPicked(null);
            setUsed([]);
          }}
          label="Reset Pool"
        />
      </div>
      {picked && (
        <ResultStat
          label={`Selected (${remaining.length} left without repeat)`}
          value={picked}
          highlight
        />
      )}
    </div>
  );
}

export function MultiplicationTablesTool() {
  const [num, setNum] = useState(12);
  const [limit, setLimit] = useState(12);
  const n = Math.max(1, Math.min(1000, Math.trunc(num)));
  const lim = Math.max(1, Math.min(100, Math.trunc(limit)));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 max-w-md no-print">
        <div>
          <label className="gk-label" htmlFor="mt-num">
            Number
          </label>
          <input
            id="mt-num"
            type="number"
            inputMode="decimal"
            value={num}
            onChange={(e) => setNum(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="mt-lim">
            Up to
          </label>
          <input
            id="mt-lim"
            type="number"
            inputMode="decimal"
            min={1}
            max={100}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
        {Array.from({ length: lim }, (_, i) => i + 1).map((i) => (
          <div
            key={i}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 font-mono text-base font-bold"
          >
            {n} × {i} = {n * i}
          </div>
        ))}
      </div>
      <PrintButton />
    </div>
  );
}

export function TimetableBuilderTool({ mode = "study" }: { mode?: string }) {
  const key = `gk_timetable_${mode}_v1`;
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const slots = ["Slot 1", "Slot 2", "Slot 3", "Slot 4", "Slot 5"];
  const [grid, setGrid] = useState<Record<string, string>>({});

  useEffect(() => {
    const load = () => setGrid(readLocalJSON<Record<string, string>>(key, {}));
    load();
    window.addEventListener(STORAGE_SYNC_EVENT, load);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, load);
  }, [key]);

  const setCell = (k: string, v: string) => {
    const next = { ...grid, [k]: v };
    setGrid(next);
    writeLocalJSON(key, next);
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface-muted)]">
            <tr>
              <th className="px-3 py-2 text-left">Period / Time</th>
              {days.map((d) => (
                <th key={d} className="px-2 py-2 text-left">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {slots.map((slot) => (
              <tr key={slot}>
                <td className="p-2 font-semibold">{slot}</td>
                {days.map((d) => (
                  <td key={d} className="p-1">
                    <input
                      type="text"
                      value={grid[`${slot}-${d}`] ?? ""}
                      onChange={(e) => setCell(`${slot}-${d}`, e.target.value)}
                      placeholder={mode === "study" ? "Topic" : "Subject"}
                      className="w-full min-w-[110px] min-h-[38px] text-xs"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="no-print flex flex-wrap gap-2">
        <PrintButton />
        <ResetButton
          onClick={() => {
            setGrid({});
            writeLocalJSON(key, {});
          }}
          label="Clear Timetable"
        />
      </div>
    </div>
  );
}
