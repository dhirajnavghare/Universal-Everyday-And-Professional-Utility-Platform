import { roundTo } from "@/lib/utils/format";

function parseUTC(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function calculateWorkingDays(
  startISO: string,
  endISO: string,
  weekendDays: number[] = [0, 6], // 0=Sun, 6=Sat
  holidays: string[] = []
) {
  const start = parseUTC(startISO);
  const end = parseUTC(endISO);
  if (!start || !end) return null;
  const a = start.getTime() <= end.getTime() ? start : end;
  const b = start.getTime() <= end.getTime() ? end : start;

  const holidaySet = new Set(holidays.map((h) => h.trim()).filter(Boolean));
  const weekendSet = new Set(weekendDays);

  let totalDays = 0;
  let weekendCount = 0;
  let holidayOnWorkdayCount = 0;
  let workingDays = 0;

  const cursor = new Date(a.getTime());
  // Guard against absurdly huge loops (>100 years)
  let guard = 0;
  while (cursor.getTime() <= b.getTime() && guard < 37000) {
    guard++;
    totalDays++;
    const iso = cursor.toISOString().slice(0, 10);
    const dow = cursor.getUTCDay();
    if (weekendSet.has(dow)) {
      weekendCount++;
    } else if (holidaySet.has(iso)) {
      holidayOnWorkdayCount++;
    } else {
      workingDays++;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return {
    totalDays,
    weekendCount,
    holidayOnWorkdayCount,
    workingDays,
  };
}

export function addWorkingDays(
  startISO: string,
  businessDaysToAdd: number,
  weekendDays: number[] = [0, 6],
  holidays: string[] = []
) {
  const start = parseUTC(startISO);
  if (!start || !Number.isFinite(businessDaysToAdd)) return null;
  const holidaySet = new Set(holidays.map((h) => h.trim()).filter(Boolean));
  const weekendSet = new Set(weekendDays);
  const step = businessDaysToAdd >= 0 ? 1 : -1;
  let remaining = Math.abs(Math.trunc(businessDaysToAdd));
  const cursor = new Date(start.getTime());
  let guard = 0;
  while (remaining > 0 && guard < 37000) {
    guard++;
    cursor.setUTCDate(cursor.getUTCDate() + step);
    const iso = cursor.toISOString().slice(0, 10);
    if (!weekendSet.has(cursor.getUTCDay()) && !holidaySet.has(iso)) {
      remaining--;
    }
  }
  return cursor.toISOString().slice(0, 10);
}

export function calculateAttendance(
  totalClasses: number,
  attendedClasses: number,
  targetPercent = 75
) {
  if (
    totalClasses < 0 ||
    attendedClasses < 0 ||
    attendedClasses > totalClasses ||
    targetPercent <= 0 ||
    targetPercent >= 100
  ) {
    return null;
  }
  const currentPercent =
    totalClasses === 0 ? 0 : roundTo((attendedClasses / totalClasses) * 100, 2);
  let classesNeeded = 0;
  let classesCanMiss = 0;

  if (totalClasses > 0 && currentPercent < targetPercent) {
    classesNeeded = Math.ceil(
      ((targetPercent / 100) * totalClasses - attendedClasses) / (1 - targetPercent / 100)
    );
  } else if (totalClasses > 0) {
    classesCanMiss = Math.floor(attendedClasses / (targetPercent / 100) - totalClasses);
  }

  return {
    currentPercent,
    classesNeeded: Math.max(0, classesNeeded),
    classesCanMiss: Math.max(0, classesCanMiss),
    meetsTarget: currentPercent >= targetPercent,
  };
}

export function calculateSalaryIncrement(
  currentSalary: number,
  incrementPercent?: number,
  newSalary?: number
) {
  if (currentSalary <= 0) return null;
  if (typeof newSalary === "number" && newSalary >= 0) {
    const hikeAmount = newSalary - currentSalary;
    return {
      currentSalary: roundTo(currentSalary, 2),
      newSalary: roundTo(newSalary, 2),
      hikeAmount: roundTo(hikeAmount, 2),
      incrementPercent: roundTo((hikeAmount / currentSalary) * 100, 2),
      monthlyDelta: roundTo(hikeAmount / 12, 2),
    };
  }
  if (typeof incrementPercent === "number") {
    const hikeAmount = (currentSalary * incrementPercent) / 100;
    return {
      currentSalary: roundTo(currentSalary, 2),
      newSalary: roundTo(currentSalary + hikeAmount, 2),
      hikeAmount: roundTo(hikeAmount, 2),
      incrementPercent: roundTo(incrementPercent, 2),
      monthlyDelta: roundTo(hikeAmount / 12, 2),
    };
  }
  return null;
}

export function calculateLeaveBalance(
  openingBalance: number,
  accruedPerMonth: number,
  monthsElapsed: number,
  leavesTaken: number,
  carryForwardCap: number
) {
  const earned = roundTo(accruedPerMonth * monthsElapsed, 2);
  const totalAvailable = roundTo(openingBalance + earned, 2);
  const closingBalance = roundTo(totalAvailable - leavesTaken, 2);
  const carriedForward =
    carryForwardCap > 0
      ? roundTo(Math.min(Math.max(closingBalance, 0), carryForwardCap), 2)
      : Math.max(closingBalance, 0);
  const lapsed = roundTo(Math.max(0, closingBalance - carriedForward), 2);
  return { earned, totalAvailable, closingBalance, carriedForward, lapsed };
}
