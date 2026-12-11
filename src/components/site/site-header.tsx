import NextLink from "next/link";
import { SiteLogo } from "@/components/site-logo";
import { Button } from "@/components/ui/button";
import { iconButtonVariants } from "@/components/ui/icon-button";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref, getNavTree } from "@/lib/docs-nav";
import packageJson from "../../../package.json";
import { SITE } from "@/lib/site";
import { SiteMenu } from "./site-menu";
import { SiteSearch } from "./site-search";
import { ThemeToggle } from "./theme-toggle";

/** GitHub's mark (a brand logo, so not in Lite Icons). */
function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

/**
 * Figma `Site / Header`: a 64px sticky bar on `material/bar` with the bar blur and a `line` bottom border.
 * Home shows the section links and the Figma kit button; Docs shows the version and GitHub. Up to 1024px both become
 * Compact: the logo, then search, theme and the menu button that opens the docs sidebar in a drawer.
 */
export function SiteHeader({ variant }: { variant: "home" | "docs" }) {
  const groups = getNavTree();
  const figmaKits = docHref("resources/figma-kits");

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-line bg-material-bar backdrop-blur-bar">
      <a
        href="#content"
        className="sr-only rounded-md bg-bg px-3 py-2 text-small font-medium text-fg shadow-md focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10"
      >
        {copy.site.skip}
      </a>
      <div className="flex h-full items-center gap-10 px-4 md:px-8">
        <div className="flex items-center gap-2.5">
          <NextLink href="/" className="inline-flex rounded-sm">
            <SiteLogo />
          </NextLink>
          {variant === "docs" && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-caption font-medium text-fg-muted">
              <span className="sr-only">{copy.site.version} </span>v{packageJson.version}
            </span>
          )}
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
          <SiteSearch groups={groups} />
          <ThemeToggle />
          {variant === "home" && figmaKits && (
            <Button asChild variant="secondary" className="hidden wide:inline-flex">
              <NextLink href={figmaKits}>{copy.site.figmaKit}</NextLink>
            </Button>
          )}
          {variant === "docs" && (
            <a
              href={SITE.repo}
              target="_blank"
              rel="noopener"
              className={cn(iconButtonVariants({ variant: "ghost", size: "md" }), "hidden wide:inline-flex [&_svg]:size-5")}
            >
              <GitHubMark />
              <span className="sr-only">
                {copy.site.github} {copy.footer.newTab}
              </span>
            </a>
          )}
          <SiteMenu groups={groups} />
        </div>
      </div>
    </header>
  );
}
