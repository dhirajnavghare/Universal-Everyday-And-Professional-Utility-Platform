const DEFAULT_SAME_AS = [
  "https://dhirajnavghare.com",
  "https://github.com/dhirajnavghare/Universal-Everyday-And-Professional-Utility-Platform",
];

function parseSameAs(): string[] {
  const extra = (process.env.NEXT_PUBLIC_SAME_AS || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^https:\/\/\S+$/i.test(s));
  return Array.from(new Set([...DEFAULT_SAME_AS, ...extra]));
}

export const SITE_CONFIG = {
  name: "Free Utility Tools",
  tagline: "Everything you need. Nothing to sign up for.",
  description:
    "Free everyday and professional tools for work, education, technology, finance, documents, writing, and daily life. Private, browser-first, and no login required.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://dhiraj.app").replace(/\/+$/, ""),
  creatorName: "Dhiraj Navghare",
  creatorUrl: "https://dhirajnavghare.com",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  sameAs: parseSameAs(),
  monetization: {
    adsenseEnabled: process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true",
    adsenseClientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "",
  },
} as const;

export type CategorySlug =
  | "everyday"
  | "productivity"
  | "developer"
  | "education"
  | "finance"
  | "documents"
  | "writing"
  | "lifestyle"
  | "business";

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  accentClass: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "everyday",
    name: "Everyday Calculators & Utilities",
    shortName: "Everyday",
    description:
      "Age, dates, percentages, discounts, interest math, unit conversions, clocks, timers, and number tools for daily life.",
    icon: "Calculator",
    accentClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
  {
    slug: "productivity",
    name: "Employee & Office Productivity",
    shortName: "Office & Work",
    description:
      "Working days, timesheets, overtime, leave balance, salary increments, planners, meeting templates, and Pomodoro timer.",
    icon: "Briefcase",
    accentClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
  {
    slug: "developer",
    name: "IT & Developer Utilities",
    shortName: "Developer",
    description:
      "JSON/XML/YAML/HTML/CSS/JS/SQL formatters, Base64, UUID, hashes, regex, cron builder, diff, QR, and developer references.",
    icon: "Code2",
    accentClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  {
    slug: "education",
    name: "Teachers & Education",
    shortName: "Education",
    description:
      "Marks, grades, GPA/CGPA with configurable scales, timetables, lesson plans, worksheets, random selector, and scientific calculator.",
    icon: "GraduationCap",
    accentClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    slug: "finance",
    name: "Finance & Household",
    shortName: "Finance",
    description:
      "Monthly budgets, expense splitting, profit margin, markup, break-even, electricity, fuel, and renovation estimators.",
    icon: "Landmark",
    accentClass: "bg-teal-50 text-teal-800 border-teal-200",
  },
  {
    slug: "documents",
    name: "Document & File Utilities",
    shortName: "Files & PDF",
    description:
      "Merge, split, compress, rotate, extract PDFs, convert images to/from PDF, resize, crop, compress images, and clean text locally.",
    icon: "FileText",
    accentClass: "bg-rose-50 text-rose-800 border-rose-200",
  },
  {
    slug: "writing",
    name: "Writing & Communication",
    shortName: "Writing",
    description:
      "Resume content, cover letters, professional bios, leave applications, thank-you notes, and readability checks.",
    icon: "PenLine",
    accentClass: "bg-violet-50 text-violet-800 border-violet-200",
  },
  {
    slug: "lifestyle",
    name: "Personal & Lifestyle",
    shortName: "Lifestyle",
    description:
      "Birthdays, travel budgets, packing & shopping checklists, household maintenance, goal planner, and habit tracker.",
    icon: "HeartHandshake",
    accentClass: "bg-pink-50 text-pink-800 border-pink-200",
  },
  {
    slug: "business",
    name: "Small Business & Freelancers",
    shortName: "Business",
    description:
      "Profit & pricing calculators, inventory worksheets, expense tracker, cash-flow planner, hourly rates, and project timelines.",
    icon: "Store",
    accentClass: "bg-orange-50 text-orange-800 border-orange-200",
  },
];

export interface ProfessionMeta {
  slug: string;
  name: string;
  description: string;
  categories: CategorySlug[];
  featuredSlugs: string[];
}

export const PROFESSIONS: ProfessionMeta[] = [
  {
    slug: "developers",
    name: "IT Professionals & Developers",
    description:
      "Formatters, encoders, validators, regex, cron, diff, hashes, and reference helpers that never leave your browser.",
    categories: ["developer", "documents"],
    featuredSlugs: [
      "json-formatter",
      "regex-tester",
      "base64-encoder-decoder",
      "hash-generator",
      "uuid-generator",
      "cron-expression-builder",
      "text-diff-tool",
      "sql-formatter",
      "unix-timestamp-converter",
      "qr-code-generator",
    ],
  },
  {
    slug: "employees",
    name: "Employees & Office Teams",
    description:
      "Workday counts, timesheets, salary comparisons, leave tracking, meeting templates, and daily planners.",
    categories: ["productivity", "writing", "finance"],
    featuredSlugs: [
      "working-days-calculator",
      "salary-increment-calculator",
      "leave-balance-calculator",
      "work-experience-calculator",
      "notice-period-calculator",
      "timesheet-calculator",
      "meeting-agenda-generator",
      "leave-application-templates",
      "professional-email-templates",
      "pomodoro-timer",
    ],
  },
  {
    slug: "teachers-students",
    name: "Teachers & Students",
    description:
      "Configurable grading, GPA/CGPA, attendance tracking, timetables, lesson plans, and scientific calculation.",
    categories: ["education", "everyday", "writing"],
    featuredSlugs: [
      "grade-calculator",
      "gpa-calculator",
      "cgpa-calculator",
      "attendance-percentage-calculator",
      "marks-calculator",
      "scientific-calculator",
      "random-student-selector",
      "study-timetable",
      "lesson-planner",
      "multiplication-tables",
    ],
  },
  {
    slug: "accountants-finance",
    name: "Accountants & Finance",
    description:
      "Budgets, expense splitting, compound interest, profit margins, markups, break-even, and cash-flow planning.",
    categories: ["finance", "business"],
    featuredSlugs: [
      "monthly-budget-planner",
      "expense-splitter",
      "profit-margin-calculator",
      "markup-calculator",
      "break-even-calculator",
      "compound-interest-calculator",
      "simple-interest-calculator",
      "cash-flow-planner",
      "expense-tracker",
      "percentage-calculator",
    ],
  },
  {
    slug: "business-freelancers",
    name: "Business Owners & Freelancers",
    description:
      "Project estimates, hourly rates, pricing, inventory worksheets, expense trackers, and payment due dates.",
    categories: ["business", "finance", "documents"],
    featuredSlugs: [
      "hourly-rate-calculator",
      "freelance-project-estimator",
      "pricing-calculator",
      "profit-calculator",
      "payment-due-date-calculator",
      "inventory-worksheet",
      "expense-tracker",
      "cash-flow-planner",
      "client-project-timeline",
      "break-even-calculator",
    ],
  },
  {
    slug: "families-seniors",
    name: "Homemakers, Families & Seniors",
    description:
      "Large, simple everyday helpers for bills, cooking units, household budgets, age, dates, and checklists.",
    categories: ["everyday", "lifestyle", "finance"],
    featuredSlugs: [
      "age-calculator",
      "cooking-measurement-converter",
      "unit-price-comparison",
      "bill-splitter",
      "monthly-budget-planner",
      "electricity-bill-estimator",
      "shopping-checklist",
      "household-maintenance-checklist",
      "number-to-words-converter",
    ],
  },
];

export interface CollectionMeta {
  slug: string;
  title: string;
  description: string;
  toolSlugs: string[];
}

export const TOOL_COLLECTIONS: CollectionMeta[] = [
  {
    slug: "household-planning-kit",
    title: "Household & Budget Planning Kit",
    description:
      "Plan monthly budgets, split shared expenses, estimate electricity & fuel costs, and organize shopping.",
    toolSlugs: [
      "monthly-budget-planner",
      "household-expense-planner",
      "expense-splitter",
      "electricity-bill-estimator",
      "fuel-cost-calculator",
      "shopping-checklist",
    ],
  },
  {
    slug: "pdf-document-kit",
    title: "Local PDF & Image Toolkit",
    description:
      "Merge, split, rotate, extract, compress, and convert files right inside your browser without uploads.",
    toolSlugs: [
      "pdf-merge",
      "pdf-split",
      "pdf-page-extractor",
      "pdf-rotator",
      "image-to-pdf",
      "pdf-to-image",
      "image-compressor",
      "image-resizer",
    ],
  },
  {
    slug: "job-switch-kit",
    title: "Job Change & Career Toolkit",
    description:
      "Estimate experience, notice period dates, salary comparisons, resume copy, and cover letters.",
    toolSlugs: [
      "work-experience-calculator",
      "notice-period-calculator",
      "salary-comparison-calculator",
      "salary-increment-calculator",
      "resume-content-builder",
      "cover-letter-builder",
    ],
  },
  {
    slug: "freelancer-planning-kit",
    title: "Freelancer & Small Business Planning Kit",
    description:
      "Estimate project scopes, calculate hourly rates, track expenses, manage stock, and plan payment due dates.",
    toolSlugs: [
      "hourly-rate-calculator",
      "freelance-project-estimator",
      "pricing-calculator",
      "expense-tracker",
      "inventory-worksheet",
      "payment-due-date-calculator",
    ],
  },
];

export const POPULAR_TOOL_SLUGS: string[] = [
  "age-calculator",
  "percentage-calculator",
  "discount-calculator",
  "compound-interest-calculator",
  "working-days-calculator",
  "json-formatter",
  "pdf-merge",
  "image-compressor",
  "qr-code-generator",
  "word-counter",
  "monthly-budget-planner",
  "unit-price-comparison",
];

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getProfessionBySlug(slug: string): ProfessionMeta | undefined {
  return PROFESSIONS.find((p) => p.slug === slug);
}
