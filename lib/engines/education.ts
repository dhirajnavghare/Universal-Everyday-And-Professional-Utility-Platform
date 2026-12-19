import { roundTo } from "@/lib/utils/format";

export interface GradeBand {
  label: string;
  minPercent: number;
  points: number;
}

export const DEFAULT_GRADE_BANDS: GradeBand[] = [
  { label: "A+", minPercent: 90, points: 10 },
  { label: "A", minPercent: 80, points: 9 },
  { label: "B+", minPercent: 70, points: 8 },
  { label: "B", minPercent: 60, points: 7 },
  { label: "C", minPercent: 50, points: 6 },
  { label: "D", minPercent: 40, points: 5 },
  { label: "F", minPercent: 0, points: 0 },
];

export const US_GRADE_BANDS: GradeBand[] = [
  { label: "A", minPercent: 93, points: 4.0 },
  { label: "A-", minPercent: 90, points: 3.7 },
  { label: "B+", minPercent: 87, points: 3.3 },
  { label: "B", minPercent: 83, points: 3.0 },
  { label: "B-", minPercent: 80, points: 2.7 },
  { label: "C+", minPercent: 77, points: 2.3 },
  { label: "C", minPercent: 73, points: 2.0 },
  { label: "C-", minPercent: 70, points: 1.7 },
  { label: "D", minPercent: 60, points: 1.0 },
  { label: "F", minPercent: 0, points: 0.0 },
];

export function resolveGrade(percent: number, bands: GradeBand[] = DEFAULT_GRADE_BANDS): GradeBand {
  const sorted = [...bands].sort((a, b) => b.minPercent - a.minPercent);
  return (
    sorted.find((b) => percent >= b.minPercent) ??
    sorted[sorted.length - 1] ?? { label: "F", minPercent: 0, points: 0 }
  );
}

export function calculateMarks(items: Array<{ obtained: number; total: number }>) {
  const valid = items.filter(
    (i) => Number.isFinite(i.obtained) && Number.isFinite(i.total) && i.total > 0
  );
  const totalObtained = valid.reduce((s, i) => s + i.obtained, 0);
  const totalMax = valid.reduce((s, i) => s + i.total, 0);
  const percentage = totalMax > 0 ? roundTo((totalObtained / totalMax) * 100, 2) : 0;
  return {
    count: valid.length,
    totalObtained: roundTo(totalObtained, 2),
    totalMax: roundTo(totalMax, 2),
    percentage,
    averageMarks: valid.length > 0 ? roundTo(totalObtained / valid.length, 2) : 0,
  };
}

export function calculateWeightedGpa(courses: Array<{ credits: number; gradePoints: number }>) {
  const valid = courses.filter(
    (c) => Number.isFinite(c.credits) && c.credits > 0 && Number.isFinite(c.gradePoints)
  );
  const totalCredits = valid.reduce((s, c) => s + c.credits, 0);
  const weightedSum = valid.reduce((s, c) => s + c.credits * c.gradePoints, 0);
  return {
    totalCredits: roundTo(totalCredits, 2),
    weightedPoints: roundTo(weightedSum, 2),
    gpa: totalCredits > 0 ? roundTo(weightedSum / totalCredits, 3) : 0,
  };
}

export function cgpaToPercentage(cgpa: number, multiplier = 9.5, offset = 0): number {
  return roundTo(Math.max(0, Math.min(100, cgpa * multiplier + offset)), 2);
}

/**
 * Safe recursive-descent math expression evaluator (no eval / new Function).
 * Supports +, -, *, /, ^, %, parentheses, constants (pi, e), and functions:
 * sin, cos, tan, asin, acos, atan, sqrt, log, ln, abs, floor, ceil, exp.
 */
