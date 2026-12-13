import { ImageResponse } from "next/og";

export const alt = "TokenWise: make every token count";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The link preview. It says the same thing as the hero, so someone who sees
 * this in Slack or on LinkedIn knows what the tool does before clicking.
 */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f172a",
          padding: "72px 80px 64px",
          color: "#f8fafc",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 9999,
              background: "#10b981",
              marginRight: 16,
            }}
          />
          <div style={{ fontSize: 34, fontWeight: 600 }}>TokenWise</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 94,
              fontWeight: 700,
              letterSpacing: -2.5,
              lineHeight: 1.05,
            }}
          >
            Make every token count.
          </div>
          <div style={{ fontSize: 34, color: "#cbd5e1", marginTop: 28 }}>
            Find the model and the levers your LLM bill is missing.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 25,
            color: "#94a3b8",
          }}
        >
          <div>17 models across 6 providers</div>
          <div>Meterline</div>
        </div>
      </div>
    ),
    size,
  );
}
