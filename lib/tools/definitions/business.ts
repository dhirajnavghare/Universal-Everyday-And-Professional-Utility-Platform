import type { ToolDefinition } from "../types";

export const BUSINESS_TOOLS: ToolDefinition[] = [
  {
    slug: "profit-calculator",
    name: "Profit Calculator",
    shortDescription: "Calculate basic profit, margin %, and ROI from revenue and expenses.",
    category: "business",
    keywords: ["net profit", "business profit", "roi calculator"],
    componentKey: "margin-markup",
    config: { mode: "profit" },
    relatedSlugs: ["profit-margin-calculator", "break-even-calculator", "cash-flow-planner"],
  },
  {
    slug: "pricing-calculator",
    name: "Pricing Calculator",
    shortDescription: "Estimate selling price from unit cost and desired margin.",
    category: "business",
    keywords: ["product pricing", "selling price", "retail price"],
    componentKey: "margin-markup",
    config: { mode: "pricing" },
    relatedSlugs: ["markup-calculator", "profit-margin-calculator", "discount-calculator"],
  },
  {
    slug: "inventory-worksheet",
    name: "Inventory Worksheet",
    shortDescription:
      "Track SKU stock quantities, reorder levels, and inventory value with CSV export and print view.",
    category: "business",
    keywords: ["stock sheet", "sku tracker", "reorder tracker"],
    componentKey: "inventory-worksheet",
    relatedSlugs: ["expense-tracker", "cash-flow-planner", "csv-to-json-converter"],
    printable: true,
    privacyNote: "Saved locally in your browser.",
  },
  {
    slug: "expense-tracker",
    name: "Expense Tracker",
    shortDescription:
      "Log business or freelance expenses by category, total them, and export CSV locally.",
    category: "business",
    keywords: ["business expenses", "cost log", "receipt tracker"],
    componentKey: "expense-tracker",
    relatedSlugs: ["cash-flow-planner", "profit-calculator", "monthly-budget-planner"],
    printable: true,
    privacyNote: "Saved locally in your browser.",
  },
  {
    slug: "cash-flow-planner",
    name: "Cash-Flow Planner",
    shortDescription:
      "Project monthly inflows, outflows, net cash flow, and ending cash balance over multiple months.",
    category: "business",
    keywords: ["cashflow forecast", "runway planner", "inflow outflow"],
    componentKey: "cash-flow-planner",
    relatedSlugs: ["expense-tracker", "break-even-calculator", "profit-calculator"],
    printable: true,
  },
  {
    slug: "hourly-rate-calculator",
    name: "Hourly Rate Calculator",
    shortDescription:
      "Estimate freelance hourly, daily, and monthly billing targets from desired income and hours.",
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
    name: "Freelance Project Estimator",
    shortDescription:
      "Estimate project scope totals from task hours, hourly rate, and optional buffer %.",
    category: "business",
    keywords: ["project quote", "scope estimate", "freelance bid"],
    componentKey: "line-item-estimator",
    config: { preset: "freelance" },
    relatedSlugs: [
      "hourly-rate-calculator",
      "client-project-timeline",
      "project-duration-calculator",
    ],
    printable: true,
  },
  {
    slug: "client-project-timeline",
    name: "Client Project Timeline",
    shortDescription:
      "Map out client project phases, milestones, review dates, and deliverables ready to share/print.",
    category: "business",
    keywords: ["client schedule", "project roadmap", "delivery timeline"],
    componentKey: "timeline-generator",
    config: { preset: "client" },
    relatedSlugs: [
      "work-timeline-generator",
      "freelance-project-estimator",
      "payment-due-date-calculator",
    ],
    printable: true,
  },
  {
    slug: "payment-due-date-calculator",
    name: "Payment Due Date Calculator",
    shortDescription:
      "Compute Net 7, Net 15, Net 30, Net 45, Net 60, or custom due dates from any start date.",
    category: "business",
    keywords: ["net 30", "due date calculator", "payment terms"],
    componentKey: "payment-due-date",
    relatedSlugs: [
      "business-days-calculator",
      "date-add-subtract-calculator",
      "deadline-calculator",
    ],
  },
];
