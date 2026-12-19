import { NextResponse } from "next/server";
import { buildMcpServerCard } from "@/lib/agent/content";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(buildMcpServerCard(), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
