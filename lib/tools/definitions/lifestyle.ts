import type { ToolDefinition } from "../types";

export const LIFESTYLE_TOOLS: ToolDefinition[] = [
  {
    slug: "checklists",
    name: "Checklists & Goal Lists",
    shortDescription:
      "Reusable interactive checklists with starter templates for packing, shopping, home maintenance, goals, assignments, and event planning.",
    category: "lifestyle",
    secondaryCategories: ["productivity", "education"],
    keywords: [
      "packing checklist",
      "shopping list",
      "grocery list",
      "home maintenance checklist",
      "goal planner",
      "assignment checklist",
      "date planner",
    ],
    componentKey: "checklist-planner",
    config: { preset: "packing" },
    relatedSlugs: ["daily-planner", "countdown-calculator", "monthly-budget-planner"],
    printable: true,
    privacyNote: "Saved locally in your browser (or synced if you optionally sign in).",
  },
];
