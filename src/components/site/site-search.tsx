"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import { ArrowRightStrokeIcon, HashtagStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { defaultFilter } from "cmdk";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { DialogOverlay } from "@/components/ui/dialog";
import { iconButtonVariants } from "@/components/ui/icon-button";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { focusFieldWithKeyboardOnly } from "@/lib/keyboard";
import type { NavItem } from "@/lib/docs-nav";
import { NAV_TREE } from "@/lib/nav-tree";
import { PLATFORM_LABELS, type PlatformId, PLATFORMS } from "@/lib/platforms";
import type { PageNavItem } from "@/components/ui/page-nav";
import { usePlatform } from "./platform-picker";
import { Shortcut } from "./shortcut";

const t = copy.site.search;

type Result = { label: string; trail: string; href: string; platform?: PlatformId; section?: true };

/** Every page as one flat list, made the first time the search opens. */
let pages: Result[] | undefined;
function allPages() {
  const flatten = (items: NavItem[], trail: string[], platform?: PlatformId): Result[] =>
    items.flatMap((item) => [
      ...(item.href ? [{ label: item.label, trail: trail.join(" / "), href: item.href, platform }] : []),
      ...flatten(item.items, [...trail, item.label], platform),
    ]);
  pages ??= [
    ...flatten(NAV_TREE.groups.filter((group) => !["components", "blocks"].includes(group.slug)), []),
    ...PLATFORMS.flatMap(({ id }) => {
      const { setUp, components, blocks } = NAV_TREE.platforms[id];
      return [...flatten([setUp], [NAV_TREE.groups[0].label], id), ...flatten([components, blocks], [], id)];
    }),
  ];
  return pages;
}

/** The list is over 1,600 pages, so only the best results are shown. */
const LIMIT = 30;

/**
 * The best matches for what is typed, best first. A match in the name of a page counts most, then its category, then a
 * section inside the page. The picked platform comes before the same page on another one. With nothing typed it lists
 * the ways in: the pages at the top of each section.
 */
export function findPages(query: string, platform: PlatformId, sections: Record<string, PageNavItem[]> | null): Result[] {
  const all = allPages();
  const own = (page: Result) => !page.platform || page.platform === platform;
  if (!query) return all.filter((page) => own(page) && page.trail.split(" / ").length < 2 && !(page.platform && page.trail && page.trail !== NAV_TREE.groups[0].label));
  const found: { result: Result; score: number }[] = [];
  for (const page of all) {
    const near = own(page) ? 1 : 0.6;
    const exact = page.label.toLowerCase() === query ? 2 : 0;
    // "actions button" or "button android" finds the page too.
    const whole = `${page.platform ? PLATFORM_LABELS[page.platform] : ""} ${page.trail} ${page.label}`;
    const score = Math.max(defaultFilter(page.label, query), defaultFilter(whole, query) * 0.7) + exact;
    if (score > 0.05) found.push({ result: page, score: score * near });
    // The sections of the pages of a component are the same everywhere, so only those of the picked platform count.
    if (!own(page)) continue;
    for (const { id, label } of sections?.[page.href] ?? []) {
      const inside = defaultFilter(`${label} ${page.label}`, query) * 0.5;
      if (inside > 0.05) found.push({ result: { label, trail: page.label, href: `${page.href}#${id}`, platform: page.platform, section: true }, score: inside });
    }
  }
  return found
    .sort((a, b) => b.score - a.score)
    .slice(0, LIMIT)
    .map(({ result }) => result);
}

/** The trigger is an icon button that turns into a search field when there is room: above 1024px in the docs, and from
 * 1328px on Home, where the header also holds the section links and the Figma kit button. */
const FIELD_DOCS =
  "[&_svg]:size-5 wide:w-64 wide:justify-start wide:gap-2 wide:rounded-lg wide:border wide:border-line wide:bg-surface wide:pr-1.5 wide:pl-3 wide:text-small wide:text-fg-muted wide:hover:border-line-strong wide:hover:bg-surface wide:[&_svg]:size-4";
