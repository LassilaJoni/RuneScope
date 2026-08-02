import { ImageResponse } from "next/og";

export const alt = "RuneScope RS3 stats lookup";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        alignItems: "center",
        background: "#10150f",
        color: "#f7f3df",
        display: "flex",
        height: "100%",
        justifyContent: "center",
        padding: "72px",
        width: "100%",
      }}
    >
      <div
        style={{
          background: "rgba(255,255,255,.05)",
          border: "1px solid rgba(255,255,255,.14)",
          borderRadius: "28px",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          padding: "54px",
          width: "100%",
        }}
      >
        <div
          style={{
            color: "#b9ef6a",
            display: "flex",
            fontSize: "30px",
            fontWeight: 700,
          }}
        >
          RuneScope
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 700,
              lineHeight: 1,
            }}
          >
            RuneScape 3 stats, looked up fast.
          </div>
          <div
            style={{
              color: "#c9c1a2",
              fontSize: "30px",
              marginTop: "24px",
            }}
          >
            Search a display name for levels, XP, ranks, RuneScore, and clues.
          </div>
        </div>
      </div>
    </div>,
    size,
  );
}
