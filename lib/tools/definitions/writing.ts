import type { ToolDefinition } from "../types";

export const WRITING_TOOLS: ToolDefinition[] = [
  {
    slug: "writing-templates",
    name: "Writing & Document Templates",
    shortDescription:
      "Interactive templates for emails, leave requests, meeting agendas/minutes, cover letters, bios, lesson plans, and exam headers — live-filled with your details.",
    category: "writing",
    secondaryCategories: ["productivity", "education"],
    keywords: [
      "email templates",
      "leave application",
      "meeting agenda",
      "meeting minutes",
      "cover letter",
      "resume template",
      "thank you note",
      "lesson plan",
      "question paper template",
      "bio generator",
    ],
    componentKey: "template-generator",
    relatedSlugs: ["word-counter", "text-cleanup", "daily-planner"],
    printable: true,
    featured: true,
  },
];
