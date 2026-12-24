import NextLink from "next/link";
import { SiteLogo } from "@/components/site-logo";
import { Button } from "@/components/ui/button";
import { en as copy } from "@/content/en";
import { getHeadings } from "@/lib/docs";
import { READY_DOCS, docHref, getNavTree } from "@/lib/docs-nav";
import { getCurrentRelease } from "@/lib/release";
import { SiteMenu } from "./site-menu";
import { SiteSearch } from "./site-search";
import { ThemeToggle } from "./theme-toggle";
import { VersionBadge } from "./version-badge";

/**
 * Figma `Site / Header`: a 64px sticky bar on `material/bar` with the bar blur and a `line` bottom border.
 * Both show the version (hover or focus shows the last release date); Home adds the section links and the Figma kit button. No GitHub link for now. Up to 1024px both become
 * Compact: the logo, then search, theme and the menu button that opens the docs sidebar in a drawer. On Home the Figma
 * kit button shows from 1280px and the search field from 1328px, so the section links always fit.
 */
export function SiteHeader({ variant }: { variant: "home" | "docs" }) {
  const groups = getNavTree();
  // Built at build time from each ready page's `## ` headings, so search also finds sections without a request.
  const sections = Object.fromEntries(READY_DOCS.map((entry) => [entry.href, getHeadings(entry.key)]));
  const figmaKits = docHref("resources/figma-kits");
  const release = getCurrentRelease();

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-line bg-material-bar backdrop-blur-bar">
      <a
        href="#main"
        className="sr-only rounded-md bg-bg px-3 py-2 text-small font-medium text-fg shadow-md focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10"
      >
        {copy.site.skip}
      </a>
      <div className="flex h-full items-center gap-10 px-4 md:px-8">
        <div className="flex items-center gap-2.5">
          <NextLink href="/" className="inline-flex rounded-sm">
            <SiteLogo />
          </NextLink>
          <VersionBadge version={release.version} updated={formatDate(release.isoDate)} isoDate={release.isoDate} />
        </div>

        {variant === "home" && (
          <nav aria-label={copy.site.mainNav} className="hidden wide:block">
            <ul className="flex items-center gap-7">
              {groups.map((group) => (
                <li key={group.slug}>
                  <NextLink href={group.href!} className="rounded-sm text-small font-medium text-fg-muted transition-colors hover:text-fg">
                    {group.label}
                  </NextLink>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          <SiteSearch groups={groups} sections={sections} variant={variant} />
          <ThemeToggle />
          {variant === "home" && figmaKits && (
            <Button asChild variant="secondary" className="hidden xl:inline-flex">
              <NextLink href={figmaKits}>{copy.site.figmaKit}</NextLink>
            </Button>
          )}
          <SiteMenu groups={groups} />
        </div>
      </div>
    </header>
  );
}

/** "2026-12-10" → "10 Dec 2026", in UTC so the build machine's time zone never shifts the day. */
function formatDate(isoDate: string | null) {
  if (!isoDate) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(isoDate));
}
