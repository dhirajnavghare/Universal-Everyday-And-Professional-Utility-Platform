import { CATEGORIES, PROFESSIONS, SITE_CONFIG } from "@/lib/constants/site";
import { ALL_TOOLS, getPrimaryToolsByCategory } from "@/lib/tools/registry";

export const HOME_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: "Do I need an account to use Free Utility Tools?",
    answer:
      "No. Every calculator, converter, developer formatter, PDF/image tool, and template works immediately without signing up. Optional accounts are available only if you want to sync favourites, checklists, and planners across devices.",
  },
  {
    question: "Are my files and inputs uploaded to a server?",
    answer:
      "No. Core calculations, formatting, and supported PDF/image operations run directly inside your browser. Guest saved items stay in localStorage; only optional signed-in sync stores favourites and planner entries in the database.",
  },
  {
    question: "How many tools are available and how are they organized?",
    answer: `There are ${ALL_TOOLS.length} browser-first tools organized across ${CATEGORIES.length} categories — Everyday, Office & Work, Developer, Education, Finance, Files & PDF, Writing, Lifestyle, and Business — plus role-based toolkits.`,
  },
  {
    question: "Can AI assistants query this tool directory programmatically?",
    answer:
      "Yes. Machine-readable discovery is provided via /llms.txt, Markdown negotiation (Accept: text/markdown on / or GET /api/markdown), and a read-only MCP endpoint described at /.well-known/mcp/server-card.json.",
  },
];

export function buildLlmsTxt(): string {
  const lines: string[] = [
    `# ${SITE_CONFIG.name}`,
    "",
    `> ${SITE_CONFIG.description}`,
    "",
    `- Website: ${SITE_CONFIG.url}`,
    `- Machine-readable Markdown: ${SITE_CONFIG.url}/api/markdown`,
    `- MCP Server Card (SEP-1649): ${SITE_CONFIG.url}/.well-known/mcp/server-card.json`,
    `- Read-only MCP Endpoint: ${SITE_CONFIG.url}/api/mcp`,
    `- Source Code: https://github.com/dhirajnavghare/Universal-Everyday-And-Professional-Utility-Platform`,
    `- Creator: [${SITE_CONFIG.creatorName}](${SITE_CONFIG.creatorUrl})`,
    ...(SITE_CONFIG.contactEmail ? [`- Contact: mailto:${SITE_CONFIG.contactEmail}`] : []),
    "",
    "## Key Pages",
    "",
    `- [All Tools (${ALL_TOOLS.length})](${SITE_CONFIG.url}/tools): Search and browse all utilities`,
    `- [Categories (${CATEGORIES.length})](${SITE_CONFIG.url}/categories): Browse by subject area`,
    `- [By Role (${PROFESSIONS.length})](${SITE_CONFIG.url}/professions): Curated toolkits for developers, employees, teachers, students, businesses, and families`,
    `- [About](${SITE_CONFIG.url}/about): Mission and browser-first privacy principles`,
    `- [Privacy Policy](${SITE_CONFIG.url}/privacy): Data handling, localStorage, and optional sync details`,
    `- [Terms of Use](${SITE_CONFIG.url}/terms): Usage terms and disclaimers`,
    `- [Disclaimer](${SITE_CONFIG.url}/disclaimer): Scope and non-advice disclosures`,
    `- [Open-Source Notices](${SITE_CONFIG.url}/licenses): Third-party dependency attributions`,
    `- [Contact](${SITE_CONFIG.url}/contact): Feedback and bug reports`,
    "",
    "## Tools by Category",
  ];

  for (const cat of CATEGORIES) {
    const tools = getPrimaryToolsByCategory(cat.slug);
    lines.push("", `### ${cat.name} (${SITE_CONFIG.url}/categories/${cat.slug})`, "");
    for (const t of tools) {
      lines.push(`- [${t.name}](${SITE_CONFIG.url}/tools/${t.slug}): ${t.shortDescription}`);
    }
  }

  return `${lines.join("\n")}\n`;
}

export function buildHomepageMarkdown(): string {
  const lines: string[] = [
    `# ${SITE_CONFIG.name}`,
    "",
    `**${SITE_CONFIG.tagline}**`,
    "",
    SITE_CONFIG.description,
    "",
    `- URL: ${SITE_CONFIG.url}`,
    `- Total tools: ${ALL_TOOLS.length}`,
    `- Categories: ${CATEGORIES.length}`,
    `- No login required; optional sign-in only to sync saved items across devices.`,
    `- Full directory: ${SITE_CONFIG.url}/llms.txt`,
    `- Creator: [${SITE_CONFIG.creatorName}](${SITE_CONFIG.creatorUrl})`,
    `- MCP Server Card: ${SITE_CONFIG.url}/.well-known/mcp/server-card.json`,
    ...(SITE_CONFIG.contactEmail ? [`- Contact: ${SITE_CONFIG.contactEmail}`] : []),
    "",
    "## Categories",
    "",
    ...CATEGORIES.map(
      (cat) =>
        `- [${cat.name}](${SITE_CONFIG.url}/categories/${cat.slug}) (${getPrimaryToolsByCategory(cat.slug).length} tools) — ${cat.description}`
    ),
    "",
    "## Browse by Role",
    "",
    ...PROFESSIONS.map(
      (p) => `- [${p.name}](${SITE_CONFIG.url}/professions/${p.slug}) — ${p.description}`
    ),
    "",
    "## Frequently Asked Questions",
    "",
    ...HOME_FAQS.flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
  ];

  return lines.join("\n");
}

export function buildMcpServerCard() {
  return {
    $schema: "https://modelcontextprotocol.io/schemas/server-card/v1.json",
    name: "free-utility-tools",
    title: SITE_CONFIG.name,
    version: "1.0.0",
    description: `Read-only MCP server exposing search, category listing, and metadata lookup across ${ALL_TOOLS.length} free browser-first everyday and professional utility tools.`,
    endpoint: `${SITE_CONFIG.url}/api/mcp`,
    url: `${SITE_CONFIG.url}/api/mcp`,
    transport: {
      type: "streamable-http",
      url: `${SITE_CONFIG.url}/api/mcp`,
    },
    protocolVersions: ["2025-03-26", "2024-11-05"],
    authentication: {
      required: false,
      type: "none",
    },
    capabilities: {
      tools: {
        listChanged: false,
      },
    },
    tools: [
      {
        name: "search_tools",
        description: `Search the ${ALL_TOOLS.length} free utility tools by name, synonym, category, or natural-language task.`,
      },
      {
        name: "list_categories",
        description: "List all 9 utility categories with descriptions, URLs, and tool counts.",
      },
      {
        name: "get_tool_details",
        description:
          "Retrieve full metadata, description, URL, keywords, and related tools for a tool slug.",
      },
    ],
    documentation: `${SITE_CONFIG.url}/llms.txt`,
    repository:
      "https://github.com/dhirajnavghare/Universal-Everyday-And-Professional-Utility-Platform",
    ...(SITE_CONFIG.contactEmail ? { contact: { email: SITE_CONFIG.contactEmail } } : {}),
  };
}

export function buildRobotsTxt(): string {
  const base = SITE_CONFIG.url;
  return [
    "User-Agent: *",
    "Allow: /",
    "Allow: /.well-known/",
    "Allow: /api/mcp",
    "Allow: /api/markdown",
    "Disallow: /api/",
    "Disallow: /account",
    "Disallow: /login",
    "Disallow: /register",
    "Disallow: /forgot-password",
    "Disallow: /reset-password",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
    "",
    `Host: ${base}`,
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
}
