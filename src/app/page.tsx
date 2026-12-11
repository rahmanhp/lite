import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";
import { HomePage } from "@/components/site/home";
import { en as copy } from "@/content/en";
import { isFullSite } from "@/lib/docs-nav";
import { homeJsonLd, pageSocial, serializeJsonLd } from "@/lib/seo";

// Production keeps the coming-soon text (and its metadata from the root layout) until the full release.
export const metadata: Metadata = isFullSite()
  ? {
      title: { absolute: copy.home.meta.title },
      description: copy.home.meta.description,
      ...pageSocial(copy.home.meta.title, copy.home.meta.description, "/"),
    }
  : {};

export default function Page() {
  const description = isFullSite() ? copy.home.meta.description : copy.meta.description;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd(description)) }} />
      {isFullSite() ? <HomePage /> : <ComingSoon />}
    </>
  );
}