const FIELD_HOME =
  "[&_svg]:size-5 min-[83rem]:w-64 min-[83rem]:justify-start min-[83rem]:gap-2 min-[83rem]:rounded-lg min-[83rem]:border min-[83rem]:border-line min-[83rem]:bg-surface min-[83rem]:pr-1.5 min-[83rem]:pl-3 min-[83rem]:text-small min-[83rem]:text-fg-muted min-[83rem]:hover:border-line-strong min-[83rem]:hover:bg-surface min-[83rem]:[&_svg]:size-4";

/**
 * Figma `Site / Header` Search: a 256px field above 1024px, an icon button up to 1024px. Opens a Command palette over
 * every docs page (also with ⌘K or Ctrl+K). Once something is typed it also lists the pages' sections (`## ` headings).
 * The list of pages is in the script; the sections (`/search.json`) load the first time the palette opens.
 */
export function SiteSearch({ variant = "docs" }: { variant?: "home" | "docs" }) {
  const router = useRouter();
  const platform = usePlatform();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sections, setSections] = useState<Record<string, PageNavItem[]> | null>(null);

  useEffect(() => {
    if (!open || sections) return;
    let stale = false;
    fetch("/search.json")
      .then((response) => response.json())
      // Without the sections the search still finds every page; the next opening tries again.
      .then((loaded) => !stale && setSections(loaded), () => {});
    return () => {
      stale = true;
    };
  }, [open, sections]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Typing stays quick while the results of the last letter are worked out.
  const typed = useDeferredValue(query.trim().toLowerCase());
  const results = useMemo(() => (open ? findPages(typed, platform, sections) : []), [open, typed, platform, sections]);

  // Enter opens the first result, also when the results came in after the last letter; the arrow keys and the pointer pick
  // another one of the same list.
  const [pick, setPick] = useState<{ from: typeof results; href: string } | null>(null);
  const selected = pick?.from === results ? pick.href : (results[0]?.href ?? "");

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        aria-keyshortcuts="Meta+K Control+K"
        className={cn(
          iconButtonVariants({ variant: "ghost", size: "md" }),
          variant === "home" ? FIELD_HOME : FIELD_DOCS,
        )}
      >
        <MagnifyingStrokeIcon aria-hidden="true" />
        <span className={cn("sr-only", variant === "home" ? "min-[83rem]:not-sr-only min-[83rem]:flex-1 min-[83rem]:text-left" : "wide:not-sr-only wide:flex-1 wide:text-left")}>{t.open}</span>
        <span className={cn("hidden", variant === "home" ? "min-[83rem]:contents" : "wide:contents")}>
          <Shortcut keys="mod+K" />
        </span>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogOverlay />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={focusFieldWithKeyboardOnly}
          className="fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-140 -translate-x-1/2 outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out"
        >
          <DialogPrimitive.Title className="sr-only">{t.dialog}</DialogPrimitive.Title>
          <Command className="shadow-lg" shouldFilter={false} value={selected} onValueChange={(href) => setPick({ from: results, href })}>
            <CommandInput placeholder={t.placeholder} aria-label={t.label} value={query} onValueChange={setQuery} />
            <CommandList className="max-h-[min(24rem,60vh)] overscroll-contain">
              <CommandEmpty>{t.empty}</CommandEmpty>
              <CommandGroup heading={query.trim() ? t.results : t.pages}>
                {results.map(({ label, trail, href, platform: on, section }) => {
                  const Icon = section ? HashtagStrokeIcon : ArrowRightStrokeIcon;
                  return (
                    <CommandItem key={href} value={href} onSelect={() => go(href)}>
                      {section && <Icon aria-hidden="true" className="size-4 text-fg-muted" />}
                      <span className="flex-1">
                        {trail && <span className="text-fg-muted">{trail} / </span>}
                        {label}
                      </span>
                      {on && <span className="text-caption text-fg-muted">{PLATFORM_LABELS[on]}</span>}
                      {!section && <Icon aria-hidden="true" className="size-4 text-fg-subtle" />}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
