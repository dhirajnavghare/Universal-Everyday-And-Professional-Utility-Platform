"use client";

import dynamic from "next/dynamic";
import type { ToolDefinition } from "@/lib/tools/types";

const Loading = () => (
  <div className="py-10 text-center text-sm text-[var(--fg-subtle)]" aria-busy="true">
    Loading tool workspace…
  </div>
);

const EverydayA = {
  AgeCalculatorTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.AgeCalculatorTool),
    { loading: Loading }
  ),
  DateDifferenceTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.DateDifferenceTool),
    { loading: Loading }
  ),
  DateAddSubtractTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.DateAddSubtractTool),
    { loading: Loading }
  ),
  PercentageCalculatorTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.PercentageCalculatorTool),
    { loading: Loading }
  ),
  RatioCalculatorTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.RatioCalculatorTool),
    { loading: Loading }
  ),
  DiscountCalculatorTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.DiscountCalculatorTool),
    { loading: Loading }
  ),
  GstCalculatorTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.GstCalculatorTool),
    { loading: Loading }
  ),
  SimpleInterestTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.SimpleInterestTool),
    { loading: Loading }
  ),
  CompoundInterestTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.CompoundInterestTool),
    { loading: Loading }
  ),
  TipBillSplitterTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.TipBillSplitterTool),
    { loading: Loading }
  ),
  TimeDurationTool: dynamic(
    () => import("@/features/calculators/EverydayToolsA").then((m) => m.TimeDurationTool),
    { loading: Loading }
  ),
};

const EverydayB = {
  UnitConverterTool: dynamic(
    () => import("@/features/calculators/EverydayToolsB").then((m) => m.UnitConverterTool),
    { loading: Loading }
  ),
  UnitPriceComparisonTool: dynamic(
    () => import("@/features/calculators/EverydayToolsB").then((m) => m.UnitPriceComparisonTool),
    { loading: Loading }
  ),
  NumberToWordsTool: dynamic(
    () => import("@/features/calculators/EverydayToolsB").then((m) => m.NumberToWordsTool),
    { loading: Loading }
  ),
  RomanNumeralTool: dynamic(
    () => import("@/features/calculators/EverydayToolsB").then((m) => m.RomanNumeralTool),
    { loading: Loading }
  ),
  CountdownTimerTool: dynamic(
    () => import("@/features/calculators/EverydayToolsB").then((m) => m.CountdownTimerTool),
    { loading: Loading }
  ),
  StopwatchTool: dynamic(
    () => import("@/features/calculators/EverydayToolsB").then((m) => m.StopwatchTool),
    { loading: Loading }
  ),
  WorldClockTool: dynamic(
    () => import("@/features/calculators/EverydayToolsB").then((m) => m.WorldClockTool),
    { loading: Loading }
  ),
  TimezoneConverterTool: dynamic(
    () => import("@/features/calculators/EverydayToolsB").then((m) => m.TimezoneConverterTool),
    { loading: Loading }
  ),
};

const Productivity = {
  WorkingDaysTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsA").then((m) => m.WorkingDaysTool),
    { loading: Loading }
  ),
  WorkingHoursTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsA").then((m) => m.WorkingHoursTool),
    { loading: Loading }
  ),
  TimesheetTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsA").then((m) => m.TimesheetTool),
    { loading: Loading }
  ),
  OvertimeTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsA").then((m) => m.OvertimeTool),
    { loading: Loading }
  ),
  AttendanceCalculatorTool: dynamic(
    () =>
      import("@/features/productivity/ProductivityToolsA").then((m) => m.AttendanceCalculatorTool),
    { loading: Loading }
  ),
  LeaveBalanceTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsA").then((m) => m.LeaveBalanceTool),
    { loading: Loading }
  ),
  WorkExperienceTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsA").then((m) => m.WorkExperienceTool),
    { loading: Loading }
  ),
  NoticePeriodTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsA").then((m) => m.NoticePeriodTool),
    { loading: Loading }
  ),
  SalaryIncrementTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsA").then((m) => m.SalaryIncrementTool),
    { loading: Loading }
  ),
  SalaryComparisonTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsA").then((m) => m.SalaryComparisonTool),
    { loading: Loading }
  ),
  MeetingTimezoneTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsB").then((m) => m.MeetingTimezoneTool),
    { loading: Loading }
  ),
  ProjectDurationTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsB").then((m) => m.ProjectDurationTool),
    { loading: Loading }
  ),
  PriorityMatrixTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsB").then((m) => m.PriorityMatrixTool),
    { loading: Loading }
  ),
  PomodoroTimerTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsB").then((m) => m.PomodoroTimerTool),
    { loading: Loading }
  ),
  PlannerTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsB").then((m) => m.PlannerTool),
    { loading: Loading }
  ),
  TimelineGeneratorTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsB").then((m) => m.TimelineGeneratorTool),
    { loading: Loading }
  ),
  ShiftPlannerTool: dynamic(
    () => import("@/features/productivity/ProductivityToolsB").then((m) => m.ShiftPlannerTool),
    { loading: Loading }
  ),
};

