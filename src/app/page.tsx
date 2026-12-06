import { NotifyForm } from "@/components/notify-form";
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

      <main className="mx-auto flex w-full max-w-240 flex-1 flex-col gap-16 px-5 py-16 sm:px-8 md:py-24">
        <section aria-labelledby="hero-title" className="flex max-w-170 flex-col items-start gap-6">
          <p className="rounded-full border border-line-strong px-3 py-1 text-xs font-medium text-fg-muted">{copy.hero.badge}</p>
          <h1 id="hero-title" className="text-4xl font-semibold tracking-tighter text-balance md:text-6xl">
            <span className="sr-only">{SITE.name}: </span>
            {copy.hero.title}
          </h1>
          <p className="text-lg text-fg-muted text-pretty">{copy.hero.lead}</p>
        </section>

        <section aria-labelledby="notify-title" className="flex max-w-140 flex-col gap-3">
          <h2 id="notify-title" className="text-lg font-semibold tracking-tight">
            {copy.notify.title}
          </h2>
          <p className="text-sm text-fg-muted">{copy.notify.text}</p>
          <NotifyForm />
        </section>

        <section aria-labelledby="preview-title" className="flex flex-col gap-6">
          <h2 id="preview-title" className="text-lg font-semibold tracking-tight">
            {copy.preview.title}
          </h2>
          {/* Five cards: 3 + 2 on wide screens, 2 + 2 + 1 on tablets, so no row leaves an empty cell. */}
          <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-6">
            {copy.preview.items.map((item) => (
              <li key={item.name} className="flex flex-col gap-2 bg-bg p-5 sm:last:col-span-2 lg:col-span-2 lg:nth-[n+4]:col-span-3">
                <h3 className="text-base font-semibold">{item.name}</h3>
                <p className="text-sm text-fg-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
