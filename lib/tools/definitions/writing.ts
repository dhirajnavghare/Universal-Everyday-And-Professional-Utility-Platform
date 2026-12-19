import type { ToolDefinition } from "../types";

export const WRITING_TOOLS: ToolDefinition[] = [
  {
    slug: "resume-content-builder",
    name: "Resume Content Builder",
    shortDescription:
      "Draft a simple plain-text & printable resume layout without creating an account.",
    category: "writing",
    keywords: ["cv builder", "free resume", "resume template", "plain text resume"],
    componentKey: "template-generator",
    config: { pack: "resume" },
    relatedSlugs: [
      "cover-letter-builder",
      "professional-bio-generator",
      "work-experience-calculator",
    ],
    printable: true,
    privacyNote: "Drafted locally in your browser; not uploaded by this tool.",
    disclaimer:
      "General starting-point template only — review and tailor content to your role and local hiring norms before submitting.",
  },
  {
    slug: "cover-letter-builder",
    name: "Cover Letter Builder",
    shortDescription:
      "Compose a tailored, polished cover letter from structured prompts and export or print it.",
    category: "writing",
    keywords: ["job cover letter", "application letter", "cover letter template"],
    componentKey: "template-generator",
    config: { pack: "cover-letter" },
    relatedSlugs: [
      "resume-content-builder",
      "professional-email-templates",
      "thank-you-note-templates",
    ],
    printable: true,
    disclaimer: "General template starting point only — review and customize before sending.",
  },
  {
    slug: "professional-bio-generator",
    name: "Professional Bio Generator",
    shortDescription:
      "Generate concise short, medium, or speaker bios for LinkedIn, websites, and profiles.",
    category: "writing",
    keywords: ["about me generator", "linkedin bio", "speaker bio"],
    componentKey: "template-generator",
    config: { pack: "bio" },
    relatedSlugs: ["resume-content-builder", "cover-letter-builder", "word-counter"],
  },
  {
    slug: "leave-application-templates",
    name: "Leave Application Templates",
    shortDescription:
      "Customize sick, casual, emergency, vacation, or student leave applications ready to send.",
    category: "writing",
    secondaryCategories: ["productivity"],
    keywords: ["sick leave email", "leave request", "absence letter"],
    componentKey: "template-generator",
    config: { pack: "leave-application" },
    relatedSlugs: [
      "leave-balance-calculator",
      "professional-email-templates",
      "thank-you-note-templates",
    ],
  },
  {
    slug: "meeting-summary-templates",
    name: "Meeting Summary Templates",
    shortDescription:
      "Turn meeting notes into concise executive recap emails with owners and next steps.",
    category: "writing",
    secondaryCategories: ["productivity"],
    keywords: ["recap email", "meeting notes summary", "follow up summary"],
    componentKey: "template-generator",
    config: { pack: "meeting-summary" },
    relatedSlugs: [
      "meeting-minutes-template",
      "meeting-agenda-generator",
      "professional-email-templates",
    ],
  },
  {
    slug: "thank-you-note-templates",
    name: "Thank-You Note Templates",
    shortDescription:
      "Quickly customize thoughtful interview, client, colleague, or personal thank-you notes.",
    category: "writing",
    keywords: ["interview thank you", "appreciation email", "gratitude note"],
    componentKey: "template-generator",
    config: { pack: "thank-you" },
    relatedSlugs: [
      "professional-email-templates",
      "cover-letter-builder",
      "communication-templates",
    ],
  },
  {
    slug: "readability-checker",
    name: "Grammar & Readability Assistance",
    shortDescription:
      "Rule-based readability score (Flesch), grade level, sentence length, and quick clarity checks locally.",
    category: "writing",
    keywords: ["readability score", "flesch kincaid", "clarity check", "grammar tips"],
    componentKey: "readability-checker",
    relatedSlugs: ["word-counter", "character-counter", "text-cleanup"],
    privacyNote:
      "Uses offline rule-based checks only — your writing is never sent to external AI services.",
  },
  {
    slug: "text-formatter",
    name: "Text Formatter",
    shortDescription:
      "Wrap lines, add prefixes/suffixes, number lines, sort alphabetically, and format lists.",
    category: "writing",
    secondaryCategories: ["documents"],
    keywords: ["format text", "sort lines", "number lines", "add prefix suffix"],
    componentKey: "text-transform",
    config: { mode: "format" },
    relatedSlugs: ["text-cleanup", "text-case-converter", "duplicate-line-remover"],
  },
  {
    slug: "communication-templates",
    name: "Communication Templates",
    shortDescription:
      "Everyday workplace snippets for reminders, apologies, polite declines, and status updates.",
    category: "writing",
    keywords: ["status update", "polite decline", "workplace messages", "slack templates"],
    componentKey: "template-generator",
    config: { pack: "communication" },
    relatedSlugs: [
      "professional-email-templates",
      "thank-you-note-templates",
      "meeting-summary-templates",
    ],
  },
];
