import { SiteFooter } from "@/components/site-footer";
import { id as copy } from "@/content/id";
import { homeJsonLd, serializeJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

/** Phase 0: the coming-soon page, there so search engines can start indexing Lite UI early. */
export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd(copy.meta.description)) }} />
      <header className="mx-auto w-full max-w-240 px-5 pt-8 sm:px-8">
        <p className="text-base font-semibold tracking-tight">{SITE.name}</p>
      </header>

      <main className="mx-auto flex w-full max-w-240 flex-1 flex-col justify-center px-5 py-24 sm:px-8">
        <div className="flex max-w-170 flex-col items-start gap-6">
          <p className="rounded-full border border-line-strong px-3 py-1 text-xs font-medium text-fg-muted">{copy.hero.badge}</p>
          <h1 className="text-4xl font-semibold tracking-tighter text-balance md:text-6xl">
            <span className="sr-only">{SITE.name}: </span>
            {copy.hero.title}
          </h1>
          <p className="text-lg text-fg-muted text-pretty">{copy.hero.lead}</p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
