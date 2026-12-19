import { roundTo } from "@/lib/utils/format";

export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalMonths: number;
  totalHours: number;
  nextBirthdayDays: number;
  nextBirthdayDate: string;
  weekdayBorn: string;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function parseISODateUTC(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

function toISODateUTC(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

export function calculateDateDifference(
  startISO: string,
  endISO: string
): {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalHours: number;
  isNegative: boolean;
} | null {
  const a = parseISODateUTC(startISO);
  const b = parseISODateUTC(endISO);
  if (!a || !b) return null;

  const isNegative = b.getTime() < a.getTime();
  const start = isNegative ? b : a;
  const end = isNegative ? a : b;

  let years = end.getUTCFullYear() - start.getUTCFullYear();
  let months = end.getUTCMonth() - start.getUTCMonth();
  let days = end.getUTCDate() - start.getUTCDate();

  if (days < 0) {
    months -= 1;
    const prevMonthEnd = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 0));
    days += prevMonthEnd.getUTCDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks: roundTo(totalDays / 7, 2),
    totalHours: totalDays * 24,
    isNegative,
  };
}

export function calculateAge(dobISO: string, asOfISO?: string): AgeResult | null {
  const dob = parseISODateUTC(dobISO);
  const asOf = asOfISO
    ? parseISODateUTC(asOfISO)
    : parseISODateUTC(new Date().toISOString().slice(0, 10));
  if (!dob || !asOf || dob.getTime() > asOf.getTime()) return null;

  const diff = calculateDateDifference(toISODateUTC(dob), toISODateUTC(asOf));
  if (!diff) return null;

  const nextYear = asOf.getUTCFullYear();
  let nextBday = new Date(Date.UTC(nextYear, dob.getUTCMonth(), dob.getUTCDate()));
  // Handle Feb 29 on non-leap years -> Feb 28
  if (dob.getUTCMonth() === 1 && dob.getUTCDate() === 29 && nextBday.getUTCMonth() !== 1) {
    nextBday = new Date(Date.UTC(nextYear, 1, 28));
  }
  if (nextBday.getTime() <= asOf.getTime()) {
    nextBday = new Date(Date.UTC(nextYear + 1, dob.getUTCMonth(), dob.getUTCDate()));
    if (dob.getUTCMonth() === 1 && dob.getUTCDate() === 29 && nextBday.getUTCMonth() !== 1) {
      nextBday = new Date(Date.UTC(nextYear + 1, 1, 28));
    }
  }
  const nextBirthdayDays = Math.round((nextBday.getTime() - asOf.getTime()) / 86_400_000);

  return {
    years: diff.years,
    months: diff.months,
    days: diff.days,
    totalDays: diff.totalDays,
    totalWeeks: diff.totalWeeks,
    totalMonths: diff.years * 12 + diff.months,
    totalHours: diff.totalHours,
    nextBirthdayDays,
    nextBirthdayDate: toISODateUTC(nextBday),
    weekdayBorn: WEEKDAYS[dob.getUTCDay()] ?? "Unknown",
  };
}

export function addSubtractDate(
  startISO: string,
  operation: "add" | "subtract",
  years: number,
  months: number,
  weeks: number,
  days: number
): { resultISO: string; weekday: string } | null {
  const start = parseISODateUTC(startISO);
  if (!start) return null;
  const sign = operation === "add" ? 1 : -1;
  const target = new Date(start.getTime());
  target.setUTCFullYear(target.getUTCFullYear() + sign * Math.trunc(years));
  target.setUTCMonth(target.getUTCMonth() + sign * Math.trunc(months));
  target.setUTCDate(target.getUTCDate() + sign * (Math.trunc(weeks) * 7 + Math.trunc(days)));
  return {
    resultISO: toISODateUTC(target),
    weekday: WEEKDAYS[target.getUTCDay()] ?? "Unknown",
  };
}

