import { ArrowRightStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import type { ComponentType, ReactNode } from "react";
import { PlatformIcon } from "@/components/site/nav-icons";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { otherPlatforms } from "@/lib/docs";
import { categoriesOf, type DocEntry, inCategory } from "@/lib/docs-nav";
import { drawingOf, type PlatformId } from "@/lib/platforms";
import { BlockThumb } from "./block-thumb";
import { CategoryList } from "./category-list";
import type { DocTags } from "./native-props";
import { PREVIEWS } from "./previews";
import { Tile, TileGrid } from "./tile";

const t = copy.docs.catalog;

/** The elements of a docs page that a page without an MDX file is made of. */
export type PageTags = DocTags & Record<"h2", ComponentType<{ children?: ReactNode }>> & Record<"p", ComponentType<{ className?: string; children?: ReactNode }>>;

type Kind = "components" | "blocks";
const kindOf = (entry: DocEntry) => entry.section.slug as Kind;
export const countOf = (total: number, kind: Kind) => `${total} ${t.count[kind][total === 1 ? 0 : 1]}`;

/** How many tiles a category shows on the Components or Blocks page. The rest is on its own page. */
const TILES = 6;

/** The tiles of pages: a component shows its drawing, a block a sketch of its kind. */
export function EntryTiles({ entries, ids, className }: { entries: DocEntry[]; ids?: boolean; className?: string }) {
  return (
    <TileGrid className={className}>
      {entries.map((entry) => (
        <Tile key={entry.key} id={ids ? entry.slug : undefined} name={entry.label} href={entry.href}>
          {entry.kind === "block" ? <BlockThumb block={entry.slug} category={entry.category!} /> : PREVIEWS[`${drawingOf(entry.platform!)}/${entry.slug}`]}
        </Tile>
      ))}
    </TileGrid>
  );
}

/** Every category of a platform on its Components or Blocks page, the first one open. */
export function Categories({ platform, kind }: { platform: PlatformId; kind: Kind }) {
  const all = categoriesOf(platform, kind);
  const total = all.reduce((sum, { pages }) => sum + pages.length, 0);
  const item = ({ slug, label, href }: DocEntry) => ({ slug, label, href });
  return (
    <>
      <p className="mt-2 text-body text-fg-muted">{t.categories(countOf(total, kind), all.length)}</p>
      <CategoryList
        kind={kind}
        platform={drawingOf(platform)}
        categories={all.map(({ entry, pages }) => ({ ...item(entry), total: pages.length, tiles: pages.slice(0, TILES).map(item) }))}
      >
        <EntryTiles entries={all[0].pages.slice(0, TILES)} />
      </CategoryList>
    </>
  );
}

/** A category page after its title: every component or block in it, then the category elsewhere. */
export function CategoryBody({ entry, tags: { h2: H2, p: P } }: { entry: DocEntry; tags: PageTags }) {
  const kind = kindOf(entry);
  const pages = inCategory(entry);
  const others = otherPlatforms(entry);
  return (
    <>
      <H2>{t.headings[kind]}</H2>
      <P className="mt-2">{t.total(countOf(pages.length, kind), t.platforms[entry.platform!])}</P>
      <EntryTiles entries={pages} ids className="mt-5" />
      {others.length > 0 && (
        <>
          <H2>{t.elsewhere(entry.label)}</H2>
          <P className="mt-2">{t.elsewhereText}</P>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {others.map(({ id, label, href }) => (
              <li key={id}>
                <NextLink
                  href={href}
                  prefetch={false}
                  className="flex h-full items-center gap-3 rounded-lg border border-line px-4 py-3 text-small text-fg transition-colors hover:border-line-strong hover:bg-surface"
                >
                  <PlatformIcon platform={id} className="size-4 shrink-0 text-fg-muted" />
                  <span className="flex-1">{label}</span>
                  <ArrowRightStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
                </NextLink>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/**
 * The lead preview of a native component page: the component's tile drawing, drawn larger on the docs `Preview`
 * stage. It is a picture (the native control can't run on the web), so the drawing is hidden and `label` names it.
 */
export function NativePreview({ of, label }: { of: string; label: string }) {
  return (
    <figure className="mt-5" aria-label={label}>
      <div className="flex min-h-56 items-center justify-center overflow-hidden rounded-xl border border-line bg-surface px-6 py-10">
        <div aria-hidden="true" inert className="flex scale-150 items-center justify-center">
          {PREVIEWS[of]}
        </div>
      </div>
    </figure>
  );
}

/**
 * Example text inside a native Do or Don't: a label drawn as the control would show it (`button`, `field`, `title`) or
 * as plain text. Only the words matter, so the drawing stays simple.
 */
export function Sample({ kind = "text", children }: { kind?: "text" | "button" | "field" | "title"; children: ReactNode }) {
  return (
    <span
      className={cn(
        "max-w-full text-center",
        kind === "text" && "text-small text-fg",
        kind === "title" && "text-h5 text-fg",
        kind === "button" && "rounded-md bg-primary px-4 py-2 text-small font-medium text-primary-fg",
        kind === "field" && "w-full max-w-60 rounded-md border border-line bg-bg px-3 py-2 text-left text-small text-fg",
      )}
    >
      {children}
    </span>
  );
}
