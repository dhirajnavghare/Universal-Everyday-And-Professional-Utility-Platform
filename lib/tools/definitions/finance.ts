import type { ToolDefinition } from "../types";

export const FINANCE_TOOLS: ToolDefinition[] = [
  {
    slug: "monthly-budget-planner",
    name: "Monthly Budget Planner",
    shortDescription:
      "Plan income vs. essential, discretionary, and savings categories with live balance totals.",
    category: "finance",
    keywords: ["home budget", "50 30 20 budget", "income expense planner"],
    componentKey: "budget-planner",
    config: { mode: "budget" },
    relatedSlugs: ["household-expense-planner", "expense-splitter", "bill-splitter"],
    printable: true,
    privacyNote: "Budget items are stored locally in your browser.",
    featured: true,
  },
  {
    slug: "expense-splitter",
    name: "Expense Splitter",
    shortDescription:
      "Track who paid what on a group trip or shared flat and compute exact minimum settlements.",
    category: "finance",
    keywords: ["split group expenses", "trip settle up", "roommate bills", "who owes whom"],
    componentKey: "expense-splitter",
    relatedSlugs: ["bill-splitter", "travel-budget-calculator", "monthly-budget-planner"],
  },
  {
    slug: "profit-margin-calculator",
    name: "Profit Margin Calculator",
    shortDescription:
      "Calculate gross profit, profit margin %, and equivalent markup % from cost and selling price.",
    category: "finance",
    secondaryCategories: ["business"],
    keywords: ["gross margin", "net margin", "profit percent", "cost vs revenue"],
    componentKey: "margin-markup",
    relatedSlugs: ["markup-calculator", "break-even-calculator", "pricing-calculator"],
  },
  {
    slug: "markup-calculator",
    name: "Markup Calculator",
    shortDescription:
      "Set your selling price from unit cost and target markup % with instant margin view.",
    category: "finance",
    secondaryCategories: ["business"],
    keywords: ["markup price", "cost plus pricing", "retail markup"],
    componentKey: "margin-markup",
    config: { mode: "markup" },
    relatedSlugs: ["profit-margin-calculator", "pricing-calculator", "discount-calculator"],
  },
  {
    slug: "break-even-calculator",
    name: "Break-Even Calculator",
    shortDescription: "Find how many units you need to sell to cover fixed and variable costs.",
    category: "finance",
    secondaryCategories: ["business"],
    keywords: ["break even point", "contribution margin", "startup cost recovery"],
    componentKey: "break-even",
    relatedSlugs: ["profit-margin-calculator", "pricing-calculator", "cash-flow-planner"],
  },
  {
    slug: "electricity-bill-estimator",
    name: "Electricity Bill Estimator",
    shortDescription:
      "Estimate monthly electricity consumption (kWh) and bill across household appliances.",
    category: "finance",
    keywords: ["power bill", "kwh calculator", "ac electricity cost", "appliance wattage"],
    componentKey: "electricity-estimator",
    relatedSlugs: [
      "household-expense-planner",
      "monthly-budget-planner",
      "home-renovation-estimator",
    ],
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
    relatedSlugs: ["travel-budget-calculator", "trip-planner", "speed-converter"],
  },
  {
    slug: "home-renovation-estimator",
    name: "Home Renovation Estimator",
    shortDescription:
      "Plan room-by-room renovation line items with contingency buffer and printable summary.",
    category: "finance",
    keywords: ["remodel budget", "house painting cost", "construction estimate"],
    componentKey: "line-item-estimator",
    config: { preset: "renovation" },
    relatedSlugs: [
      "household-expense-planner",
      "monthly-budget-planner",
      "travel-budget-calculator",
    ],
    printable: true,
  },
  {
    slug: "household-expense-planner",
    name: "Household Expense Planner",
    shortDescription:
      "Organize recurring home expenses (groceries, utilities, rent, school fees) locally.",
    category: "finance",
    secondaryCategories: ["lifestyle"],
    keywords: ["family expenses", "monthly bills", "home finance"],
    componentKey: "budget-planner",
    config: { mode: "household" },
    relatedSlugs: ["monthly-budget-planner", "electricity-bill-estimator", "shopping-checklist"],
    printable: true,
    privacyNote: "Data stays strictly in your browser.",
  },
];
