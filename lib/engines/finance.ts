import { roundTo } from "@/lib/utils/format";

export interface AmortizationRow {
  month: number;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
}

export function calculateEmi(principal: number, annualRatePercent: number, tenureMonths: number) {
  if (principal <= 0 || annualRatePercent < 0 || tenureMonths <= 0) return null;
  const r = annualRatePercent / 12 / 100;
  const emi =
    r === 0
      ? principal / tenureMonths
      : (principal * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1);
  const totalPayment = emi * tenureMonths;
  const totalInterest = totalPayment - principal;

  return {
    emi: roundTo(emi, 2),
    totalPayment: roundTo(totalPayment, 2),
    totalInterest: roundTo(totalInterest, 2),
    principal: roundTo(principal, 2),
  };
}

export function buildAmortizationSchedule(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number
): AmortizationRow[] {
  const summary = calculateEmi(principal, annualRatePercent, tenureMonths);
  if (!summary) return [];
  const r = annualRatePercent / 12 / 100;
  let balance = principal;
  const rows: AmortizationRow[] = [];
  const maxMonths = Math.min(Math.round(tenureMonths), 600);

  for (let month = 1; month <= maxMonths; month++) {
    const interest = balance * r;
    let principalPart = summary.emi - interest;
    if (month === maxMonths || principalPart > balance) {
      principalPart = balance;
    }
    balance = Math.max(0, balance - principalPart);
    rows.push({
      month,
      emi: roundTo(principalPart + interest, 2),
      principal: roundTo(principalPart, 2),
      interest: roundTo(interest, 2),
      balance: roundTo(balance, 2),
    });
    if (balance <= 0.005) break;
  }
  return rows;
}

export function calculateSip(
  monthlyInvestment: number,
  annualReturnPercent: number,
  years: number
) {
  if (monthlyInvestment <= 0 || annualReturnPercent < 0 || years <= 0) return null;
  const months = Math.round(years * 12);
  const r = annualReturnPercent / 12 / 100;
  const futureValue =
    r === 0
      ? monthlyInvestment * months
      : monthlyInvestment * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
  const totalInvested = monthlyInvestment * months;
  return {
    totalInvested: roundTo(totalInvested, 2),
    estimatedReturns: roundTo(futureValue - totalInvested, 2),
    futureValue: roundTo(futureValue, 2),
  };
}

export function calculateInflation(
  currentAmount: number,
  annualInflationPercent: number,
  years: number
) {
  if (currentAmount < 0 || annualInflationPercent < -50 || years < 0) return null;
  const futureCost = currentAmount * Math.pow(1 + annualInflationPercent / 100, years);
  const purchasingPower = currentAmount / Math.pow(1 + annualInflationPercent / 100, years);
  return {
    futureCost: roundTo(futureCost, 2),
    purchasingPower: roundTo(purchasingPower, 2),
    lossPercent: roundTo(((currentAmount - purchasingPower) / (currentAmount || 1)) * 100, 2),
  };
}

export function calculateSavingsGoal(
  targetAmount: number,
  currentSavings: number,
  annualReturnPercent: number,
  years: number
) {
  if (targetAmount <= 0 || currentSavings < 0 || years <= 0 || annualReturnPercent < 0) return null;
  const months = Math.round(years * 12);
  const r = annualReturnPercent / 12 / 100;
  const futureCurrent = currentSavings * Math.pow(1 + r, months);
  const shortfall = Math.max(0, targetAmount - futureCurrent);
  const monthlyContribution =
    shortfall === 0
      ? 0
      : r === 0
        ? shortfall / months
        : (shortfall * r) / (Math.pow(1 + r, months) - 1);
  return {
    futureCurrentSavings: roundTo(futureCurrent, 2),
    shortfall: roundTo(shortfall, 2),
    requiredMonthly: roundTo(monthlyContribution, 2),
    totalContributions: roundTo(monthlyContribution * months, 2),
  };
}

