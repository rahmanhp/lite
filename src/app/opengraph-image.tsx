import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { id as copy } from "@/content/id";
import { SITE } from "@/lib/site";

export const alt = copy.meta.ogTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Share image in Inter (the site's font): name, one line, and the address, on the site's black background. */
const font = (weight: 400 | 600) =>
  readFile(join(process.cwd(), `node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff`));

export default async function OpengraphImage() {
  const [regular, semibold] = await Promise.all([font(400), font(600)]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: "#0a0a0a", color: "#fafafa", padding: "0 104px", fontFamily: "Inter" }}>
        <div style={{ display: "flex", fontSize: 26, color: "#a3a3a3", border: "2px solid #3a3a3a", borderRadius: 999, padding: "8px 24px", alignSelf: "flex-start" }}>
          {copy.hero.badge}
        </div>
        <div style={{ fontSize: 120, fontWeight: 600, letterSpacing: -5, marginTop: 40 }}>{SITE.name}</div>
        <div style={{ fontSize: 40, color: "#a3a3a3", marginTop: 8 }}>{copy.hero.title}</div>
        <div style={{ fontSize: 28, color: "#8f8f8f", marginTop: 64 }}>{SITE.url.replace("https://", "")}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
