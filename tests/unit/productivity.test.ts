import { describe, expect, it } from "vitest";
import {
  addWorkingDays,
  calculateAttendance,
  calculateLeaveBalance,
  calculateSalaryIncrement,
  calculateWorkingDays,
} from "@/lib/engines/productivity";

describe("Productivity calculation engine", () => {
  it("counts working days accurately with custom weekends and holidays", () => {
    // 2026-01-05 (Mon) to 2026-01-11 (Sun)
    const std = calculateWorkingDays(
      "2026-01-05",
      "2026-01-11",
      [0, 6],
      ["2026-01-07", "2026-01-10"]
    )!;
    expect(std.totalDays).toBe(7);
    expect(std.weekendCount).toBe(2); // Sat, Sun
    expect(std.holidayOnWorkdayCount).toBe(1); // Wed only (Sat already weekend)
    expect(std.workingDays).toBe(4);

    // Friday-only weekend (e.g., 6-day workweek)
    const sixDay = calculateWorkingDays("2026-01-05", "2026-01-11", [0], [])!;
    expect(sixDay.workingDays).toBe(6);

    // Add/subtract business days across weekend
    expect(addWorkingDays("2026-01-09", 1, [0, 6])).toBe("2026-01-12"); // Fri +1 -> Mon
    expect(addWorkingDays("2026-01-12", -1, [0, 6])).toBe("2026-01-09"); // Mon -1 -> Fri
    expect(calculateWorkingDays("invalid", "2026-01-11")).toBeNull();
  });

  it("verifies attendance %, classes needed, and safe-to-miss math", () => {
    // 70/100 -> need x such that (70+x)/(100+x) >= 0.75 => x = 20 (90/120 = 75%)
    const below = calculateAttendance(100, 70, 75)!;
    expect(below.meetsTarget).toBe(false);
    expect(below.classesNeeded).toBe(20);

    // 80/100 -> can miss 6 (80/106 = 75.47% >= 75%, 80/107 = 74.76%)
    const above = calculateAttendance(100, 80, 75)!;
    expect(above.meetsTarget).toBe(true);
    expect(above.classesCanMiss).toBe(6);

    // Invalid bounds
    expect(calculateAttendance(50, 60, 75)).toBeNull();
    expect(calculateAttendance(50, 40, 100)).toBeNull();
    expect(calculateAttendance(50, 40, 0)).toBeNull();
  });

  it("verifies salary increment (by % and by new salary) and leave balance", () => {
    const byPct = calculateSalaryIncrement(1000000, 12.5)!;
    expect(byPct.newSalary).toBe(1125000);
    expect(byPct.hikeAmount).toBe(125000);

    const byNew = calculateSalaryIncrement(1000000, undefined, 1200000)!;
    expect(byNew.incrementPercent).toBe(20);
    expect(byNew.monthlyDelta).toBeCloseTo(16666.67, 2);

    expect(calculateSalaryIncrement(0, 10)).toBeNull();

    expect(calculateLeaveBalance(2, 1.5, 10, 5, 10)).toEqual({
      earned: 15,
      totalAvailable: 17,
      closingBalance: 12,
      carriedForward: 10,
      lapsed: 2,
    });
  });
});
