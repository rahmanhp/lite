import type { MetadataRoute } from "next";
import { getCurrentRelease } from "@/lib/release";
import { absoluteUrl } from "@/lib/site";

/**
 * Every public page. `lastModified` is the live release's date from CHANGELOG.md, so pages only look changed when a
 * release ships, not on every build. Add each new route here (see docs/SEO.md).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const { isoDate } = getCurrentRelease();
  const lastModified = isoDate ? new Date(`${isoDate}T00:00:00Z`) : undefined;
  return [{ url: absoluteUrl("/"), ...(lastModified && { lastModified }), changeFrequency: "weekly", priority: 1 }];
}
