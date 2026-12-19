import { describe, expect, it } from "vitest";
import {
  UNIT_DEFINITIONS,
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
  convertUnit,
  fromRoman,
  numberToWords,
  toRoman,
} from "@/lib/engines/everyday";

describe("Age & Date utilities (deterministic UTC, leap years, boundaries)", () => {
  it("handles exact birthday on Feb 29 in non-leap and leap years", () => {
    const nonLeap = calculateAge("2000-02-29", "2025-02-28")!;
    expect(nonLeap.years).toBe(24);
    expect(nonLeap.months).toBe(11);
    expect(nonLeap.days).toBe(30);
    expect(nonLeap.weekdayBorn).toBe("Tuesday");
    expect(nonLeap.nextBirthdayDate).toBe("2026-02-28");

    const leap = calculateAge("2000-02-29", "2024-02-29")!;
    expect(leap.years).toBe(24);
    expect(leap.months).toBe(0);
    expect(leap.days).toBe(0);
    expect(leap.nextBirthdayDate).toBe("2025-02-28");
  });

  it("handles same-day age, future DOB, and invalid calendar dates", () => {
    const sameDay = calculateAge("2026-06-15", "2026-06-15")!;
    expect(sameDay.years).toBe(0);
    expect(sameDay.totalDays).toBe(0);
    expect(sameDay.nextBirthdayDays).toBe(365);

    expect(calculateAge("2030-01-01", "2026-01-01")).toBeNull();
    expect(calculateAge("2025-02-29", "2026-01-01")).toBeNull();
    expect(calculateAge("2025-13-01", "2026-01-01")).toBeNull();
    expect(calculateAge("", "2026-01-01")).toBeNull();
    expect(calculateAge("not-a-date", "2026-01-01")).toBeNull();
  });

  it("calculates date difference across year/month/leap boundaries and reversed inputs", () => {
    // 2024 is a leap year => 366 days
    expect(calculateDateDifference("2024-01-01", "2025-01-01")?.totalDays).toBe(366);
    expect(calculateDateDifference("2025-01-01", "2026-01-01")?.totalDays).toBe(365);
    // Month-end boundary: Jan 31 to Mar 1 (2025, 29 days)
    expect(calculateDateDifference("2025-01-31", "2025-03-01")?.totalDays).toBe(29);
    // Reversed dates flagged negative
    const rev = calculateDateDifference("2026-05-10", "2026-05-01")!;
    expect(rev.isNegative).toBe(true);
    expect(rev.totalDays).toBe(9);
    // Same date
    expect(calculateDateDifference("2026-05-01", "2026-05-01")?.totalDays).toBe(0);
    // Invalid
    expect(calculateDateDifference("2026-04-31", "2026-05-01")).toBeNull();
  });

  it("adds and subtracts years, months, weeks, and days accurately", () => {
    expect(addSubtractDate("2026-01-01", "add", 0, 0, 2, 1)?.resultISO).toBe("2026-01-16");
    expect(addSubtractDate("2026-01-16", "subtract", 0, 0, 2, 1)?.resultISO).toBe("2026-01-01");
    expect(addSubtractDate("2025-12-20", "add", 0, 0, 0, 15)?.resultISO).toBe("2026-01-04");
    expect(addSubtractDate("invalid", "add", 0, 0, 0, 1)).toBeNull();
  });

  it("calculates time durations across midnight and rejects invalid times", () => {
    expect(calculateTimeDuration("09:00", "17:30")?.totalMinutes).toBe(510);
    expect(calculateTimeDuration("09:00", "17:30")?.decimalHours).toBe(8.5);
    expect(calculateTimeDuration("22:00", "02:30", true)?.decimalHours).toBe(4.5);
    expect(calculateTimeDuration("25:00", "02:00")).toBeNull();
    expect(calculateTimeDuration("12:60", "13:00")).toBeNull();
  });
});

