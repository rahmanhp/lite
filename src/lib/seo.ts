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
