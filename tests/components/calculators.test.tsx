import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  AgeCalculatorTool,
  GstCalculatorTool,
  PercentageCalculatorTool,
} from "@/features/calculators/EverydayToolsA";
import { EmiCalculatorTool } from "@/features/finance/FinanceTools";
import { WorkingDaysTool } from "@/features/productivity/ProductivityToolsA";
import { JwtDecoderTool, PasswordGeneratorTool } from "@/features/developer/SecurityAndRef";
import { TextCounterTool } from "@/features/documents/TextTools";
import { BmiCalculatorTool } from "@/features/lifestyle/LifestyleTools";
import { BusinessDocGeneratorTool } from "@/features/business/BusinessTools";
import { CopyButton } from "@/components/tools/ActionButtons";

describe("Interactive Tool Components (React Testing Library)", () => {
  it("AgeCalculatorTool recalculates and handles future DOB error + reset", async () => {
    const user = userEvent.setup();
    render(<AgeCalculatorTool />);
    const dob = screen.getByLabelText("Date of Birth");
    const asOf = screen.getByLabelText("Calculate as of");

    await user.clear(dob);
    await user.type(dob, "2000-01-01");
    await user.clear(asOf);
    await user.type(asOf, "2025-01-01");
    expect(screen.getByText("25y 0m 0d")).toBeInTheDocument();

    // Invalid: DOB after asOf
    await user.clear(dob);
    await user.type(dob, "2030-01-01");
    expect(screen.getByText(/on or before the target date/i)).toBeInTheDocument();

    // Reset restores valid default
    await user.click(screen.getByRole("button", { name: /Reset/i }));
    expect(screen.queryByText(/on or before the target date/i)).not.toBeInTheDocument();
  });

  it("GstCalculatorTool switches rate presets and inclusive/exclusive modes", async () => {
    const user = userEvent.setup();
    render(<GstCalculatorTool />);

    const amt = screen.getByLabelText("Amount");
    await user.clear(amt);
    await user.type(amt, "1000");
    await user.click(screen.getByRole("button", { name: "18% GST" }));
    expect(screen.getByText(/₹1,180\.00/)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Calculation Mode"), "inclusive");
    await user.clear(amt);
    await user.type(amt, "1180");
    expect(screen.getByText(/₹1,000\.00/)).toBeInTheDocument();
  });

  it("PercentageCalculatorTool handles zero division safely", async () => {
    const user = userEvent.setup();
    render(<PercentageCalculatorTool />);
    const y = screen.getByLabelText("Value Y");
    await user.clear(y);
    await user.type(y, "0");
    expect(screen.getAllByText(/Cannot divide by 0/i).length).toBeGreaterThanOrEqual(1);
  });

  it("EmiCalculatorTool updates live EMI when inputs change and rejects zero principal", async () => {
    const user = userEvent.setup();
    render(<EmiCalculatorTool />);
    const p = screen.getByLabelText("Loan Amount");
    const r = screen.getByLabelText("Interest Rate (% / yr)");
    const y = screen.getByLabelText("Tenure (Years)");

    await user.clear(p);
    await user.type(p, "100000");
    await user.clear(r);
    await user.type(r, "12");
    await user.clear(y);
    await user.type(y, "1");
    expect(screen.getByText(/8,884\.88/)).toBeInTheDocument();

    await user.clear(p);
    await user.type(p, "0");
    expect(screen.getByText(/positive loan amount/i)).toBeInTheDocument();
  });

  it("WorkingDaysTool toggles weekend days interactively", async () => {
    const user = userEvent.setup();
    render(<WorkingDaysTool mode="working" />);
    const satBtn = screen.getByRole("button", { name: "Sat" });
    expect(satBtn).toHaveAttribute("aria-pressed", "true");
    await user.click(satBtn);
    expect(satBtn).toHaveAttribute("aria-pressed", "false");
  });

  it("JwtDecoderTool explicitly marks header and payload as not verified", () => {
    render(<JwtDecoderTool />);
    expect(screen.getByText(/Header \(Not verified\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Payload \(Not verified\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Unverified Decode Only/i)).toBeInTheDocument();
  });

  it("PasswordGeneratorTool shows error when all character sets are disabled", async () => {
    const user = userEvent.setup();
    render(<PasswordGeneratorTool />);
    const checkboxes = screen.getAllByRole("checkbox");
    for (const cb of checkboxes) {
      if ((cb as HTMLInputElement).checked) await user.click(cb);
    }
    expect(screen.getByText(/Select at least one character set/i)).toBeInTheDocument();
  });

  it("TextCounterTool updates live word count and clears on Reset", async () => {
    const user = userEvent.setup();
    render(<TextCounterTool />);
    const ta = screen.getByLabelText("Text to analyze");
    await user.clear(ta);
    await user.type(ta, "One two three four");
    expect(screen.getByText("4")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Clear/i }));
    expect(ta).toHaveValue("");
  });

  it("BmiCalculatorTool calculates BMI and category cleanly", async () => {
    const user = userEvent.setup();
    render(<BmiCalculatorTool />);
    expect(screen.getByText("Normal weight")).toBeInTheDocument();
    const weight = screen.getByDisplayValue("70");
    await user.clear(weight);
    await user.type(weight, "80");
    // 80 / (1.72^2) = 27.0 -> Overweight
    expect(screen.getByText("Overweight")).toBeInTheDocument();
    await user.clear(weight);
    await user.type(weight, "90");
    // 90 / (1.72^2) = 30.4 -> Obese range
    expect(screen.getByText("Obese range")).toBeInTheDocument();
  });

  it("BusinessDocGeneratorTool adds line items and recomputes total", async () => {
    const user = userEvent.setup();
    render(<BusinessDocGeneratorTool docType="Invoice" />);
    expect(screen.getByText("INVOICE")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Add Line Item/i }));
    expect(screen.getAllByLabelText("Remove line item")).toHaveLength(3);
  });

  it("CopyButton handles clipboard success cleanly", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    Object.defineProperty(window, "isSecureContext", { value: true, configurable: true });

    render(<CopyButton text="sample-result" />);
    await user.click(screen.getByRole("button", { name: /Copy result/i }));
    expect(writeText).toHaveBeenCalledWith("sample-result");
    expect(await screen.findByText(/Copied/i)).toBeInTheDocument();
  });
});
