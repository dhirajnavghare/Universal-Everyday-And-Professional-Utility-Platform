import { describe, expect, it } from "vitest";
import {
  buildAmortizationSchedule,
  calculateBreakEven,
  calculateEmi,
  calculateFuelCost,
  calculateHourlyRate,
  calculateInflation,
  calculateMarginAndMarkup,
  calculateProgressiveTax,
  calculateSavingsGoal,
  calculateSip,
} from "@/lib/engines/finance";

describe("Finance engine (independently calculated reference checks)", () => {
  it("matches hand-computed EMI formula for P=100,000, r=12%/yr, n=12 months", () => {
    // r_m = 0.01; factor = (1.01)^12 = 1.1268250301319698
    // EMI = 100000 * 0.01 * 1.12682503 / 0.12682503 = 8884.8788678...
    const emi = calculateEmi(100000, 12, 12)!;
    expect(emi.emi).toBe(8884.88);
    expect(emi.totalPayment).toBeCloseTo(106618.55, 1);
    expect(emi.totalInterest).toBeCloseTo(6618.55, 1);

    const sched = buildAmortizationSchedule(100000, 12, 12);
    expect(sched).toHaveLength(12);
    expect(sched[0]!.interest).toBe(1000);
    expect(sched[0]!.principal).toBeCloseTo(7884.88, 2);
    expect(sched[11]!.balance).toBe(0);
    const sumPrincipal = sched.reduce((s, r) => s + r.principal, 0);
    expect(sumPrincipal).toBeCloseTo(100000, 1);
  });

  it("handles 0% interest EMI and invalid inputs", () => {
    expect(calculateEmi(120000, 0, 12)?.emi).toBe(10000);
    expect(calculateEmi(0, 10, 12)).toBeNull();
    expect(calculateEmi(100000, -1, 12)).toBeNull();
    expect(calculateEmi(100000, 10, 0)).toBeNull();
  });

  it("verifies SIP annuity-due formula against independent calculation", () => {
    // P=10000, r=12%/yr (0.01/mo), n=12 months:
    // FV = 10000 * ((1.01^12 - 1) / 0.01) * 1.01 = 128093.2804
    const sip = calculateSip(10000, 12, 1)!;
    expect(sip.totalInvested).toBe(120000);
    expect(sip.futureValue).toBeCloseTo(128093.28, 1);
    expect(calculateSip(10000, 0, 2)?.futureValue).toBe(240000);
    expect(calculateSip(0, 10, 5)).toBeNull();
  });

  it("verifies inflation, savings goal, margin/markup, break-even, fuel, hourly rate", () => {
    // 100000 * (1.06)^5 = 133822.56
    expect(calculateInflation(100000, 6, 5)?.futureCost).toBeCloseTo(133822.56, 1);
    expect(calculateInflation(100000, 6, 5)?.purchasingPower).toBeCloseTo(74725.82, 1);
    expect(calculateInflation(-1, 5, 5)).toBeNull();

    // Goal already met
    expect(calculateSavingsGoal(100000, 200000, 5, 5)?.requiredMonthly).toBe(0);
    expect(calculateSavingsGoal(120000, 0, 0, 1)?.requiredMonthly).toBe(10000);

    // Margin vs markup mathematical identity: margin = markup / (1 + markup)
    const mm = calculateMarginAndMarkup(80, 100)!;
    expect(mm.marginPercent).toBe(20);
    expect(mm.markupPercent).toBe(25);
    expect(calculateMarginAndMarkup(0, 100)).toBeNull();
    // Loss case
    expect(calculateMarginAndMarkup(120, 100)?.profit).toBe(-20);

    expect(calculateBreakEven(50000, 100, 60)?.breakEvenUnits).toBe(1250);
    expect(calculateBreakEven(50000, 100, 100)).toBeNull(); // zero contribution margin
    expect(calculateBreakEven(50000, 80, 100)).toBeNull(); // negative contribution margin

    expect(calculateFuelCost(300, 15, 100)).toEqual({
      litresNeeded: 20,
      totalCost: 2000,
      costPerKm: 6.67,
    });
    expect(calculateFuelCost(100, 0, 100)).toBeNull();

    // With 20% tax buffer: 120000 / 0.8 = 150000 / 1000 hrs = 150/hr
    expect(calculateHourlyRate(100000, 20000, 20, 50, 20)?.hourlyRate).toBe(150);
    expect(calculateHourlyRate(100000, 0, 0, 50)).toBeNull();
  });

  it("verifies progressive tax slabs and cess calculation", () => {
    const slabs = [
      { upTo: 400000, ratePercent: 0 },
      { upTo: 800000, ratePercent: 5 },
      { upTo: 1200000, ratePercent: 10 },
      { upTo: null, ratePercent: 30 },
    ];
    // Taxable 1,500,000 => 0 + 20,000 + 40,000 + 90,000 = 150,000 + 4% cess (6,000) = 156,000
    const res = calculateProgressiveTax(1500000, slabs, 4)!;
    expect(res.baseTax).toBe(150000);
    expect(res.cess).toBe(6000);
    expect(res.totalTax).toBe(156000);
    expect(res.effectiveRate).toBe(10.4);
    expect(calculateProgressiveTax(0, slabs, 4)?.totalTax).toBe(0);
    expect(calculateProgressiveTax(-100, slabs, 4)).toBeNull();
  });
});
