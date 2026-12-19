import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/lib/constants/site";

export const alt = `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "linear-gradient(135deg, #0f4c81 0%, #0a365d 55%, #0f172a 100%)",
        color: "#ffffff",
        padding: "64px 72px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: "rgba(255,255,255,0.16)",
            border: "1px solid rgba(255,255,255,0.28)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M41.7 19.6a10 10 0 0 0-12.9 12.6L16.3 44.7a3.5 3.5 0 0 0 5 5l12.5-12.5a10 10 0 0 0 12.6-12.9l-5.6 5.6-4.7-4.7 5.6-5.6Z"
              stroke="#ffffff"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>
          {SITE_CONFIG.name}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 980 }}>
        <div
          style={{
            fontSize: 60,
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
          }}
        >
          {SITE_CONFIG.tagline}
        </div>
        <div style={{ fontSize: 28, color: "#cbd5e1", lineHeight: 1.35 }}>
          144+ free browser-first calculators, PDF &amp; image utilities, developer formatters,
          finance estimators, and productivity planners.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 22,
          color: "#bae6fd",
          borderTop: "1px solid rgba(255,255,255,0.18)",
          paddingTop: 24,
        }}
      >
        <span>Private · Browser-first · No login required</span>
        <span style={{ fontWeight: 700, color: "#ffffff" }}>
          {SITE_CONFIG.url.replace(/^https?:\/\//, "")}
        </span>
      </div>
    </div>,
    { ...size }
  );
}
