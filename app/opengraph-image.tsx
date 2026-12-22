import { ImageResponse } from "next/og";

export const alt = "HabitFlow - Build better habits daily";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "linear-gradient(135deg, #1e1b4b, #09090b 60%)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 44 }}>
          <svg width="80" height="80" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="16" fill="#4f46e5" />
            <path d="M19 33.5 28 42l18-21" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          HabitFlow
        </div>
        <div style={{ display: "flex", marginTop: 48, fontSize: 92, lineHeight: 1.1 }}>Build better habits daily</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 36, color: "#a1a1aa" }}>
          Streaks, analytics and a focus timer in one place.
        </div>
      </div>
    ),
    size
  );
}
