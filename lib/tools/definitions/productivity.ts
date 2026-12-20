import type { ToolDefinition } from "../types";

export const PRODUCTIVITY_TOOLS: ToolDefinition[] = [
  {
    slug: "working-days-calculator",
    name: "Working & Business Days Calculator",
    shortDescription:
      "Count working days between two dates with custom weekends and holiday exclusions.",
    category: "productivity",
    keywords: ["calculate working days", "weekdays count", "office days", "workdays"],
    componentKey: "working-days",
    config: { mode: "working" },
    relatedSlugs: ["project-duration-calculator"],
    featured: true,
  },
  {
    slug: "working-hours-calculator",
    name: "Working Hours Calculator",
    shortDescription: "Calculate daily net working hours after deducting unpaid break duration.",
    category: "productivity",
    keywords: ["shift hours", "work hours", "break deduction", "hours worked"],
    componentKey: "working-hours",
    relatedSlugs: ["timesheet-calculator", "overtime-calculator", "time-duration-calculator"],
  },
  {
    slug: "timesheet-calculator",
    name: "Timesheet Calculator",
    shortDescription:
      "Total weekly hours across all days, calculate regular vs. overtime pay, and export CSV.",
    category: "productivity",
    keywords: ["weekly timesheet", "hours log", "payroll hours"],
    componentKey: "timesheet",
    relatedSlugs: ["working-hours-calculator", "overtime-calculator", "hourly-rate-calculator"],
    printable: true,
  },
  {
    slug: "overtime-calculator",
    name: "Overtime Calculator",
    shortDescription:
      "Compute regular pay, overtime multiplier pay, and gross total for extra hours worked.",
    category: "productivity",
    keywords: ["ot pay", "time and a half", "double time", "extra hours"],
    componentKey: "overtime-calculator",
    relatedSlugs: ["timesheet-calculator", "working-hours-calculator", "hourly-rate-calculator"],
  },
  {
    slug: "attendance-percentage-calculator",
    name: "Attendance Percentage Calculator",
    shortDescription:
      "Track attendance % and see how many sessions you need to attend or can safely miss.",
    category: "productivity",
    secondaryCategories: ["education"],
    keywords: [
      "75 percent attendance",
      "classes to attend",
      "bunk calculator",
      "office attendance",
    ],
    componentKey: "attendance-calculator",
    relatedSlugs: ["leave-balance-calculator", "marks-calculator", "percentage-calculator"],
  },
  {
    slug: "leave-balance-calculator",
    name: "Leave Balance Calculator",
    shortDescription:
      "Estimate accrued leave, closing balance, carry-forward amount, and lapsed days.",
    category: "productivity",
    keywords: ["pto calculator", "paid leave", "earned leave", "carry forward leave"],
    componentKey: "leave-balance",
    relatedSlugs: [
      "writing-templates",
      "working-days-calculator",
      "attendance-percentage-calculator",
    ],
  },
  {
    slug: "work-experience-calculator",
    name: "Work Experience Calculator",
    shortDescription:
      "Total your exact work experience across multiple roles and employers with date precision.",
    category: "productivity",
    keywords: ["total experience", "job tenure", "years of experience", "resume experience"],
    componentKey: "work-experience",
    relatedSlugs: ["writing-templates", "notice-period-calculator", "date-difference-calculator"],
  },
  {
    slug: "notice-period-calculator",
    name: "Notice Period Calculator",
    shortDescription:
      "Find your last working day from your resignation date using calendar or working days.",
    category: "productivity",
    keywords: ["last working day", "lwd calculator", "resignation date", "30 60 90 days notice"],
    componentKey: "notice-period",
    relatedSlugs: [
      "work-experience-calculator",
      "working-days-calculator",
      "salary-comparison-calculator",
    ],
  },
  {
    slug: "salary-increment-calculator",
    name: "Salary Increment Calculator",
    shortDescription:
      "Calculate salary hike percentage, new annual/monthly CTC, or hike amount from an offer.",
    category: "productivity",
    keywords: ["calculate salary increment", "hike percentage", "appraisal calculator", "raise"],
    componentKey: "salary-increment",
    relatedSlugs: [
      "salary-comparison-calculator",
      "percentage-calculator",
      "compound-interest-calculator",
    ],
  },
  {
    slug: "salary-comparison-calculator",
    name: "Salary Comparison Calculator",
    shortDescription:
      "Compare two job offers side-by-side across base pay, variable bonus, perks, and hours.",
    category: "productivity",
    keywords: ["compare offers", "ctc comparison", "job offer calculator"],
    componentKey: "salary-comparison",
    relatedSlugs: [
      "salary-increment-calculator",
      "hourly-rate-calculator",
      "percentage-calculator",
    ],
  },
  {
    slug: "meeting-timezone-planner",
    name: "Meeting Time-Zone Planner",
    shortDescription:
      "Compare working hours across multiple cities at once to pick a fair meeting slot.",
    category: "productivity",
    keywords: ["global meeting time", "timezone overlap", "schedule international call"],
    componentKey: "meeting-timezone",
    relatedSlugs: ["timezone-converter", "world-clock", "writing-templates"],
  },
  {
    slug: "project-duration-calculator",
    name: "Project Duration Calculator",
    shortDescription:
      "Estimate total project duration, buffer days, and projected end date from tasks.",
    category: "productivity",
    keywords: ["project schedule", "timeline duration", "milestone planning"],
    componentKey: "project-duration",
    relatedSlugs: ["working-days-calculator", "work-timeline-generator"],
  },
  {
    slug: "task-priority-matrix",
    name: "Task Priority Matrix",
    shortDescription:
      "Organize tasks into the 4 Eisenhower quadrants (Urgent/Important) stored locally.",
    category: "productivity",
    keywords: ["eisenhower matrix", "prioritize tasks", "do delegate schedule delete"],
    componentKey: "priority-matrix",
    relatedSlugs: ["daily-planner", "checklists", "pomodoro-timer"],
    privacyNote: "Tasks are saved only in your browser's local storage (never sent to a server).",
  },
  {
    slug: "pomodoro-timer",
    name: "Pomodoro Timer",
    shortDescription:
      "Customizable focus/break timer (25/5 default) with session counter and browser chime.",
    category: "productivity",
    keywords: ["focus timer", "study timer", "25 minute timer", "deep work"],
    componentKey: "pomodoro-timer",
    relatedSlugs: ["stopwatch", "daily-planner", "study-timetable"],
  },
  {
    slug: "daily-planner",
    name: "Printable Planner (Daily / Weekly / Monthly)",
    shortDescription:
      "Simple printable daily planner with top priorities, time blocks, and notes stored locally.",
    category: "productivity",
    keywords: ["day planner", "to-do list", "schedule today"],
    componentKey: "planner-tool",
    config: { plannerType: "daily" },
    relatedSlugs: ["task-priority-matrix"],
    printable: true,
    privacyNote: "Saved only in your browser's local storage.",
  },
  {
    slug: "work-timeline-generator",
    name: "Work Timeline Generator",
    shortDescription:
      "Create a visual, printable milestone timeline with start/end dates and owners.",
    category: "productivity",
    keywords: ["project roadmap", "gantt summary", "milestone chart"],
    componentKey: "timeline-generator",
    relatedSlugs: ["project-duration-calculator", "working-days-calculator"],
    printable: true,
  },
];