export function calculateMarginAndMarkup(cost: number, revenue: number) {
  if (cost <= 0 || revenue < 0) return null;
  const profit = revenue - cost;
  const marginPercent = revenue > 0 ? (profit / revenue) * 100 : 0;
  const markupPercent = (profit / cost) * 100;
  return {
    profit: roundTo(profit, 2),
    marginPercent: roundTo(marginPercent, 2),
    markupPercent: roundTo(markupPercent, 2),
  };
}

export function calculateBreakEven(
  fixedCosts: number,
  pricePerUnit: number,
  variableCostPerUnit: number
) {
  const contribution = pricePerUnit - variableCostPerUnit;
  if (fixedCosts < 0 || contribution <= 0) return null;
  const units = fixedCosts / contribution;
  return {
    contributionPerUnit: roundTo(contribution, 2),
    breakEvenUnits: Math.ceil(units),
    exactUnits: roundTo(units, 2),
    breakEvenRevenue: roundTo(Math.ceil(units) * pricePerUnit, 2),
  };
}

export interface TaxSlab {
  upTo: number | null; // null means unlimited
  ratePercent: number;
}

export function calculateProgressiveTax(taxableIncome: number, slabs: TaxSlab[], cessPercent = 4) {
  if (taxableIncome < 0 || slabs.length === 0) return null;
  let remaining = taxableIncome;
  let lower = 0;
  let baseTax = 0;
  const breakdown: Array<{ range: string; rate: number; taxable: number; tax: number }> = [];

  for (const slab of slabs) {
    if (remaining <= 0) break;
    const upper = slab.upTo ?? Infinity;
    const width = Math.max(0, upper - lower);
    const taxable = Math.min(remaining, width);
    const tax = (taxable * slab.ratePercent) / 100;
    if (taxable > 0) {
      breakdown.push({
        range:
          slab.upTo === null
            ? `Above ${lower.toLocaleString("en-IN")}`
            : `${lower.toLocaleString("en-IN")} – ${slab.upTo.toLocaleString("en-IN")}`,
        rate: slab.ratePercent,
        taxable: roundTo(taxable, 2),
        tax: roundTo(tax, 2),
      });
    }
    baseTax += tax;
    remaining -= taxable;
    lower = upper;
  }

  const cess = (baseTax * cessPercent) / 100;
  const totalTax = baseTax + cess;
  return {
    baseTax: roundTo(baseTax, 2),
    cess: roundTo(cess, 2),
    totalTax: roundTo(totalTax, 2),
    effectiveRate: taxableIncome > 0 ? roundTo((totalTax / taxableIncome) * 100, 2) : 0,
    netIncome: roundTo(taxableIncome - totalTax, 2),
    breakdown,
  };
}

export function calculateHourlyRate(
  desiredAnnualIncome: number,
  annualExpenses: number,
  billableHoursPerWeek: number,
  workingWeeksPerYear: number,
  taxBufferPercent = 0
) {
  if (billableHoursPerWeek <= 0 || workingWeeksPerYear <= 0) return null;
  const totalHours = billableHoursPerWeek * workingWeeksPerYear;
  const baseNeeded = desiredAnnualIncome + annualExpenses;
  const grossNeeded =
    taxBufferPercent >= 0 && taxBufferPercent < 95
      ? baseNeeded / (1 - taxBufferPercent / 100)
      : baseNeeded;
  return {
    annualBillableHours: roundTo(totalHours, 1),
    grossRevenueNeeded: roundTo(grossNeeded, 2),
    hourlyRate: roundTo(grossNeeded / totalHours, 2),
    dailyRate: roundTo((grossNeeded / totalHours) * 8, 2),
    monthlyTarget: roundTo(grossNeeded / 12, 2),
  };
}

export function calculateFuelCost(
  distanceKm: number,
  mileageKmPerLitre: number,
  fuelPricePerLitre: number
) {
  if (distanceKm < 0 || mileageKmPerLitre <= 0 || fuelPricePerLitre < 0) return null;
  const litresNeeded = distanceKm / mileageKmPerLitre;
  const totalCost = litresNeeded * fuelPricePerLitre;
  return {
    litresNeeded: roundTo(litresNeeded, 2),
    totalCost: roundTo(totalCost, 2),
    costPerKm: distanceKm > 0 ? roundTo(totalCost / distanceKm, 2) : 0,
  };
}
