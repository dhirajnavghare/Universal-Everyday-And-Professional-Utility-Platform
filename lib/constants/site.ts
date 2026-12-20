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
      "Interactive, live-filled templates for emails, leave requests, meeting agendas, cover letters, bios, lesson plans, and exam headers.",
    icon: "PenLine",
    accentClass: "bg-violet-50 text-violet-800 border-violet-200",
  },
  {
    slug: "lifestyle",
    name: "Personal & Lifestyle",
    shortName: "Lifestyle",
    description:
      "Reusable interactive checklists with starter templates for packing, shopping, home maintenance, goals, and event planning.",
    icon: "HeartHandshake",
    accentClass: "bg-pink-50 text-pink-800 border-pink-200",
  },
  {
    slug: "business",
    name: "Small Business & Freelancers",
    shortName: "Business",
    description:
      "Hourly rates, itemized project & budget estimators, and invoice payment due date calculators.",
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
      "Workday counts, timesheets, salary comparisons, leave tracking, interactive templates, and printable planners.",
    categories: ["productivity", "writing", "finance"],
    featuredSlugs: [
      "working-days-calculator",
      "salary-increment-calculator",
      "leave-balance-calculator",
      "work-experience-calculator",
      "notice-period-calculator",
      "timesheet-calculator",
      "writing-templates",
      "pomodoro-timer",
    ],
  },
  {
    slug: "teachers-students",
    name: "Teachers & Students",
    description:
      "Configurable grading, GPA/CGPA, attendance tracking, study & class timetables, and scientific calculation.",
    categories: ["education", "everyday", "writing"],
    featuredSlugs: [
      "grade-calculator",
      "gpa-calculator",
      "cgpa-calculator",
      "attendance-percentage-calculator",
      "marks-calculator",
      "scientific-calculator",
      "study-timetable",
      "writing-templates",
    ],
  },
  {
    slug: "accountants-finance",
    name: "Accountants & Finance",
    description:
      "Budgets, expense splitting, compound interest, profit margins, markups, and break-even calculations.",
    categories: ["finance", "business"],
    featuredSlugs: [
      "monthly-budget-planner",
      "expense-splitter",
      "profit-margin-calculator",
      "break-even-calculator",
      "compound-interest-calculator",
      "simple-interest-calculator",
      "percentage-calculator",
    ],
  },
  {
    slug: "business-freelancers",
    name: "Business Owners & Freelancers",
    description:
      "Project estimates, hourly rates, profit margin/markup, work timelines, and invoice payment due dates.",
    categories: ["business", "finance", "documents"],
    featuredSlugs: [
      "hourly-rate-calculator",
      "freelance-project-estimator",
      "profit-margin-calculator",
      "payment-due-date-calculator",
      "work-timeline-generator",
      "break-even-calculator",
    ],
  },
  {
    slug: "families-seniors",
    name: "Homemakers, Families & Seniors",
    description:
      "Simple everyday helpers for bills, unit conversions, household budgets, age, dates, and reusable checklists.",
    categories: ["everyday", "lifestyle", "finance"],
    featuredSlugs: [
      "age-calculator",
      "unit-converter",
      "unit-price-comparison",
      "bill-splitter",
      "monthly-budget-planner",
      "electricity-bill-estimator",
      "checklists",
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
      "Plan monthly budgets, split shared expenses, estimate electricity & fuel costs, and keep reusable checklists.",
    toolSlugs: [
      "monthly-budget-planner",
      "expense-splitter",
      "electricity-bill-estimator",
      "fuel-cost-calculator",
      "checklists",
    ],
  },
  {
    slug: "pdf-document-kit",
    title: "Local PDF & Image Toolkit",
    description:
      "Merge, split (ZIP), rotate, extract, compress, and convert files right inside your browser without uploads.",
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
      "Estimate experience, notice period dates, salary comparisons, and live-filled career/leave templates.",
    toolSlugs: [
      "work-experience-calculator",
      "notice-period-calculator",
      "salary-comparison-calculator",
      "salary-increment-calculator",
      "writing-templates",
    ],
  },
  {
    slug: "freelancer-planning-kit",
    title: "Freelancer & Small Business Planning Kit",
    description:
      "Estimate project scopes, calculate hourly rates, check margins/markup, and plan payment due dates.",
    toolSlugs: [
      "hourly-rate-calculator",
      "freelance-project-estimator",
      "profit-margin-calculator",
      "payment-due-date-calculator",
      "break-even-calculator",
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
