import { SITE, absoluteUrl } from "./site";

type JsonLd = Record<string, unknown>;

const ORGANIZATION_ID = `${SITE.url}/#organization`;
const WEBSITE_ID = `${SITE.url}/#website`;

/** `Organization` + `WebSite` for the home page, as one `@graph`. */
export function homeJsonLd(description: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: SITE.name,
        url: absoluteUrl("/"),
        founder: { "@type": "Person", name: SITE.author },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE.name,
        url: absoluteUrl("/"),
        description,
        inLanguage: SITE.locale,
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}

/** Serialises JSON-LD for a `<script>` tag; `<` is escaped so the content can never close the tag. */
export function serializeJsonLd(data: JsonLd) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Open Graph and Twitter for a page. Next.js replaces (not merges) a parent's `openGraph`, so every page that sets its
 * own passes the shared fields again here.
 */
/** The site OG image (`src/app/opengraph-image.tsx`); a page that sets its own openGraph must list it again. */
const OG_IMAGE = { url: absoluteUrl("/opengraph-image"), width: 1200, height: 630, alt: SITE.name };

export function pageSocial(title: string, description: string | undefined, path: string) {
  return {
    openGraph: {
      title,
      description,
      url: absoluteUrl(path),
      siteName: SITE.name,
      locale: SITE.locale.replace("-", "_"),
      type: "website" as const,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image" as const, title, description, images: [OG_IMAGE.url] },
  };
}
