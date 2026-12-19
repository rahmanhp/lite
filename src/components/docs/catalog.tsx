import { ArrowRightStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { catalog } from "@/content/catalog";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref, getDoc } from "@/lib/docs-nav";
import { PREVIEWS } from "./previews";

/** The five platform pages, in the order of the Figma platform tabs. */
const PLATFORMS = ["web", "ios", "macos", "android", "windows"] as const;
type Platform = (typeof PLATFORMS)[number];

const o = catalog.overview;

/** Previews on the Components overview cards, one per kit plus the total. */
const OVERVIEW: Record<string, ReactNode> = {
  web: <Button size="lg">{o.getStarted}</Button>,
  ios: PREVIEWS["ios/toggle"],
  macos: (
    <span className="flex h-8 w-40 items-center justify-between rounded-md border border-line bg-bg pr-1.5 pl-3 text-body text-fg shadow-sm">
      {o.automatic}
      <ChevronDownStrokeIcon aria-hidden="true" className="size-3.5 text-fg-muted" />
    </span>
  ),
  android: PREVIEWS["android/fab"],
  windows: PREVIEWS["windows/split-button"],
  all: <span className="rounded-full bg-muted px-4 py-1.5 text-body-lg text-fg">{o.total}</span>,
};

/**
 * Figma `Platform tabs` on each kit page: links to the five platform pages, styled as a segmented control, with the
 * current page selected. They are links (not tabs), so each platform keeps its own URL.
 */
export function PlatformTabs({ current }: { current: Platform }) {
  return (
    <nav aria-label={copy.docs.platforms} className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
      <ul className="flex w-max gap-0.5 rounded-md bg-muted p-1">
        {PLATFORMS.map((id) => {
          const entry = getDoc(`components/${id}`);
          if (!entry) return null;
          const active = id === current;
          return (
            <li key={id}>
              <NextLink
                href={entry.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center rounded-sm px-3 text-small whitespace-nowrap transition-colors",
                  active ? "bg-bg font-medium text-fg shadow-sm" : "text-fg-muted hover:text-fg",
                )}
              >
                {entry.page.label}
              </NextLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Figma `Components / <Platform>` group: the tiles under one H2, two columns on phones and three from 640px. */
export function ComponentGrid({ children }: { children: ReactNode }) {
  return <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{children}</ul>;
}

/** The shared tile: a drawn preview on `surface` over a row with the name, and an arrow when it links somewhere. */
function Tile({ name, href, preview, tall }: { name: string; href: string | null; preview: ReactNode; tall?: boolean }) {
  const body = (
    <>
      <div
        inert
        aria-hidden="true"
        className={cn("flex items-center justify-center overflow-hidden bg-surface px-3", tall ? "h-32" : "h-28")}
      >
        {preview}
      </div>
      <span className="flex items-center justify-between gap-2 border-t border-line px-3 py-2.5">
        <span className="text-small font-medium text-fg">{name}</span>
        {href && <ArrowRightStrokeIcon aria-hidden="true" className="size-3.5 shrink-0 text-fg-muted transition-colors group-hover:text-fg" />}
      </span>
    </>
  );
  const box = "block h-full overflow-hidden rounded-lg border border-line bg-bg";
  return (
    <li>
      {href ? (
        <NextLink href={href} className={cn(box, "group transition-colors hover:border-line-strong")}>
          {body}
        </NextLink>
      ) : (
        <div className={box}>{body}</div>
      )}
    </li>
  );
}

/**
 * One component: its drawing (`preview`, a key such as `ios/toggle` from `./previews`) and name. Links to the
 * component's page once it is ready (`to` is a docs key such as `components/web/button`).
 */
export function ComponentTile({ name, preview, to }: { name: string; preview: string; to?: string }) {
  return <Tile name={name} href={to ? docHref(to) : null} preview={PREVIEWS[preview]} />;
}

/** Figma Components overview `Platforms` cards: a kit's preview, its name and count, linked to its page. */
export function PlatformCard({ name, preview, to }: { name: string; preview: keyof typeof OVERVIEW; to: string }) {
  return <Tile name={name} href={docHref(to)} preview={OVERVIEW[preview]} tall />;
}
