import type { Metadata } from "next";
import { HomePage } from "@/components/site/home";
import { en as copy } from "@/content/en";
import { homeJsonLd, pageSocial, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: copy.home.meta.title },
  description: copy.home.meta.description,
  ...pageSocial(copy.home.meta.title, copy.home.meta.description, "/"),
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd(copy.home.meta.description)) }} />
      <HomePage />
    </>
  );
}
