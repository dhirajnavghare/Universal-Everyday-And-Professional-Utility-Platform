"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { calculateAge } from "@/lib/engines/everyday";
import {
  calculateBmi,
  calculateCalories,
  calculateWaterIntake,
} from "@/lib/engines/text-lifestyle";
import { STORAGE_SYNC_EVENT, readLocalJSON, writeLocalJSON } from "@/lib/utils/storage";
import { parseNum } from "@/lib/utils/format";
import { CopyButton, PrintButton, ResetButton, ResultStat } from "@/components/tools/ActionButtons";

export function BirthdayCalculatorTool() {
  const [dob, setDob] = useState("1992-05-20");
  const res = useMemo(() => calculateAge(dob), [dob]);

  return (
    <div className="space-y-6">
      <div className="max-w-xs">
        <label className="gk-label" htmlFor="bday-dob">
          Date of Birth
        </label>
        <input
          id="bday-dob"
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          className="w-full"
        />
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ResultStat
            label="Days Until Next Birthday"
            value={`${res.nextBirthdayDays} days`}
            sub={res.nextBirthdayDate}
            highlight
          />
          <ResultStat label="Turning Age" value={`${res.years + 1} years`} />
          <ResultStat label="Day You Were Born" value={res.weekdayBorn} />
          <ResultStat label="Total Days Celebrated" value={res.totalDays.toLocaleString("en-IN")} />
        </div>
      )}
    </div>
  );
}

export function BmiCalculatorTool() {
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("172");
  const res = useMemo(() => calculateBmi(parseNum(weight), parseNum(height)), [weight, height]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 max-w-lg">
        <div>
          <label className="gk-label" htmlFor="bmi-weight">
            Weight (kg)
          </label>
          <input
            id="bmi-weight"
            type="number"
            inputMode="decimal"
            min="1"
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="bmi-height">
            Height (cm)
          </label>
          <input
            id="bmi-height"
            type="number"
            inputMode="decimal"
            min="30"
            step="0.1"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className="w-full"
          />
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultStat label="BMI" value={String(res.bmi)} highlight />
          <ResultStat label="Reference Range Label" value={res.category} />
          <ResultStat
            label="Reference Weight Range"
            value={`${res.healthyMinKg}–${res.healthyMaxKg} kg`}
            sub="BMI 18.5 to 24.9"
          />
        </div>
      )}
    </div>
  );
}

export function CalorieCalculatorTool() {
  const [age, setAge] = useState("30");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("172");
  const [activity, setActivity] = useState("1.55");

  const res = useMemo(
    () =>
      calculateCalories(parseNum(age), sex, parseNum(weight), parseNum(height), parseNum(activity)),
    [age, sex, weight, height, activity]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="gk-label" htmlFor="cal-age">
            Age
          </label>
          <input
            id="cal-age"
            type="number"
            inputMode="decimal"
            min="15"
            max="100"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="cal-sex">
            Sex (formula input)
          </label>
          <select
            id="cal-sex"
            value={sex}
            onChange={(e) => setSex(e.target.value as "male" | "female")}
            className="w-full"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div>
          <label className="gk-label" htmlFor="cal-wt">
            Weight (kg)
          </label>
          <input
            id="cal-wt"
            type="number"
            inputMode="decimal"
            min="20"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="cal-ht">
            Height (cm)
          </label>
          <input
            id="cal-ht"
            type="number"
            inputMode="decimal"
            min="100"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="cal-act">
            Activity
          </label>
          <select
            id="cal-act"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            className="w-full"
          >
            <option value="1.2">Sedentary</option>
            <option value="1.375">Light (1–3 days/wk)</option>
            <option value="1.55">Moderate (3–5 days/wk)</option>
            <option value="1.725">Active (6–7 days/wk)</option>
            <option value="1.9">Very Active</option>
          </select>
        </div>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ResultStat
            label="Maintenance Estimate"
            value={`${res.maintenance} kcal/day`}
            highlight
          />
          <ResultStat label="Basal Metabolic Rate" value={`${res.bmr} kcal/day`} />
          <ResultStat label="Gradual Deficit (−250)" value={`${res.mildLoss} kcal/day`} />
          <ResultStat label="Gradual Surplus (+250)" value={`${res.mildGain} kcal/day`} />
        </div>
      )}
    </div>
  );
}

export function WaterIntakeTool() {
  const [weight, setWeight] = useState("70");
  const [exercise, setExercise] = useState("30");
  const [warm, setWarm] = useState(false);
  const res = useMemo(
    () => calculateWaterIntake(parseNum(weight), parseNum(exercise), warm),
    [weight, exercise, warm]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3 items-end">
        <div>
          <label className="gk-label" htmlFor="wat-wt">
            Weight (kg)
          </label>
          <input
            id="wat-wt"
            type="number"
            inputMode="decimal"
            min="10"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="wat-ex">
            Exercise (min/day)
          </label>
          <input
            id="wat-ex"
            type="number"
            inputMode="decimal"
            min="0"
            value={exercise}
            onChange={(e) => setExercise(e.target.value)}
            className="w-full"
          />
        </div>
        <label className="flex items-center gap-2 text-sm pb-3 cursor-pointer">
          <input type="checkbox" checked={warm} onChange={(e) => setWarm(e.target.checked)} />
          Hot / humid climate
        </label>
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-2">
          <ResultStat label="Approximate Daily Fluids" value={`${res.litres} litres`} highlight />
          <ResultStat label="Equivalent 250 mL Glasses" value={`~${res.glasses250ml} glasses`} />
        </div>
      )}
    </div>
  );
}

