import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Aestra Jets — Connecting Aviation's Finest";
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
          justifyContent: "space-between",
          padding: "72px 84px",
          background:
            "radial-gradient(ellipse 70% 60% at 80% 25%, #163222 0%, #07140D 70%)",
          color: "#F2EEE3",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "2px",
              background: "#C49A45",
            }}
          />
          <span
            style={{
              fontSize: "20px",
              letterSpacing: "0.24em",
              color: "#D5AE5B",
              fontFamily: "sans-serif",
              textTransform: "uppercase",
            }}
          >
            Aestra Jets
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "920px" }}>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 300,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              color: "#F2EEE3",
            }}
          >
            On-demand crew for private aviation.
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#BDB9AA",
              fontFamily: "sans-serif",
              fontWeight: 300,
            }}
          >
            Verified pilots. Verified crew. Global standards.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(196,154,69,0.35)",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#D5AE5B",
            fontFamily: "sans-serif",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          <span>Connecting Aviation&apos;s Finest</span>
          <span style={{ color: "#A9A598", letterSpacing: "0.06em", textTransform: "none" }}>
            www.aestrajets.com
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
