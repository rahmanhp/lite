import type { MetadataRoute } from "next";
import { READY_DOCS } from "@/lib/docs-nav";
import { getCurrentRelease } from "@/lib/release";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

/**
 * Every public page. `lastModified` is the live release's date from CHANGELOG.md, so pages only look changed when a
 * release ships, not on every build. Add each new route here (see docs/SEO.md).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const { isoDate } = getCurrentRelease();
  const lastModified = isoDate ? new Date(`${isoDate}T00:00:00Z`) : undefined;
  const home = { url: absoluteUrl("/"), ...(lastModified && { lastModified }), changeFrequency: "weekly" as const, priority: 1 };
  const docs = READY_DOCS.map((entry) => ({ url: absoluteUrl(entry.href), ...(lastModified && { lastModified }), changeFrequency: "weekly" as const, priority: 0.8 }));
  return [home, ...docs];
}