const CHECKLIST_PRESETS: Record<string, string[]> = {
  packing: [
    "ID / Passport & Tickets",
    "Phone & Charger / Power bank",
    "Medications & First-aid basics",
    "Daily clothing & Weather layer",
    "Toiletries & Towel",
    "Reusable water bottle",
    "Cash & Cards",
  ],
  shopping: [
    "Milk & Dairy",
    "Fresh Vegetables & Fruits",
    "Rice / Flour / Pulses",
    "Cooking Oil & Spices",
    "Tea / Coffee",
    "Household Cleaning Items",
    "Personal Care",
  ],
  maintenance: [
    "Test smoke & gas detectors",
    "Clean AC / air purifier filters",
    "Check plumbing for small leaks",
    "Inspect electrical cords & breakers",
    "Restock first-aid kit",
    "Check vehicle tyre pressure",
  ],
  goals: [
    "Define 1 primary goal for this quarter",
    "Break into weekly milestones",
    "Schedule first 30-minute session",
    "Review progress every Sunday",
  ],
  assignments: [
    "Math Problem Set — Due Friday",
    "Science Lab Report — Due Next Tuesday",
    "History Reading Chapter 4",
  ],
  event: [
    "Finalize guest list",
    "Book venue / confirm space",
    "Send invitations",
    "Confirm food & supplies",
    "Prepare playlist & schedule",
  ],
};

export function ChecklistPlannerTool({ preset = "shopping" }: { preset?: string }) {
  const key = `gk_checklist_${preset}_v1`;
  const [items, setItems] = useState<Array<{ id: number; text: string; done: boolean }>>(
    (CHECKLIST_PRESETS[preset] ?? CHECKLIST_PRESETS.shopping!).map((text, i) => ({
      id: i + 1,
      text,
      done: false,
    }))
  );
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const load = () => {
      const saved = readLocalJSON<typeof items | null>(key, null);
      if (saved && Array.isArray(saved) && saved.length > 0) setItems(saved);
    };
    load();
    window.addEventListener(STORAGE_SYNC_EVENT, load);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, load);
  }, [key]);

  const save = (next: typeof items) => {
    setItems(next);
    writeLocalJSON(key, next);
  };

  const doneCount = items.filter((i) => i.done).length;

  return (
    <div className="space-y-4">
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
              (CHECKLIST_PRESETS[preset] ?? []).map((t, i) => ({ id: i + 1, text: t, done: false }))
            )
          }
          label="Reset Defaults"
        />
      </div>
    </div>
  );
}

export function HabitTrackerTool() {
  const key = "gk_habits_v1";
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const [habits, setHabits] = useState<Array<{ id: number; name: string; checks: boolean[] }>>([
    { id: 1, name: "30-minute walk", checks: [false, false, false, false, false, false, false] },
    { id: 2, name: "Read 15 pages", checks: [false, false, false, false, false, false, false] },
    {
      id: 3,
      name: "Drink enough water",
      checks: [false, false, false, false, false, false, false],
    },
  ]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const load = () => {
      const saved = readLocalJSON<typeof habits | null>(key, null);
      if (saved && Array.isArray(saved)) setHabits(saved);
    };
    load();
    window.addEventListener(STORAGE_SYNC_EVENT, load);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, load);
  }, []);

  const save = (next: typeof habits) => {
    setHabits(next);
    writeLocalJSON(key, next);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a daily habit…"
          aria-label="New daily habit"
          className="min-w-0 flex-1 w-full"
        />
        <button
          type="button"
          onClick={() => {
            if (!draft.trim()) return;
            save([...habits, { id: Date.now(), name: draft.trim(), checks: Array(7).fill(false) }]);
            setDraft("");
          }}
          className="gk-btn-primary shrink-0"
        >
          <Plus className="h-4 w-4" /> Add Habit
        </button>
      </div>
      <div
        role="region"
        aria-label="Weekly habit tracker"
        tabIndex={0}
        className="overflow-x-auto rounded-xl border border-[var(--border)]"
      >
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface-muted)]">
            <tr>
              <th className="px-3 py-2 text-left">Habit</th>
              {days.map((d) => (
                <th key={d} className="px-2 py-2 text-center">
                  {d}
                </th>
              ))}
              <th className="px-2 py-2 text-center">Total</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {habits.map((h) => (
              <tr key={h.id}>
                <td className="px-3 py-2.5 font-medium">{h.name}</td>
                {h.checks.map((c, di) => (
                  <td key={di} className="px-2 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={c}
                      onChange={() =>
                        save(
                          habits.map((x) =>
                            x.id === h.id
                              ? { ...x, checks: x.checks.map((v, i) => (i === di ? !v : v)) }
                              : x
                          )
                        )
                      }
                      className="h-5 w-5 cursor-pointer"
                      aria-label={`${h.name} on ${days[di]}`}
                    />
                  </td>
                ))}
                <td className="px-2 py-2 text-center font-bold">
                  {h.checks.filter(Boolean).length}/7
                </td>
                <td className="px-2 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => save(habits.filter((x) => x.id !== h.id))}
                    className="text-[var(--fg-subtle)] hover:text-red-700 cursor-pointer"
                    aria-label="Remove habit"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
