import { ImageResponse } from "next/og";
export default async function Image({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        background: "#08090b",
        color: "#a3e635",
        padding: 80,
        width: "100%",
        height: "100%",
        fontSize: 65,
      }}
    >
      GitAura / Developer profile
      <div style={{ color: "white", fontSize: 40 }}>
        {"@" + (await params).username.slice(0, 39)}
      </div>
      Your code tells a story.
    </div>,
  );
}
