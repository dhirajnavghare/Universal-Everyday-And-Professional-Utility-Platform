import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f4c81",
          borderRadius: 36,
        }}
      >
        <svg
          width="104"
          height="104"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M41.7 19.6a10 10 0 0 0-12.9 12.6L16.3 44.7a3.5 3.5 0 0 0 5 5l12.5-12.5a10 10 0 0 0 12.6-12.9l-5.6 5.6-4.7-4.7 5.6-5.6Z"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
