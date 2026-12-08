import type { MetadataRoute } from "next";
import { id as copy } from "@/content/id";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.shortName,
    description: copy.meta.description,
    lang: SITE.lang,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1955ff",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