const Developer = {
  CodeFormatterTool: dynamic(
    () => import("@/features/developer/FormattersAndCode").then((m) => m.CodeFormatterTool),
    { loading: Loading }
  ),
  EncoderDecoderTool: dynamic(
    () => import("@/features/developer/FormattersAndCode").then((m) => m.EncoderDecoderTool),
    { loading: Loading }
  ),
  MarkdownEditorTool: dynamic(
    () => import("@/features/developer/FormattersAndCode").then((m) => m.MarkdownEditorTool),
    { loading: Loading }
  ),
  CsvJsonTool: dynamic(
    () => import("@/features/developer/FormattersAndCode").then((m) => m.CsvJsonTool),
    { loading: Loading }
  ),
  TextDiffTool: dynamic(
    () => import("@/features/developer/FormattersAndCode").then((m) => m.TextDiffTool),
    { loading: Loading }
  ),
  PasswordGeneratorTool: dynamic(
    () => import("@/features/developer/SecurityAndRef").then((m) => m.PasswordGeneratorTool),
    { loading: Loading }
  ),
  UuidGeneratorTool: dynamic(
    () => import("@/features/developer/SecurityAndRef").then((m) => m.UuidGeneratorTool),
    { loading: Loading }
  ),
  HashGeneratorTool: dynamic(
    () => import("@/features/developer/SecurityAndRef").then((m) => m.HashGeneratorTool),
    { loading: Loading }
  ),
  RegexTesterTool: dynamic(
    () => import("@/features/developer/SecurityAndRef").then((m) => m.RegexTesterTool),
    { loading: Loading }
  ),
  JwtDecoderTool: dynamic(
    () => import("@/features/developer/SecurityAndRef").then((m) => m.JwtDecoderTool),
    { loading: Loading }
  ),
  CronBuilderTool: dynamic(
    () => import("@/features/developer/SecurityAndRef").then((m) => m.CronBuilderTool),
    { loading: Loading }
  ),
  UnixTimestampTool: dynamic(
    () => import("@/features/developer/SecurityAndRef").then((m) => m.UnixTimestampTool),
    { loading: Loading }
  ),
  ColorTool: dynamic(() => import("@/features/developer/SecurityAndRef").then((m) => m.ColorTool), {
    loading: Loading,
  }),
  LoremGeneratorTool: dynamic(
    () => import("@/features/developer/SecurityAndRef").then((m) => m.LoremGeneratorTool),
    { loading: Loading }
  ),
  QrGeneratorTool: dynamic(
    () => import("@/features/developer/SecurityAndRef").then((m) => m.QrGeneratorTool),
    { loading: Loading }
  ),
  ReferenceTableTool: dynamic(
    () => import("@/features/developer/SecurityAndRef").then((m) => m.ReferenceTableTool),
    { loading: Loading }
  ),
};

const Education = {
  MarksCalculatorTool: dynamic(
    () => import("@/features/education/EducationTools").then((m) => m.MarksCalculatorTool),
    { loading: Loading }
  ),
  GradeCalculatorTool: dynamic(
    () => import("@/features/education/EducationTools").then((m) => m.GradeCalculatorTool),
    { loading: Loading }
  ),
  GpaCalculatorTool: dynamic(
    () => import("@/features/education/EducationTools").then((m) => m.GpaCalculatorTool),
    { loading: Loading }
  ),
  CgpaCalculatorTool: dynamic(
    () => import("@/features/education/EducationTools").then((m) => m.CgpaCalculatorTool),
    { loading: Loading }
  ),
  ScientificCalculatorTool: dynamic(
    () => import("@/features/education/EducationTools").then((m) => m.ScientificCalculatorTool),
    { loading: Loading }
  ),
  RandomPickerTool: dynamic(
    () => import("@/features/education/EducationTools").then((m) => m.RandomPickerTool),
    { loading: Loading }
  ),
  MultiplicationTablesTool: dynamic(
    () => import("@/features/education/EducationTools").then((m) => m.MultiplicationTablesTool),
    { loading: Loading }
  ),
  TimetableBuilderTool: dynamic(
    () => import("@/features/education/EducationTools").then((m) => m.TimetableBuilderTool),
    { loading: Loading }
  ),
};

