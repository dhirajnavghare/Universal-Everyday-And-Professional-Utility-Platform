import { NextResponse } from "next/server";
import { buildRobotsTxt } from "@/lib/agent/content";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(buildRobotsTxt(), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
