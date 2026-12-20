"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, Plus, Trash2 } from "lucide-react";
import { addWorkingDays } from "@/lib/engines/productivity";
import { STORAGE_SYNC_EVENT, readLocalJSON, writeLocalJSON } from "@/lib/utils/storage";
import { downloadTextFile, localTodayISO, parseNum } from "@/lib/utils/format";
import {
  CopyButton,
  DownloadButton,
  PrintButton,
  ResetButton,
  ResultStat,
} from "@/components/tools/ActionButtons";

export function MeetingTimezoneTool() {
  const [baseHour, setBaseHour] = useState(14);
  const zones = [
    { city: "India (IST)", tz: "Asia/Kolkata" },
    { city: "London (UK)", tz: "Europe/London" },
    { city: "New York (US East)", tz: "America/New_York" },
    { city: "San Francisco (US West)", tz: "America/Los_Angeles" },
    { city: "Singapore (SGT)", tz: "Asia/Singapore" },
    { city: "Sydney (AU)", tz: "Australia/Sydney" },
  ];

  const utcRef = useMemo(() => {
    const d = new Date();
    d.setUTCHours(baseHour, 0, 0, 0);
    return d;
  }, [baseHour]);

  return (
    <div className="space-y-5">
      <div>
        <label className="gk-label" htmlFor="mtz-hr">
          Reference Hour in UTC: {String(baseHour).padStart(2, "0")}:00 UTC
        </label>
        <input
          id="mtz-hr"
          type="range"
          min={0}
          max={23}
          value={baseHour}
          onChange={(e) => setBaseHour(Number(e.target.value))}
          className="w-full"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {zones.map((z) => {
          const hourLocal = Number(
            new Intl.DateTimeFormat("en-GB", {
              timeZone: z.tz,
              hour: "2-digit",
              hour12: false,
            }).format(utcRef)
          );
          const formatted = new Intl.DateTimeFormat("en-GB", {
            timeZone: z.tz,
            weekday: "short",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }).format(utcRef);
          const isWork = hourLocal >= 9 && hourLocal < 18;
          return (
            <div
              key={z.tz}
              className={`rounded-xl border p-4 ${isWork ? "border-emerald-300 bg-emerald-50" : "border-[var(--border)] bg-[var(--surface-muted)]"}`}
            >
              <p className="text-xs font-semibold uppercase text-[var(--fg-subtle)]">{z.city}</p>
              <p className="mt-1 font-mono text-xl font-extrabold text-[var(--fg)]">{formatted}</p>
              <p
                className={`mt-1 text-xs font-semibold ${isWork ? "text-emerald-800" : "text-[var(--fg-subtle)]"}`}
              >
                {isWork ? "Working hours (9–6)" : "Outside 9–6"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProjectDurationTool() {
  const [startDate, setStartDate] = useState(localTodayISO);
  const [bufferPct, setBufferPct] = useState("15");
  const [tasks, setTasks] = useState([
    { name: "Discovery & Requirements", days: "4" },
    { name: "Design & Prototyping", days: "6" },
    { name: "Development", days: "12" },
    { name: "Testing & Launch", days: "4" },
  ]);

  const rawDays = tasks.reduce((s, t) => s + parseNum(t.days), 0);
  const bufferedDays = Math.ceil(rawDays * (1 + parseNum(bufferPct) / 100));
  const endDate = addWorkingDays(startDate, bufferedDays, [0, 6]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="pd-start">
            Project Start Date
          </label>
          <input
            id="pd-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="pd-buf">
            Risk Buffer (%)
          </label>
          <input
            id="pd-buf"
            type="number"
            inputMode="decimal"
            min="0"
            value={bufferPct}
            onChange={(e) => setBufferPct(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      <div className="space-y-2">
        {tasks.map((t, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[2fr_1fr_auto] items-center">
            <input
              type="text"
              aria-label={`Phase ${i + 1} name`}
              value={t.name}
              onChange={(e) =>
                setTasks(tasks.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))
              }
            />
            <input
              type="number"
              inputMode="decimal"
              aria-label={`Phase ${i + 1} working days`}
              min="0"
              value={t.days}
              onChange={(e) =>
                setTasks(tasks.map((x, idx) => (idx === i ? { ...x, days: e.target.value } : x)))
              }
              placeholder="Working days"
            />
            <button
              type="button"
              onClick={() => setTasks(tasks.filter((_, idx) => idx !== i))}
              className="gk-btn-secondary px-2.5"
              aria-label="Remove"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setTasks([...tasks, { name: "New Phase", days: "3" }])}
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Phase
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <ResultStat label="Base Effort" value={`${rawDays} workdays`} />
        <ResultStat label="With Buffer" value={`${bufferedDays} workdays`} />
        <ResultStat label="Projected End Date" value={endDate ?? "—"} highlight />
      </div>
    </div>
  );
}

export function PriorityMatrixTool() {
  const key = "gk_eisenhower_v1";
  const [tasks, setTasks] = useState<
    Array<{ id: number; text: string; q: "q1" | "q2" | "q3" | "q4" }>
  >([
    { id: 1, text: "Submit project report due today", q: "q1" },
    { id: 2, text: "Plan next quarter goals", q: "q2" },
  ]);
  const [draft, setDraft] = useState("");
  const [quad, setQuad] = useState<"q1" | "q2" | "q3" | "q4">("q1");

  useEffect(() => {
    const load = () => {
      const saved = readLocalJSON<typeof tasks | null>(key, null);
      if (saved && Array.isArray(saved)) setTasks(saved);
    };
    load();
    window.addEventListener(STORAGE_SYNC_EVENT, load);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, load);
  }, []);

  const save = (next: typeof tasks) => {
    setTasks(next);
    writeLocalJSON(key, next);
  };

  const quadrants: Array<{
    id: "q1" | "q2" | "q3" | "q4";
    title: string;
    sub: string;
    cls: string;
  }> = [
    { id: "q1", title: "Do First", sub: "Urgent & Important", cls: "border-red-200 bg-red-50/50" },
    {
      id: "q2",
      title: "Schedule",
      sub: "Important, Not Urgent",
      cls: "border-blue-200 bg-blue-50/50",
    },
    {
      id: "q3",
      title: "Delegate",
      sub: "Urgent, Not Important",
      cls: "border-amber-200 bg-amber-50/50",
    },
    { id: "q4", title: "Eliminate / Later", sub: "Neither", cls: "border-slate-200 bg-slate-50" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          aria-label="New task"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a task…"
          className="flex-1 min-w-[200px]"
        />
        <select
          aria-label="Priority quadrant"
          value={quad}
          onChange={(e) => setQuad(e.target.value as "q1" | "q2" | "q3" | "q4")}
        >
          {quadrants.map((q) => (
            <option key={q.id} value={q.id}>
              {q.title} ({q.sub})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            if (!draft.trim()) return;
            save([...tasks, { id: Date.now(), text: draft.trim(), q: quad }]);
            setDraft("");
          }}
          className="gk-btn-primary"
        >
          Add Task
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {quadrants.map((q) => (
          <div key={q.id} className={`rounded-xl border p-4 min-h-[160px] ${q.cls}`}>
            <h3 className="font-bold text-[var(--fg)]">{q.title}</h3>
            <p className="text-xs text-[var(--fg-muted)] mb-3">{q.sub}</p>
            <ul className="space-y-2">
              {tasks
                .filter((t) => t.q === q.id)
                .map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm border border-[var(--border)]"
                  >
                    <span>{t.text}</span>
                    <button
                      type="button"
                      onClick={() => save(tasks.filter((x) => x.id !== t.id))}
                      aria-label="Delete task"
                      className="text-[var(--fg-subtle)] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PomodoroTimerTool() {
  const [focusMin, setFocusMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [phase, setPhase] = useState<"focus" | "break">("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s > 1) return s - 1;
        if (phase === "focus") {
          setCompleted((c) => c + 1);
          setPhase("break");
          return breakMin * 60;
        }
        setPhase("focus");
        return focusMin * 60;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, phase, focusMin, breakMin]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="space-y-6 text-center">
      <div className="grid gap-4 sm:grid-cols-2 max-w-md mx-auto text-left">
        <div>
          <label className="gk-label" htmlFor="pom-focus">
            Focus (min)
          </label>
          <input
            id="pom-focus"
            type="number"
            inputMode="decimal"
            min={1}
            max={120}
            value={focusMin}
            onChange={(e) => {
              const v = Number(e.target.value);
              setFocusMin(v);
              if (!running && phase === "focus") setSecondsLeft(v * 60);
            }}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="pom-break">
            Break (min)
          </label>
          <input
            id="pom-break"
            type="number"
            inputMode="decimal"
            min={1}
            max={60}
            value={breakMin}
            onChange={(e) => {
              const v = Number(e.target.value);
              setBreakMin(v);
              if (!running && phase === "break") setSecondsLeft(v * 60);
            }}
            className="w-full"
          />
        </div>
      </div>
      <div
        className={`rounded-2xl border py-10 ${phase === "focus" ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-emerald-300 bg-emerald-50"}`}
      >
        <p className="text-sm font-bold uppercase tracking-wide">
          {phase === "focus" ? "Focus Session" : "Short Break"}
        </p>
        <p className="mt-2 font-mono text-6xl font-extrabold tabular-nums">
          {mm}:{ss}
        </p>
        <p className="mt-2 text-xs text-[var(--fg-muted)]">Completed focus sessions: {completed}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => setRunning((r) => !r)} className="gk-btn-primary">
          {running ? (
            <>
              <Pause className="h-4 w-4" /> Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> Start
            </>
          )}
        </button>
        <ResetButton
          onClick={() => {
            setRunning(false);
            setPhase("focus");
            setSecondsLeft(focusMin * 60);
          }}
        />
      </div>
    </div>
  );
}

export function PlannerTool({ plannerType = "daily" }: { plannerType?: string }) {
  const key = `gk_planner_${plannerType}_v1`;
  const sections =
    plannerType === "weekly"
      ? ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
      : plannerType === "monthly"
        ? [
            "Week 1 Goals",
            "Week 2 Goals",
            "Week 3 Goals",
            "Week 4 Goals",
            "Key Dates & Deadlines",
            "Notes",
          ]
        : plannerType === "academic"
          ? ["Semester Objectives", "Upcoming Exams", "Major Assignments", "Study Habits & Notes"]
          : plannerType === "trip"
            ? [
                "Day 1 — Arrival & Stay",
                "Day 2 — Sightseeing",
                "Day 3 — Activities",
                "Transport & Bookings",
                "Emergency Notes",
              ]
            : [
                "Top 3 Priorities",
                "Morning Block",
                "Afternoon Block",
                "Evening Block",
                "Notes & Reflection",
              ];

  const [data, setData] = useState<Record<string, string>>({});
  useEffect(() => {
    const load = () => setData(readLocalJSON<Record<string, string>>(key, {}));
    load();
    window.addEventListener(STORAGE_SYNC_EVENT, load);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, load);
  }, [key]);

  const update = (sec: string, val: string) => {
    const next = { ...data, [sec]: val };
    setData(next);
    writeLocalJSON(key, next);
  };

  const fullText = sections.map((s) => `## ${s}\n${data[s] ?? ""}`).join("\n\n");

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((sec, si) => (
          <div key={sec}>
            <label className="gk-label" htmlFor={`plan-sec-${si}`}>
              {sec}
            </label>
            <textarea
              id={`plan-sec-${si}`}
              rows={4}
              value={data[sec] ?? ""}
              onChange={(e) => update(sec, e.target.value)}
              className="w-full text-sm"
              placeholder={`Write ${sec.toLowerCase()}…`}
            />
          </div>
        ))}
      </div>
      <div className="no-print flex flex-wrap gap-2">
        <CopyButton text={fullText} label="Copy Plan" />
        <DownloadButton
          label="Download .txt"
          onClick={() => downloadTextFile(`${plannerType}-planner.txt`, fullText)}
        />
        <PrintButton />
        <ResetButton
          onClick={() => {
            setData({});
            writeLocalJSON(key, {});
          }}
          label="Clear All"
        />
      </div>
    </div>
  );
}

export function TimelineGeneratorTool({ preset = "work" }: { preset?: string }) {
  const [title, setTitle] = useState(
    preset === "client" ? "Client Website Redesign" : "Quarterly Initiative"
  );
  const [items, setItems] = useState([
    { phase: "Kickoff & Scope", owner: "Lead", start: "2026-01-05", end: "2026-01-12" },
    { phase: "Execution", owner: "Team", start: "2026-01-13", end: "2026-02-10" },
    { phase: "Review & Sign-off", owner: "Stakeholder", start: "2026-02-11", end: "2026-02-20" },
  ]);

  return (
    <div className="space-y-5">
      <div>
        <label className="gk-label" htmlFor="tl-title">
          Timeline Title
        </label>
        <input
          id="tl-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full"
        />
      </div>
      <div className="space-y-2 no-print">
        {items.map((it, i) => (
          <div
            key={i}
            className="grid gap-2 sm:grid-cols-[1.5fr_1fr_1fr_1fr_auto] items-end rounded-xl border border-[var(--border)] p-3"
          >
            <input
              type="text"
              aria-label={`Milestone ${i + 1} name`}
              value={it.phase}
              onChange={(e) =>
                setItems(items.map((x, idx) => (idx === i ? { ...x, phase: e.target.value } : x)))
              }
              placeholder="Milestone"
            />
            <input
              type="text"
              aria-label={`Milestone ${i + 1} owner`}
              value={it.owner}
              onChange={(e) =>
                setItems(items.map((x, idx) => (idx === i ? { ...x, owner: e.target.value } : x)))
              }
              placeholder="Owner"
            />
            <input
              type="date"
              aria-label={`Milestone ${i + 1} start date`}
              value={it.start}
              onChange={(e) =>
                setItems(items.map((x, idx) => (idx === i ? { ...x, start: e.target.value } : x)))
              }
            />
            <input
              type="date"
              aria-label={`Milestone ${i + 1} end date`}
              value={it.end}
              onChange={(e) =>
                setItems(items.map((x, idx) => (idx === i ? { ...x, end: e.target.value } : x)))
              }
            />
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
            setItems([...items, { phase: "New Milestone", owner: "", start: "", end: "" }])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Milestone
        </button>
      </div>
      <div className="rounded-xl border border-[var(--border)] p-5">
        <h2 className="text-lg font-extrabold mb-4">{title}</h2>
        <ol className="space-y-3 border-l-2 border-[var(--accent)] pl-5">
          {items.map((it, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-[var(--accent)]" />
              <p className="font-bold text-[var(--fg)]">{it.phase}</p>
              <p className="text-xs text-[var(--fg-muted)]">
                {it.start} → {it.end} · Owner: {it.owner || "TBD"}
              </p>
            </li>
          ))}
        </ol>
      </div>
      <PrintButton />
    </div>
  );
}

export function ShiftPlannerTool() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const shifts = ["Off", "Morning", "Afternoon", "Night"];
  const [staff, setStaff] = useState([
    {
      name: "Team Member 1",
      schedule: ["Morning", "Morning", "Morning", "Morning", "Morning", "Off", "Off"],
    },
    {
      name: "Team Member 2",
      schedule: ["Afternoon", "Afternoon", "Afternoon", "Afternoon", "Off", "Morning", "Off"],
    },
  ]);

  const exportCsv = () => {
    const csv = [
      ["Name", ...days].join(","),
      ...staff.map((s) => [s.name, ...s.schedule].join(",")),
    ].join("\n");
    downloadTextFile("shift-schedule.csv", csv, "text/csv");
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface-muted)]">
            <tr>
              <th className="px-3 py-2 text-left">Staff</th>
              {days.map((d) => (
                <th key={d} className="px-2 py-2 text-center">
                  {d}
                </th>
              ))}
              <th className="no-print px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {staff.map((s, si) => (
              <tr key={si}>
                <td className="p-2">
                  <input
                    type="text"
                    aria-label={`Staff member ${si + 1} name`}
                    value={s.name}
                    onChange={(e) =>
                      setStaff(
                        staff.map((x, idx) => (idx === si ? { ...x, name: e.target.value } : x))
                      )
                    }
                    className="min-w-[140px] min-h-[38px]"
                  />
                </td>
                {s.schedule.map((val, di) => (
                  <td key={di} className="p-1">
                    <select
                      aria-label={`${s.name} ${days[di]} shift`}
                      value={val}
                      onChange={(e) =>
                        setStaff(
                          staff.map((x, idx) =>
                            idx === si
                              ? {
                                  ...x,
                                  schedule: x.schedule.map((sv, dIdx) =>
                                    dIdx === di ? e.target.value : sv
                                  ),
                                }
                              : x
                          )
                        )
                      }
                      className="min-h-[38px] text-xs px-2"
                    >
                      {shifts.map((sh) => (
                        <option key={sh}>{sh}</option>
                      ))}
                    </select>
                  </td>
                ))}
                <td className="no-print p-2">
                  <button
                    type="button"
                    onClick={() => setStaff(staff.filter((_, idx) => idx !== si))}
                    aria-label="Remove staff"
                    className="text-[var(--fg-subtle)] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="no-print flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            setStaff([
              ...staff,
              { name: `Member ${staff.length + 1}`, schedule: Array(7).fill("Morning") },
            ])
          }
          className="gk-btn-secondary"
        >
          <Plus className="h-4 w-4" /> Add Staff
        </button>
        <DownloadButton label="Export CSV" onClick={exportCsv} />
        <PrintButton />
      </div>
    </div>
  );
}
