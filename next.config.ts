import type { NextConfig } from "next";

const cspHeader = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: cspHeader },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Signal",
    value: "search=yes, ai-input=yes, ai-train=no",
  },
];

const agentLinkHeader = [
  '</llms.txt>; rel="alternate"; type="text/plain"',
  '</.well-known/mcp/server-card.json>; rel="describedby"; type="application/json"',
  '</api/markdown>; rel="alternate"; type="text/markdown"',
].join(", ");

const CONSOLIDATED_TOOL_REDIRECTS: Array<[string, string]> = [
  // Writing templates (13 -> 1)
  ["lesson-planner", "writing-templates"],
  ["worksheet-templates", "writing-templates"],
  ["question-paper-templates", "writing-templates"],
  ["meeting-agenda-generator", "writing-templates"],
  ["meeting-minutes-template", "writing-templates"],
  ["professional-email-templates", "writing-templates"],
  ["resume-content-builder", "writing-templates"],
  ["cover-letter-builder", "writing-templates"],
  ["professional-bio-generator", "writing-templates"],
  ["leave-application-templates", "writing-templates"],
  ["meeting-summary-templates", "writing-templates"],
  ["thank-you-note-templates", "writing-templates"],
  ["communication-templates", "writing-templates"],
  // Checklists (6 -> 1)
  ["date-planner", "checklists"],
  ["packing-checklist", "checklists"],
  ["shopping-checklist", "checklists"],
  ["household-maintenance-checklist", "checklists"],
  ["goal-planner", "checklists"],
  ["assignment-deadline-planner", "checklists"],
  // Estimators (3 -> 1)
  ["home-renovation-estimator", "freelance-project-estimator"],
  ["travel-budget-calculator", "freelance-project-estimator"],
  // Planners (5 -> 1)
  ["weekly-planner", "daily-planner"],
  ["monthly-planner", "daily-planner"],
  ["academic-planner", "daily-planner"],
  ["trip-planner", "daily-planner"],
  // Unit converters (7 -> 1)
  ["length-converter", "unit-converter"],
  ["temperature-converter", "unit-converter"],
  ["weight-converter", "unit-converter"],
  ["volume-converter", "unit-converter"],
  ["speed-converter", "unit-converter"],
  ["digital-storage-converter", "unit-converter"],
  ["cooking-measurement-converter", "unit-converter"],
  // Near-duplicate pairs
  ["character-counter", "word-counter"],
  ["business-days-calculator", "working-days-calculator"],
  ["deadline-calculator", "working-days-calculator"],
  ["profit-calculator", "profit-margin-calculator"],
  ["pricing-calculator", "profit-margin-calculator"],
  ["markup-calculator", "profit-margin-calculator"],
  ["tip-calculator", "bill-splitter"],
  ["household-expense-planner", "monthly-budget-planner"],
  ["birthday-calculator", "age-calculator"],
  ["exam-countdown", "countdown-calculator"],
  ["subject-average-calculator", "marks-calculator"],
  ["grading-system-builder", "grade-calculator"],
  ["color-converter", "color-picker"],
  ["json-to-csv-converter", "csv-to-json-converter"],
  ["client-project-timeline", "work-timeline-generator"],
  ["text-formatter", "text-cleanup"],
  ["class-timetable", "study-timetable"],
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/",
        headers: [
          { key: "Link", value: agentLinkHeader },
          { key: "Vary", value: "Accept" },
        ],
      },
    ];
  },
  async redirects() {
    const canonicalHostRedirect = {
      source: "/:path*",
      has: [{ type: "host" as const, value: "www\\.dhiraj\\.app" }],
      destination: "https://dhiraj.app/:path*",
      permanent: true,
    };
    return [
      canonicalHostRedirect,
      ...CONSOLIDATED_TOOL_REDIRECTS.map(([from, to]) => ({
        source: `/tools/${from}`,
        destination: `/tools/${to}`,
        permanent: true,
      })),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
          destination: "/api/markdown",
        },
      ],
    };
  },
};

export default nextConfig;
