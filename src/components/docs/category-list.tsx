"use client";

import { ArrowRightStrokeIcon, ChevronDownStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import { type ReactNode, useEffect, useId, useState } from "react";
import { NavIcon } from "@/components/site/nav-icons";
import { en as copy } from "@/content/en";
import { BlockThumb } from "./block-thumb";
import { Tile, TileGrid } from "./tile";

const t = copy.docs.catalog;

export type TileItem = { slug: string; label: string; href: string };
type Category = TileItem & { total: number; tiles: TileItem[] };
type ListProps = { kind: "components" | "blocks"; platform: string; categories: Category[]; /** The tiles of the first category, which starts open. */ children: ReactNode };

/** The drawings of the components are a lot of code, so they load when someone opens a category. */
function useDrawings(wanted: boolean) {
  const [drawings, setDrawings] = useState<Record<string, ReactNode> | null>(null);
  useEffect(() => {
    if (!wanted || drawings) return;
    let left = false;
    import("./previews").then(
      ({ PREVIEWS }) => !left && setDrawings(PREVIEWS),
      // Without them the tiles are only names, which still work as links.
      () => !left && setDrawings({}),
    );
    return () => {
      left = true;
    };
  }, [wanted, drawings]);
  return drawings;
}

/** Figma Components and Blocks pages: every category in one box. The name opens its page, the arrow shows what is inside. */
export function CategoryList({ kind, platform, categories, children }: ListProps) {
  const id = useId();
  const [open, setOpen] = useState<string[]>([categories[0].slug]);
  const drawings = useDrawings(kind === "components" && open.some((slug) => slug !== categories[0].slug));
  return (
    <ul className="mt-5 divide-y divide-line overflow-hidden rounded-lg border border-line">
      {categories.map(({ slug, label, href, total, tiles }, i) => {
        const shown = open.includes(slug);
        const Chevron = shown ? ChevronDownStrokeIcon : ChevronRightStrokeIcon;
        const toggle = () => setOpen(shown ? open.filter((one) => one !== slug) : [...open, slug]);
        return (
          <li key={slug}>
            <div className="flex items-center gap-3 pr-2 pl-4">
              <NavIcon slug={slug} className="size-4 shrink-0 text-fg-muted" />
              <h3 className="min-w-0 flex-1">
                <NextLink href={href} prefetch={false} className="group inline-flex items-center gap-2 rounded-sm py-3 text-body text-fg underline-offset-4 hover:underline">
                  {label}
                  <ArrowRightStrokeIcon aria-hidden="true" className="size-4 text-fg-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                </NextLink>
              </h3>
              <span className="text-small text-fg-muted">{total}</span>
              <button
                type="button"
                aria-expanded={shown}
                aria-controls={`${id}-${slug}`}
                aria-label={t.show(label)}
                onClick={toggle}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg"
              >
                <Chevron aria-hidden="true" className="size-4" />
              </button>
            </div>
            <div id={`${id}-${slug}`} hidden={!shown} className="px-4 pb-4">
              {shown && (
                <>
                  {i === 0 ? (
                    children
                  ) : (
                    <TileGrid>
                      {tiles.map((tile) => (
                        <Tile key={tile.slug} name={tile.label} href={tile.href}>
                          {kind === "blocks" ? <BlockThumb block={tile.slug} category={slug} /> : drawings?.[`${platform}/${tile.slug}`]}
                        </Tile>
                      ))}
                    </TileGrid>
                  )}
                  {total > tiles.length && (
                    <NextLink href={href} prefetch={false} className="mt-4 inline-flex items-center gap-2 rounded-sm text-small text-link hover:underline">
                      {t.seeAll(total, label)}
                      <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
                    </NextLink>
                  )}
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
