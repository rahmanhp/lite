import { ArrowLeftStrokeIcon, ArrowRightStrokeIcon } from "@liteds/icons-react";
import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { type ComponentProps, Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { SlidingNav } from "@/components/site/motion";
import { PageNav } from "@/components/ui/page-nav";
import { DocCode } from "@/components/docs/code";
import type { PageTags } from "@/components/docs/catalog";
import { GeneratedBody } from "@/components/docs/generated";
import { PlatformTabs } from "@/components/docs/platform-tabs";
import { PageActions } from "@/components/docs/page-actions";
import { LivePreview } from "@/components/docs/live-preview";
import { MoreInCategory, PromptSection, WhenToUse } from "@/components/docs/sections";
import { PlatformLink } from "@/components/site/platform-link";
import { DOC_CONTENT } from "@/content/docs";
import { en as copy } from "@/content/en";
import { getHeadings, hasNewLayout, isWritten } from "@/lib/docs";
import { type DocEntry, getDocByHref, getPager, READY_DOCS } from "@/lib/docs-nav";
import { cn } from "@/lib/cn";
import { PLATFORM_LABELS } from "@/lib/platforms";
import { getPageActions } from "@/lib/page-actions";
import { pageSocial } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { InlineCode, useMDXComponents as getMDXComponents } from "@/mdx-components";

type Params = { section: string; slug?: string[] };

// Every docs page is prerendered at build time; any other path is a 404.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return READY_DOCS.map((entry) => {
    const [section, ...slug] = entry.href.slice(1).split("/");
    return { section, slug };
  });
}

function entryFor({ section, slug = [] }: Params) {
  return getDocByHref(`/${[section, ...slug].join("/")}`);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const entry = entryFor(await params);
  if (!entry) return {};
  const { description, platform } = entry;
  // The same page exists for every platform, so the title of a search result says which one it is.
  const title = platform && !entry.title.includes(PLATFORM_LABELS[platform]) ? copy.docs.metaTitle(entry.title, PLATFORM_LABELS[platform]) : entry.title;
  return {
    title,
    description,
    alternates: { canonical: entry.href },
    ...pageSocial(`${title} · ${SITE.name}`, description, entry.href),
  };
}

/** Figma docs Pager: a 76px `line` card per direction with a caption and the page name in `link`. */
function PagerLink({ entry, direction, alone }: { entry: DocEntry; direction: "prev" | "next"; alone: boolean }) {
  const prev = direction === "prev";
  const Icon = prev ? ArrowLeftStrokeIcon : ArrowRightStrokeIcon;
  // Figma `Pager`: the arrow sits on the outer edge and the text on the inner one (Previous reads right-aligned); on the
  // first and last page the one card fills the row.
  return (
    <PlatformLink
      href={entry.href}
      rel={direction}
      className={`group flex items-center justify-between gap-3 rounded-lg border border-line px-5 py-4 transition-colors hover:border-line-strong hover:bg-surface ${prev ? "" : "flex-row-reverse"} ${alone ? "sm:col-span-2" : ""}`}
    >
      <Icon aria-hidden="true" className="size-5 shrink-0 text-fg-subtle transition-colors group-hover:text-fg-muted" />
      <span className={`flex flex-col gap-0.5 ${prev ? "items-end text-right" : "items-start text-left"}`}>
        <span className="text-caption text-fg-muted">{prev ? copy.docs.pager.prev : copy.docs.pager.next}</span>
        <span className="text-body font-medium text-link">{entry.label}</span>
      </span>
    </PlatformLink>
  );
}

