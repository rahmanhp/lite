"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export type Source = {
  /** The name of the page or file. */
  title: string;
  /** Where it opens. Leave it out for a source without a link. */
  href?: string;
  /** Where it lives, such as "lite.design/guides" or "brief.pdf, page 4". Taken from `href` when left out. */
  address?: string;
  /** Icon of the site. The first letter of the title when left out. */
  icon?: ReactNode;
};

const LABELS = {
  count: (count: number) => (count === 1 ? "1 source" : `${count} sources`),
  list: "Sources",
  mark: (number: number, title: string) => `Source ${number}, ${title}`,
  newTab: "opens in a new tab",
};

const TONES = ["bg-primary-subtle text-link", "bg-success-subtle text-success", "bg-warning-subtle text-warning"];

function SourceIcon({ source, index, className }: { source: Source; index: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full text-caption font-medium [&_img]:size-full [&_svg]:size-3",
        TONES[index % TONES.length],
        className,
      )}
    >
      {source.icon ?? source.title.charAt(0).toUpperCase()}
    </span>
  );
}

function SourceRow({ source, index, newTab, showIndex }: { source: Source; index: number; newTab: string; showIndex: boolean }) {
  const address = source.address ?? source.href?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const external = /^https?:/.test(source.href ?? "");
  const content = (
    <>
      <SourceIcon source={source} index={index} className="size-6" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-small font-medium text-fg">{source.title}</span>
        {address && <span className="truncate text-caption text-fg-muted">{address}</span>}
      </span>
      {showIndex && (
        <span aria-hidden="true" className="text-caption text-fg-muted tabular-nums">
          {index + 1}
        </span>
      )}
    </>
  );
  const row = "flex items-center gap-3 rounded-md px-2 py-1.5";
  if (!source.href) return <div className={row}>{content}</div>;
  return (
    <a
      href={source.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener" : undefined}
      className={cn(row, "transition-colors hover:bg-muted")}
    >
      {content}
      {external && <span className="sr-only">, {newTab}</span>}
    </a>
  );
}

export type SourceListProps = ComponentProps<"ol"> & { items: Source[]; labels?: Partial<typeof LABELS> };

/** Figma `Web / Sources` Type=List: icon, title and address of each source, in the order of the marks. */
export function SourceList({ items, labels, className, ...props }: SourceListProps) {
  const l = { ...LABELS, ...labels };
  return (
    <ol
      data-slot="source-list"
      role="list"
      aria-label={l.list}
      className={cn("flex w-full flex-col gap-0.5 rounded-lg border border-line bg-bg p-2", className)}
      {...props}
    >
      {items.map((source, i) => (
        <li key={`${i}-${source.title}`}>
          <SourceRow source={source} index={i} newTab={l.newTab} showIndex />
        </li>
      ))}
    </ol>
  );
}

export type SourcesProps = Omit<ComponentProps<"button">, "children"> & {
  items: Source[];
  /** Opens the list from outside. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<typeof LABELS>;
};

/** Figma `Web / Sources` Type=Summary: up to three site icons and the count, opening the list in a popover. */
export function Sources({ items, open, onOpenChange, labels, className, ...props }: SourcesProps) {
  if (items.length === 0) return null;
  const l = { ...LABELS, ...labels };
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="sources"
          className={cn(
            "inline-flex h-8 w-fit cursor-pointer items-center gap-2 rounded-full border border-line px-2.5 text-caption text-fg transition-colors hover:bg-muted data-[state=open]:bg-muted",
            className,
          )}
          {...props}
        >
          <span aria-hidden="true" className="flex -space-x-1.5">
            {items.slice(0, 3).map((source, i) => (
              <SourceIcon key={`${i}-${source.title}`} source={source} index={i} className="size-5 border border-bg" />
            ))}
          </span>
          {l.count(items.length)}
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label={l.list} className="w-80 max-w-[calc(100vw-2rem)] p-0">
        <SourceList items={items} labels={labels} className="border-0 bg-transparent" />
      </PopoverContent>
    </Popover>
  );
}

export type SourceMarkProps = Omit<ComponentProps<"button">, "children"> & {
  source: Source;
  /** The place of the source in the list, from 1. */
  number?: number;
  labels?: Partial<typeof LABELS>;
};

/** Figma `Web / Sources` Type=Inline: a 20px number after the sentence it supports; it opens that one source. */
export function SourceMark({ source, number = 1, labels, className, ...props }: SourceMarkProps) {
  const l = { ...LABELS, ...labels };
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="source-mark"
          aria-label={l.mark(number, source.title)}
          className={cn(
            "relative inline-flex size-5 cursor-pointer items-center justify-center rounded-sm bg-muted align-middle text-caption font-medium text-fg-muted tabular-nums transition-colors before:absolute before:-inset-0.5 hover:text-fg data-[state=open]:text-fg",
            className,
          )}
          {...props}
        >
          {number}
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label={l.mark(number, source.title)} className="w-70 p-2">
        <SourceRow source={source} index={number - 1} newTab={l.newTab} showIndex={false} />
      </PopoverContent>
    </Popover>
  );
}
