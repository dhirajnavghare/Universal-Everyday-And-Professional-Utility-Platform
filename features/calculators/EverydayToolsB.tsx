"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftRight, Pause, Play, Plus, Trash2 } from "lucide-react";
import {
  UNIT_DEFINITIONS,
  convertUnit,
  fromRoman,
  numberToWords,
  toRoman,
  type UnitCategory,
} from "@/lib/engines/everyday";
import { formatNumber, parseNum } from "@/lib/utils/format";
import { useUserPreferences } from "@/lib/utils/usePreferences";
import { CopyButton, ResetButton, ResultStat } from "@/components/tools/ActionButtons";

export function UnitConverterTool({
  unitCategory = "length",
  defaultFrom = "km",
  defaultTo = "mi",
  showTabs = false,
}: {
  unitCategory?: string;
  defaultFrom?: string;
  defaultTo?: string;
  showTabs?: boolean;
}) {
  const prefs = useUserPreferences();
  const [selectedCat, setSelectedCat] = useState<UnitCategory>(
    (unitCategory in UNIT_DEFINITIONS ? unitCategory : "length") as UnitCategory
  );
  const cat = showTabs
    ? selectedCat
    : ((unitCategory in UNIT_DEFINITIONS ? unitCategory : "length") as UnitCategory);
  const units = UNIT_DEFINITIONS[cat];
  const [value, setValue] = useState("1");
  const [overrideFrom, setOverrideFrom] = useState<string | null>(null);
  const [overrideTo, setOverrideTo] = useState<string | null>(null);

  const prefFrom =
    cat === "temperature" && prefs.temperatureUnit === "F"
      ? "f"
      : cat === "length" && prefs.measurementSystem === "imperial"
        ? "mi"
        : cat === "weight" && prefs.measurementSystem === "imperial"
          ? "lb"
          : showTabs
            ? units[0]?.id || ""
            : defaultFrom || units[0]?.id || "";
  const prefTo =
    cat === "temperature" && prefs.temperatureUnit === "F"
      ? "c"
      : cat === "length" && prefs.measurementSystem === "imperial"
        ? "km"
        : cat === "weight" && prefs.measurementSystem === "imperial"
          ? "kg"
          : showTabs
            ? units[1]?.id || units[0]?.id || ""
            : defaultTo || units[1]?.id || "";

  const fromId = overrideFrom && units.some((u) => u.id === overrideFrom) ? overrideFrom : prefFrom;
  const toId = overrideTo && units.some((u) => u.id === overrideTo) ? overrideTo : prefTo;
  const setFromId = (id: string) => setOverrideFrom(id);
  const setToId = (id: string) => setOverrideTo(id);

  const result = useMemo(
    () => convertUnit(cat, parseNum(value), fromId, toId),
    [cat, value, fromId, toId]
  );

  const tableRows = useMemo(() => {
    const v = parseNum(value);
    return units.map((u) => ({
      label: u.label,
      val: convertUnit(cat, v, fromId, u.id),
      id: u.id,
    }));
  }, [cat, value, fromId, units]);

  const toLabel = units.find((u) => u.id === toId)?.label ?? toId;

  return (
    <div className="space-y-6">
      {showTabs && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Unit categories">
          {(
            [
              ["length", "Length"],
              ["weight", "Weight"],
              ["temperature", "Temperature"],
              ["volume", "Volume"],
              ["speed", "Speed"],
              ["storage", "Digital Storage"],
              ["cooking", "Cooking"],
            ] as Array<[UnitCategory, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={cat === id}
              onClick={() => {
                setSelectedCat(id);
                setOverrideFrom(null);
                setOverrideTo(null);
              }}
              className={
                cat === id
                  ? "gk-btn-primary min-h-[36px] text-xs px-3"
                  : "gk-btn-secondary min-h-[36px] text-xs px-3"
              }
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto_1fr] items-end">
        <div>
          <label className="gk-label" htmlFor="uc-val">
            Value
          </label>
          <input
            id="uc-val"
            type="number"
            inputMode="decimal"
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="uc-from">
            From
          </label>
          <select
            id="uc-from"
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="w-full"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => {
            const tmp = fromId;
            setFromId(toId);
            setToId(tmp);
          }}
          className="gk-btn-secondary px-3"
          aria-label="Swap units"
          title="Swap units"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>
        <div>
          <label className="gk-label" htmlFor="uc-to">
            To
          </label>
          <select
            id="uc-to"
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="w-full"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ResultStat
        label={`Converted Result (${toLabel})`}
        value={result !== null ? String(result) : "—"}
        highlight
      />

      <div className="flex flex-wrap gap-2">
        <CopyButton text={result !== null ? `${result}` : ""} />
        <ResetButton onClick={() => setValue("1")} />
      </div>

      <div
        role="region"
        aria-label="Unit conversion results table"
        tabIndex={0}
        className="overflow-x-auto rounded-xl border border-[var(--border)]"
      >
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface-muted)] text-left text-xs uppercase text-[var(--fg-subtle)]">
            <tr>
              <th className="px-4 py-2.5">Unit</th>
              <th className="px-4 py-2.5 text-right">Equivalent Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {tableRows.map((row) => (
              <tr
                key={row.id}
                className={row.id === toId ? "bg-[var(--accent-soft)]/50 font-semibold" : ""}
              >
                <td className="px-4 py-2">{row.label}</td>
                <td className="px-4 py-2 text-right font-mono">{row.val ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function UnitPriceComparisonTool() {
  const [items, setItems] = useState([
    { name: "Pack A (500g)", price: "120", qty: "500" },
    { name: "Pack B (1kg)", price: "210", qty: "1000" },
  ]);

  const evaluated = items.map((item, idx) => {
    const p = parseNum(item.price);
    const q = parseNum(item.qty);
    const unitPrice = q > 0 ? p / q : Infinity;
    return { ...item, idx, unitPrice };
  });
  const best = Math.min(...evaluated.map((e) => e.unitPrice));

  return (
    <div className="space-y-4">
      {items.map((item, i) => {
        const isBest = evaluated[i]?.unitPrice === best && Number.isFinite(best);
        return (
          <div
            key={i}
            className={`grid gap-3 rounded-xl border p-4 sm:grid-cols-[1.5fr_1fr_1fr_1fr_auto] items-end ${isBest ? "border-emerald-400 bg-emerald-50/50" : "border-[var(--border)]"}`}
          >
            <div>
              <label className="gk-label" htmlFor={`up-name-${i}`}>
                Item Label
              </label>
              <input
                id={`up-name-${i}`}
                type="text"
                value={item.name}
                onChange={(e) =>
                  setItems(items.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label" htmlFor={`up-price-${i}`}>
                Price
              </label>
              <input
                id={`up-price-${i}`}
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={item.price}
                onChange={(e) =>
                  setItems(items.map((x, idx) => (idx === i ? { ...x, price: e.target.value } : x)))
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label" htmlFor={`up-qty-${i}`}>
                Quantity (g/mL/pcs)
              </label>
              <input
                id={`up-qty-${i}`}
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={item.qty}
                onChange={(e) =>
                  setItems(items.map((x, idx) => (idx === i ? { ...x, qty: e.target.value } : x)))
                }
                className="w-full"
              />
            </div>
            <div className="text-sm">
              <p className="text-xs font-semibold uppercase text-[var(--fg-subtle)]">
                Per 1 unit / Per 100
              </p>
              <p className="font-bold text-[var(--fg)]">
                {Number.isFinite(evaluated[i]?.unitPrice)
                  ? `${formatNumber(evaluated[i]!.unitPrice, 4)} / ${formatNumber(evaluated[i]!.unitPrice * 100, 2)}`
                  : "—"}
              </p>
              {isBest && <span className="text-xs font-bold text-emerald-700">Best value</span>}
            </div>
            <button
              type="button"
              disabled={items.length <= 2}
              onClick={() => setItems(items.filter((_, idx) => idx !== i))}
              className="gk-btn-secondary px-3"
              aria-label="Remove item"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      })}
      <button
        type="button"
        onClick={() =>
          setItems([...items, { name: `Option ${items.length + 1}`, price: "", qty: "" }])
        }
        className="gk-btn-secondary"
      >
        <Plus className="h-4 w-4" /> Add product
      </button>
    </div>
  );
}

export function NumberToWordsTool() {
  const [input, setInput] = useState("1254300.50");
  const [system, setSystem] = useState<"indian" | "international">("indian");
  const words = useMemo(() => numberToWords(parseNum(input), system), [input, system]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="ntw-num">
            Number
          </label>
          <input
            id="ntw-num"
            type="number"
            inputMode="decimal"
            step="any"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="ntw-sys">
            Numbering System
          </label>
          <select
            id="ntw-sys"
            value={system}
            onChange={(e) => setSystem(e.target.value as "indian" | "international")}
            className="w-full"
          >
            <option value="indian">Indian (Lakhs / Crores)</option>
            <option value="international">International (Millions / Billions)</option>
          </select>
        </div>
      </div>
      <ResultStat label="In Words" value={words} highlight />
      <div className="flex flex-wrap gap-2">
        <CopyButton text={words} />
        <ResetButton onClick={() => setInput("1254300.50")} />
      </div>
    </div>
  );
}

export function RomanNumeralTool() {
  const [num, setNum] = useState("2026");
  const [roman, setRoman] = useState("MMXXVI");
  const numResult = useMemo(() => toRoman(Number(num)), [num]);
  const romanResult = useMemo(() => fromRoman(roman), [roman]);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-3 rounded-xl border border-[var(--border)] p-4">
        <label className="gk-label" htmlFor="rn-num">
          Number (1 – 3999) → Roman
        </label>
        <input
          id="rn-num"
          type="number"
          inputMode="decimal"
          min="1"
          max="3999"
          value={num}
          onChange={(e) => setNum(e.target.value)}
          className="w-full"
        />
        <ResultStat
          label="Roman Numeral"
          value={numResult ?? "Enter an integer 1–3999"}
          highlight
        />
        <CopyButton text={numResult ?? ""} />
      </div>
      <div className="space-y-3 rounded-xl border border-[var(--border)] p-4">
        <label className="gk-label" htmlFor="rn-str">
          Roman Numeral → Number
        </label>
        <input
          id="rn-str"
          type="text"
          value={roman}
          onChange={(e) => setRoman(e.target.value)}
          className="w-full uppercase"
        />
        <ResultStat
          label="Decimal Value"
          value={romanResult !== null ? String(romanResult) : "Invalid canonical Roman numeral"}
          highlight
        />
        <CopyButton text={romanResult !== null ? String(romanResult) : ""} />
      </div>
    </div>
  );
}

export function CountdownTimerTool({ preset = "event" }: { preset?: string }) {
  const [label, setLabel] = useState(preset === "exam" ? "Final Exam Day" : "Upcoming Event");
  const [target, setTarget] = useState("2027-01-18T12:00");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const initId = setTimeout(() => {
      const future = new Date(Date.now() + 30 * 86_400_000);
      setTarget(future.toISOString().slice(0, 16));
      setNow(Date.now());
    }, 0);
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearTimeout(initId);
      clearInterval(id);
    };
  }, []);

  const diffMs = now === null ? NaN : new Date(target).getTime() - now;
  const abs = Math.max(0, diffMs);
  const days = Math.floor(abs / 86_400_000);
  const hours = Math.floor((abs % 86_400_000) / 3_600_000);
  const minutes = Math.floor((abs % 3_600_000) / 60_000);
  const seconds = Math.floor((abs % 60_000) / 1000);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="cd-label">
            Event Label
          </label>
          <input
            id="cd-label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="cd-target">
            Target Date & Time
          </label>
          <input
            id="cd-target"
            type="datetime-local"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--accent)] bg-[var(--accent-soft)] p-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--accent)]">
          {label}
        </p>
        {now === null ? (
          <p className="mt-2 text-base text-[var(--fg-muted)]">Initializing live timer…</p>
        ) : Number.isNaN(diffMs) ? (
          <p className="mt-2 text-base text-[var(--fg-muted)]">Select a valid date and time.</p>
        ) : diffMs <= 0 ? (
          <p className="mt-2 text-2xl font-extrabold text-[var(--fg)]">This date has arrived!</p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Days", days],
              ["Hours", hours],
              ["Minutes", minutes],
              ["Seconds", seconds],
            ].map(([k, v]) => (
              <div
                key={String(k)}
                className="rounded-xl bg-white p-3 border border-[var(--border)]"
              >
                <p className="text-3xl font-extrabold tabular-nums text-[var(--fg)]">
                  {String(v).padStart(2, "0")}
                </p>
                <p className="text-xs font-semibold uppercase text-[var(--fg-subtle)]">{k}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function StopwatchTool() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const baseElapsedRef = useRef(0);

  useEffect(() => {
    if (!running) {
      baseElapsedRef.current = elapsed;
      return;
    }
    const start = Date.now() - baseElapsedRef.current;
    const id = setInterval(() => setElapsed(Date.now() - start), 50);
    return () => clearInterval(id);
  }, [running, elapsed]);

  const fmt = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6 text-center">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] py-10">
        <p className="font-mono text-5xl font-extrabold tabular-nums text-[var(--fg)] sm:text-6xl">
          {fmt(elapsed)}
        </p>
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
        <button
          type="button"
          disabled={elapsed === 0}
          onClick={() => setLaps((l) => [elapsed, ...l])}
          className="gk-btn-secondary"
        >
          Record Lap
        </button>
        <ResetButton
          onClick={() => {
            setRunning(false);
            setElapsed(0);
            setLaps([]);
          }}
        />
      </div>
      {laps.length > 0 && (
        <ul className="mx-auto max-w-md divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] text-sm">
          {laps.map((lap, i) => (
            <li key={i} className="flex justify-between px-4 py-2 font-mono">
              <span>Lap {laps.length - i}</span>
              <span className="font-semibold">{fmt(lap)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const WORLD_ZONES = [
  { city: "Mumbai / Delhi (IST)", tz: "Asia/Kolkata" },
  { city: "London (GMT/BST)", tz: "Europe/London" },
  { city: "New York (EST/EDT)", tz: "America/New_York" },
  { city: "San Francisco (PST/PDT)", tz: "America/Los_Angeles" },
  { city: "Dubai (GST)", tz: "Asia/Dubai" },
  { city: "Singapore (SGT)", tz: "Asia/Singapore" },
  { city: "Tokyo (JST)", tz: "Asia/Tokyo" },
  { city: "Sydney (AEST/AEDT)", tz: "Australia/Sydney" },
  { city: "UTC", tz: "UTC" },
];

export function WorldClockTool() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const initId = setTimeout(() => setNow(new Date()), 0);
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => {
      clearTimeout(initId);
      clearInterval(id);
    };
  }, []);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {WORLD_ZONES.map((z) => {
        const timeStr = now
          ? new Intl.DateTimeFormat("en-GB", {
              timeZone: z.tz,
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: true,
            }).format(now)
          : "--:--:--";
        const dateStr = now
          ? new Intl.DateTimeFormat("en-GB", {
              timeZone: z.tz,
              weekday: "short",
              day: "2-digit",
              month: "short",
              year: "numeric",
            }).format(now)
          : "";
        return (
          <div
            key={z.tz}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
              {z.city}
            </p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-[var(--fg)]">{timeStr}</p>
            <p className="mt-0.5 text-xs text-[var(--fg-muted)]">{dateStr}</p>
          </div>
        );
      })}
    </div>
  );
}

export function TimezoneConverterTool() {
  const [dateTime, setDateTime] = useState("2026-06-15T10:00");
  const [fromTz, setFromTz] = useState("Asia/Kolkata");
  const [toTz, setToTz] = useState("America/New_York");

  const converted = useMemo(() => {
    try {
      const [datePart, timePart] = dateTime.split("T");
      if (!datePart || !timePart) return null;
      const [y, m, d] = datePart.split("-").map(Number);
      const [hh, mm] = timePart.split(":").map(Number);
      // Approximate UTC offset for fromTz using Intl
      const guessUtc = new Date(Date.UTC(y!, (m ?? 1) - 1, d ?? 1, hh ?? 0, mm ?? 0));
      const inFrom = new Date(guessUtc.toLocaleString("en-US", { timeZone: fromTz }));
      const diff = guessUtc.getTime() - inFrom.getTime();
      const actualUtc = new Date(guessUtc.getTime() + diff);
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: toTz,
        dateStyle: "full",
        timeStyle: "medium",
      }).format(actualUtc);
    } catch {
      return null;
    }
  }, [dateTime, fromTz, toTz]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="tz-dt">
            Date & Time
          </label>
          <input
            id="tz-dt"
            type="datetime-local"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tz-from">
            From Time Zone
          </label>
          <select
            id="tz-from"
            value={fromTz}
            onChange={(e) => setFromTz(e.target.value)}
            className="w-full"
          >
            {WORLD_ZONES.map((z) => (
              <option key={z.tz} value={z.tz}>
                {z.city}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="gk-label" htmlFor="tz-to">
            To Time Zone
          </label>
          <select
            id="tz-to"
            value={toTz}
            onChange={(e) => setToTz(e.target.value)}
            className="w-full"
          >
            {WORLD_ZONES.map((z) => (
              <option key={z.tz} value={z.tz}>
                {z.city}
              </option>
            ))}
          </select>
        </div>
      </div>
      <ResultStat label="Converted Time" value={converted ?? "Invalid input"} highlight />
      <CopyButton text={converted ?? ""} />
    </div>
  );
}
