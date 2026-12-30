import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { en as copy } from "@/content/en";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";
const size = { width: 1200, height: 630 };

/** `/og.png`, a file with an extension so a static host serves it as an image. Share image in Lite Sans (the site's font): the Lite logo, the hero line and the address, in the Light theme. */
const font = (weight: 400 | 600) =>
  readFile(join(process.cwd(), `node_modules/@liteds/fonts/static/lite-sans-${weight}.ttf`));

// Colors from tokens/ (Light): bg, fg, fg-muted, primary, primary-subtle, link.
const C = { bg: "#ffffff", fg: "#0a0a0a", muted: "#525252", primary: "#1955ff", subtle: "#f3f7ff" };

/** The Lite mark, color Auto (Light), as in `SiteLogo`. */
function Mark({ size: s }: { size: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24">
      <rect width="24" height="24" rx="6" fill={C.fg} />
      <path d="M8.5 6V18L10.4236 16.1167V6H8.5Z" fill={C.bg} />
      <path d="M15.5 18V16.1167H10.4236L8.5 18H15.5Z" fill={C.primary} />
    </svg>
  );
}

export async function GET() {
  const [regular, semibold] = await Promise.all([font(400), font(600)]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: C.bg, color: C.fg, padding: "80px 96px", fontFamily: "Lite Sans" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Mark size={72} />
          <div style={{ display: "flex", fontSize: 44, fontWeight: 600 }}>{SITE.name}</div>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 600, color: C.primary, background: C.subtle, borderRadius: 999, padding: "8px 20px", marginLeft: 8 }}>
            {copy.og.badge}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 600, lineHeight: 1.1, letterSpacing: -2.2 }}>{copy.og.title}</div>
        <div style={{ display: "flex", fontSize: 28, color: C.muted }}>{SITE.url.replace("https://", "")}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Lite Sans", data: regular, weight: 400, style: "normal" },
        { name: "Lite Sans", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
