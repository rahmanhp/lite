import { docHref } from "@/lib/docs-nav";
import { SITE } from "@/lib/site";

/** Lite's own packages: the table under "Packages" in Develop lists them all. */
const LITE_PACKAGES = [
  "@liteds/cli",
  "@liteds/tokens",
  "@liteds/tokens-react-native",
  "@liteds/css",
  "@liteds/react",
  "@liteds/vue",
  "@liteds/svelte",
  "@liteds/astro",
  "@liteds/angular",
  "@liteds/react-native",
  "LiteDS",
  "LiteDSComponents",
  "LiteDSBlocks",
  "io.github.rahmanhp:liteds-tokens",
  "io.github.rahmanhp:liteds-components",
  "io.github.rahmanhp:liteds-blocks",
  "LiteDS.Tokens",
  "LiteDS.Components",
  "LiteDS.Blocks",
];

/** The Lite Icons and Lite Logos packages, each documented on its own page of that site (`/docs/<page>`). */
const SIBLING_PAGES: Record<string, string> = {
  "": "javascript",
  "-react": "react",
  "-vue": "vue",
  "-react-native": "react-native",
  "-svelte": "svelte",
  "-astro": "astro",
  "-angular": "angular",
};

function siblingHref(text: string) {
  const match = /^@liteds\/(icons|logos)(.*)$/.exec(text);
  const page = match && SIBLING_PAGES[match[2]];
  if (!match || !page) return null;
  const site = match[1] === "icons" ? SITE.ecosystem.liteIcons : SITE.ecosystem.liteLogos;
  return site ? `${site}/docs/${page}` : null;
}

/**
 * Inline code in the docs that links to where it is documented: Lite's packages to "Packages" in Develop, and the Lite
 * Icons and Lite Logos packages to their page on that site (a new tab). Matched on the whole code text, so write the
 * name alone (`@liteds/react`) to get the link. Pages that are not ready are never linked (`docHref`).
 */
export function codeHref(text: string, currentHref?: string) {
  if (LITE_PACKAGES.includes(text)) {
    const develop = docHref("get-started/develop");
    return develop && develop !== currentHref ? `${develop}#packages` : null;
  }
  return siblingHref(text);
}
