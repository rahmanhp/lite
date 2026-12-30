"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import { ArrowRightStrokeIcon, HashtagStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { defaultFilter } from "cmdk";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { DialogOverlay } from "@/components/ui/dialog";
import { iconButtonVariants } from "@/components/ui/icon-button";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { focusFieldWithKeyboardOnly } from "@/lib/keyboard";
import type { NavItem } from "@/lib/docs-nav";
import { NAV_TREE } from "@/lib/nav-tree";
import type { PageNavItem } from "@/components/ui/page-nav";
import { Shortcut } from "./shortcut";

const t = copy.site.search;

/** Values of section results start with this mark, so pages rank above the sections inside them. */
const SECTION = "§ ";
const rank = (value: string, search: string, keywords?: string[]) =>
  defaultFilter(value, search, keywords) * (value.startsWith(SECTION) ? 0.5 : 1);

type Result = { label: string; trail: string; href: string };

function flatten(items: NavItem[], trail: string[]): Result[] {
  return items.flatMap((item) => [
    ...(item.href ? [{ label: item.label, trail: trail.join(" / "), href: item.href }] : []),
    ...flatten(item.items, [...trail, item.label]),
  ]);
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
          <Command className="shadow-lg" filter={rank}>
            <CommandInput placeholder={t.placeholder} aria-label={t.label} value={query} onValueChange={setQuery} />
            <CommandList className="max-h-[min(24rem,60vh)] overscroll-contain">
              <CommandEmpty>{t.empty}</CommandEmpty>
              {NAV_TREE.map((group) => (
                <CommandGroup key={group.slug} heading={group.label}>
                  {flatten(group.items, []).map((result) => (
                    <Fragment key={result.href}>
                      <CommandItem value={`${group.label} ${result.trail} ${result.label}`} onSelect={() => go(result.href)}>
                        <span className="flex-1">
                          {result.trail && <span className="text-fg-muted">{result.trail} / </span>}
                          {result.label}
                        </span>
                        <ArrowRightStrokeIcon aria-hidden="true" className="size-4 text-fg-subtle" />
                      </CommandItem>
                      {query.trim() &&
                        (sections?.[result.href] ?? []).map((section) => (
                          <CommandItem
                            key={section.id}
                            value={`${SECTION}${section.label} ${result.label}`}
                            onSelect={() => go(`${result.href}#${section.id}`)}
                          >
                            <HashtagStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
                            <span className="flex-1">
                              <span className="text-fg-muted">{result.label} / </span>
                              {section.label}
                            </span>
                          </CommandItem>
                        ))}
                    </Fragment>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
