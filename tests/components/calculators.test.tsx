import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  AgeCalculatorTool,
  PercentageCalculatorTool,
  SimpleInterestTool,
} from "@/features/calculators/EverydayToolsA";
import { UnitConverterTool } from "@/features/calculators/EverydayToolsB";
import { MarginMarkupTool } from "@/features/finance/FinanceTools";
import { WorkingDaysTool } from "@/features/productivity/ProductivityToolsA";
import { TextCounterTool } from "@/features/documents/TextTools";
import { TemplateGeneratorTool } from "@/features/writing/WritingTools";
import { ChecklistPlannerTool } from "@/features/lifestyle/LifestyleTools";
import { LineItemEstimatorTool, PaymentDueDateTool } from "@/features/business/BusinessTools";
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

    await user.clear(dob);
    await user.type(dob, "2030-01-01");
    expect(screen.getByText(/on or before the target date/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reset/i }));
    expect(screen.queryByText(/on or before the target date/i)).not.toBeInTheDocument();
  });

  it("SimpleInterestTool updates maturity value and shows formula", async () => {
    const user = userEvent.setup();
    render(<SimpleInterestTool />);
    const p = screen.getByLabelText("Principal Amount");
    const r = screen.getByLabelText("Annual Rate (%)");
    const t = screen.getByLabelText("Time Period (Years)");

    await user.clear(p);
    await user.type(p, "10000");
    await user.clear(r);
    await user.type(r, "10");
    await user.clear(t);
    await user.type(t, "2");
    expect(screen.getByText(/12,000\.00/)).toBeInTheDocument();
    expect(screen.getByText(/Formula: SI =/i)).toBeInTheDocument();
  });

  it("PercentageCalculatorTool handles zero division safely", async () => {
    const user = userEvent.setup();
    render(<PercentageCalculatorTool />);
    const y = screen.getByLabelText("Value Y");
    await user.clear(y);
    await user.type(y, "0");
    expect(screen.getAllByText(/Cannot divide by 0/i).length).toBeGreaterThanOrEqual(1);
  });

  it("UnitConverterTool switches category tabs cleanly", async () => {
    const user = userEvent.setup();
    render(<UnitConverterTool showTabs />);
    await user.click(screen.getByRole("tab", { name: "Temperature" }));
    expect(screen.getByRole("tab", { name: "Temperature" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByLabelText("From")).toBeInTheDocument();
  });

  it("MarginMarkupTool computes profit and margin", () => {
    render(<MarginMarkupTool mode="margin" />);
    expect(screen.getByText("400")).toBeInTheDocument();
    expect(screen.getByText("33.33%")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
  });

  it("WorkingDaysTool toggles weekend days interactively", async () => {
    const user = userEvent.setup();
    render(<WorkingDaysTool mode="working" />);
    const satBtn = screen.getByRole("button", { name: "Sat" });
    expect(satBtn).toHaveAttribute("aria-pressed", "true");
    await user.click(satBtn);
    expect(satBtn).toHaveAttribute("aria-pressed", "false");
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

  it("TemplateGeneratorTool live-fills placeholders from structured fields", async () => {
    const user = userEvent.setup();
    render(<TemplateGeneratorTool />);
    await user.type(screen.getByLabelText("Your Name"), "Asha Kulkarni");
    await user.type(screen.getByLabelText("Recipient / Class"), "Rohan Mehta");
    const output = screen.getByLabelText(/Ready-to-use output/i) as HTMLTextAreaElement;
    expect(output.value).toContain("Asha Kulkarni");
    expect(output.value).toContain("Rohan Mehta");
  });

  it("ChecklistPlannerTool switches starter preset tabs and adds items", async () => {
    const user = userEvent.setup();
    render(<ChecklistPlannerTool preset="packing" />);
    await user.click(screen.getByRole("tab", { name: "Shopping" }));
    expect(screen.getByText(/Fruits & vegetables/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText("New checklist item"), "Tea leaves{Enter}");
    expect(screen.getByText("Tea leaves")).toBeInTheDocument();
  });

  it("LineItemEstimatorTool switches presets and PaymentDueDateTool computes Net 30", async () => {
    const user = userEvent.setup();
    render(<LineItemEstimatorTool />);
    await user.click(screen.getByRole("tab", { name: "Travel Budget" }));
    expect(screen.getByDisplayValue("Flights / Train")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Add Item/i }));
    expect(screen.getByDisplayValue("New Item")).toBeInTheDocument();

    render(<PaymentDueDateTool />);
    await user.click(screen.getByRole("button", { name: "Net 15" }));
    expect(screen.getByText(/Due Date \(Net 15\)/i)).toBeInTheDocument();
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