describe("Everyday math, tax & interest calculators (independent reference values)", () => {
  it("verifies GST exclusive/inclusive round-trip identity", () => {
    for (const rate of [0, 5, 12, 18, 28]) {
      const ex = calculateGst(12345, rate, "exclusive")!;
      expect(ex.cgst + ex.sgst).toBeCloseTo(ex.gstAmount, 2);
      const inc = calculateGst(ex.totalAmount, rate, "inclusive")!;
      expect(inc.baseAmount).toBeCloseTo(12345, 1);
    }
    expect(calculateGst(-1, 18, "exclusive")).toBeNull();
    expect(calculateGst(100, -5, "exclusive")).toBeNull();
    expect(calculateGst(0, 18, "exclusive")?.totalAmount).toBe(0);
  });

  it("verifies percentage, ratio, discount, tip, and split edge cases", () => {
    const p = calculatePercentageSuite(25, 400);
    expect(p.percentOf).toBe(100);
    expect(p.whatPercent).toBe(6.25);
    expect(p.percentChange).toBe(1500);
    expect(calculatePercentageSuite(0, 100).percentChange).toBeNull();
    expect(calculatePercentageSuite(10, 0).whatPercent).toBeNull();

    expect(calculateRatio(1920, 1080)).toEqual({
      simplifiedA: 16,
      simplifiedB: 9,
      decimal: 1.7778,
    });
    expect(calculateRatio(0, 10)).toBeNull();
    expect(calculateRatio(-5, 10)).toBeNull();

    // Discount: 1000 - 20% = 800; + 10% tax = 880
    expect(calculateDiscount(1000, 20, 10)?.finalPrice).toBe(880);
    expect(calculateDiscount(1000, 101, 0)).toBeNull();
    expect(calculateDiscount(1000, -1, 0)).toBeNull();
    expect(calculateDiscount(1000, 0, 0)?.finalPrice).toBe(1000);

    // Tip & split: 1000 + 15% = 1150 / 4 = 287.50
    expect(calculateTipAndSplit(1000, 15, 4)?.perPersonTotal).toBe(287.5);
    expect(calculateTipAndSplit(1000, 10, 0)).toBeNull();
  });

  it("verifies simple & compound interest against hand-calculated formulas", () => {
    // SI = 50000 * 8 * 3 / 100 = 12000
    expect(calculateSimpleInterest(50000, 8, 3)).toEqual({
      principal: 50000,
      interest: 12000,
      totalAmount: 62000,
    });
    expect(calculateSimpleInterest(-100, 5, 1)).toBeNull();

    // CI quarterly: 10000 * (1 + 0.08/4)^(4*1) = 10824.3216
    const ci = calculateCompoundInterest(10000, 8, 1, 4)!;
    expect(ci.totalAmount).toBeCloseTo(10824.32, 2);
    expect(ci.effectiveAnnualRate).toBeCloseTo(8.243, 3);
    expect(calculateCompoundInterest(10000, 0, 5, 12)?.interest).toBe(0);
    expect(calculateCompoundInterest(10000, 8, 1, 0)).toBeNull();
  });
});

describe("Unit conversions, Number-to-Words & Roman Numerals", () => {
  it("verifies exact conversions and round-trip identities across all unit categories", () => {
    expect(convertUnit("temperature", -40, "c", "f")).toBe(-40);
    expect(convertUnit("temperature", 0, "c", "f")).toBe(32);
    expect(convertUnit("temperature", 100, "c", "k")).toBe(373.15);
    expect(convertUnit("length", 1, "mi", "km")).toBeCloseTo(1.609344, 5);
    expect(convertUnit("weight", 1, "lb", "kg")).toBeCloseTo(0.453592, 5);
    expect(convertUnit("volume", 1, "gal", "l")).toBeCloseTo(3.785412, 5);
    expect(convertUnit("speed", 36, "kmh", "ms")).toBeCloseTo(10, 5);
    expect(convertUnit("storage", 1, "gib", "mib")).toBe(1024);
    expect(convertUnit("storage", 1, "gb", "mb")).toBe(1000);
    expect(convertUnit("cooking", 1, "tbsp", "tsp")).toBe(3);

    // Every unit converts to itself with identity
    for (const [cat, defs] of Object.entries(UNIT_DEFINITIONS)) {
      for (const u of defs) {
        expect(convertUnit(cat as keyof typeof UNIT_DEFINITIONS, 42.5, u.id, u.id)).toBeCloseTo(
          42.5,
          4
        );
      }
    }
    expect(convertUnit("length", NaN, "m", "km")).toBeNull();
    expect(convertUnit("length", 10, "unknown", "m")).toBeNull();
  });

  it("verifies Indian & International number-to-words and boundaries", () => {
    expect(numberToWords(0)).toBe("Zero");
    expect(numberToWords(-42, "international")).toBe("Minus Forty Two");
    expect(numberToWords(100000, "indian")).toBe("One Lakh");
    expect(numberToWords(10000000, "indian")).toBe("One Crore");
    expect(numberToWords(1000000, "international")).toBe("One Million");
    expect(numberToWords(125.05, "indian")).toBe("One Hundred Twenty Five Point Zero Five");
    expect(numberToWords(1_000_000_000_000)).toContain("exceeds supported range");
    expect(numberToWords(NaN)).toBe("Invalid number");
  });

  it("verifies Roman numeral canonical conversion 1..3999", () => {
    expect(toRoman(1)).toBe("I");
    expect(toRoman(1999)).toBe("MCMXCIX");
    expect(toRoman(3999)).toBe("MMMCMXCIX");
    expect(fromRoman("MCMXCIX")).toBe(1999);
    expect(fromRoman("mcmxcix")).toBe(1999);
    expect(fromRoman("IIII")).toBeNull();
    expect(fromRoman("IC")).toBeNull();
    expect(fromRoman("ABC")).toBeNull();
    expect(toRoman(0)).toBeNull();
    expect(toRoman(4000)).toBeNull();
    expect(toRoman(3.5)).toBeNull();
  });
});