export function calculateGst(amount: number, ratePercent: number, mode: "exclusive" | "inclusive") {
  if (!Number.isFinite(amount) || !Number.isFinite(ratePercent) || amount < 0 || ratePercent < 0) {
    return null;
  }
  if (mode === "exclusive") {
    const gstAmount = roundTo((amount * ratePercent) / 100, 2);
    const cgst = roundTo(gstAmount / 2, 2);
    const sgst = roundTo(gstAmount - cgst, 2);
    const totalAmount = roundTo(amount + gstAmount, 2);
    return {
      baseAmount: roundTo(amount, 2),
      gstAmount,
      cgst,
      sgst,
      totalAmount,
    };
  }
  const baseAmount = roundTo(amount / (1 + ratePercent / 100), 2);
  const gstAmount = roundTo(amount - baseAmount, 2);
  const cgst = roundTo(gstAmount / 2, 2);
  const sgst = roundTo(gstAmount - cgst, 2);
  return {
    baseAmount,
    gstAmount,
    cgst,
    sgst,
    totalAmount: roundTo(amount, 2),
  };
}

export function calculateSimpleInterest(principal: number, ratePercent: number, years: number) {
  if (principal < 0 || ratePercent < 0 || years < 0) return null;
  const interest = roundTo((principal * ratePercent * years) / 100, 2);
  return {
    principal: roundTo(principal, 2),
    interest,
    totalAmount: roundTo(principal + interest, 2),
  };
}

export function calculateCompoundInterest(
  principal: number,
  ratePercent: number,
  years: number,
  compoundingPerYear = 4
) {
  if (principal < 0 || ratePercent < 0 || years < 0 || compoundingPerYear <= 0) return null;
  const r = ratePercent / 100;
  const amount = principal * Math.pow(1 + r / compoundingPerYear, compoundingPerYear * years);
  const totalAmount = roundTo(amount, 2);
  const interest = roundTo(totalAmount - principal, 2);
  return {
    principal: roundTo(principal, 2),
    interest,
    totalAmount,
    effectiveAnnualRate: roundTo(
      (Math.pow(1 + r / compoundingPerYear, compoundingPerYear) - 1) * 100,
      3
    ),
  };
}

export function calculateDiscount(originalPrice: number, discountPercent: number, taxPercent = 0) {
  if (originalPrice < 0 || discountPercent < 0 || discountPercent > 100 || taxPercent < 0)
    return null;
  const savings = roundTo((originalPrice * discountPercent) / 100, 2);
  const discountedPrice = roundTo(originalPrice - savings, 2);
  const taxAmount = roundTo((discountedPrice * taxPercent) / 100, 2);
  return {
    originalPrice: roundTo(originalPrice, 2),
    savings,
    discountedPrice,
    taxAmount,
    finalPrice: roundTo(discountedPrice + taxAmount, 2),
  };
}

export function calculateRatio(a: number, b: number) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) return null;
  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  if (Number.isInteger(a) && Number.isInteger(b)) {
    const g = gcd(Math.abs(a), Math.abs(b));
    return { simplifiedA: a / g, simplifiedB: b / g, decimal: roundTo(a / b, 4) };
  }
  return { simplifiedA: roundTo(a / b, 4), simplifiedB: 1, decimal: roundTo(a / b, 4) };
}

export function calculatePercentageSuite(x: number, y: number) {
  return {
    percentOf: roundTo((x / 100) * y, 4),
    whatPercent: y !== 0 ? roundTo((x / y) * 100, 4) : null,
    percentChange: x !== 0 ? roundTo(((y - x) / Math.abs(x)) * 100, 4) : null,
    increaseBy: roundTo(x * (1 + y / 100), 4),
    decreaseBy: roundTo(x * (1 - y / 100), 4),
  };
}

export function calculateTipAndSplit(billAmount: number, tipPercent: number, people: number) {
  if (billAmount < 0 || tipPercent < 0 || people < 1) return null;
  const tipAmount = roundTo((billAmount * tipPercent) / 100, 2);
  const totalAmount = roundTo(billAmount + tipAmount, 2);
  const perPersonBill = roundTo(billAmount / people, 2);
  const perPersonTip = roundTo(tipAmount / people, 2);
  const perPersonTotal = roundTo(totalAmount / people, 2);
  return { tipAmount, totalAmount, perPersonBill, perPersonTip, perPersonTotal };
}

