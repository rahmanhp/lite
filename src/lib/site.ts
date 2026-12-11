/** Site-wide facts. New names use the `liteds` prefix (npm `@liteds/*`, storage keys `liteds:`). */
export const SITE = {
  name: "Lite Design System",
  /** Short name, used where space is tight (manifest, footer). */
  shortName: "Lite",
  url: "https://litedesignsystem.vercel.app",
  author: "Rahman Haryanto",
  /** BCP 47 language of the site: English only for now (see docs/SEO.md). */
  locale: "en-US",
  lang: "en",
  /** Source code (linked from the docs header). */
  repo: "https://github.com/rahmanhp/lite",
  /** Where "Give feedback" on a docs page goes. */
  feedback: "https://github.com/rahmanhp/lite/issues/new",
  /** The Lite profile on Figma Community. `null` until the kits are published. */
  figmaCommunity: null as string | null,
  /** The other members of the Lite ecosystem. `null` until that site is live. */
  ecosystem: {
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