export default async function DocsPage({ params }: { params: Promise<Params> }) {
  const entry = entryFor(await params);
  if (!entry) notFound();

  const Content = isWritten(entry) ? (await DOC_CONTENT[entry.key]()).default : null;
  const headings = getHeadings(entry);
  const { prev, next } = getPager(entry);
  const figmaHref = SITE.figmaFile && entry.figma ? `${SITE.figmaFile}?node-id=${entry.figma.replace(":", "-")}` : null;

  const tags = getMDXComponents() as PageTags;
  return (
    <div className="flex justify-center px-5 pt-8 pb-32 md:px-8 wide:gap-16 wide:px-16 wide:pt-12 wide:pb-24">
      <main id="main" className="w-full min-w-0 wide:max-w-190">
        <header className="flex flex-col gap-4">
          <Breadcrumb aria-label={copy.docs.breadcrumb}>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <NextLink href="/">{copy.docs.home}</NextLink>
                </BreadcrumbLink>
              </BreadcrumbItem>
              {entry.parents.map(({ label, href }) => (
                <Fragment key={label}>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {href ? (
                      <BreadcrumbLink asChild>
                        <NextLink href={href}>{label}</NextLink>
                      </BreadcrumbLink>
                    ) : (
                      label
                    )}
                  </BreadcrumbItem>
                </Fragment>
              ))}
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{entry.label}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          {entry.badge && (
            <div className="flex flex-wrap gap-2">
              {[entry.badge].flat().map((badge) => (
                <Badge key={badge} variant="secondary" size="md">
                  {badge}
                </Badge>
              ))}
            </div>
          )}
          <h1 className="text-display-mobile text-balance text-fg md:text-display">{entry.title}</h1>
          {entry.description && <p className="text-body-lg text-pretty text-fg-muted">{entry.description}</p>}
          {entry.platform && <PlatformTabs href={entry.href} />}
          {hasNewLayout(entry) && <PageActions {...await getPageActions(entry)} />}
        </header>

        {/* The new pages have no line above a heading, and its text sits closer to it. */}
        <div className={cn("mt-12", hasNewLayout(entry) && "mt-8 [&_[data-heading]]:border-t-0 [&_[data-heading]]:pt-0 [&_[data-heading]+p]:mt-2")}>
          {Content ? (
            // Inline code links to its docs page, but never to the page it is on.
            <Content
              components={{
                code: (props: ComponentProps<"code">) => <InlineCode {...props} currentHref={entry.href} />,
                pre: (props: ComponentProps<"pre">) => <DocCode {...props} page={entry.key} />,
                LivePreview: (props: Omit<ComponentProps<typeof LivePreview>, "entry">) => <LivePreview {...props} entry={entry} />,
                WhenToUse: () => <WhenToUse entry={entry} h2={tags.h2} />,
                PromptSection: () => <PromptSection entry={entry} h2={tags.h2} />,
                MoreComponents: () => <MoreInCategory entry={entry} title={copy.docs.use.more} tags={tags} />,
              }}
            />
          ) : (
            <GeneratedBody entry={entry} tags={tags} />
          )}
        </div>

        {(prev || next) && (
          <nav aria-label={copy.docs.pager.label} className="mt-12 grid gap-4 sm:grid-cols-2">
            {prev && <PagerLink entry={prev} direction="prev" alone={!next} />}
            {next && <PagerLink entry={next} direction="next" alone={!prev} />}
          </nav>
        )}
      </main>

      {headings.length > 0 && (
        <div className="contents wide:block wide:w-50 wide:shrink-0">
          <div className="wide:sticky wide:top-28 wide:flex wide:flex-col wide:gap-4">
            <SlidingNav>
              <PageNav items={headings} label={copy.docs.onThisPage} />
            </SlidingNav>
            {/* Figma `Page actions`: the page's frame in the Lite file (once the file is public), then feedback and Discussions. */}
            <div className="hidden flex-col items-start gap-2 wide:flex">
              {figmaHref && (
                <a href={figmaHref} target="_blank" rel="noopener" className="rounded-sm text-small text-link hover:underline">
                  {copy.docs.openInFigma}
                  <span className="sr-only"> {copy.footer.newTab}</span>
                </a>
              )}
              <a href={SITE.feedback.issues} target="_blank" rel="noopener" className="rounded-sm text-small text-link hover:underline">
                {copy.docs.feedback}
                <span className="sr-only"> {copy.footer.newTab}</span>
              </a>
              <a href={SITE.feedback.discussions} target="_blank" rel="noopener" className="rounded-sm text-small text-link hover:underline">
                {copy.docs.discussions}
                <span className="sr-only"> {copy.footer.newTab}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
