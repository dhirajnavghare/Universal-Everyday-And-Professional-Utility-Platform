import type { ToolDefinition } from "../types";

export const BUSINESS_TOOLS: ToolDefinition[] = [
  {
    slug: "hourly-rate-calculator",
    name: "Hourly Rate Calculator",
    shortDescription:
      "Estimate freelance hourly, daily, and monthly billing targets from desired income and billable hours.",
    category: "business",
    keywords: ["freelance rate", "consulting rate", "what should i charge"],
    componentKey: "hourly-rate",
    relatedSlugs: [
      "freelance-project-estimator",
      "salary-comparison-calculator",
      "timesheet-calculator",
    ],
  },
  {
    slug: "freelance-project-estimator",
    name: "Project & Budget Estimator",
    shortDescription:
      "Build itemized estimates for freelance projects, home renovations, or travel budgets with optional contingency buffer %.",
    category: "business",
    secondaryCategories: ["finance", "lifestyle"],
    keywords: [
      "project quote",
      "scope estimate",
      "freelance bid",
      "home renovation estimator",
      "travel budget calculator",
    ],
    componentKey: "line-item-estimator",
    config: { preset: "freelance" },
    relatedSlugs: [
      "hourly-rate-calculator",
      "payment-due-date-calculator",
      "profit-margin-calculator",
    ],
    printable: true,
  },
  {
    slug: "payment-due-date-calculator",
    name: "Payment Due Date Calculator",
    shortDescription:
      "Compute invoice due dates quickly for Net 7, 15, 30, 45, 60, or custom payment terms.",
    category: "business",
    keywords: ["net 30", "invoice due date", "payment terms"],
    componentKey: "payment-due-date",
    relatedSlugs: [
      "working-days-calculator",
      "freelance-project-estimator",
      "date-add-subtract-calculator",
    ],
  },
];
