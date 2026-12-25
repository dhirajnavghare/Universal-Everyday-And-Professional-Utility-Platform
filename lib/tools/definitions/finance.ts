import type { ToolDefinition } from "../types";

export const FINANCE_TOOLS: ToolDefinition[] = [
  {
    slug: "monthly-budget-planner",
    name: "Monthly & Household Budget Planner",
    shortDescription:
      "Plan income vs. essential, discretionary, and savings categories with live balance totals.",
    category: "finance",
    keywords: ["home budget", "50 30 20 budget", "income expense planner"],
    componentKey: "budget-planner",
    config: { mode: "budget" },
    relatedSlugs: ["expense-splitter", "bill-splitter"],
    printable: true,
    privacyNote: "Budget items are stored locally in your browser.",
    featured: true,
  },
  {
    slug: "expense-splitter",
    name: "Group Expense Settlement Splitter",
    shortDescription:
      "Track multiple payers across a trip or shared flat and compute the fewest who-pays-whom settlements.",
    category: "finance",
    keywords: ["split group expenses", "trip settle up", "roommate bills", "who owes whom"],
    componentKey: "expense-splitter",
    relatedSlugs: ["bill-splitter", "freelance-project-estimator", "monthly-budget-planner"],
  },
  {
    slug: "profit-margin-calculator",
    name: "Profit, Margin & Markup Calculator",
    shortDescription:
      "Calculate gross profit, profit margin %, and equivalent markup % from cost and selling price.",
    category: "finance",
    secondaryCategories: ["business"],
    keywords: ["gross margin", "net margin", "profit percent", "cost vs revenue"],
    componentKey: "margin-markup",
    relatedSlugs: ["break-even-calculator"],
  },
  {
    slug: "break-even-calculator",
    name: "Break-Even Calculator",
    shortDescription: "Find how many units you need to sell to cover fixed and variable costs.",
    category: "finance",
    secondaryCategories: ["business"],
    keywords: ["break even point", "contribution margin", "startup cost recovery"],
    componentKey: "break-even",
    relatedSlugs: ["profit-margin-calculator"],
  },
  {
    slug: "electricity-bill-estimator",
    name: "Electricity Bill Estimator",
    shortDescription:
      "Estimate monthly electricity consumption (kWh) and bill across household appliances.",
    category: "finance",
    keywords: ["power bill", "kwh calculator", "ac electricity cost", "appliance wattage"],
    componentKey: "electricity-estimator",
    relatedSlugs: ["monthly-budget-planner", "freelance-project-estimator"],
  },
  {
    slug: "fuel-cost-calculator",
    name: "Fuel Cost Calculator",
    shortDescription:
      "Calculate fuel needed, total trip fuel cost, and cost per kilometre for any journey.",
    category: "finance",
    secondaryCategories: ["lifestyle"],
    keywords: ["petrol cost", "diesel cost", "trip fuel", "mileage calculator"],
    componentKey: "fuel-cost",
    relatedSlugs: ["freelance-project-estimator", "daily-planner", "unit-converter"],
  },
];
