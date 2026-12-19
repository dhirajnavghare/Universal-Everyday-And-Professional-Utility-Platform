import { describe, expect, it } from "vitest";
import {
  buildHomepageMarkdown,
  buildLlmsTxt,
  buildMcpServerCard,
  buildRobotsTxt,
  HOME_FAQS,
} from "@/lib/agent/content";
import { GET as llmsGet } from "@/app/llms.txt/route";
import { GET as markdownGet } from "@/app/api/markdown/route";
import { GET as serverCardGet } from "@/app/.well-known/mcp/server-card.json/route";
import { GET as mcpGet, OPTIONS as mcpOptions, POST as mcpPost } from "@/app/api/mcp/route";

describe("agent-readiness discovery files", () => {
  it("generates complete llms.txt, Markdown alternate, robots.txt Content-Signal, and SEP-1649 server card", async () => {
    const llmsRes = llmsGet();
    expect(llmsRes.status).toBe(200);
    expect(llmsRes.headers.get("Content-Type")).toContain("text/plain");
    const llms = await llmsRes.text();
    expect(llms).toContain("Free Utility Tools");
    expect(llms).toContain("/tools/age-calculator");
    expect(llms).toContain("/.well-known/mcp/server-card.json");
    expect(llms).toBe(buildLlmsTxt());

    const mdRes = markdownGet();
    expect(mdRes.status).toBe(200);
    expect(mdRes.headers.get("Content-Type")).toContain("text/markdown");
    expect(mdRes.headers.get("Vary")).toBe("Accept");
    const md = await mdRes.text();
    expect(md).toContain("## Categories");
    expect(md).toContain(HOME_FAQS[0]!.question);
    expect(md).toBe(buildHomepageMarkdown());

    const cardRes = serverCardGet();
    expect(cardRes.status).toBe(200);
    const card = (await cardRes.json()) as ReturnType<typeof buildMcpServerCard>;
    expect(card.name).toBe("free-utility-tools");
    expect(card.endpoint).toMatch(/\/api\/mcp$/);
    expect(card.capabilities.tools.listChanged).toBe(false);
    expect(card.tools.map((t) => t.name)).toEqual([
      "search_tools",
      "list_categories",
      "get_tool_details",
    ]);

    const robots = buildRobotsTxt();
    expect(robots).toContain("Content-Signal: search=yes, ai-input=yes, ai-train=no");
    expect(robots).toContain("Allow: /.well-known/");
    expect(robots).toContain("Allow: /api/mcp");
    expect(robots).toContain("Disallow: /account");
  });
});

describe("read-only MCP JSON-RPC endpoint (/api/mcp)", () => {
  const rpc = (body: unknown) =>
    mcpPost(
      new Request("https://dhiraj.app/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
    );

  it("handles GET, OPTIONS, initialize, notifications/initialized, ping, and tools/list", async () => {
    expect((await mcpGet().json()).name).toBe("free-utility-tools");
    expect(mcpOptions().status).toBe(204);

    const init = await (
      await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} })
    ).json();
    expect(init.result.protocolVersion).toBe("2025-03-26");
    expect(init.result.serverInfo.name).toBe("free-utility-tools");

    expect((await rpc({ jsonrpc: "2.0", method: "notifications/initialized" })).status).toBe(204);

    expect((await (await rpc({ jsonrpc: "2.0", id: 2, method: "ping" })).json()).result).toEqual(
      {}
    );

    const list = await (await rpc({ jsonrpc: "2.0", id: 3, method: "tools/list" })).json();
    expect(list.result.tools).toHaveLength(3);
  });

  it("executes search_tools, list_categories, and get_tool_details", async () => {
    const search = await (
      await rpc({
        jsonrpc: "2.0",
        id: 4,
        method: "tools/call",
        params: { name: "search_tools", arguments: { query: "merge pdf", limit: 3 } },
      })
    ).json();
    const searchData = JSON.parse(search.result.content[0].text) as {
      tools: Array<{ slug: string }>;
    };
    expect(searchData.tools[0]?.slug).toBe("pdf-merge");

    const cats = await (
      await rpc({
        jsonrpc: "2.0",
        id: 5,
        method: "tools/call",
        params: { name: "list_categories", arguments: {} },
      })
    ).json();
    const catData = JSON.parse(cats.result.content[0].text) as {
      categories: Array<{ slug: string }>;
    };
    expect(catData.categories).toHaveLength(9);

    const details = await (
      await rpc({
        jsonrpc: "2.0",
        id: 6,
        method: "tools/call",
        params: { name: "get_tool_details", arguments: { slug: "age-calculator" } },
      })
    ).json();
    const detailData = JSON.parse(details.result.content[0].text) as { slug: string; url: string };
    expect(detailData.slug).toBe("age-calculator");
    expect(detailData.url).toContain("/tools/age-calculator");

    const missing = await (
      await rpc({
        jsonrpc: "2.0",
        id: 7,
        method: "tools/call",
        params: { name: "get_tool_details", arguments: { slug: "nope-xyz" } },
      })
    ).json();
    expect(missing.result.isError).toBe(true);
  });

  it("returns proper JSON-RPC errors for invalid JSON, bad requests, unknown tools/methods, and bad args", async () => {
    const badJson = await (
      await mcpPost(
        new Request("https://dhiraj.app/api/mcp", { method: "POST", body: "{not-json" })
      )
    ).json();
    expect(badJson.error.code).toBe(-32700);

    const badReq = await (await rpc({ foo: "bar" })).json();
    expect(badReq.error.code).toBe(-32600);

    const unknownMethod = await (
      await rpc({ jsonrpc: "2.0", id: 8, method: "nope/method" })
    ).json();
    expect(unknownMethod.error.code).toBe(-32601);

    const unknownTool = await (
      await rpc({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "nope" } })
    ).json();
    expect(unknownTool.error.code).toBe(-32601);

    const badSearchArgs = await (
      await rpc({
        jsonrpc: "2.0",
        id: 10,
        method: "tools/call",
        params: { name: "search_tools", arguments: { query: "" } },
      })
    ).json();
    expect(badSearchArgs.error.code).toBe(-32602);

    const badDetailsArgs = await (
      await rpc({
        jsonrpc: "2.0",
        id: 11,
        method: "tools/call",
        params: { name: "get_tool_details", arguments: {} },
      })
    ).json();
    expect(badDetailsArgs.error.code).toBe(-32602);
  });
});
