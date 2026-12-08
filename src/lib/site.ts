/** Site-wide facts. New names use the `liteds` prefix (npm `@liteds/*`, storage keys `liteds:`). */
export const SITE = {
  name: "Lite Design System",
  /** Short name, used where space is tight (manifest, footer). */
  shortName: "Lite",
  url: "https://litedesignsystem.vercel.app",
  /** Old production domain, redirected to `url` with a 308 (see vercel.json). */
  legacyHost: "liteuidesign.vercel.app",
  author: "Rahman Haryanto",
  /** BCP 47 language of the site. More languages come later (see docs/SEO.md). */
  locale: "id-ID",
  lang: "id",
  /** The other members of the Lite family. `null` until that site is live. */
  family: {
    liteIcons: "https://liteicons.vercel.app",
    liteLogos: null as string | null,
  },
  /**
   * Google Search Console verification token (the `content` value of its meta tag). `null` until Rahman sends it;
   * the `GOOGLE_SITE_VERIFICATION` environment variable overrides it.
   */
  googleSiteVerification: null as string | null,
  /** IndexNow key, served at `/<key>.txt` from `public/`; also set in `.github/workflows/indexnow.yml`. */
  indexNowKey: "5ca681ef0edb2a2edeac7f938cd55cd6",
} as const;

/** Absolute URL for a path on the site ("/" stays the bare origin, like the canonical). */
export function absoluteUrl(path = "/") {
  return path === "/" ? SITE.url : `${SITE.url}${path}`;
}
