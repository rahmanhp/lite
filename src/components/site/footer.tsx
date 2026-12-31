import NextLink from "next/link";
import { SiteLogo } from "@/components/site-logo";
import { en as copy } from "@/content/en";
import { docHref, docLabel, sectionHref } from "@/lib/docs-nav";
import { SITE } from "@/lib/site";
import { PlatformLink } from "./platform-link";

type FooterLink = { label: string; href: string | null; external?: boolean };

const t = copy.site.footer;

/** Each column lists only links that exist yet; a column with none is left out. */
function columns(): { title: string; links: FooterLink[] }[] {
  return [
    {
      title: t.columns.docs,
      links: [
        { label: docLabel("get-started"), href: sectionHref("get-started") },
        { label: docLabel("foundations"), href: sectionHref("foundations") },
        { label: docLabel("components"), href: sectionHref("components") },
        { label: docLabel("blocks"), href: sectionHref("blocks") },
      ],
    },
    {
      title: t.columns.resources,
      links: [
        { label: docLabel("tools"), href: sectionHref("tools") },
        { label: docLabel("resources/figma-kits"), href: docHref("resources/figma-kits") },
        { label: docLabel("resources/figma-plugins"), href: docHref("resources/figma-plugins") },
        { label: docLabel("resources/changelog"), href: docHref("resources/changelog") },
      ],
    },
    {
      title: t.columns.ecosystem,
      links: [
        { label: copy.home.ecosystem.fonts.title, href: SITE.ecosystem.liteFonts, external: true },
        { label: copy.home.ecosystem.icons.title, href: SITE.ecosystem.liteIcons, external: true },
        { label: copy.home.ecosystem.logos.title, href: SITE.ecosystem.liteLogos, external: true },
        { label: t.figmaCommunity, href: SITE.figmaCommunity, external: true },
      ],
    },
    {
      title: t.columns.legal,
      links: [
        { label: docLabel("resources/license"), href: docHref("resources/license") },
        { label: docLabel("resources/terms"), href: docHref("resources/terms") },
        { label: docLabel("resources/privacy"), href: docHref("resources/privacy") },
      ],
    },
  ]
    .map((column) => ({ ...column, links: column.links.filter((link) => link.href) }))
    .filter((column) => column.links.length > 0);
}

const LINK = "rounded-sm text-small text-fg-muted transition-colors hover:text-fg";

/** Figma `Site / Footer`: `surface` with a `line` top border; brand and tagline, link columns, then the credit row. */
export function Footer() {
  return (
    <footer data-site-footer className="relative z-10 border-t border-line bg-surface">
      <div className="mx-auto flex w-full max-w-360 flex-col gap-12 px-5 pt-16 pb-10 md:px-8 xl:px-20">
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div className="flex max-w-90 flex-col gap-4">
            <NextLink href="/" className="inline-flex self-start rounded-sm">
              <SiteLogo />
            </NextLink>
            <p className="text-small text-fg-muted">{t.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:gap-x-12">
            {columns().map((column) => (
              <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3">
                <h2 className="text-caption font-semibold text-fg">{column.title}</h2>
                <ul className="flex flex-col gap-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a href={link.href!} target="_blank" rel="noopener" className={LINK}>
                          {link.label}
                          <span className="sr-only"> {copy.footer.newTab}</span>
                        </a>
                      ) : (
                        <PlatformLink href={link.href!} className={LINK}>
                          {link.label}
                        </PlatformLink>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-line pt-6 text-caption text-fg-muted sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name} · {copy.footer.credit} {SITE.author}
          </p>
          <p>{t.license}</p>
        </div>
      </div>
    </footer>
  );
}
