"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import { ArrowRightIcon, MagnifyingIcon } from "lite-icons-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { DialogOverlay } from "@/components/ui/dialog";
import { iconButtonVariants } from "@/components/ui/icon-button";
import { Kbd } from "@/components/ui/kbd";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import type { NavGroup, NavItem } from "@/lib/docs-nav";

const t = copy.site.search;

type Result = { label: string; trail: string; href: string };

function flatten(items: NavItem[], trail: string[]): Result[] {
  return items.flatMap((item) => [
    ...(item.href ? [{ label: item.label, trail: trail.join(" / "), href: item.href }] : []),
    ...flatten(item.items, [...trail, item.label]),
  ]);
}

/**
 * Figma `Site / Header` Search: a 256px field above 1024px, an icon button up to 1024px. Opens a Command palette over
 * every docs page (also with ⌘K or Ctrl+K). The page list ships with the header, so searching needs no request.
 */
export function SiteSearch({ groups }: { groups: NavGroup[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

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
    router.push(href);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        className={cn(
          iconButtonVariants({ variant: "ghost", size: "md" }),
          "[&_svg]:size-5 wide:w-64 wide:justify-start wide:gap-2 wide:rounded-lg wide:border wide:border-line wide:bg-surface wide:pr-1.5 wide:pl-3 wide:text-small wide:text-fg-muted wide:hover:border-line-strong wide:hover:bg-surface wide:[&_svg]:size-4",
        )}
      >
        <MagnifyingIcon aria-hidden="true" />
        <span className="sr-only wide:not-sr-only wide:flex-1 wide:text-left">{t.open}</span>
        <Kbd aria-hidden="true" className="hidden wide:inline-flex">
          ⌘K
        </Kbd>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogOverlay />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-140 -translate-x-1/2 outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out"
        >
          <DialogPrimitive.Title className="sr-only">{t.dialog}</DialogPrimitive.Title>
          <Command className="shadow-lg">
            <CommandInput placeholder={t.placeholder} aria-label={t.label} />
            <CommandList className="max-h-[min(24rem,60vh)]">
              <CommandEmpty>{t.empty}</CommandEmpty>
              {groups.map((group) => (
                <CommandGroup key={group.slug} heading={group.label}>
                  {flatten(group.items, []).map((result) => (
                    <CommandItem key={result.href} value={`${group.label} ${result.trail} ${result.label}`} onSelect={() => go(result.href)}>
                      <span className="flex-1">
                        {result.trail && <span className="text-fg-muted">{result.trail} / </span>}
                        {result.label}
                      </span>
                      <ArrowRightIcon aria-hidden="true" className="size-4 text-fg-subtle" />
                    </CommandItem>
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
