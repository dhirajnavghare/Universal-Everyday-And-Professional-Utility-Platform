import { NextResponse } from "next/server";
import { z } from "zod";
import { buildMcpServerCard } from "@/lib/agent/content";
import { CATEGORIES, SITE_CONFIG } from "@/lib/constants/site";
import { getPrimaryToolsByCategory, getToolBySlug, searchTools } from "@/lib/tools/registry";

export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
  "Cache-Control": "no-store",
};

const rpcRequestSchema = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.union([z.string(), z.number(), z.null()]).optional(),
  method: z.string().min(1),
  params: z.record(z.string(), z.unknown()).optional(),
});

const searchArgsSchema = z.object({
  query: z.string().trim().min(1, "query is required").max(200),
  limit: z.number().int().min(1).max(20).optional().default(10),
});

const detailsArgsSchema = z.object({
  slug: z.string().trim().min(1, "slug is required").max(100),
});

const MCP_TOOLS = [
  {
    name: "search_tools",
    description:
      "Search the 85 free browser-first utility tools by name, synonym, category, or natural-language task.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search term or task description." },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 20,
          default: 10,
          description: "Maximum results to return.",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "list_categories",
    description: "List all 9 utility categories with descriptions, URLs, and tool counts.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_tool_details",
    description: "Get full metadata, description, URL, keywords, and related tools for a slug.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Tool URL slug, e.g. age-calculator." },
      },
      required: ["slug"],
    },
  },
];

function rpcError(id: string | number | null | undefined, code: number, message: string) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id ?? null, error: { code, message } },
    { status: 200, headers: CORS_HEADERS }
  );
}

function rpcOk(id: string | number | null | undefined, result: unknown) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id ?? null, result },
    { status: 200, headers: CORS_HEADERS }
  );
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export function GET() {
  return NextResponse.json(buildMcpServerCard(), { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return rpcError(null, -32700, "Parse error: invalid JSON");
  }

  const parsed = rpcRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return rpcError(null, -32600, "Invalid JSON-RPC 2.0 request");
  }

  const { id, method, params } = parsed.data;

  if (method === "notifications/initialized") {
    return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
  }

  if (method === "initialize") {
    return rpcOk(id, {
      protocolVersion: "2025-03-26",
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "free-utility-tools", version: "1.0.0" },
    });
  }

  if (method === "ping") {
    return rpcOk(id, {});
  }

  if (method === "tools/list") {
    return rpcOk(id, { tools: MCP_TOOLS });
  }

  if (method === "tools/call") {
    const toolName = typeof params?.name === "string" ? params.name : "";
    const args = params?.arguments;

    if (toolName === "search_tools") {
      const a = searchArgsSchema.safeParse(args);
      if (!a.success) {
        return rpcError(id, -32602, a.error.issues[0]?.message || "Invalid search_tools arguments");
      }
      const matches = searchTools(a.data.query, a.data.limit).map((t) => ({
        slug: t.slug,
        name: t.name,
        category: t.category,
        description: t.shortDescription,
        url: `${SITE_CONFIG.url}/tools/${t.slug}`,
      }));
      return rpcOk(id, {
        content: [
          { type: "text", text: JSON.stringify({ count: matches.length, tools: matches }) },
        ],
      });
    }

    if (toolName === "list_categories") {
      const list = CATEGORIES.map((c) => ({
        slug: c.slug,
        name: c.name,
        description: c.description,
        toolCount: getPrimaryToolsByCategory(c.slug).length,
        url: `${SITE_CONFIG.url}/categories/${c.slug}`,
      }));
      return rpcOk(id, {
        content: [{ type: "text", text: JSON.stringify({ categories: list }) }],
      });
    }

    if (toolName === "get_tool_details") {
      const a = detailsArgsSchema.safeParse(args);
      if (!a.success) {
        return rpcError(
          id,
          -32602,
          a.error.issues[0]?.message || "Invalid get_tool_details arguments"
        );
      }
      const tool = getToolBySlug(a.data.slug);
      if (!tool) {
        return rpcOk(id, {
          isError: true,
          content: [{ type: "text", text: `Tool not found: ${a.data.slug}` }],
        });
      }
      return rpcOk(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              slug: tool.slug,
              name: tool.name,
              category: tool.category,
              shortDescription: tool.shortDescription,
              keywords: tool.keywords,
              relatedSlugs: tool.relatedSlugs,
              url: `${SITE_CONFIG.url}/tools/${tool.slug}`,
            }),
          },
        ],
      });
    }

    return rpcError(id, -32601, `Unknown tool: ${toolName}`);
  }

  return rpcError(id, -32601, `Method not found: ${method}`);
}
