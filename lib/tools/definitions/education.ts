import type { ToolDefinition } from "../types";

export const EDUCATION_TOOLS: ToolDefinition[] = [
  {
    slug: "marks-calculator",
    name: "Marks & Subject Average Calculator",
    shortDescription:
      "Total marks across subjects, calculate percentage, average, and pass/fail status.",
    category: "education",
    keywords: ["exam marks", "total marks", "score percentage", "result calculator"],
    componentKey: "marks-calculator",
    relatedSlugs: ["percentage-calculator", "grade-calculator"],
  },
  {
    slug: "grade-calculator",
    name: "Grade & Grading Scale Calculator",
    shortDescription: "Convert scores to letter grades using customizable percentage thresholds.",
    category: "education",
    keywords: ["letter grade", "grading scale", "score to grade"],
    componentKey: "grade-calculator",
    relatedSlugs: ["gpa-calculator", "marks-calculator"],
  },
  {
    slug: "gpa-calculator",
    name: "GPA Calculator",
    shortDescription:
      "Weighted GPA calculator with configurable credit weights and 4.0 or 10.0 scales.",
    category: "education",
    keywords: ["grade point average", "semester gpa", "weighted gpa", "sgpa"],
    componentKey: "gpa-calculator",
    relatedSlugs: ["cgpa-calculator", "grade-calculator", "marks-calculator"],
  },
  {
    slug: "cgpa-calculator",
    name: "CGPA Calculator",
    shortDescription:
      "Combine semester GPAs and convert CGPA to percentage with an editable formula.",
    category: "education",
    keywords: ["cgpa to percentage", "cumulative gpa", "9.5 multiplier", "university cgpa"],
    componentKey: "cgpa-calculator",
    relatedSlugs: ["gpa-calculator", "marks-calculator", "grade-calculator"],
    disclaimer:
      "Institutions use different CGPA-to-percentage formulas (e.g., ×9.5, ×10, or custom offsets). Verify your university's official rule before submitting forms.",
  },
  {
    slug: "study-timetable",
    name: "Study & Class Timetable",
    shortDescription:
      "Build a personalized weekly study schedule saved locally and ready to print.",
    category: "education",
    keywords: ["study schedule", "exam prep plan", "revision timetable"],
    componentKey: "timetable-builder",
    config: { mode: "study" },
    relatedSlugs: ["countdown-calculator", "pomodoro-timer"],
    printable: true,
    privacyNote: "Saved only in your browser's local storage.",
  },
  {
    slug: "scientific-calculator",
    name: "Scientific Calculator",
    shortDescription:
      "Safe expression-based scientific calculator supporting trig (DEG/RAD), logs, roots, and powers.",
    category: "education",
    secondaryCategories: ["everyday"],
    keywords: ["trig calculator", "log calculator", "sin cos tan", "math calculator"],
    componentKey: "scientific-calculator",
    relatedSlugs: ["percentage-calculator", "marks-calculator"],
  },
];