export function calculateTimeDuration(startHHMM: string, endHHMM: string, crossMidnight = true) {
  const sm = /^(\d{1,2}):(\d{2})$/.exec(startHHMM.trim());
  const em = /^(\d{1,2}):(\d{2})$/.exec(endHHMM.trim());
  if (!sm || !em) return null;
  const sh = Number(sm[1]);
  const smin = Number(sm[2]);
  const eh = Number(em[1]);
  const emin = Number(em[2]);
  if (sh > 23 || eh > 23 || smin > 59 || emin > 59) return null;
  let diff = eh * 60 + emin - (sh * 60 + smin);
  if (diff < 0 && crossMidnight) diff += 1440;
  return {
    totalMinutes: diff,
    hours: Math.trunc(diff / 60),
    minutes: Math.abs(diff % 60),
    decimalHours: roundTo(diff / 60, 2),
  };
}

export type UnitCategory =
  "length" | "weight" | "volume" | "speed" | "storage" | "cooking" | "temperature";

export interface UnitDef {
  id: string;
  label: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

const linear = (id: string, label: string, factor: number): UnitDef => ({
  id,
  label,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

export const UNIT_DEFINITIONS: Record<UnitCategory, UnitDef[]> = {
  length: [
    linear("mm", "Millimeter (mm)", 0.001),
    linear("cm", "Centimeter (cm)", 0.01),
    linear("m", "Meter (m)", 1),
    linear("km", "Kilometer (km)", 1000),
    linear("in", "Inch (in)", 0.0254),
    linear("ft", "Foot (ft)", 0.3048),
    linear("yd", "Yard (yd)", 0.9144),
    linear("mi", "Mile (mi)", 1609.344),
  ],
  weight: [
    linear("mg", "Milligram (mg)", 0.000001),
    linear("g", "Gram (g)", 0.001),
    linear("kg", "Kilogram (kg)", 1),
    linear("t", "Metric Tonne (t)", 1000),
    linear("oz", "Ounce (oz)", 0.028349523125),
    linear("lb", "Pound (lb)", 0.45359237),
    linear("st", "Stone (st)", 6.35029318),
  ],
  volume: [
    linear("ml", "Milliliter (mL)", 0.001),
    linear("l", "Liter (L)", 1),
    linear("m3", "Cubic Meter (m³)", 1000),
    linear("tsp", "Teaspoon (US)", 0.00492892159375),
    linear("tbsp", "Tablespoon (US)", 0.01478676478125),
    linear("cup", "Cup (US)", 0.2365882365),
    linear("floz", "Fluid Ounce (US)", 0.0295735295625),
    linear("pt", "Pint (US)", 0.473176473),
    linear("qt", "Quart (US)", 0.946352946),
    linear("gal", "Gallon (US)", 3.785411784),
  ],
  speed: [
    linear("ms", "Meters/sec (m/s)", 1),
    linear("kmh", "Kilometers/hr (km/h)", 1 / 3.6),
    linear("mph", "Miles/hr (mph)", 0.44704),
    linear("knot", "Knots (kn)", 0.5144444444),
    linear("fts", "Feet/sec (ft/s)", 0.3048),
  ],
  storage: [
    linear("b", "Byte (B)", 1),
    linear("kb", "Kilobyte (KB, 1000)", 1e3),
    linear("kib", "Kibibyte (KiB, 1024)", 1024),
    linear("mb", "Megabyte (MB, 1000)", 1e6),
    linear("mib", "Mebibyte (MiB, 1024)", 1024 ** 2),
    linear("gb", "Gigabyte (GB, 1000)", 1e9),
    linear("gib", "Gibibyte (GiB, 1024)", 1024 ** 3),
    linear("tb", "Terabyte (TB, 1000)", 1e12),
    linear("tib", "Tebibyte (TiB, 1024)", 1024 ** 4),
  ],
  cooking: [
    linear("ml", "Milliliter (mL)", 1),
    linear("tsp", "Teaspoon (5 mL)", 5),
    linear("tbsp", "Tablespoon (15 mL)", 15),
    linear("cup_m", "Metric Cup (250 mL)", 250),
    linear("cup_us", "US Cup (236.6 mL)", 236.588),
    linear("floz", "Fluid Ounce (29.6 mL)", 29.5735),
    linear("l", "Liter (1000 mL)", 1000),
    linear("pinch", "Pinch (~0.3 mL)", 0.3),
  ],
  temperature: [
    {
      id: "c",
      label: "Celsius (°C)",
      toBase: (v) => v,
      fromBase: (v) => v,
    },
    {
      id: "f",
      label: "Fahrenheit (°F)",
      toBase: (v) => ((v - 32) * 5) / 9,
      fromBase: (v) => (v * 9) / 5 + 32,
    },
    {
      id: "k",
      label: "Kelvin (K)",
      toBase: (v) => v - 273.15,
      fromBase: (v) => v + 273.15,
    },
  ],
};

export function convertUnit(
  category: UnitCategory,
  value: number,
  fromId: string,
  toId: string
): number | null {
  if (!Number.isFinite(value)) return null;
  const units = UNIT_DEFINITIONS[category];
  const from = units.find((u) => u.id === fromId);
  const to = units.find((u) => u.id === toId);
  if (!from || !to) return null;
  const base = from.toBase(value);
  return roundTo(to.fromBase(base), 6);
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n] ?? "";
  const t = TENS[Math.floor(n / 10)] ?? "";
  const o = ONES[n % 10] ?? "";
  return o ? `${t} ${o}` : t;
}

function threeDigitsToWords(n: number): string {
  if (n === 0) return "";
  const h = Math.floor(n / 100);
  const r = n % 100;
  const parts: string[] = [];
  if (h > 0) parts.push(`${ONES[h]} Hundred`);
  if (r > 0) parts.push(twoDigitsToWords(r));
  return parts.join(" ");
}

export function numberToWords(num: number, system: "indian" | "international" = "indian"): string {
  if (!Number.isFinite(num)) return "Invalid number";
  if (Math.abs(num) > 999_999_999_999) return "Number exceeds supported range (up to 999 billion)";
  const negative = num < 0;
  const abs = Math.abs(num);
  const [intPartStr, decPartStr] = abs.toFixed(2).split(".");
  let n = parseInt(intPartStr ?? "0", 10);

  let words = "";
  if (n === 0) {
    words = "Zero";
  } else if (system === "indian") {
    const crore = Math.floor(n / 10_000_000);
    n %= 10_000_000;
    const lakh = Math.floor(n / 100_000);
    n %= 100_000;
    const thousand = Math.floor(n / 1000);
    n %= 1000;
    const parts: string[] = [];
    if (crore > 0) parts.push(`${numberToWords(crore, "indian")} Crore`);
    if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
    if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
    if (n > 0) parts.push(threeDigitsToWords(n));
    words = parts.join(" ");
  } else {
    const billion = Math.floor(n / 1_000_000_000);
    n %= 1_000_000_000;
    const million = Math.floor(n / 1_000_000);
    n %= 1_000_000;
    const thousand = Math.floor(n / 1000);
    n %= 1000;
    const parts: string[] = [];
    if (billion > 0) parts.push(`${threeDigitsToWords(billion)} Billion`);
    if (million > 0) parts.push(`${threeDigitsToWords(million)} Million`);
    if (thousand > 0) parts.push(`${threeDigitsToWords(thousand)} Thousand`);
    if (n > 0) parts.push(threeDigitsToWords(n));
    words = parts.join(" ");
  }

  if (decPartStr && decPartStr !== "00") {
    const decDigits = decPartStr
      .split("")
      .map((d) => (d === "0" ? "Zero" : (ONES[Number(d)] ?? "")))
      .join(" ");
    words += ` Point ${decDigits}`;
  }
  return negative ? `Minus ${words}` : words;
}

const ROMAN_PAIRS: Array<[number, string]> = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

export function toRoman(num: number): string | null {
  if (!Number.isInteger(num) || num < 1 || num > 3999) return null;
  let rem = num;
  let out = "";
  for (const [val, sym] of ROMAN_PAIRS) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

export function fromRoman(str: string): number | null {
  const s = str.trim().toUpperCase();
  if (!s || !/^[IVXLCDM]+$/.test(s)) return null;
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = map[s[i] ?? ""] ?? 0;
    const next = map[s[i + 1] ?? ""] ?? 0;
    if (cur < next) total -= cur;
    else total += cur;
  }
  // Verify canonical form
  return toRoman(total) === s ? total : null;
}
