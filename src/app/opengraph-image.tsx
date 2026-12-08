import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { id as copy } from "@/content/id";
import { SITE } from "@/lib/site";

export const alt = copy.meta.ogTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Share image in Manrope (the site's font): logo, name, tagline and address, in the Light theme. */
const font = (weight: 400 | 600) =>
  readFile(join(process.cwd(), `node_modules/@fontsource/manrope/files/manrope-latin-${weight}-normal.woff`));

// Colors from tokens/: bg, fg, fg-muted, primary, primary-subtle, link (Light).
const C = { bg: "#ffffff", fg: "#0a0a0a", muted: "#525252", primary: "#1955ff", subtle: "#f3f7ff" };

export default async function OpengraphImage() {
  const [regular, semibold] = await Promise.all([font(400), font(600)]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: C.bg, color: C.fg, padding: "0 104px", fontFamily: "Manrope" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 72, height: 72, borderRadius: 16, background: C.primary }} />
          <div style={{ display: "flex", fontSize: 26, fontWeight: 600, color: C.primary, background: C.subtle, borderRadius: 999, padding: "8px 24px" }}>
            {copy.hero.badge}
          </div>
        </div>
        <div style={{ fontSize: 104, fontWeight: 600, letterSpacing: -3, marginTop: 40 }}>{SITE.name}</div>
        <div style={{ fontSize: 44, color: C.muted, marginTop: 8 }}>{copy.hero.title}</div>
        <div style={{ fontSize: 28, color: C.muted, marginTop: 64 }}>{SITE.url.replace("https://", "")}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Manrope", data: regular, weight: 400, style: "normal" },
        { name: "Manrope", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