export function evaluateMathExpression(
  expr: string,
  angleMode: "deg" | "rad" = "deg"
): { value: number | null; error: string | null } {
  const cleaned = expr
    .trim()
    .toLowerCase()
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "pi");
  if (!cleaned) return { value: null, error: "Enter an expression." };
  if (cleaned.length > 200) return { value: null, error: "Expression is too long." };

  const tokens: Array<{ type: "num" | "id" | "op" | "paren" | "comma"; val: string }> = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i] ?? "";
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let num = "";
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i] ?? "")) {
        num += cleaned[i];
        i++;
      }
      if (!/^\d*\.?\d+$/.test(num)) return { value: null, error: `Invalid number "${num}".` };
      tokens.push({ type: "num", val: num });
      continue;
    }
    if (/[a-z]/.test(ch)) {
      let id = "";
      while (i < cleaned.length && /[a-z]/.test(cleaned[i] ?? "")) {
        id += cleaned[i];
        i++;
      }
      tokens.push({ type: "id", val: id });
      continue;
    }
    if ("+-*/^%".includes(ch)) {
      tokens.push({ type: "op", val: ch });
      i++;
      continue;
    }
    if ("()".includes(ch)) {
      tokens.push({ type: "paren", val: ch });
      i++;
      continue;
    }
    if (ch === ",") {
      tokens.push({ type: "comma", val: ch });
      i++;
      continue;
    }
    return { value: null, error: `Unexpected character "${ch}".` };
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];
  const toRad = (v: number) => (angleMode === "deg" ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (angleMode === "deg" ? (v * 180) / Math.PI : v);

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === "op" && (peek()?.val === "+" || peek()?.val === "-")) {
      const op = consume()!.val;
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (
      peek()?.type === "op" &&
      (peek()?.val === "*" || peek()?.val === "/" || peek()?.val === "%")
    ) {
      const op = consume()!.val;
      const right = parsePower();
      if (op === "*") left *= right;
      else if (op === "/") {
        if (right === 0) throw new Error("Division by zero.");
        left /= right;
      } else {
        if (right === 0) throw new Error("Modulo by zero.");
        left %= right;
      }
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === "op" && peek()?.val === "^") {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === "op" && (peek()?.val === "+" || peek()?.val === "-")) {
      const op = consume()!.val;
      const val = parseUnary();
      return op === "-" ? -val : val;
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error("Unexpected end of expression.");
    if (t.type === "num") {
      consume();
      return Number(t.val);
    }
    if (t.type === "paren" && t.val === "(") {
      consume();
      const val = parseExpression();
      const closing = consume();
      if (!closing || closing.val !== ")") throw new Error("Missing closing parenthesis.");
      return val;
    }
    if (t.type === "id") {
      consume();
      if (t.val === "pi") return Math.PI;
      if (t.val === "e") return Math.E;
      if (peek()?.type !== "paren" || peek()?.val !== "(") {
        throw new Error(`Unknown identifier "${t.val}".`);
      }
      consume(); // (
      const arg = parseExpression();
      const closing = consume();
      if (!closing || closing.val !== ")") throw new Error(`Missing ")" after ${t.val}(`).valueOf();
      switch (t.val) {
        case "sin":
          return Math.sin(toRad(arg));
        case "cos":
          return Math.cos(toRad(arg));
        case "tan":
          return Math.tan(toRad(arg));
        case "asin":
          return fromRad(Math.asin(arg));
        case "acos":
          return fromRad(Math.acos(arg));
        case "atan":
          return fromRad(Math.atan(arg));
        case "sqrt":
          return Math.sqrt(arg);
        case "log":
          return Math.log10(arg);
        case "ln":
          return Math.log(arg);
        case "abs":
          return Math.abs(arg);
        case "floor":
          return Math.floor(arg);
        case "ceil":
          return Math.ceil(arg);
        case "exp":
          return Math.exp(arg);
        default:
          throw new Error(`Unsupported function "${t.val}".`);
      }
    }
    throw new Error(`Unexpected token "${t.val}".`);
  }

  try {
    const result = parseExpression();
    if (pos < tokens.length) {
      return { value: null, error: `Unexpected token "${tokens[pos]?.val}".` };
    }
    if (!Number.isFinite(result)) {
      return { value: null, error: "Result is not a finite number." };
    }
    return { value: roundTo(result, 10), error: null };
  } catch (err) {
    return { value: null, error: err instanceof Error ? err.message : "Invalid expression." };
  }
}
