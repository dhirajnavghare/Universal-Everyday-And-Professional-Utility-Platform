import { describe, expect, it } from "vitest";
import {
  US_GRADE_BANDS,
  calculateMarks,
  calculateWeightedGpa,
  cgpaToPercentage,
  evaluateMathExpression,
  resolveGrade,
} from "@/lib/engines/education";

describe("Education calculation engine", () => {
  it("calculates marks, grades (custom scales), GPA, and CGPA conversion", () => {
    const marks = calculateMarks([
      { obtained: 85, total: 100 },
      { obtained: 40, total: 50 },
    ]);
    expect(marks.totalObtained).toBe(125);
    expect(marks.totalMax).toBe(150);
    expect(marks.percentage).toBeCloseTo(83.33, 2);

    expect(resolveGrade(92).label).toBe("A+");
    expect(resolveGrade(88, US_GRADE_BANDS).label).toBe("B+");
    expect(resolveGrade(35).label).toBe("F");

    expect(
      calculateWeightedGpa([
        { credits: 4, gradePoints: 9 },
        { credits: 2, gradePoints: 6 },
      ]).gpa
    ).toBe(8);
    expect(calculateWeightedGpa([]).gpa).toBe(0);

    expect(cgpaToPercentage(8.0, 9.5, 0)).toBe(76);
    expect(cgpaToPercentage(11.0, 10, 0)).toBe(100); // clamped
  });

  it("evaluates scientific expressions safely without eval or code injection", () => {
    expect(evaluateMathExpression("sin(30) + sqrt(16) * 2", "deg").value).toBeCloseTo(8.5, 5);
    expect(evaluateMathExpression("cos(0) + log(100) + ln(e)", "rad").value).toBeCloseTo(4, 5);
    expect(evaluateMathExpression("2^3^2").value).toBe(512); // right-associative power
    expect(evaluateMathExpression("-(3 + 4) * 2").value).toBe(-14);
    expect(evaluateMathExpression("10 % 3").value).toBe(1);
    expect(
      evaluateMathExpression("tan(45) + abs(-3) + floor(2.9) + ceil(1.1)", "deg").value
    ).toBeCloseTo(8, 5);
    expect(
      evaluateMathExpression("asin(0) + acos(1) + atan(0) + exp(0) + pi * 0", "deg").value
    ).toBeCloseTo(1, 5);
    expect(evaluateMathExpression("unknownfn(2)").error).toContain("Unsupported function");
    expect(evaluateMathExpression("sqrt(-1)").error).toContain("finite number");
    expect(evaluateMathExpression("2 3").error).toContain("Unexpected token");

    expect(evaluateMathExpression("1 / 0").error).toContain("Division by zero");
    expect(evaluateMathExpression("1 % 0").error).toContain("Modulo by zero");
    expect(evaluateMathExpression("").error).not.toBeNull();
    expect(evaluateMathExpression("((1 + 2)").error).toContain("closing parenthesis");
    // Security: code injection payloads must fail cleanly
    expect(evaluateMathExpression("process.exit(1)").error).not.toBeNull();
    expect(evaluateMathExpression("globalThis.fetch('http://evil')").error).not.toBeNull();
    expect(evaluateMathExpression("constructor").error).not.toBeNull();
  });
});
