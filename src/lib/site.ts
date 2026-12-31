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
  /**
   * Feedback goes to the Issues and Discussions of this product's own GitHub repo. `issues` opens the
   * form picker (bug, suggestion, requests); `discussions` is for questions and ideas.
   */
  feedback: {
    issues: "https://github.com/rahmanhp/lite/issues/new/choose",
    discussions: "https://github.com/rahmanhp/lite/discussions",
    bug: "https://github.com/rahmanhp/lite/issues/new?template=bug.yml",
    questions: "https://github.com/rahmanhp/lite/discussions/categories/q-a",
    ideas: "https://github.com/rahmanhp/lite/discussions/categories/ideas",
  },
  /** "Support with PayPal" (PayPal.me, so no email address is published). */
  supportUrl: "https://paypal.me/rahmanhape",
  /** The Lite Figma file (library), for "Open in Figma" on docs pages. `null` until it is public. */
  figmaFile: null as string | null,
  /** Rahman's profile on Figma Community, where the Lite files are published. */
  figmaCommunity: "https://www.figma.com/@rahmanhp" as string | null,
  /** Each Lite UI Kit on Figma Community, by kit (the `preview` key in `src/content/resources.ts`). */
  figmaKits: {
    web: "https://www.figma.com/community/file/1715969412406642926",
    ios: "https://www.figma.com/community/file/1715969991210872047",
    macos: "https://www.figma.com/community/file/1715970817705188593",
    android: "https://www.figma.com/community/file/1715971374197446900",
    windows: "https://www.figma.com/community/file/1715971900574324983",
  },
  /** The other members of the Lite ecosystem. `null` until that site is live. */
  ecosystem: {
    liteIcons: "https://liteicons.vercel.app",
    liteLogos: "https://litelogos.vercel.app" as string | null,
    liteFonts: "https://litefonts.vercel.app",
  },
  /** Packages on npm that the docs link to. Lite Icons moves to `@liteds/icons-react` with the 0.0.0 release. */
  packages: {
    iconsReact: "https://www.npmjs.com/package/@liteds/icons-react",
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