const Finance = {
  EmiCalculatorTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.EmiCalculatorTool),
    { loading: Loading }
  ),
  LoanComparisonTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.LoanComparisonTool),
    { loading: Loading }
  ),
  SipCalculatorTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.SipCalculatorTool),
    { loading: Loading }
  ),
  InflationCalculatorTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.InflationCalculatorTool),
    { loading: Loading }
  ),
  SavingsGoalTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.SavingsGoalTool),
    { loading: Loading }
  ),
  SalaryCalculatorTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.SalaryCalculatorTool),
    { loading: Loading }
  ),
  TaxEstimatorTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.TaxEstimatorTool),
    { loading: Loading }
  ),
  MarginMarkupTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.MarginMarkupTool),
    { loading: Loading }
  ),
  BreakEvenTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.BreakEvenTool),
    { loading: Loading }
  ),
  ElectricityEstimatorTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.ElectricityEstimatorTool),
    { loading: Loading }
  ),
  FuelCostTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.FuelCostTool),
    { loading: Loading }
  ),
  HourlyRateTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.HourlyRateTool),
    { loading: Loading }
  ),
  BudgetPlannerTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.BudgetPlannerTool),
    { loading: Loading }
  ),
  ExpenseSplitterTool: dynamic(
    () => import("@/features/finance/FinanceTools").then((m) => m.ExpenseSplitterTool),
    { loading: Loading }
  ),
};

const Documents = {
  PdfTool: dynamic(() => import("@/features/documents/PdfAndImageTools").then((m) => m.PdfTool), {
    loading: Loading,
  }),
  PdfToImageTool: dynamic(
    () => import("@/features/documents/PdfAndImageTools").then((m) => m.PdfToImageTool),
    { loading: Loading }
  ),
  ImageTool: dynamic(
    () => import("@/features/documents/PdfAndImageTools").then((m) => m.ImageTool),
    { loading: Loading }
  ),
  TextCounterTool: dynamic(
    () => import("@/features/documents/TextTools").then((m) => m.TextCounterTool),
    { loading: Loading }
  ),
  TextTransformTool: dynamic(
    () => import("@/features/documents/TextTools").then((m) => m.TextTransformTool),
    { loading: Loading }
  ),
};

const Writing = {
  TemplateGeneratorTool: dynamic(
    () => import("@/features/writing/WritingTools").then((m) => m.TemplateGeneratorTool),
    { loading: Loading }
  ),
  ReadabilityCheckerTool: dynamic(
    () => import("@/features/writing/WritingTools").then((m) => m.ReadabilityCheckerTool),
    { loading: Loading }
  ),
};

const Lifestyle = {
  BirthdayCalculatorTool: dynamic(
    () => import("@/features/lifestyle/LifestyleTools").then((m) => m.BirthdayCalculatorTool),
    { loading: Loading }
  ),
  BmiCalculatorTool: dynamic(
    () => import("@/features/lifestyle/LifestyleTools").then((m) => m.BmiCalculatorTool),
    { loading: Loading }
  ),
  CalorieCalculatorTool: dynamic(
    () => import("@/features/lifestyle/LifestyleTools").then((m) => m.CalorieCalculatorTool),
    { loading: Loading }
  ),
  WaterIntakeTool: dynamic(
    () => import("@/features/lifestyle/LifestyleTools").then((m) => m.WaterIntakeTool),
    { loading: Loading }
  ),
  ChecklistPlannerTool: dynamic(
    () => import("@/features/lifestyle/LifestyleTools").then((m) => m.ChecklistPlannerTool),
    { loading: Loading }
  ),
  HabitTrackerTool: dynamic(
    () => import("@/features/lifestyle/LifestyleTools").then((m) => m.HabitTrackerTool),
    { loading: Loading }
  ),
};

