import { NextResponse } from "next/server";
import { buildHomepageMarkdown } from "@/lib/agent/content";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(buildHomepageMarkdown(), {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
