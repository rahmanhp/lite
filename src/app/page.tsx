import { SiteFooter } from "@/components/site-footer";
import { SiteLogo } from "@/components/site-logo";
import { en as copy } from "@/content/en";
import { homeJsonLd, serializeJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

/** Phase 0: the coming-soon page, there so search engines can start indexing Lite Design System early. */
export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd(copy.meta.description)) }} />
      <header className="mx-auto w-full max-w-360 px-5 pt-8 sm:px-8 xl:px-20">
        <SiteLogo />
      </header>

      <main className="mx-auto flex w-full max-w-360 flex-1 flex-col justify-center px-5 py-24 sm:px-8 xl:px-20">
        <div className="flex flex-col items-start gap-6">
          <p className="rounded-full bg-primary-subtle px-3 py-1 text-caption font-medium text-link">{copy.hero.badge}</p>
          <h1 className="text-display-hero-mobile text-balance md:text-display-hero-tablet lg:text-display-hero-laptop xl:text-display-hero">
            <span className="sr-only">{SITE.name}: </span>
            {copy.hero.title}
          </h1>
          <p className="max-w-150 text-body-lg text-fg-muted text-pretty">{copy.hero.lead}</p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