const Business = {
  BusinessDocGeneratorTool: dynamic(
    () => import("@/features/business/BusinessTools").then((m) => m.BusinessDocGeneratorTool),
    { loading: Loading }
  ),
  LineItemEstimatorTool: dynamic(
    () => import("@/features/business/BusinessTools").then((m) => m.LineItemEstimatorTool),
    { loading: Loading }
  ),
  InventoryWorksheetTool: dynamic(
    () => import("@/features/business/BusinessTools").then((m) => m.InventoryWorksheetTool),
    { loading: Loading }
  ),
  ExpenseTrackerTool: dynamic(
    () => import("@/features/business/BusinessTools").then((m) => m.ExpenseTrackerTool),
    { loading: Loading }
  ),
  CashFlowPlannerTool: dynamic(
    () => import("@/features/business/BusinessTools").then((m) => m.CashFlowPlannerTool),
    { loading: Loading }
  ),
  PaymentDueDateTool: dynamic(
    () => import("@/features/business/BusinessTools").then((m) => m.PaymentDueDateTool),
    { loading: Loading }
  ),
};

export function ToolRenderer({ tool }: { tool: ToolDefinition }) {
  const c = tool.config ?? {};
  switch (tool.componentKey) {
    case "age-calculator":
      return <EverydayA.AgeCalculatorTool />;
    case "date-difference":
      return <EverydayA.DateDifferenceTool />;
    case "date-add-subtract":
      return <EverydayA.DateAddSubtractTool />;
    case "percentage-calculator":
      return <EverydayA.PercentageCalculatorTool />;
    case "ratio-calculator":
      return <EverydayA.RatioCalculatorTool />;
    case "discount-calculator":
      return <EverydayA.DiscountCalculatorTool />;
    case "simple-interest":
      return <EverydayA.SimpleInterestTool />;
    case "compound-interest":
      return <EverydayA.CompoundInterestTool />;
    case "tip-bill-splitter":
      return <EverydayA.TipBillSplitterTool mode={String(c.mode ?? "bill")} />;
    case "time-duration":
      return <EverydayA.TimeDurationTool />;

    case "unit-converter":
      return (
        <EverydayB.UnitConverterTool
          unitCategory={String(c.unitCategory ?? "length")}
          defaultFrom={String(c.defaultFrom ?? "km")}
          defaultTo={String(c.defaultTo ?? "mi")}
        />
      );
    case "unit-price":
      return <EverydayB.UnitPriceComparisonTool />;
    case "number-to-words":
      return <EverydayB.NumberToWordsTool />;
    case "roman-numeral":
      return <EverydayB.RomanNumeralTool />;
    case "countdown-timer":
      return <EverydayB.CountdownTimerTool preset={String(c.preset ?? "event")} />;
    case "stopwatch":
      return <EverydayB.StopwatchTool />;
    case "world-clock":
      return <EverydayB.WorldClockTool />;
    case "timezone-converter":
      return <EverydayB.TimezoneConverterTool />;

    case "working-days":
      return <Productivity.WorkingDaysTool mode={String(c.mode ?? "working")} />;
    case "working-hours":
      return <Productivity.WorkingHoursTool />;
    case "timesheet":
      return <Productivity.TimesheetTool />;
    case "overtime-calculator":
      return <Productivity.OvertimeTool />;
    case "attendance-calculator":
      return <Productivity.AttendanceCalculatorTool />;
    case "leave-balance":
      return <Productivity.LeaveBalanceTool />;
    case "work-experience":
      return <Productivity.WorkExperienceTool />;
    case "notice-period":
      return <Productivity.NoticePeriodTool />;
    case "salary-increment":
      return <Productivity.SalaryIncrementTool />;
    case "salary-comparison":
      return <Productivity.SalaryComparisonTool />;
    case "meeting-timezone":
      return <Productivity.MeetingTimezoneTool />;
    case "project-duration":
      return <Productivity.ProjectDurationTool />;
    case "priority-matrix":
      return <Productivity.PriorityMatrixTool />;
    case "pomodoro-timer":
      return <Productivity.PomodoroTimerTool />;
    case "planner-tool":
      return <Productivity.PlannerTool plannerType={String(c.plannerType ?? "daily")} />;
    case "timeline-generator":
      return <Productivity.TimelineGeneratorTool preset={String(c.preset ?? "work")} />;
    case "shift-planner":
      return <Productivity.ShiftPlannerTool />;

    case "code-formatter":
      return <Developer.CodeFormatterTool mode={String(c.mode ?? "json")} />;
    case "encoder-decoder":
      return <Developer.EncoderDecoderTool mode={String(c.mode ?? "base64")} />;
    case "markdown-editor":
      return <Developer.MarkdownEditorTool />;
    case "csv-json-tool":
      return <Developer.CsvJsonTool direction={String(c.direction ?? "csv-to-json")} />;
    case "text-diff":
      return <Developer.TextDiffTool />;
    case "uuid-generator":
      return <Developer.UuidGeneratorTool />;
    case "hash-generator":
      return <Developer.HashGeneratorTool />;
    case "regex-tester":
      return <Developer.RegexTesterTool />;
    case "cron-builder":
      return <Developer.CronBuilderTool />;
    case "unix-timestamp":
      return <Developer.UnixTimestampTool />;
    case "color-tool":
      return <Developer.ColorTool />;
    case "lorem-generator":
      return <Developer.LoremGeneratorTool />;
    case "qr-generator":
      return <Developer.QrGeneratorTool />;
    case "reference-table":
      return <Developer.ReferenceTableTool dataset={String(c.dataset ?? "http-status")} />;

    case "marks-calculator":
      return <Education.MarksCalculatorTool showStats={Boolean(c.showStats)} />;
    case "grade-calculator":
      return <Education.GradeCalculatorTool />;
    case "gpa-calculator":
      return <Education.GpaCalculatorTool />;
    case "cgpa-calculator":
      return <Education.CgpaCalculatorTool />;
    case "scientific-calculator":
      return <Education.ScientificCalculatorTool />;
    case "random-picker":
      return <Education.RandomPickerTool />;
    case "multiplication-tables":
      return <Education.MultiplicationTablesTool />;
    case "timetable-builder":
      return <Education.TimetableBuilderTool mode={String(c.mode ?? "study")} />;

    case "margin-markup":
      return <Finance.MarginMarkupTool mode={String(c.mode ?? "margin")} />;
    case "break-even":
      return <Finance.BreakEvenTool />;
    case "electricity-estimator":
      return <Finance.ElectricityEstimatorTool />;
    case "fuel-cost":
      return <Finance.FuelCostTool />;
    case "hourly-rate":
      return <Finance.HourlyRateTool />;
    case "budget-planner":
      return <Finance.BudgetPlannerTool mode={String(c.mode ?? "budget")} />;
    case "expense-splitter":
      return <Finance.ExpenseSplitterTool />;

    case "pdf-tool":
      return <Documents.PdfTool action={String(c.action ?? "merge")} />;
    case "pdf-to-image":
      return <Documents.PdfToImageTool />;
    case "image-tool":
      return <Documents.ImageTool action={String(c.action ?? "compress")} />;
    case "text-counter":
      return <Documents.TextCounterTool />;
    case "text-transform":
      return <Documents.TextTransformTool mode={String(c.mode ?? "case")} />;

    case "template-generator":
      return <Writing.TemplateGeneratorTool pack={String(c.pack ?? "professional-email")} />;
    case "readability-checker":
      return <Writing.ReadabilityCheckerTool />;

    case "birthday-calculator":
      return <Lifestyle.BirthdayCalculatorTool />;
    case "checklist-planner":
      return <Lifestyle.ChecklistPlannerTool preset={String(c.preset ?? "shopping")} />;
    case "habit-tracker":
      return <Lifestyle.HabitTrackerTool />;

    case "line-item-estimator":
      return <Business.LineItemEstimatorTool preset={String(c.preset ?? "freelance")} />;
    case "inventory-worksheet":
      return <Business.InventoryWorksheetTool />;
    case "expense-tracker":
      return <Business.ExpenseTrackerTool />;
    case "cash-flow-planner":
      return <Business.CashFlowPlannerTool />;
    case "payment-due-date":
      return <Business.PaymentDueDateTool />;

    default:
      return (
        <p className="text-sm text-red-700">
          This tool configuration (&ldquo;{tool.componentKey}&rdquo;) is not registered yet.
        </p>
      );
  }
}
